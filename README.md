# Loja Online — Frontend

Interface web da loja online (vitrine pública + área admin), em **Angular 21**,
consumindo o backend Spring Boot em `https://localhost:8443`.

## Fluxo do cliente

1. Abrir `/loja` (público)
2. Navegar / adicionar ao carrinho (localStorage)
3. No checkout: login + 2FA (mesmo fluxo de cadastro/login existente)
4. Pagamento via Mercado Pago Checkout Pro
5. Acompanhar em `/meus-pedidos`

## Área admin

- `/admin` — CRUD de produtos (só `ROLE_ADMIN`), com upload da foto do produto
- Foto: o formulário aceita JPG/PNG/WEBP, redimensiona para no máx. 800px de lado
  e envia como data URL base64 no campo `imagemUrl` (coluna `produtos.imagem_url`).
  Requer a migração `docs/sql/V3_imagem_produto.sql` do backend.
- `/admin/usuarios` — promover/rebaixar usuários manualmente
- Cadastro público **nunca** cria admin

## Rotas

| Rota | Função |
|---|---|
| `/loja` | Vitrine pública |
| `/produto/:id` | Detalhe |
| `/carrinho` / `/checkout` | Carrinho e pagamento |
| `/pagamento/sucesso`, `/pagamento/pendente`, `/pagamento/falha` | Retorno do Mercado Pago |
| `/meus-pedidos` | Histórico |
| `/cadastro` / `/login` / `/2fa` / `/resetar-senha` | Auth + LGPD |
| `/privacidade` | Política de privacidade |
| `/admin` | Admin estoque |
| `/admin/produtos/novo` / `/admin/produtos/:id/editar` | Cadastro e edição de produto |
| `/admin/usuarios` | Admin usuários |

## Estrutura

```
angular/src/
├── environments/          apiUrl por ambiente
└── app/
    ├── core/              services, models, guards, interceptor HTTP
    ├── layout/            modelos de tela: StoreShell, AuthShell, PanelShell, CenteredShell
    ├── shared/ui/         AlertMessage, Badge, EmptyState, TableResponsive
    └── features/          uma pasta por área (loja, carrinho, checkout, auth, admin...)
```

Os *shells* são os modelos de tela reutilizados por todas as páginas: cada tela
compõe um shell em vez de repetir o cabeçalho e o container.

## Como rodar

Suba o backend (`crud-produtos`). Depois:

```bash
cd angular
npm install
npm start
```

Acesse `http://localhost:4200/loja`.

Como o backend usa certificado autoassinado em dev, abra `https://localhost:8443`
uma vez no navegador e aceite o certificado para que as chamadas funcionem.

### Build

```bash
npm run build     # saída em angular/dist/loja-frontend
npm test          # testes unitários (vitest)
```

O `environment.ts` de produção usa `apiUrl: ''` (mesma origem), pensado para o
caso de servir o build pelo próprio Spring. O `environment.development.ts` aponta
para `https://localhost:8443`.

Consulte o README do backend para SQL de migração, `ADMIN_USERS` e credenciais
Mercado Pago.

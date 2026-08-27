/**
 * Configuração central do frontend.
 *
 * Base da API. Em desenvolvimento local o backend (crud-produtos) sobe com SSL
 * na porta 8443 (perfis local/dev), portanto: https://localhost:8443
 *
 * Observação: como o backend usa certificado autoassinado em dev, é preciso abrir
 * https://localhost:8443 uma vez no navegador e aceitar o certificado para que as
 * chamadas fetch funcionem.
 *
 * Para servir o front pelo próprio Spring na mesma origem (copiando estes arquivos
 * para src/main/resources/static do backend) e usar URLs relativas, use:
 *   const BACKEND_URL = "";
 */
const BACKEND_URL = "https://localhost:8443";

/**
 * Monta a URL absoluta da API a partir de um caminho.
 * Aceita caminhos relativos ("/loja/produtos") e URLs completas (retornadas como estão).
 */
function apiUrl(path) {
    if (/^https?:\/\//i.test(path)) {
        return path;
    }
    const normalized = path.startsWith("/") ? path : `/${path}`;
    return `${BACKEND_URL}${normalized}`;
}

/**
 * Wrapper de fetch para a API: prefixa o BACKEND_URL e envia cookies de sessão
 * por padrão (necessário para autenticação/2FA). As opções passadas sobrescrevem
 * os padrões, exceto que credentials continua "include" salvo indicação contrária.
 */
function apiFetch(path, options = {}) {
    return fetch(apiUrl(path), { credentials: "include", ...options });
}

export type Role = 'ADMIN' | 'USER';

/** Retorno de `GET /auth/me`. */
export interface Perfil {
  id: number;
  username: string;
  nome: string;
  email: string;
  role: Role;
}

/** Retorno de `GET /admin/users`. */
export interface UsuarioAdmin extends Perfil {
  enabled: boolean;
}

export interface Credenciais {
  username: string;
  password: string;
}

export interface DadosCadastro {
  nome: string;
  username: string;
  email: string;
  password: string;
  aceitePrivacidade: boolean;
}

/** Retorno de `POST /auth/2fa/setup`. */
export interface Setup2FA {
  qrUri: string;
  secret: string;
}

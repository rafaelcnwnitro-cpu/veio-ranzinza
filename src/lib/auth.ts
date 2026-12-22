/*
 * LOGIN DO SISTEMA (fase online) — a senha NÃO mora mais no front:
 * ela é conferida no servidor (POST /auth/login da api-veio) e aqui
 * fica guardado só o TOKEN de sessão (sessionStorage: fechar a aba
 * encerra; o servidor apaga a sessão no logout e ela expira em 7 dias).
 */
export const TOKEN_CHAVE = "veio_sessao_token";

/*
 * Chave do override de senha por aparelho, da fase de demonstração.
 * Ela é APAGADA na abertura do sistema (purgarSenhaAntiga) pra não
 * restar senha velha gravada em navegador nenhum.
 */
export const SENHA_OVERRIDE_CHAVE = "veio_senha_override";

export function tokenSessao(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_CHAVE);
  } catch {
    return null;
  }
}

export function guardarToken(token: string) {
  try {
    sessionStorage.setItem(TOKEN_CHAVE, token);
  } catch { /* armazenamento indisponível: a sessão não persiste */ }
}

export function limparToken() {
  try {
    sessionStorage.removeItem(TOKEN_CHAVE);
  } catch { /* idem */ }
}

/** Apaga o resto da senha antiga (override local da fase demo). */
export function purgarSenhaAntiga() {
  try {
    localStorage.removeItem(SENHA_OVERRIDE_CHAVE);
  } catch { /* idem */ }
}

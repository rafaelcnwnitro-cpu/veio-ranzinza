/*
 * SENHA DO SISTEMA — a senha padrão é a constante SENHA_SISTEMA, aqui embaixo.
 * Altere o valor e publique de novo para mudar a padrão de todos os aparelhos.
 *
 * Além da padrão, a tela Configurações → "Segurança — Senha de acesso" grava
 * um OVERRIDE no localStorage DESTE aparelho/navegador: se ele existir, a tela
 * de bloqueio valida contra o override; senão, contra a SENHA_SISTEMA.
 * (Bloqueio simples de demonstração: front-end, não é autenticação de verdade.)
 */
export const SENHA_SISTEMA = "ranzinza2026";

/* Chave da sessão: desbloqueado vale só enquanto a aba estiver aberta. */
export const SESSAO_CHAVE = "veio-ranzinza-desbloqueado";

/* Chave do override de senha trocada neste aparelho (Configurações). */
export const SENHA_OVERRIDE_CHAVE = "veio_senha_override";

/** Senha que vale neste aparelho: o override, se houver; senão a padrão. */
export function senhaVigente(): string {
  try {
    return localStorage.getItem(SENHA_OVERRIDE_CHAVE) || SENHA_SISTEMA;
  } catch {
    return SENHA_SISTEMA;
  }
}

/** Há uma senha própria gravada neste aparelho? */
export function temSenhaOverride(): boolean {
  try {
    return !!localStorage.getItem(SENHA_OVERRIDE_CHAVE);
  } catch {
    return false;
  }
}

/** Grava a nova senha só neste aparelho/navegador. */
export function definirSenhaOverride(nova: string) {
  try {
    localStorage.setItem(SENHA_OVERRIDE_CHAVE, nova);
  } catch { /* armazenamento indisponível: a troca simplesmente não persiste */ }
}

/** Apaga o override: este aparelho volta a usar a SENHA_SISTEMA. */
export function limparSenhaOverride() {
  try {
    localStorage.removeItem(SENHA_OVERRIDE_CHAVE);
  } catch { /* idem */ }
}

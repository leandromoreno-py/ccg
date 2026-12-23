// Banco único do login ALCON · CCG · CO humi. As tabelas do CCG ficam no esquema "ccg".
//
// Os valores são públicos (a chave publicável vai no site de qualquer forma; quem
// protege os dados são as regras do banco) e ficam fixos aqui de propósito: o projeto
// da Vercel guardava NEXT_PUBLIC_SUPABASE_URL do banco antigo, que passava por cima do
// .env.production, e o ccghumi.vercel.app cadastrou gente no banco errado (23/12/2026).
// Para testar com outro banco, use as variáveis NEXT_PUBLIC_CCG_*.
const URL_BANCO = "https://ukwuofvpschbklzrrvbw.supabase.co";
const CHAVE_PUBLICA = "sb_publishable_2JRfrszlDxRvYjsG9aloKQ_Zetnk1cQ";

export function supabaseEnv() {
  return {
    url: process.env.NEXT_PUBLIC_CCG_SUPABASE_URL || URL_BANCO,
    key: process.env.NEXT_PUBLIC_CCG_SUPABASE_KEY || CHAVE_PUBLICA,
  };
}

/** Esquema do banco onde ficam as tabelas do CCG. */
export const ESQUEMA = process.env.NEXT_PUBLIC_CCG_SUPABASE_SCHEMA || "ccg";

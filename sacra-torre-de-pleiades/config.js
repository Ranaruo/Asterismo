// Dados do projeto Supabase. A chave "publishable" é pública por natureza:
// quem protege os dados de cada pessoa são as regras (RLS) criadas em supabase.sql.
window.APP_CONFIG = {
  SUPABASE_URL: 'https://isbubvrqshptomhhypxz.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_tNdckkuRLv02NJGKyM8y_Q_xq-rvtNp',

  // Client ID OAuth do Google, pra função "Conectar Gmail" (leitura automática de faturas).
  // Deixe vazio ('') que o botão de conectar Gmail some sozinho até você preencher.
  // Como conseguir o seu: crie um projeto em https://console.cloud.google.com,
  // ative a "Gmail API", configure a tela de consentimento OAuth (modo "Testes"),
  // crie uma credencial "ID do cliente OAuth" do tipo "Aplicativo da Web",
  // e coloque este domínio (o link do seu GitHub Pages) em "Origens JavaScript autorizadas".
  GOOGLE_CLIENT_ID: '755612348410-soif9rbhd4ep4ciuundldc0vbfcgcgri.apps.googleusercontent.com'
};

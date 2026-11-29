import crypto from "node:crypto";

function compararSeguro(valor, esperado) {
  if (!valor || !esperado) return false;
  const recebido = Buffer.from(String(valor));
  const correto = Buffer.from(String(esperado));
  return recebido.length === correto.length && crypto.timingSafeEqual(recebido, correto);
}

export function status(req, res) {
  res.json({ autenticada: Boolean(req.session?.administradora) });
}

export function entrar(req, res) {
  const { email, senha } = req.body || {};
  const emailValido = compararSeguro(email, process.env.ADMIN_EMAIL);
  const senhaValida = compararSeguro(senha, process.env.ADMIN_PASSWORD);

  if (!emailValido || !senhaValida) {
    return res.status(401).json({ erro: "E-mail ou senha incorretos." });
  }

  req.session.regenerate((erro) => {
    if (erro) return res.status(500).json({ erro: "Não foi possível iniciar a sessão." });
    req.session.administradora = true;
    req.session.save((erroAoSalvar) => {
      if (erroAoSalvar) return res.status(500).json({ erro: "Não foi possível salvar a sessão." });
      res.json({ autenticada: true });
    });
  });
}

export function sair(req, res) {
  req.session.destroy((erro) => {
    if (erro) return res.status(500).json({ erro: "Não foi possível encerrar a sessão." });
    res.clearCookie("yasmin.sid");
    res.json({ autenticada: false });
  });
}

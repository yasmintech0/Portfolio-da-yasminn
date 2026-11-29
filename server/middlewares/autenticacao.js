export function exigirLogin(req, res, next) {
  if (!req.session?.administradora) {
    return res.status(401).json({ erro: "Faça login para realizar esta ação." });
  }
  next();
}

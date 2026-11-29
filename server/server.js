import "dotenv/config";
import express from "express";
import session from "express-session";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import autenticacaoRotas from "./routes/autenticacaoRotas.js";
import atividadeRotas from "./routes/atividadeRotas.js";

const app = express();
const porta = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

if (!process.env.SESSION_SECRET || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
  console.error("Configure ADMIN_EMAIL, ADMIN_PASSWORD e SESSION_SECRET no arquivo .env.");
  process.exit(1);
}

if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(express.json({ limit: "1mb" }));
app.use(session({
  name: "yasmin.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 1000 * 60 * 60 * 8
  }
}));

app.use("/uploads", express.static(path.join(__dirname, "uploads"), {
  dotfiles: "deny",
  index: false,
  maxAge: "7d"
}));
app.use("/api/auth", autenticacaoRotas);
app.use("/api/atividades", atividadeRotas);

app.get("/api/health", (req, res) => res.json({ funcionando: true }));
app.use((erro, req, res, next) => {
  console.error(erro);
  const status = erro instanceof SyntaxError && "body" in erro ? 400 : 500;
  res.status(erro.code === "LIMIT_FILE_SIZE" ? 400 : status).json({
    erro: erro.code === "LIMIT_FILE_SIZE" ? "A imagem deve ter no máximo 5 MB." : erro.message || "Erro interno do servidor."
  });
});

app.listen(porta, () => console.log("API disponível em http://localhost:" + porta));

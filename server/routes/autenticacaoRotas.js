import { Router } from "express";
import { entrar, sair, status } from "../controllers/autenticacaoController.js";

const rotas = Router();
rotas.get("/status", status);
rotas.post("/login", entrar);
rotas.post("/logout", sair);
export default rotas;

import { Router } from "express";
import multer from "multer";
import crypto from "node:crypto";
import path from "node:path";
import { criar, excluir, listar, atualizar } from "../controllers/atividadeController.js";
import { exigirLogin } from "../middlewares/autenticacao.js";

const rotas = Router();
const armazenamento = multer.diskStorage({
  destination: "server/uploads",
  filename: (req, file, callback) => {
    callback(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase());
  }
});
const upload = multer({
  storage: armazenamento,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)) {
      return callback(new Error("Envie uma imagem JPG, PNG, WEBP ou GIF."));
    }
    callback(null, true);
  }
});

rotas.get("/", listar);
rotas.post("/", exigirLogin, upload.single("imagem"), criar);
rotas.put("/:id", exigirLogin, upload.single("imagem"), atualizar);
rotas.delete("/:id", exigirLogin, excluir);
export default rotas;

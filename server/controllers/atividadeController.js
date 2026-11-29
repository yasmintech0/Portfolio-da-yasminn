import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import * as Atividade from "../models/atividadeModel.js";

const categorias = ["SESI", "SENAI"];
const uploads = path.resolve("server/uploads");

export async function listar(req, res, next) {
  try {
    const atividades = await Atividade.listar();
    atividades.sort((a, b) => new Date(b.criadaEm) - new Date(a.criadaEm));
    res.json(atividades);
  } catch (erro) {
    next(erro);
  }
}

function validar(dados) {
  if (!dados.titulo?.trim()) return "Informe o título da atividade.";
  if (!dados.descricao?.trim()) return "Informe a descrição da atividade.";
  if (!categorias.includes(dados.categoria)) return "Escolha SESI ou SENAI.";
  if (!dados.data || !dados.horario) return "Informe a data e o horário da atividade.";
  return null;
}

async function apagarImagem(imagem) {
  if (!imagem?.startsWith("/uploads/")) return;
  const nome = path.basename(imagem);
  await fs.unlink(path.join(uploads, nome)).catch(() => {});
}

export async function criar(req, res, next) {
  try {
    const erro = validar(req.body);
    if (erro) {
      if (req.file) await apagarImagem("/uploads/" + req.file.filename);
      return res.status(400).json({ erro });
    }

    const atividades = await Atividade.listar();
    const agora = new Date().toISOString();
    const nova = {
      id: crypto.randomUUID(),
      titulo: req.body.titulo.trim(),
      descricao: req.body.descricao.trim(),
      categoria: req.body.categoria,
      data: req.body.data,
      horario: req.body.horario,
      imagem: req.file ? "/uploads/" + req.file.filename : "",
      criadaEm: agora,
      atualizadaEm: agora
    };
    atividades.push(nova);
    await Atividade.salvar(atividades);
    res.status(201).json(nova);
  } catch (erro) {
    next(erro);
  }
}

export async function atualizar(req, res, next) {
  try {
    const atividades = await Atividade.listar();
    const indice = atividades.findIndex((item) => item.id === req.params.id);
    if (indice < 0) {
      if (req.file) await apagarImagem("/uploads/" + req.file.filename);
      return res.status(404).json({ erro: "Atividade não encontrada." });
    }

    const atual = atividades[indice];
    const dados = { ...atual, ...req.body };
    const erro = validar(dados);
    if (erro) {
      if (req.file) await apagarImagem("/uploads/" + req.file.filename);
      return res.status(400).json({ erro });
    }

    if (req.file) {
      await apagarImagem(atual.imagem);
      dados.imagem = "/uploads/" + req.file.filename;
    }
    dados.titulo = dados.titulo.trim();
    dados.descricao = dados.descricao.trim();
    dados.atualizadaEm = new Date().toISOString();
    atividades[indice] = dados;
    await Atividade.salvar(atividades);
    res.json(dados);
  } catch (erro) {
    next(erro);
  }
}

export async function excluir(req, res, next) {
  try {
    const atividades = await Atividade.listar();
    const atividade = atividades.find((item) => item.id === req.params.id);
    if (!atividade) return res.status(404).json({ erro: "Atividade não encontrada." });
    await Atividade.salvar(atividades.filter((item) => item.id !== req.params.id));
    await apagarImagem(atividade.imagem);
    res.json({ mensagem: "Atividade excluída." });
  } catch (erro) {
    next(erro);
  }
}

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const arquivo = path.join(__dirname, "../data/atividades.json");

async function garantirArquivo() {
  await fs.mkdir(path.dirname(arquivo), { recursive: true });
  try {
    await fs.access(arquivo);
  } catch {
    await fs.writeFile(arquivo, "[]", "utf8");
  }
}

export async function listar() {
  await garantirArquivo();
  const conteudo = await fs.readFile(arquivo, "utf8");
  return JSON.parse(conteudo);
}

export async function salvar(atividades) {
  await garantirArquivo();
  const temporario = arquivo + ".tmp";
  await fs.writeFile(temporario, JSON.stringify(atividades, null, 2), "utf8");
  await fs.rename(temporario, arquivo);
}

export async function buscarPorId(id) {
  const atividades = await listar();
  return atividades.find((atividade) => atividade.id === id) || null;
}

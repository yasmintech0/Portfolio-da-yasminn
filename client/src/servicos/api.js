async function requisicao(url, opcoes = {}) {
  const resposta = await fetch(url, {
    credentials: "include",
    ...opcoes
  });
  const tipo = resposta.headers.get("content-type") || "";
  const dados = tipo.includes("application/json") ? await resposta.json() : null;
  if (!resposta.ok) throw new Error(dados?.erro || "Não foi possível concluir a solicitação.");
  return dados;
}

export const api = {
  atividades: () => requisicao("/api/atividades"),
  status: () => requisicao("/api/auth/status"),
  entrar: (email, senha) => requisicao("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha })
  }),
  sair: () => requisicao("/api/auth/logout", { method: "POST" }),
  salvarAtividade: (dados, id) => requisicao(id ? "/api/atividades/" + id : "/api/atividades", {
    method: id ? "PUT" : "POST",
    body: dados
  }),
  excluirAtividade: (id) => requisicao("/api/atividades/" + id, { method: "DELETE" })
};

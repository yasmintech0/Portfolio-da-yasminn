import { useEffect, useState } from "react";

const vazio = { titulo: "", descricao: "", categoria: "SESI", data: "", horario: "" };

export default function PainelAdmin({ atividade, aoSalvar, aoCancelar, carregando }) {
  const [formulario, setFormulario] = useState(vazio);
  const [imagem, setImagem] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    setFormulario(atividade ? {
      titulo: atividade.titulo,
      descricao: atividade.descricao,
      categoria: atividade.categoria,
      data: atividade.data,
      horario: atividade.horario
    } : vazio);
    setImagem(null);
    setErro("");
  }, [atividade]);

  function alterar(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value });
  }

  async function enviar(evento) {
    evento.preventDefault();
    setErro("");
    const dados = new FormData();
    Object.entries(formulario).forEach(([chave, valor]) => dados.append(chave, valor));
    if (imagem) dados.append("imagem", imagem);
    try {
      await aoSalvar(dados, atividade?.id);
      setFormulario(vazio);
      setImagem(null);
    } catch (falha) {
      setErro(falha.message);
    }
  }

  return (
    <section className="painel-admin" id="painel">
      <div className="titulo-painel">
        <div><span className="sobretitulo">ÁREA RESTRITA</span><h2>{atividade ? "Editar atividade" : "Nova atividade"}</h2></div>
        {atividade && <button className="botao-secundario" type="button" onClick={aoCancelar}>Cancelar edição</button>}
      </div>
      <form onSubmit={enviar} className="form-atividade">
        <label>Título da atividade<input name="titulo" value={formulario.titulo} onChange={alterar} required maxLength="100" placeholder="Ex.: Projeto de robótica" /></label>
        <label>Categoria<select name="categoria" value={formulario.categoria} onChange={alterar}><option>SESI</option><option>SENAI</option></select></label>
        <label className="campo-largo">Descrição<textarea name="descricao" value={formulario.descricao} onChange={alterar} required rows="4" maxLength="1500" placeholder="Conte o que foi realizado e o que você aprendeu." /></label>
        <label>Data<input type="date" name="data" value={formulario.data} onChange={alterar} required /></label>
        <label>Horário<input type="time" name="horario" value={formulario.horario} onChange={alterar} required /></label>
        <label className="campo-largo">Foto da atividade <span className="texto-auxiliar">(JPG, PNG, WEBP ou GIF; até 5 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => setImagem(e.target.files[0] || null)} /></label>
        {erro && <p className="mensagem-erro campo-largo">{erro}</p>}
        <div className="acoes-formulario campo-largo">
          <button className="botao-principal" disabled={carregando}>{carregando ? "Salvando..." : atividade ? "Salvar alterações" : "Cadastrar atividade"}</button>
          {atividade && <button className="botao-secundario" type="button" onClick={aoCancelar}>Cancelar</button>}
        </div>
      </form>
    </section>
  );
}

export default function CartaoAtividade({ atividade, administrador, aoEditar, aoExcluir }) {
  const imagem = atividade.imagem ? atividade.imagem : "";

  return (
    <article className="cartao-atividade">
      {imagem ? (
        <img className="imagem-atividade" src={imagem} alt={"Imagem da atividade: " + atividade.titulo} />
      ) : (
        <div className="imagem-vazia"><span>Registro escolar</span></div>
      )}
      <div className="conteudo-cartao">
        <div className="linha-meta">
          <span className={"etiqueta " + atividade.categoria.toLowerCase()}>{atividade.categoria}</span>
          <span>{new Date(atividade.data + "T00:00:00").toLocaleDateString("pt-BR")}</span>
        </div>
        <h3>{atividade.titulo}</h3>
        <p>{atividade.descricao}</p>
        <div className="rodape-cartao"><span>{atividade.horario}</span>
          {administrador && <div className="acoes-cartao">
            <button className="link-botao" onClick={() => aoEditar(atividade)}>Editar</button>
            <button className="link-botao excluir" onClick={() => aoExcluir(atividade)}>Excluir</button>
          </div>}
        </div>
      </div>
    </article>
  );
}

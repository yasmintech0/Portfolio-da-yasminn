import { useEffect, useMemo, useState } from "react";
import CartaoAtividade from "./componentes/CartaoAtividade.jsx";
import PainelAdmin from "./paginas/PainelAdmin.jsx";
import { api } from "./servicos/api.js";

export default function App() {
  const [atividades, setAtividades] = useState([]);
  const [autenticada, setAutenticada] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [categoria, setCategoria] = useState("TODAS");
  const [pesquisa, setPesquisa] = useState("");
  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [editando, setEditando] = useState(null);

  async function atualizarDados() {
    const [lista, sessao] = await Promise.all([api.atividades(), api.status()]);
    setAtividades(lista);
    setAutenticada(sessao.autenticada);
  }

  useEffect(() => {
    atualizarDados().catch((falha) => setErro(falha.message)).finally(() => setCarregando(false));
  }, []);

  const filtradas = useMemo(() => atividades.filter((item) => {
    const combinaCategoria = categoria === "TODAS" || item.categoria === categoria;
    const combinaTexto = item.titulo.toLocaleLowerCase("pt-BR").includes(pesquisa.toLocaleLowerCase("pt-BR"));
    return combinaCategoria && combinaTexto;
  }), [atividades, categoria, pesquisa]);

  async function fazerLogin(evento) {
    evento.preventDefault();
    setErro("");
    try {
      await api.entrar(email, senha);
      setAutenticada(true);
      setMostrarLogin(false);
      setSenha("");
    } catch (falha) {
      setErro(falha.message);
    }
  }

  async function fazerLogout() {
    await api.sair();
    setAutenticada(false);
    setEditando(null);
  }

  async function salvarAtividade(dados, id) {
    setSalvando(true);
    try {
      await api.salvarAtividade(dados, id);
      await atualizarDados();
      setEditando(null);
    } finally {
      setSalvando(false);
    }
  }

  async function excluirAtividade(item) {
    if (!window.confirm('Excluir "' + item.titulo + '"? Essa ação não pode ser desfeita.')) return;
    try {
      await api.excluirAtividade(item.id);
      await atualizarDados();
      if (editando?.id === item.id) setEditando(null);
    } catch (falha) {
      setErro(falha.message);
    }
  }

  const quantidadeSesi = atividades.filter((item) => item.categoria === "SESI").length;
  const quantidadeSenai = atividades.filter((item) => item.categoria === "SENAI").length;

  return (
    <>
      <header className="cabecalho">
        <a className="marca" href="#inicio"><span className="marca-simbolo">YS</span><span>Yasmin Silva<small>PORTFÓLIO ESCOLAR</small></span></a>
        <nav className="navegacao"><a href="#sobre">Sobre</a><a href="#atividades">Atividades</a>
          {autenticada ? <button className="botao-nav" onClick={fazerLogout}>Sair do painel</button> : <button className="botao-nav" onClick={() => { setMostrarLogin(true); setErro(""); }}>Administração</button>}
        </nav>
      </header>
      <main>
        <section className="hero" id="inicio">
          <div className="hero-texto"><span className="sobretitulo">APRENDER · CRIAR · EVOLUIR</span>
            <h1>Yasmin <em>Silva</em></h1>
            <p>Um espaço para registrar descobertas, compartilhar projetos e acompanhar minha jornada de aprendizagem.</p>
            <a className="botao-principal link-hero" href="#atividades">Explorar atividades <span>↗</span></a>
          </div>
          <div className="hero-detalhe" aria-hidden="true"><span className="detalhe-linha" /><span className="detalhe-letra">Y.</span><span className="detalhe-legenda">PORTFÓLIO<br/>ACADÊMICO</span></div>
          <span className="hero-numero" aria-hidden="true">01 / 02</span>
        </section>
        <section className="sobre secao" id="sobre">
          <div><span className="sobretitulo">UM POUCO SOBRE MIM</span><h2>Minha trajetória,<br/><em>em construção.</em></h2></div>
          <div className="sobre-texto"><p>Este portfólio reúne atividades e experiências desenvolvidas no SESI e no SENAI. Cada registro representa uma etapa do meu aprendizado, minhas experiências e habilidades em desenvolvimento.</p><p className="texto-auxiliar">As informações pessoais e os registros podem ser atualizados pela administração do portfólio.</p></div>
        </section>
        <section className="secao atividades" id="atividades">
          <div className="cabecalho-secao"><div><span className="sobretitulo">REGISTROS DE APRENDIZAGEM</span><h2>Minhas atividades</h2></div><span className="contador">{atividades.length.toString().padStart(2, "0")} registros</span></div>
          <div className="resumo-categorias"><button className={categoria === "TODAS" ? "resumo ativo" : "resumo"} onClick={() => setCategoria("TODAS")}><strong>{atividades.length}</strong><span>Todas</span></button><button className={categoria === "SESI" ? "resumo ativo" : "resumo"} onClick={() => setCategoria("SESI")}><strong>{quantidadeSesi}</strong><span>SESI</span></button><button className={categoria === "SENAI" ? "resumo ativo" : "resumo"} onClick={() => setCategoria("SENAI")}><strong>{quantidadeSenai}</strong><span>SENAI</span></button></div>
          <div className="filtros"><div className="abas">{["TODAS", "SESI", "SENAI"].map((item) => <button key={item} className={categoria === item ? "aba selecionada" : "aba"} onClick={() => setCategoria(item)}>{item}</button>)}</div><input aria-label="Pesquisar atividades pelo título" className="pesquisa" placeholder="Pesquisar pelo título..." value={pesquisa} onChange={(e) => setPesquisa(e.target.value)} /></div>
          {erro && !mostrarLogin && <p className="mensagem-erro">{erro}</p>}
          {carregando ? <p className="estado-vazio">Carregando atividades...</p> : filtradas.length ? <div className="grade-atividades">{filtradas.map((item) => <CartaoAtividade key={item.id} atividade={item} administrador={autenticada} aoEditar={setEditando} aoExcluir={excluirAtividade}/>)}</div> : <div className="estado-vazio"><span>✳</span><h3>Nenhuma atividade por aqui ainda.</h3><p>Os registros adicionados pela administração aparecerão nesta seção.</p></div>}
        </section>
        {autenticada && <PainelAdmin atividade={editando} aoSalvar={salvarAtividade} aoCancelar={() => setEditando(null)} carregando={salvando} />}
      </main>
      <footer className="rodape"><span>YASMIN SILVA <i>·</i> PORTFÓLIO ESCOLAR</span><a href="#inicio">Voltar ao início ↑</a></footer>
      {mostrarLogin && <div className="fundo-modal" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setMostrarLogin(false); }}>
        <section className="modal-login" role="dialog" aria-modal="true" aria-labelledby="titulo-login">
          <button className="fechar-modal" onClick={() => setMostrarLogin(false)} aria-label="Fechar">×</button>
          <span className="sobretitulo">ACESSO RESTRITO</span><h2 id="titulo-login">Bem-vinda de volta.</h2><p>Entre com as credenciais da administradora para gerenciar as atividades.</p>
          <form onSubmit={fazerLogin}><label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></label><label>Senha<input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required /></label>{erro && <p className="mensagem-erro">{erro}</p>}<button className="botao-principal" type="submit">Entrar no painel</button></form>
        </section>
      </div>}
    </>
  );
}

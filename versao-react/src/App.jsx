import FormularioCep from './componentes/FormularioCep.jsx';
import Resultado from './componentes/Resultado.jsx';
import Historico from './componentes/Historico.jsx';
import { useConsulta } from './hooks/useConsulta.js';
import { useHistorico } from './hooks/useHistorico.js';

export default function App() {
  const { itens, aviso, registrar, limpar } = useHistorico();
  const { valor, consulta, editar, iniciarConsulta } = useConsulta(registrar);

  return (
    <div className="page">
      <header className="header">
        <a className="brand" href="./" aria-label="Consulta CEP, início">
          <span className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
          </span>
          <span>Consulta<span className="brand-accent">CEP</span></span>
        </a>
      </header>
      <main>
        <div className="intro">
          <h1>Consulta de CEP</h1>
          <p>Encontre rua, bairro, cidade e estado a partir de um CEP brasileiro.</p>
        </div>
        <div className="workspace">
          <FormularioCep valor={valor} situacao={consulta.situacao} mensagem={consulta.mensagem}
            aoEditar={editar} aoConsultar={iniciarConsulta} />
          <Resultado endereco={consulta.endereco} carregando={consulta.situacao === 'carregando'} />
        </div>
        <Historico itens={itens} aviso={aviso} aoConsultar={iniciarConsulta} aoLimpar={limpar} />
      </main>
      <footer><span>Consulta CEP · <a href="https://joao-azevedoo.github.io/Meu-site/03-mobile-first/">João Azevedo</a></span></footer>
    </div>
  );
}

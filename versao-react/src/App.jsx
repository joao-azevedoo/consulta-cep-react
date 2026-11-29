import { useState } from 'react';
import { consultarCep, normalizarCep } from '../../cep.js';
import FormularioCep from './componentes/FormularioCep.jsx';
import Resultado from './componentes/Resultado.jsx';

const inicial = { situacao: 'inicial', mensagem: '', endereco: null };

export default function App() {
  const [valor, setValor] = useState('');
  const [consulta, setConsulta] = useState(inicial);

  function iniciarConsulta(entrada) {
    let cep;
    try {
      cep = normalizarCep(entrada);
    } catch (erro) {
      setConsulta({ situacao: 'invalido', mensagem: erro.message, endereco: null });
      return false;
    }
    setConsulta({ situacao: 'carregando', mensagem: 'Consultando as fontes de dados…', endereco: null });
    consultarCep(cep).then(endereco => {
      setValor(endereco.cep);
      setConsulta({ situacao: 'pronto', mensagem: 'Endereço encontrado.', endereco });
    }).catch(erro => setConsulta({ situacao: 'erro', mensagem: erro.message, endereco: null }));
    return true;
  }

  function editar(entrada) {
    setValor(entrada);
    if (consulta.situacao !== 'carregando') setConsulta(inicial);
  }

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
      </main>
      <footer><span>Consulta CEP · <a href="https://joao-azevedoo.github.io/Meu-site/03-mobile-first/">João Azevedo</a></span></footer>
    </div>
  );
}

import { LIMITE_HISTORICO } from '../../../cep.js';

export default function Historico({ itens, aviso, aoConsultar, aoLimpar }) {
  return (
    <section className="history-card" aria-labelledby="titulo-historico">
      <div className="history-heading">
        <div>
          <h2 id="titulo-historico">Consultas recentes</h2>
          <p>Os últimos {LIMITE_HISTORICO} CEPs ficam salvos neste navegador.</p>
        </div>
        {itens.length > 0 && <button className="text-button" type="button" onClick={aoLimpar}>Limpar histórico</button>}
      </div>
      {itens.length === 0 ? <p className="history-empty">Nenhuma consulta salva.</p> : (
        <ul className="history-list">
          {itens.map(item => (
            <li key={item.cep}>
              <button type="button" onClick={() => aoConsultar(item.cep)}
                aria-label={'Consultar novamente ' + item.cep + ', ' + item.cidade + ' - ' + item.uf}>
                <span className="history-cep">{item.cep}</span>
                <span className="history-city">{item.cidade} · {item.uf}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="storage-feedback" role="status">{aviso}</p>
    </section>
  );
}

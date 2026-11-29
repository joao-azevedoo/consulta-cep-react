import CopiarEndereco from './CopiarEndereco.jsx';

function CampoEndereco({ titulo, valor, classe }) {
  return <div className={classe}><dt>{titulo}</dt><dd>{valor || 'Não informado para este CEP'}</dd></div>;
}

export default function Resultado({ endereco, carregando }) {
  return (
    <section className="result-card" aria-labelledby="titulo-resultado" aria-busy={carregando}>
      <div className="result-heading">
        <h2 id="titulo-resultado">Endereço</h2>
        {endereco && <span className="cep-badge">{endereco.cep}</span>}
      </div>
      {endereco ? (
        <div>
          <dl className="address-grid">
            <CampoEndereco titulo="Rua" valor={endereco.rua} classe="address-street" />
            <CampoEndereco titulo="Bairro" valor={endereco.bairro} classe="address-neighborhood" />
            <CampoEndereco titulo="Cidade" valor={endereco.cidade} />
            <CampoEndereco titulo="Estado" valor={endereco.estado === endereco.uf ? endereco.uf : endereco.estado + ' (' + endereco.uf + ')'} />
          </dl>
          <CopiarEndereco key={endereco.cep} endereco={endereco} />
        </div>
      ) : (
        <div className="empty-state">
          <div className="map-art" aria-hidden="true">
            <i className="map-road road-one" /><i className="map-road road-two" /><i className="map-road road-three" />
            <svg viewBox="0 0 48 48"><path d="M37 20c0 10-13 22-13 22S11 30 11 20a13 13 0 1 1 26 0Z" /><circle cx="24" cy="20" r="4.5" /></svg>
          </div>
          <p>{carregando ? 'Buscando o endereço…' : 'O endereço do CEP consultado aparece aqui.'}</p>
        </div>
      )}
    </section>
  );
}

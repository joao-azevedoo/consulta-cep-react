import { useRef } from 'react';

export default function FormularioCep({ valor, situacao, mensagem, aoEditar, aoConsultar }) {
  const campo = useRef(null);
  const carregando = situacao === 'carregando';
  function enviar(evento) {
    evento.preventDefault();
    if (!aoConsultar(valor)) campo.current.focus();
  }

  return (
    <section className="search-card" aria-labelledby="titulo-busca">
      <h2 id="titulo-busca">Buscar endereço</h2>
      <form onSubmit={enviar} noValidate>
        <label htmlFor="cep">CEP</label>
        <input id="cep" name="cep" type="text" inputMode="numeric" autoComplete="postal-code"
          placeholder="00000-000" value={valor} onChange={evento => aoEditar(evento.target.value)}
          ref={campo} aria-invalid={situacao === 'invalido'} aria-describedby="dica mensagem" required />
        <p className="hint" id="dica">Use 8 números, com ou sem hífen.</p>
        <button className="button button-primary" type="submit" disabled={carregando}>
          {carregando ? 'Consultando…' : 'Consultar CEP'}
        </button>
        <p id="mensagem" className="feedback" role="status"
          data-kind={['invalido', 'erro'].includes(situacao) ? 'error' : undefined}>{mensagem}</p>
      </form>
      <div className="source-note">Fontes: <a href="https://viacep.com.br/">ViaCEP</a> e <a href="https://www.ibge.gov.br/">IBGE</a></div>
    </section>
  );
}

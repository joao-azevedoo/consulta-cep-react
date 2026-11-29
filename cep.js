export const CHAVE_HISTORICO = 'consulta-cep-web.historico';
export const LIMITE_HISTORICO = 5;

export { normalizarCep, formatarCep, consultarCep } from './servicos/endereco.js';

export function lerHistorico(armazenamento) {
  const dados = JSON.parse(armazenamento.getItem(CHAVE_HISTORICO) ?? '[]');
  if (!Array.isArray(dados)) throw new Error('Histórico inválido.');

  const vistos = new Set();
  return dados.filter(item => {
    if (!item || typeof item.cep !== 'string' || !/^\d{5}-\d{3}$/.test(item.cep)
        || typeof item.cidade !== 'string' || !item.cidade.trim()
        || typeof item.uf !== 'string' || !/^[A-Z]{2}$/.test(item.uf)
        || vistos.has(item.cep)) return false;
    vistos.add(item.cep);
    return true;
  }).slice(0, LIMITE_HISTORICO).map(({ cep, cidade, uf }) => ({ cep, cidade, uf }));
}

export function adicionarAoHistorico(historico, endereco) {
  const registro = { cep: endereco.cep, cidade: endereco.cidade, uf: endereco.uf };
  return [registro, ...historico.filter(item => item.cep !== endereco.cep)].slice(0, LIMITE_HISTORICO);
}

export function textoDoEndereco(endereco) {
  return [endereco.rua, endereco.bairro, `${endereco.cidade} - ${endereco.uf}`, `CEP ${endereco.cep}`]
    .filter(Boolean).join(', ');
}

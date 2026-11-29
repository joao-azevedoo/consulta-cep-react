export function normalizarCep(valor) {
  const texto = String(valor).trim();
  if (!/^\d{5}-?\d{3}$/.test(texto)) {
    throw new Error('Digite um CEP com 8 números. Exemplo: 01001-000.');
  }
  return texto.replace('-', '');
}

export function formatarCep(cep) {
  const numeros = normalizarCep(cep);
  return `${numeros.slice(0, 5)}-${numeros.slice(5)}`;
}

async function buscarEstados(buscar, sinal) {
  try {
    const resposta = await buscar('https://servicodados.ibge.gov.br/api/v1/localidades/estados', {
      cache: 'force-cache',
      signal: AbortSignal.any([sinal, AbortSignal.timeout(1500)]),
    });
    if (!resposta.ok) return [];
    const estados = await resposta.json();
    return Array.isArray(estados) ? estados : [];
  } catch {
    // O endereço do ViaCEP continua disponível se o catálogo de estados falhar.
    return [];
  }
}

export async function consultarCep(valor, buscar = globalThis.fetch, sinal) {
  const cep = normalizarCep(valor);
  const controle = new AbortController();
  sinal?.throwIfAborted();
  const cancelar = () => controle.abort();
  sinal?.addEventListener('abort', cancelar, { once: true });
  const limite = setTimeout(() => controle.abort(), 10000);

  try {
    const [resposta, estados] = await Promise.all([
      buscar(`https://viacep.com.br/ws/${cep}/json/`, { signal: controle.signal }),
      buscarEstados(buscar, controle.signal),
    ]);
    if (!resposta.ok) throw new Error('SERVICO_INDISPONIVEL');

    const dados = await resposta.json();
    if (dados?.erro === true || dados?.erro === 'true') {
      throw new Error('CEP_NAO_ENCONTRADO');
    }
    if (!dados || typeof dados.localidade !== 'string' || !dados.localidade.trim()
        || typeof dados.uf !== 'string' || !/^[A-Z]{2}$/.test(dados.uf)
        || normalizarCep(dados.cep ?? '') !== cep) {
      throw new Error('RESPOSTA_INVALIDA');
    }

    const nomeViaCep = typeof dados.estado === 'string' ? dados.estado.trim() : '';
    const estadoIbge = estados.find(item => item?.sigla === dados.uf && typeof item.nome === 'string');
    return {
      cep: formatarCep(cep),
      rua: typeof dados.logradouro === 'string' ? dados.logradouro.trim() : '',
      bairro: typeof dados.bairro === 'string' ? dados.bairro.trim() : '',
      cidade: dados.localidade.trim(),
      uf: dados.uf,
      estado: estadoIbge?.nome.trim() || nomeViaCep || dados.uf,
    };
  } catch (erro) {
    if (sinal?.aborted) throw sinal.reason;
    if (erro.message === 'CEP_NAO_ENCONTRADO') {
      throw new Error('CEP não encontrado. Confira os números e tente novamente.');
    }
    if (erro.name === 'AbortError') {
      throw new Error('A consulta demorou mais que o esperado. Tente novamente.');
    }
    throw new Error('Não foi possível consultar o CEP. Verifique sua conexão e tente novamente.');
  } finally {
    clearTimeout(limite);
    sinal?.removeEventListener('abort', cancelar);
  }
}

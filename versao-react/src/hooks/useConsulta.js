import { useEffect, useRef, useState } from 'react';
import { consultarCep, normalizarCep } from '../../../servicos/endereco.js';

const inicial = { situacao: 'inicial', mensagem: '', endereco: null };

export function useConsulta(aoEncontrar) {
  const [valor, setValor] = useState('');
  const [consulta, setConsulta] = useState(inicial);
  const requisicao = useRef(null);

  useEffect(() => () => requisicao.current?.abort(), []);

  function editar(entrada) {
    requisicao.current?.abort();
    setValor(entrada);
    setConsulta(inicial);
  }

  async function buscar(cep, controle) {
    try {
      const endereco = await consultarCep(cep, fetch, controle.signal);
      if (controle.signal.aborted) return;
      setValor(endereco.cep);
      setConsulta({ situacao: 'pronto', mensagem: 'Endereço encontrado.', endereco });
      aoEncontrar(endereco);
    } catch (erro) {
      if (!controle.signal.aborted) setConsulta({ situacao: 'erro', mensagem: erro.message, endereco: null });
    }
  }

  function iniciarConsulta(entrada) {
    requisicao.current?.abort();
    setValor(entrada);
    let cep;
    try {
      cep = normalizarCep(entrada);
    } catch (erro) {
      setConsulta({ situacao: 'invalido', mensagem: erro.message, endereco: null });
      return false;
    }
    const controle = new AbortController();
    requisicao.current = controle;
    setConsulta({ situacao: 'carregando', mensagem: 'Consultando as fontes de dados…', endereco: null });
    buscar(cep, controle);
    return true;
  }

  return { valor, consulta, editar, iniciarConsulta };
}

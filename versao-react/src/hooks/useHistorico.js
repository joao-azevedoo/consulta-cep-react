import { useEffect, useState } from 'react';
import { CHAVE_HISTORICO, adicionarAoHistorico, lerHistorico } from '../../../cep.js';

function carregar() {
  try {
    return { itens: lerHistorico(window.localStorage), salvar: false, aviso: '' };
  } catch {
    return { itens: [], salvar: false, aviso: 'Não foi possível ler o histórico deste navegador.' };
  }
}

export function useHistorico() {
  const [historico, setHistorico] = useState(carregar);
  const [avisoEscrita, setAvisoEscrita] = useState('');

  useEffect(() => {
    if (!historico.salvar) return;
    try {
      window.localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(historico.itens));
      setAvisoEscrita('');
    } catch {
      setAvisoEscrita('O histórico está disponível apenas nesta aba enquanto o armazenamento estiver bloqueado.');
    }
  }, [historico]);

  useEffect(() => {
    function sincronizar(evento) {
      if (evento.storageArea === window.localStorage && (evento.key === CHAVE_HISTORICO || evento.key === null)) {
        setHistorico(carregar());
        setAvisoEscrita('');
      }
    }
    window.addEventListener('storage', sincronizar);
    return () => window.removeEventListener('storage', sincronizar);
  }, []);

  function registrar(endereco) {
    setHistorico(atual => ({ itens: adicionarAoHistorico(atual.itens, endereco), salvar: true, aviso: '' }));
  }

  function limpar() {
    setHistorico({ itens: [], salvar: true, aviso: '' });
  }

  return { itens: historico.itens, aviso: avisoEscrita || historico.aviso, registrar, limpar };
}

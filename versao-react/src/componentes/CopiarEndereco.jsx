import { useEffect, useRef, useState } from 'react';
import { textoDoEndereco } from '../../../cep.js';

export default function CopiarEndereco({ endereco }) {
  const [modo, setModo] = useState('inicial');
  const campo = useRef(null);
  const texto = textoDoEndereco(endereco);

  useEffect(() => {
    if (modo === 'manual') {
      campo.current.focus();
      campo.current.select();
    }
  }, [modo]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setModo('copiado');
    } catch {
      setModo('manual');
    }
  }

  return (
    <>
      <button type="button" onClick={copiar} className="button button-secondary">Copiar endereço</button>
      <p className="copy-feedback" role="status">
        {modo === 'copiado' && 'Endereço copiado!'}
        {modo === 'manual' && 'A cópia automática está indisponível. Copie o texto selecionado.'}
      </p>
      {modo === 'manual' && <div id="manual-copy">
        <label htmlFor="texto-endereco">Endereço para copiar</label>
        <textarea id="texto-endereco" ref={campo} value={texto} readOnly rows={2} />
      </div>}
    </>
  );
}

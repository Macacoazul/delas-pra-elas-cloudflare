/* Brinde: um "desconto" na lista da cliente. Entra com valor negativo e diminui o total e o que falta pagar. */
import React, { useState } from 'react';
import { t, S } from '../estilos.js';
import { brl, parseMoney } from '../util.js';

function SheetBrinde({ cliente, brinde, onClose, onSalvar, onTirar }) {
  const editando = !!brinde;
  const [nome, setNome] = useState(editando ? brinde.peca : '');
  const [valor, setValor] = useState(editando ? String(Math.abs(brinde.valor)).replace('.', ',') : '');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const salvar = async () => {
    if (!nome.trim()) return setErro('Falta o nome do brinde.');
    const v = parseMoney(valor);
    if (v <= 0) return setErro('Falta quanto o brinde desconta.');
    setSalvando(true);
    await onSalvar({ nome: nome.trim(), valor: v });
    setSalvando(false);
  };

  return (
    <div class="painel-fundo-folha" style={S.overlay} onClick={onClose}>
      <div class="painel-folha" style={S.sheet} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={editando ? 'Editar brinde' : 'Dar brinde'}>
        <div style={S.sheetHead}>
          <span style={S.sheetTitle}>{editando ? 'Editar brinde' : `Brinde para ${cliente.nome.split(' ')[0]}`}</span>
          <button style={S.linkBtn} onClick={onClose}>
            Fechar
          </button>
        </div>
        <div style={{ padding: '4px 20px 24px', overflowY: 'auto' }}>
          <label style={S.label} htmlFor="brinde-nome">O que é o brinde</label>
          <input id="brinde-nome" style={S.input} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Lenço de presente" />
          <label style={S.label} htmlFor="brinde-valor">Quanto desconta do total (R$)</label>
          <input id="brinde-valor" style={S.input} inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" />
          <p style={{ ...S.notaPequena, marginTop: 8 }}>
            Aparece na lista dela como desconto{parseMoney(valor) > 0 ? ` de ${brl(parseMoney(valor))}` : ''} e diminui o valor a pagar. Não conta como peça vendida.
          </p>
          {erro && <p style={S.erro}>{erro}</p>}
          <button style={{ ...S.cta, marginTop: 16, opacity: salvando ? 0.6 : 1 }} disabled={salvando} onClick={salvar}>
            {editando ? 'Salvar alterações' : 'Dar brinde'}
          </button>
          {editando && (
            <button style={{ ...S.ctaGhost, color: t.rose }} onClick={onTirar}>
              Tirar o brinde
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export { SheetBrinde };

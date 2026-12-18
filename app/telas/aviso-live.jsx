/*
 * "Estamos ao vivo": a equipe liga quando a live começa e as clientes veem na área delas (Minha central), até na tela de
 * entrada. Desliga ao terminar (ou some sozinho depois de 6 horas).
 */
import React, { useState, useEffect } from 'react';
import { t } from '../estilos.js';

const E = {
  linha: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, margin: '2px 20px 10px', padding: '8px 12px', background: t.surface, border: `1px solid ${t.line}`, borderRadius: 12, fontSize: 13.5, color: t.inkSoft },
  bolinha: (ligada) => ({ display: 'inline-block', width: 8, height: 8, borderRadius: 4, marginRight: 8, background: ligada ? t.red : t.inkFaint, boxShadow: ligada ? `0 0 0 3px ${t.redSoft}` : 'none' }),
  botao: (ligada) => ({ flexShrink: 0, border: ligada ? `1px solid ${t.line}` : 'none', background: ligada ? t.surface : t.rose, color: ligada ? t.ink : '#fff', borderRadius: 9, padding: '7px 11px', fontSize: 13.5, fontFamily: 'inherit', fontWeight: 500 }),
};

export function AvisoDeLive({ onFlash }) {
  const [live, setLive] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const ler = () => {
      if (navigator.onLine === false) return;
      fetch('/api/cliente/live', { credentials: 'same-origin', cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => j && setLive(j))
        .catch(() => {});
    };
    ler();
    const i = setInterval(ler, 60000);
    return () => clearInterval(i);
  }, []);

  const ligada = !!(live && live.aoVivo);
  const mudar = async () => {
    setOcupado(true);
    try {
      const r = await fetch('/api/app/live', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aoVivo: !ligada }) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j) throw new Error((j && j.erro) || 'Não deu para mudar o aviso agora.');
      setLive(j);
      onFlash(j.aoVivo ? 'As clientes veem que você está ao vivo' : 'Aviso de live desligado');
    } catch (e) {
      onFlash(e.message === 'Failed to fetch' ? 'Sem internet: tente de novo.' : e.message);
    }
    setOcupado(false);
  };

  if (!live) return null;
  return (
    <div style={E.linha}>
      <span>
        <span style={E.bolinha(ligada)} />
        {ligada ? 'As clientes estão vendo que você está ao vivo' : 'Aviso de live para as clientes: desligado'}
      </span>
      <button style={{ ...E.botao(ligada), opacity: ocupado ? 0.6 : 1 }} disabled={ocupado} onClick={mudar}>
        {ligada ? 'A live acabou' : 'Estou ao vivo'}
      </button>
    </div>
  );
}

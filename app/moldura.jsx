/*
 * A moldura do painel da loja: no computador, um menu fixo à esquerda (marca, seções, área das clientes, quem está
 * logada); no celular o menu some e cada tela mostra o seu cabeçalho com abas, como antes.
 * O desenho da moldura fica em site/estilo.css (classes .painel-*), porque depende do tamanho da tela.
 *
 * O app da live (/) e a tela de Fretes (/fretes.html) usam a mesma moldura: para quem usa, é um painel só.
 */
import React, { useState, useEffect } from 'react';

const TELA_GRANDE = '(min-width: 960px)';

/** Verdadeiro no computador (o menu da esquerda só existe lá; no celular nem entra na página). */
function useTelaGrande() {
  const consulta = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(TELA_GRANDE) : null;
  const [grande, setGrande] = useState(() => !!(consulta && consulta.matches));
  useEffect(() => {
    if (!consulta) return undefined;
    const ouvir = () => setGrande(consulta.matches);
    consulta.addEventListener('change', ouvir);
    return () => consulta.removeEventListener('change', ouvir);
  }, []);
  return grande;
}

const PETALA = 'M0 -8C-6 -18 -26 -24 -24 -44C-22 -60 -5 -62 0 -50C5 -62 22 -60 24 -44C26 -24 6 -18 0 -8Z';

/** A flor da logo (pétalas em coração), em vetor. */
export function FlorDaMarca({ tamanho = 34 }) {
  return (
    <svg viewBox="-64 -64 128 128" width={tamanho} height={tamanho} aria-hidden="true" class="painel-flor">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} d={PETALA} transform={`rotate(${a})`} />
      ))}
      <circle r="8" class="miolo" />
      <circle r="4" class="centro" />
    </svg>
  );
}

const ICONES = {
  painel: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  pagamentos: 'M3 6h18v12H3zM3 10h18M7 15h4',
  postagens: 'M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  relatorios: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6',
  live: 'M4 6h16M4 12h16M4 18h10',
  farm: 'M8 3h8l4 4-3 3v11H7V10L4 7z',
  calendario: 'M4 6h16v14H4zM4 10h16M9 3v5M15 3v5',
  clientes: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3',
  fretes: 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5 12 12l9-4.5M12 12v9',
  ajustes: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0M8 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0M16 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
  conexoes: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  central: 'M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8zM9 8V6.5a3 3 0 0 1 6 0V8',
  conta: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21a7.5 7.5 0 0 1 15 0',
  sair: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
};

function Icone({ nome }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" class="painel-icone">
      <path d={ICONES[nome]} />
    </svg>
  );
}

/** As seções do painel. `onde`: 'app' (/) ou 'fretes' (/fretes.html); o resto vira link para a outra página. */
export const SECOES = [
  { grupo: '', soDona: true, itens: [{ id: 'painel', nome: 'Painel', icone: 'painel', href: '/fretes.html#painel', pagina: 'fretes' }] },
  { grupo: 'Live', itens: [
    { id: 'hoje', nome: 'Live', icone: 'live', href: '/#live', pagina: 'app' },
    { id: 'farm', nome: 'Farm', icone: 'farm', href: '/#farm', pagina: 'app' },
    { id: 'calendario', nome: 'Calendário', icone: 'calendario', href: '/#calendario', pagina: 'app' },
    { id: 'clientes', nome: 'Clientes', icone: 'clientes', href: '/#clientes', pagina: 'app' },
  ] },
  { grupo: 'Loja', soDona: true, itens: [
    { id: 'pagamentos', nome: 'Pagamentos', icone: 'pagamentos', href: '/fretes.html#pagamentos', pagina: 'fretes' },
    { id: 'fretes', nome: 'Fretes', icone: 'fretes', href: '/fretes.html', pagina: 'fretes' },
    { id: 'postagens', nome: 'Postagens', icone: 'postagens', href: '/fretes.html#postagens', pagina: 'fretes' },
    { id: 'relatorios', nome: 'Relatórios', icone: 'relatorios', href: '/fretes.html#relatorios', pagina: 'fretes' },
  ] },
  { grupo: 'Configurações', soDona: true, itens: [
    { id: 'ajustes', nome: 'Ajustes', icone: 'ajustes', href: '/fretes.html#ajustes', pagina: 'fretes' },
    { id: 'conexoes', nome: 'Conexões', icone: 'conexoes', href: '/fretes.html#conexoes', pagina: 'fretes' },
  ] },
];

/**
 * @param {object} p
 * @param {'app'|'fretes'} p.pagina       em que página estamos
 * @param {string} p.ativo                o id da seção aberta
 * @param {{email:string,papel:string}|null} p.usuario
 * @param {Record<string,number>} [p.avisos]   bolinha com número ao lado da seção (ex.: { fretes: 2 })
 * @param {(id:string)=>void} p.aoNavegar  troca de seção dentro da mesma página
 * @param {()=>void} [p.aoConta]
 */
export function Moldura({ pagina, ativo, usuario, avisos = {}, aoNavegar, aoConta, children }) {
  const dona = usuario && usuario.papel === 'dono';
  const grande = useTelaGrande();
  const clicar = (item) => (e) => {
    if (item.pagina !== pagina || !aoNavegar) return; // outra página: segue o link
    e.preventDefault();
    aoNavegar(item.id);
  };
  return (
    <div class="painel">
      {grande && (
      <aside class="painel-lateral" aria-label="Menu do painel">
        <a class="painel-marca" href="/#live">
          <FlorDaMarca />
          <span>
            Delas para Elas
            <small>brechó &amp; outlet</small>
          </span>
        </a>
        <nav>
          {SECOES.filter((g) => !g.soDona || dona).map((g) => (
            <div key={g.grupo || 'inicio'} class="painel-grupo">
              {g.grupo && <p class="painel-grupo-nome">{g.grupo}</p>}
              {g.itens.map((item) => (
                <a key={item.id} href={item.href} class="painel-item" aria-current={ativo === item.id ? 'page' : undefined} onClick={clicar(item)}>
                  <Icone nome={item.icone} />
                  <span>{item.nome}</span>
                  {avisos[item.id] > 0 && <b class="painel-aviso">{avisos[item.id]}</b>}
                </a>
              ))}
            </div>
          ))}
          <a class="painel-item painel-central" href="/minha-central" target="_blank" rel="noopener">
            <Icone nome="central" />
            <span>Área das clientes</span>
          </a>
        </nav>
        {usuario && (
          <div class="painel-quem">
            <p>
              <strong>{dona ? 'Dona' : 'Equipe'}</strong>
              <span>{usuario.email}</span>
            </p>
            {aoConta ? (
              <button type="button" class="painel-item" onClick={aoConta}>
                <Icone nome="conta" />
                <span>Minha conta</span>
              </button>
            ) : (
              <a class="painel-item" href="/#conta">
                <Icone nome="conta" />
                <span>Minha conta</span>
              </a>
            )}
          </div>
        )}
      </aside>
      )}
      <div class="painel-conteudo">{children}</div>
    </div>
  );
}

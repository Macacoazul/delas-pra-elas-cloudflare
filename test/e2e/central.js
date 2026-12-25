/**
 * Teste de navegador da Minha central (Chromium de verdade, contra o servidor de verdade):
 *
 *   a cliente abre /minha-central → pede o código → digita o código do e-mail → vê a sacolinha (peças das lives como
 *   etiquetas, brinde) → tira uma peça → pede o frete → cai na página do frete com os dados dela já preenchidos →
 *   volta à central e vê o frete em aberto, os pagamentos e o perfil → sai.
 *
 * O e-mail (Resend) e o resto dos serviços são simuladores. A ida e volta do Google não dá para testar no navegador sem
 * o Google de verdade: ela é testada pelo caminho HTTP em test/central.test.js.
 */
import assert from 'node:assert/strict';

import * as Perfis from '../../src/perfis.js';
import { CONFIG_BASE, CPF_CLIENTE, CPF_LOJA, SEGREDO_DE_TESTE } from '../helpers/ambiente.js';
import { ADMIN_SENHA_DE_TESTE } from '../helpers/ecossistema.js';
import { abrirPagina } from './navegador.js';

const ver = (pagina, alvo, ms = 10_000) => pagina.getByText(alvo).first().waitFor({ state: 'visible', timeout: ms });

export async function testarCentral({ navegador, servidor, passo, capturar }) {
  const { eco } = servidor;
  eco.banco.gravar('ajustes/frete', { ...CONFIG_BASE, central: { ativa: true, caixaId: 'm', pesoBaseKg: 0.2, pesoPorPecaKg: 0.3, emailDe: 'Delas pra Elas <acesso@loja.exemplo>', etiquetaAutomatica: false, prazoEnvioDias: 0 } });
  eco.banco.gravar('privado/credenciais', {
    melhorEnvio: { token: eco.mocks.meToken, ambiente: 'sandbox', emailContato: 'contato@exemplo.com' },
    mercadoPago: { accessToken: eco.mocks.mpToken, webhookSecret: eco.mocks.mpSecret },
    resend: { apiKey: eco.mocks.resendChave },
    remetenteDocumento: CPF_LOJA,
  });
  eco.banco.gravar('clientes/cliAna', { nome: 'Ana Paula Ribeiro', whatsapp: '47999990000', preExistente: true, criadaEm: '2026-11-01' });
  await Perfis.salvarPerfil({ db: eco.banco.banco, segredo: SEGREDO_DE_TESTE, now: () => Date.now() }, 'cliAna', {
    email: 'ana@exemplo.com',
    cpf: CPF_CLIENTE,
    endereco: { cep: '01310100', rua: 'Avenida Paulista', numero: '1000', complemento: 'Ap 52', bairro: 'Bela Vista', cidade: 'São Paulo', uf: 'SP' },
  });
  const venda = (id, data, peca, valor, extra = {}) => eco.banco.gravar(`vendas/${id}`, { data, clienteId: 'cliAna', criadaEm: 1, pago: false, peca, valor, codigo: '', ...extra });
  venda('va1', '2026-12-10', 'Vestido midi floral', 89.9, { codigo: 'V12' });
  venda('va2', '2026-12-10', 'Blusa de linho off-white', 54);
  venda('va3', '2026-12-14', 'Estampa caixa d’água - M', 45);
  venda('va4', '2026-12-14', 'Brinde: lenço de seda', -15, { brinde: true, pago: true });
  venda('va5', '2026-11-20', 'Saia jeans', 60, { pago: true });

  const cel = await abrirPagina(navegador);
  cel.problemas.permitir(/status of 401/); // a página pergunta o painel antes de entrar
  const p = cel.pagina;

  await passo('central: abre na tela de entrada (Entrar, Primeiro acesso, Criar conta), sem Google quando ele não está ligado', async () => {
    await p.goto(`${servidor.url}/minha-central`);
    await ver(p, 'Minha central');
    await ver(p, 'E-mail, WhatsApp ou Instagram');
    await ver(p, 'Entre com um código no e-mail');
    assert.equal(await p.getByText('Entrar com o Google').count(), 0);
    await capturar(p, 'central-01-entrada');
  });

  await passo('central: cliente da planilha faz o primeiro acesso com o CPF, cria a senha e entra', async () => {
    await p.getByRole('tab', { name: 'Primeiro acesso' }).click();
    await p.getByLabel('E-mail, WhatsApp ou Instagram').fill('(47) 99999-0000');
    await p.getByLabel(/o seu CPF/).fill(CPF_CLIENTE);
    await p.getByLabel('Senha nova').fill('senha-da-ana-1');
    await p.getByLabel('Repita a senha').fill('senha-da-ana-1');
    await capturar(p, 'central-01b-primeiro-acesso');
    await p.getByRole('button', { name: 'Criar minha senha e entrar' }).click();
    await ver(p, 'Oi, Ana');
  });

  await passo('central: sacolinha mostra as peças por live como etiquetas, o brinde e a conta', async () => {
    await ver(p, 'Live de 10/12');
    await ver(p, 'Live de 14/12');
    await ver(p, 'Vestido midi floral');
    await ver(p, 'Brinde: lenço de seda');
    await ver(p, 'R$ 173,90'); // 89,90 + 54 + 45 − 15
    await ver(p, 'Pagas, na sacolinha');
    await ver(p, 'Saia jeans');
    await capturar(p, 'central-02-sacolinha');
  });

  await passo('central: tirar uma peça muda a conta e o botão', async () => {
    await p.getByText('Blusa de linho off-white').click();
    await ver(p, 'R$ 119,90'); // 89,90 + 45 − 15
    await ver(p, '2 peças a pagar');
  });

  await passo('central: pedir o envio da peça paga leva à página do frete, já com nome, e-mail, CPF e CEP dela', async () => {
    await p.getByRole('button', { name: 'Pedir envio da minha sacolinha' }).click();
    await p.waitForURL(/\/f\/[A-Za-z0-9_-]{32}$/);
    await ver(p, 'Vai no pacote');
    await ver(p, 'Saia jeans');
    await p.waitForFunction(() => document.getElementById('cep') && document.getElementById('cep').value === '01310-100');
    await capturar(p, 'central-03-frete-preenchido');
    await p.getByRole('button', { name: 'Ver opções de frete' }).click();
    await p.locator('.opcao').first().click();
    await p.getByRole('button', { name: /Continuar/ }).click();
    assert.equal(await p.locator('#nome').inputValue(), 'Ana Paula Ribeiro');
    assert.equal(await p.locator('#email').inputValue(), 'ana@exemplo.com');
    assert.equal(await p.locator('#cpf').inputValue(), '111.444.777-35');
    assert.equal(await p.locator('#numero').inputValue(), '1000');
    await capturar(p, 'central-04-dados-preenchidos');
  });

  await passo('central: de volta, o frete aparece em aberto e as abas funcionam (envios, pagamentos, perfil)', async () => {
    await p.goto(`${servidor.url}/minha-central`);
    await ver(p, 'Meu envio');
    await p.getByRole('button', { name: 'Envios' }).click();
    await ver(p, 'Nenhum pacote a caminho agora.');
    await p.getByRole('button', { name: 'Pagamentos' }).click();
    await ver(p, /Peças já pagas/);
    await p.getByRole('button', { name: 'Perfil' }).click();
    await ver(p, 'Endereço de entrega');
    assert.equal(await p.locator('#p-rua').inputValue(), 'Avenida Paulista');
    assert.equal(await p.getByText(CPF_CLIENTE).count(), 0, 'CPF inteiro não aparece');
    await capturar(p, 'central-05-perfil');
  });

  await passo('central: no computador, navegação na lateral', async () => {
    const pc = await abrirPagina(navegador, { celular: false });
    pc.problemas.permitir(/status of 401/);
    const cookies = await cel.contexto.cookies();
    await pc.contexto.addCookies(cookies);
    await pc.pagina.goto(`${servidor.url}/minha-central`);
    await ver(pc.pagina, 'Oi, Ana');
    await capturar(pc.pagina, 'central-06-computador');
    assert.deepEqual(await pc.problemas.lista(), []);
    await pc.contexto.close();
  });

  await passo('central: sair volta para a entrada; entra de novo com e-mail e senha', async () => {
    await p.getByRole('button', { name: 'Perfil' }).click();
    await p.getByRole('button', { name: 'Sair da central' }).click();
    await ver(p, 'E-mail, WhatsApp ou Instagram');
    const r = await cel.contexto.request.get(`${servidor.url}/api/cliente/painel`);
    assert.equal(r.status(), 401);
    await p.getByLabel('E-mail, WhatsApp ou Instagram').fill('ana@exemplo.com');
    await p.getByLabel('Senha').fill('senha-da-ana-1');
    await p.getByRole('button', { name: 'Entrar', exact: true }).click();
    await ver(p, 'Oi, Ana');
  });

  await passo('central: uma pessoa nova cria a conta sozinha e já entra', async () => {
    const nova = await abrirPagina(navegador);
    nova.problemas.permitir(/status of 401/);
    await nova.pagina.goto(`${servidor.url}/minha-central`);
    await nova.pagina.getByRole('tab', { name: 'Criar conta' }).click();
    await nova.pagina.getByLabel('Nome').fill('Bruna Nova');
    await nova.pagina.getByLabel('E-mail').fill('bruna@exemplo.com');
    await nova.pagina.getByLabel('WhatsApp').fill('48988887777');
    await nova.pagina.getByLabel('Senha nova').fill('senha-bruna-1');
    await nova.pagina.getByLabel('Repita a senha').fill('senha-bruna-1');
    await nova.pagina.getByRole('button', { name: 'Criar conta' }).click();
    await ver(nova.pagina, 'Oi, Bruna');
    await ver(nova.pagina, 'Sua sacolinha está vazia por enquanto.');
    assert.deepEqual(await nova.problemas.lista(), []);
    await nova.contexto.close();
  });

  await passo('central: sem erro de JavaScript nem violação da política de segurança', async () => {
    assert.deepEqual(await cel.problemas.lista(), []);
  });
  await cel.contexto.close();

  await passo('painel da loja no computador: menu à esquerda leva à Live, Farm, Fretes, Ajustes e à área das clientes', async () => {
    const pc = await abrirPagina(navegador, { celular: false });
    const r = await pc.contexto.request.post(`${servidor.url}/api/auth/primeiro-acesso`, { data: { email: 'dona@exemplo.com', senha: 'senha da dona 12345', chave: ADMIN_SENHA_DE_TESTE } });
    assert.equal(r.status(), 200);
    const q = pc.pagina;
    await q.goto(`${servidor.url}/`);
    const menu = q.getByRole('complementary', { name: 'Menu do painel' });
    await menu.getByRole('link', { name: 'Farm' }).click();
    await q.getByRole('heading', { name: 'Farm' }).waitFor();
    assert.match(q.url(), /#farm$/);
    await menu.getByRole('link', { name: 'Ajustes' }).click();
    await q.getByRole('dialog', { name: 'Ajustes dos fretes' }).waitFor();
    await capturar(q, 'painel-computador-ajustes');
    assert.equal(await q.getByRole('complementary', { name: 'Menu do painel' }).getByRole('link', { name: 'Área das clientes' }).getAttribute('href'), '/minha-central');
    await q.getByRole('dialog', { name: 'Ajustes dos fretes' }).getByRole('button', { name: 'Fechar' }).click();

    // Pagamentos: quem deve, quanto (com o brinde descontado) e o link de frete aberto
    await menu.getByRole('link', { name: /Pagamentos/ }).click();
    await q.getByRole('heading', { name: 'Pagamentos' }).waitFor();
    await ver(q, 'Ana Paula Ribeiro');
    await ver(q, 'R$ 173,90');
    await ver(q, /Link enviado/);
    await capturar(q, 'painel-computador-pagamentos');

    // Relatórios do mês e Postagens
    await menu.getByRole('link', { name: 'Relatórios' }).click();
    await ver(q, 'Lives do mês');
    await ver(q, 'Quem mais comprou');
    await menu.getByRole('link', { name: /Fretes e postagens/ }).click();
    await ver(q, 'Prontos para embalar');

    // Painel: liga o aviso de live; a cliente vê na tela de entrada da central, sem estar logada
    await menu.getByRole('link', { name: 'Painel' }).click();
    await ver(q, 'Falta pagar');
    await q.getByRole('button', { name: 'Avisar que estou ao vivo' }).click();
    await ver(q, /estamos ao vivo/);
    await capturar(q, 'painel-computador-painel');
    const visita = await abrirPagina(navegador);
    visita.problemas.permitir(/status of 401/);
    await visita.pagina.goto(`${servidor.url}/minha-central`);
    await ver(visita.pagina, 'Estamos ao vivo agora');
    await capturar(visita.pagina, 'central-07-ao-vivo');
    await q.getByRole('button', { name: 'A live acabou' }).click();
    await ver(q, 'Sem aviso de live agora');
    assert.deepEqual(await visita.problemas.lista(), []);
    await visita.contexto.close();

    // Clientes: cadastrar, já preencher os dados de entrega, achar pelo @instagram e apagar
    await menu.getByRole('link', { name: 'Clientes', exact: true }).click();
    await q.getByRole('button', { name: 'Cadastrar cliente' }).click();
    const folha = q.locator('.painel-folha');
    await folha.locator('input').first().fill('Teste Apagar');
    await folha.getByPlaceholder('@usuario').fill('@teste.apagar');
    await folha.getByRole('button', { name: 'Cadastrar', exact: true }).click();
    await ver(q, 'Salvar dados de entrega');
    await folha.getByRole('button', { name: 'Fechar' }).click();
    await q.getByRole('button', { name: 'Todas' }).click();
    await q.getByLabel('Buscar cliente').fill('@teste.ap');
    await q.getByText('Teste Apagar').first().click();
    await folha.getByRole('button', { name: 'Apagar cliente', exact: true }).click();
    await q.getByRole('button', { name: 'Sim, apagar' }).click();
    await ver(q, 'Cliente apagada');
    assert.equal(eco.banco.listar('clientes').some((c) => c.data.nome === 'Teste Apagar'), false);

    // Lista da semana: ligada nos ajustes, aparece no topo de Fretes e postagens com as datas e a lista para impressão
    const cfg = eco.banco.ler('ajustes/frete');
    eco.banco.gravar('ajustes/frete', { ...cfg, central: { ...cfg.central, listaSemanal: true } });
    await q.reload();
    await q.getByRole('complementary', { name: 'Menu do painel' }).getByRole('link', { name: /Fretes e postagens/ }).click();
    await ver(q, 'Lista para impressão');
    await ver(q, 'Divulgação das cotações');
    await q.getByLabel('Nome da lista').fill('Semana do Natal');
    await q.getByRole('button', { name: 'Salvar datas' }).click();
    await ver(q, 'Datas salvas');
    await ver(q, 'Semana do Natal');
    await capturar(q, 'painel-computador-lista-da-semana');
    eco.banco.gravar('ajustes/frete', cfg);

    assert.deepEqual(await pc.problemas.lista(), []);
    await pc.contexto.close();
  });
}

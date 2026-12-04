/* Consulta o WebService público do SGT do CNJ (Sistema de Gestão das Tabelas
   Processuais Unificadas) e grava, em cada classe de cls/classes.json, o que o
   CNJ diz sobre ela: glossário, natureza, dispositivo legal, artigos, sigla e
   como se chamam os polos.
   Rodar pelo GitHub Actions: daqui de dentro não há acesso ao site do CNJ.
   Uso: node fonte/scripts/sgt.mjs explorar | espiar | gravar */
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://sgt.cloud.cnj.jus.br/api/v1/soap';
const WSDL = BASE + '?wsdl';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const modo = (process.argv[2] || 'explorar').toLowerCase();

const dorme = ms => new Promise(r => setTimeout(r, ms));
async function pega(url, opts) {
  let ult;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url, opts);
      if (r.ok) return await r.text();
      ult = new Error('HTTP ' + r.status);
      if (r.status === 429) await dorme(8000 * (i + 1));   // o SGT limita o ritmo
    } catch (e) { ult = e; }
    await dorme(1500 * (i + 1));
  }
  throw ult;
}

const escXml = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
async function soap(ns, op, args) {
  const corpo = Object.entries(args).map(([k, v]) => `<${k}>${escXml(v)}</${k}>`).join('');
  return await pega(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'text/xml; charset=utf-8', SOAPAction: `${ns}#${op}` },
    body: `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ws="${ns}">
<soapenv:Body><ws:${op}>${corpo}</ws:${op}></soapenv:Body></soapenv:Envelope>`
  });
}
const nsDe = async () => (await pega(WSDL)).match(/targetNamespace="([^"]+)"/)[1];

/* ---------- texto: o valor vem escapado duas vezes e com HTML dentro ---------- */
const ENT = { ccedil: 'ç', Ccedil: 'Ç', atilde: 'ã', Atilde: 'Ã', otilde: 'õ', Otilde: 'Õ',
  aacute: 'á', Aacute: 'Á', eacute: 'é', Eacute: 'É', iacute: 'í', Iacute: 'Í',
  oacute: 'ó', Oacute: 'Ó', uacute: 'ú', Uacute: 'Ú', agrave: 'à', Agrave: 'À',
  acirc: 'â', Acirc: 'Â', ecirc: 'ê', Ecirc: 'Ê', ocirc: 'ô', Ocirc: 'Ô',
  ntilde: 'ñ', uuml: 'ü', ordm: 'º', ordf: 'ª', deg: '°', nbsp: ' ',
  hellip: '…', mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’',
  ldquo: '“', rdquo: '”', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };
const ents = s => String(s)
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&([a-zA-Z]+);/g, (m, n) => ENT[n] !== undefined ? ENT[n] : m);
function limpa(v) {
  let t = ents(v);                       // desfaz o escape do XML
  t = t.replace(/<br\s*\/?>|<\/p>|<\/li>/gi, ' ').replace(/<li>/gi, ' · ').replace(/<[^>]+>/g, '');
  t = ents(t);                           // desfaz as entidades HTML de dentro
  return t.replace(/\s+/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();
}
function itens(xml) {
  const o = {};
  for (const m of xml.matchAll(/<item>\s*<key>([\s\S]*?)<\/key>\s*<value>([\s\S]*?)<\/value>\s*<\/item>/g))
    o[limpa(m[1])] = m[2];
  return o;
}

/* ---------- modos ---------- */
async function explorar() {
  const w = await pega(WSDL);
  console.log('WSDL com', w.length, 'bytes · targetNamespace:', w.match(/targetNamespace="([^"]+)"/)[1]);
  console.log('operações:', [...new Set([...w.matchAll(/<(?:wsdl:)?operation name="([^"]+)"/g)].map(m => m[1]))].join(', '));
}
async function espiar() {
  const ns = await nsDe();
  const r = await soap(ns, 'getArrayDetalhesItemPublicoWS', { seqItem: '436', tipoItem: 'C' });
  const o = itens(r);
  console.log('campos:', Object.keys(o).join(', '));
  for (const k of Object.keys(o)) console.log(` ${k}: ${limpa(o[k]).slice(0, 220)}`);
}
/* o glossario do CNJ as vezes traz a lei inteira transcrita: fica enorme e nao
   ajuda quem esta olhando a linha do processo. Guardamos so o que e curto. */
const CAMPOS = { natureza: 'nat', dispositivo_legal: 'lei', artigo: 'art',
  sigla: 'sigla', polo_ativo: 'pa', polo_passivo: 'pp' };
async function gravar() {
  const ns = await nsDe();
  const arq = path.join(RAIZ, 'cls', 'classes.json');
  const L = JSON.parse(fs.readFileSync(arq, 'utf8'));
  let ok = 0, semGloss = 0, erro = 0;
  for (const c of L) {
    for (const d of Object.values(CAMPOS)) delete c[d];
    delete c.gloss;
    if (!c.cnj) continue;
    try {
      const o = itens(await soap(ns, 'getArrayDetalhesItemPublicoWS', { seqItem: String(c.cnj), tipoItem: 'C' }));
      let achou = false;
      for (const [k, d] of Object.entries(CAMPOS)) {
        const t = limpa(o[k] || '');
        if (t && t !== '-') { c[d] = t; achou = true; }
      }
      if (achou) ok++; else semGloss++;
    } catch (e) { erro++; console.log(`  falhou ${c.cnj} ${c.path[c.path.length - 1]}: ${e.message}`); }
    await dorme(260);
  }
  fs.writeFileSync(arq, JSON.stringify(L, null, 1) + '\n');
  console.log(`classes: ${L.length} · com dados: ${ok} · sem: ${semGloss} · falharam: ${erro}`);
  if (ok < L.length / 2) { console.error('::error::veio pouca coisa; conferir a resposta do SGT'); process.exit(1); }
}
await (modo === 'gravar' ? gravar() : modo === 'espiar' ? espiar() : explorar());

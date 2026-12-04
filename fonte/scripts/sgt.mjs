/* Consulta o WebService público do SGT do CNJ (Sistema de Gestão das Tabelas
   Processuais Unificadas) e grava o glossário de cada classe em cls/classes.json.
   Rodar só pelo GitHub Actions: daqui de dentro não há acesso ao site do CNJ.
   Uso: node fonte/scripts/sgt.mjs explorar | node fonte/scripts/sgt.mjs gravar */
import fs from 'node:fs';
import path from 'node:path';

const WSDL = 'https://www.cnj.jus.br/sgt/sgt_ws.php?wsdl';
const ENDPOINT = 'https://www.cnj.jus.br/sgt/sgt_ws.php';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const modo = (process.argv[2] || 'explorar').toLowerCase();

const pega = async (url, opts) => {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, opts);
      if (r.ok) return await r.text();
      if (i === 2) throw new Error(`HTTP ${r.status}`);
    } catch (e) { if (i === 2) throw e; }
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
};

/* ---------- explorar: mostra o que o serviço oferece ---------- */
async function explorar() {
  const w = await pega(WSDL);
  fs.writeFileSync('/tmp/sgt.wsdl', w);
  console.log('WSDL com', w.length, 'bytes');
  const ns = (w.match(/targetNamespace="([^"]+)"/) || [])[1];
  console.log('targetNamespace:', ns);
  const ops = [...w.matchAll(/<(?:wsdl:)?operation name="([^"]+)"/g)].map(m => m[1]);
  console.log('operações:', [...new Set(ops)].join(', '));
  for (const m of w.matchAll(/<(?:wsdl:)?message name="([^"]+)">([\s\S]*?)<\/(?:wsdl:)?message>/g)) {
    const partes = [...m[2].matchAll(/name="([^"]+)" type="[^:]*:([^"]+)"/g)].map(p => `${p[1]}:${p[2]}`);
    if (partes.length) console.log('  ', m[1], '->', partes.join(', '));
  }
  const acts = [...w.matchAll(/soapAction="([^"]*)"/g)].map(m => m[1]).filter(Boolean);
  console.log('soapActions:', [...new Set(acts)].slice(0, 12).join(' | '));
}

/* ---------- chamada SOAP ---------- */
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
async function soap(ns, op, args) {
  const corpo = Object.entries(args).map(([k, v]) => `<${k}>${esc(v)}</${k}>`).join('');
  const env = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ws="${ns}">
<soapenv:Body><ws:${op}>${corpo}</ws:${op}></soapenv:Body></soapenv:Envelope>`;
  return await pega(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'text/xml; charset=utf-8', 'SOAPAction': `${ns}#${op}` },
    body: env
  });
}

/* ---------- gravar: busca o glossário de cada classe ---------- */
async function gravar() {
  const w = await pega(WSDL);
  const ns = (w.match(/targetNamespace="([^"]+)"/) || [])[1] || 'urn:sgt_ws';
  const arq = path.join(RAIZ, 'cls', 'classes.json');
  const L = JSON.parse(fs.readFileSync(arq, 'utf8'));
  const limpa = s => String(s || '').replace(/<[^>]+>/g, '').replace(/&lt;[^&]*&gt;/g, '')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  let achou = 0, erro = 0;
  for (const c of L) {
    if (!c.cnj) continue;
    try {
      const r = await soap(ns, 'getArrayDetalhesItemPublicoWS', { seqItem: c.cnj, tipoItem: 'C' });
      const g = (r.match(/<glossario[^>]*>([\s\S]*?)<\/glossario>/i) || [])[1];
      const t = limpa(g);
      if (t) { c.gloss = t; achou++; } else { delete c.gloss; }
    } catch (e) { erro++; }
    await new Promise(r => setTimeout(r, 120));
  }
  fs.writeFileSync(arq, JSON.stringify(L, null, 1) + '\n');
  console.log(`classes: ${L.length} · com glossário: ${achou} · falharam: ${erro}`);
  if (!achou) { console.error('::error::nenhum glossário veio; conferir o formato da resposta'); process.exit(1); }
}

/* ---------- espiar: uma classe só, com a resposta crua ---------- */
async function espiar() {
  const w = await pega(WSDL);
  const ns = (w.match(/targetNamespace="([^"]+)"/) || [])[1];
  for (const tipo of ['C', 'c', 'classe', 'K']) {
    const r = await soap(ns, 'getArrayDetalhesItemPublicoWS', { seqItem: '436', tipoItem: tipo });
    console.log(`--- tipoItem=${tipo} ---`);
    console.log(r.replace(/></g, '>\n<').slice(0, 2200));
  }
}

await (modo === 'gravar' ? gravar() : modo === 'espiar' ? espiar() : explorar());

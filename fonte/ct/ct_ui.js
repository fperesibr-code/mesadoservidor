(()=>{
const R=/*CTDATA*/[];
const N=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const PRI={'Banco Múltiplo':3,'Banco do Brasil - Banco Múltiplo':4,'Caixa Econômica Federal':4,'Banco Comercial':3,'Banco Múltiplo Cooperativo':3,'Instituição de Pagamento':2,'Cooperativa de crédito':1};
const AL=[[/^nu /,'nubank'],[/^banco do brasil/,'bb'],[/^caixa economica federal/,'cef caixa'],[/^banco c6/,'c6bank'],[/^itau|itau unibanco/,'itau'],[/^banco bradesco/,'bradesco'],[/^banco santander/,'santander'],[/^banco inter/,'inter'],[/^banco do estado do rio grande do sul/,'banrisul'],[/^facebook.*\(whatsapp\)/,'zap meta'],[/^facebook/,'meta'],[/^twitter/,'x']];
const MK=r=>{const[c,n,s,e,x,b,p,m,u,d,t,em,w,oj,pt,nt,tx,src]=r;const nn=N(n);let al='';AL.forEach(([re,a])=>{if(re.test(nn))al+=' '+a});const dom=(em.split('@')[1]||'')+' '+w.replace(/^https?:\/\//,'').replace(/^www\./,'');return{c,n,s,e,x,b,p,m,u,d,t,em,w,oj,pt,nt,tx,src,nn,al:' '+al+' ',h:nn+al+' '+N(dom)+' '+N(oj.map(z=>z[0]).join(' '))+' '+c.replace(/\D/g,'')+' '+N(m)+' '+N(u)+(src.includes('G')?' '+N(s):''),pr:(PRI[s]||0)+(oj.length?1.5:0)+(src==='P'?2:0)}};
const D=R.map(MK);
const CAT=s=>/^(Tecnologia|Telefonia)/i.test(s)?'tec':/^Cooperativa|Cooperativo/i.test(s)?'coop':/^(Banco|Financeira|Instituição de Pagamento|Sociedade|Administradora|Agência de Fomento|Caixa|Companhia Hipotecária|Associação de Poupança|BNDES)/i.test(s)?'fin':'org';
const GCAT=gr=>{const n=N(gr).trim();if(!n||/^orgaos e outros|^outros/.test(n))return'org';if(/^bancos e financeiras/.test(n))return'fin';if(/^cooperativas de credito/.test(n))return'coop';if(/^telefonia e tecnologia/.test(n))return'tec';return'g:'+gr.trim()};
D.forEach(d=>d.cat=d.src.includes('G')?GCAT(d.s):CAT(d.s));
const CURTO=g=>g.replace(/ (?:de|em) Goi[áa]s$/,'').replace(/^Unidades da /,'').replace(/^Unidades do /,'').replace(/^Ag[êe]ncias da /,'').replace(/^Gabinetes de /,'Gab. de ').replace(/^Justi[çc]a, Minist[ée]rio P[úu]blico e Defensoria$/,'Justiça, MP e Defensoria').replace(/^CAPS e Rede de Aten[çc][ãa]o Psicossocial$/,'CAPS').replace(/^Grupos Reflexivos \(viol[êe]ncia dom[ée]stica\)$/,'Grupos Reflexivos').replace(/^PIDs \(Pontos de Inclus[ãa]o Digital\)$/,'PIDs');
const CATS=[['','Todos'],['fin','Bancos e financeiras'],['coop','Cooperativas de crédito'],['tec','Telefonia e tecnologia'],['org','Órgãos e outros']];
let CA='';
const $=i=>document.getElementById(i),q=$('ct_q'),out=$('ct_out'),nEl=$('ct_n');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fone=(d,t)=>{if(!t)return'';const tt=t.length>4?t.slice(0,-4)+'-'+t.slice(-4):t;if(/^(800|8000|300|3000|4020)$/.test(d))return(d.length===3?'0'+d:d)+' '+tt;return(d?'('+d+') ':'')+tt};
const ender=o=>[o.e,o.x,o.b,o.p?'CEP '+o.p:'',o.m&&(o.m+(o.u?'/'+o.u:''))].filter(Boolean).join(', ');
const site=w=>w?(/^https?:/.test(w)?w:'https://'+w):'';
let L=[];
const gEl=$('ct_g'),sEl=$('ct_sel'),mEl=$('ct_mun');
let CM='',MNOME='';
const cnt=c=>D.filter(d=>!c||d.cat===c).length;
// Uma grafia só por município: a planilha pode trazer "ANAPOLIS" onde a base
// tem "Anápolis", e sem juntar as duas o mesmo município aparece duas vezes.
function municipios(){
  const dentro=D.filter(d=>(!CA||d.cat===CA)&&d.u==='GO'&&d.m);
  const c={};
  dentro.forEach(d=>{const k=N(d.m),o=c[k]||(c[k]={n:0,l:d.m});o.n++;
    if(d.m!==d.m.toUpperCase()&&o.l===o.l.toUpperCase())o.l=d.m});
  const L=Object.keys(c).sort((a,b)=>c[a].l.localeCompare(c[b].l,'pt'));
  if(CM&&!c[CM])CM='';
  MNOME=CM&&c[CM]?c[CM].l:'';
  mEl.innerHTML='<option value="">Todos os municípios</option>'+
    L.map(k=>`<option value="${k}"${k===CM?' selected':''}>${c[k].l} (${c[k].n})</option>`).join('');
  mEl.disabled=!L.length;
}
function chips(){const ex=[...new Set(D.map(d=>d.cat).filter(c=>c.startsWith('g:')))].sort((a,b)=>a.localeCompare(b,'pt'));const L2=CATS.slice(0,4).concat(ex.map(c=>[c,CURTO(c.slice(2))]),CATS.slice(4));
const L3=L2.filter(([k])=>k===''||cnt(k));
gEl.innerHTML=L3.map(([k,l])=>`<button type="button" class="chip${k===CA?' on':''}" data-c="${k}">${l} <small>${cnt(k).toLocaleString('pt-BR')}</small></button>`).join('');
sEl.innerHTML=L3.map(([k,l])=>`<option value="${k}"${k===CA?' selected':''}>${l} (${cnt(k).toLocaleString('pt-BR')})</option>`).join('')}
function filtro(k){CA=k;gEl.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.c===CA));sEl.value=CA;municipios();draw()}
chips();municipios();
gEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;filtro(b.dataset.c);q.focus()});
sEl.addEventListener('change',()=>filtro(sEl.value));
mEl.addEventListener('change',()=>{CM=mEl.value;MNOME=mEl.selectedOptions[0].text.replace(/ \(\d+\)$/,'');draw();q.focus()});
function draw(){
  const v=N(q.value).replace(/[.\-\/]/g,m=>m==='/'?' ':'').trim();
  const ws=v.split(/\s+/).filter(w=>w.length>0&&!['de','da','do','e','s.a','sa','ltda'].includes(w));
  const B=D.filter(d=>(!CA||d.cat===CA)&&(!CM||N(d.m)===CM));let M;
  if(!ws.length||v.length<2){
    const teto=CM?400:40, onde=CM?(CA?' neste grupo, em '+MNOME:' em '+MNOME):(CA?' neste grupo':' na base');
    if((!CA&&!CM)||B.length>teto){out.innerHTML='';L=[];nEl.textContent=B.length.toLocaleString('pt-BR')+' instituições'+onde+'. Comece a escrever o nome.';return}
    if(!B.length){out.innerHTML='';L=[];nEl.textContent='Nada'+onde+'.';return}
    M=B.slice().sort((a,b)=>a.nn.localeCompare(b.nn));L=M.slice(0,60);nEl.textContent=M.length+(M.length===1?' instituição':' instituições')+onde+(M.length>60?', mostrando as 60 primeiras':'')+'.';render();return}
  M=B.filter(d=>ws.every(w=>d.h.includes(w)));
  M.forEach(d=>{d.sc=ws.reduce((a,w)=>a+(d.al.includes(' '+w+' ')?7:d.nn.startsWith(w)?6:(new RegExp('(^|[^a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(d.nn)?4:(d.nn.includes(w)?2:0))),0)+d.pr-d.nn.length/80});
  M.sort((a,b)=>b.sc-a.sc);L=M.slice(0,15);
  render0(M);
}
function render0(M){
  nEl.textContent=M.length?(M.length>15?`${M.length} resultados; mostrando os 15 primeiros. Escreva mais para afinar.`:`${M.length} resultado${M.length>1?'s':''}.`):(CA?'Nada neste grupo. Experimente o filtro "Todos".':'Nenhuma instituição encontrada. Confira a grafia ou tente só uma palavra do nome.');
  render();
}
function render(){
  out.innerHTML=L.map((o,i)=>{const f=o.tx||fone(o.d,o.t),st=site(o.w),en=ender(o);
const ojh=o.oj.map(z=>`<a href="mailto:${esc(z[0])}">${esc(z[0])}</a>${z[1]?` <small>(${esc(z[1])})</small>`:''} <button type="button" class="ctc" data-cp="${esc(z[0])}">Copiar</button>`).join('<br>');
const fonte=[o.src.includes('P')?'planilha da Mesa do Servidor':'',o.src.includes('B')?'Banco Central':'',o.src.includes('T')?'Rede de Pesquisa Patrimonial (TST)':'',o.src.includes('G')?'base de Goiás':''].filter(Boolean).join(', ');
return `<div class="cti${o.oj.length?' ctj':''}"><div class="cth"><b>${esc(o.n)}</b><span>${esc(o.s)}${o.c?` · CNPJ${o.c.length<=10?' (raiz)':''} ${esc(o.c)}`:''}</span></div>
<dl class="ctd">${ojh?`<dt>${o.src.includes('G')&&!o.src.includes('P')?'E-mail':'E-mail para ofícios judiciais'}</dt><dd class="ojd">${ojh}</dd>`:''}${o.pt?`<dt>Portal para requisições</dt><dd><a href="${esc(o.pt)}" target="_blank" rel="noopener">${esc(o.pt.replace(/^https?:\/\//,'').replace(/\/.*$/,''))}</a></dd>`:''}${o.em?`<dt>${ojh?'E-mail cadastrado no Banco Central':'E-mail'}</dt><dd><a href="mailto:${esc(o.em)}">${esc(o.em)}</a> <button type="button" class="ctc" data-cp="${esc(o.em)}">Copiar</button></dd>`:''}${f?`<dt>Telefone</dt><dd>${esc(f)}</dd>`:''}${en?`<dt>Endereço${o.src.includes('B')?' da sede':''}</dt><dd>${esc(en)}</dd>`:''}${st?`<dt>Site</dt><dd><a href="${esc(st)}" target="_blank" rel="noopener">${esc(o.w.replace(/^https?:\/\//,''))}</a></dd>`:''}${o.nt?`<dt>Observação</dt><dd>${esc(o.nt)}</dd>`:''}</dl>
<div class="ctf">${en||o.oj.length||o.em?`<button type="button" class="ctc ctall" data-i="${i}">Copiar dados para o ofício</button>`:''}<span>Fonte: ${fonte}</span></div></div>`}).join('');
}
function cp(t,b){const ok=()=>{const o=b.textContent;b.textContent='Copiado';setTimeout(()=>b.textContent=o,1400)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>{});else{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}}
out.addEventListener('click',e=>{const b=e.target.closest('button.ctc');if(!b)return;if(b.dataset.cp){cp(b.dataset.cp,b);return}const o=L[+b.dataset.i];const f=o.tx||fone(o.d,o.t);const ems=o.oj.length?o.oj.map(z=>z[0]).join(' / '):o.em;cp([o.n,o.c?'CNPJ'+(o.c.length<=10?' (raiz)':'')+': '+o.c:'',ender(o),ems?'E-mail: '+ems:'',f?'Telefone: '+f:''].filter(Boolean).join('\n'),b)});

const SHEET=/*CT_SHEET*/"";
function csv(t){const R=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);R.push(row);row=[];f=''}else f+=c}if(f||row.length){row.push(f);R.push(row)}return R}
const dig=s=>(s||'').replace(/\D/g,'');
function fromSheet(txt){
  const T=csv(txt).filter(r=>r.some(x=>x.trim()));if(!T.length)return 0;
  const H=T[0].map(x=>N(x.trim()));const col=n=>H.indexOf(N(n));
  const g=(r,n)=>{const i=col(n);return i<0?'':(r[i]||'').trim()};
  let k=0;
  T.slice(1).forEach(r=>{
    if(N(g(r,'Publicar'))!=='sim')return;const nome=g(r,'Instituição');if(!nome)return;
    const setor=g(r,'Setor ou assunto'),ems=g(r,'E-mail').split(/[\s;,\/]+/).filter(x=>x.includes('@')),cn=g(r,'CNPJ'),cf=g(r,'Conferido em'),ob=g(r,'Observação');
    const oj=ems.map(x=>[x.toLowerCase(),setor]);
    const nota=[ob&&!/[.!?]$/.test(ob)?ob+'.':ob,cf?'Conferido em '+cf+'.':''].filter(Boolean).join(' ');
    const pt=g(r,'Portal');
    const ap=a=>{if(oj.length){a.oj0=a.oj0||a.oj;a.ojp=(a.ojp||[]).concat(oj);const ps=a.ojp.map(z=>z[0]);a.oj=a.ojp.concat(a.oj0.filter(z=>!ps.includes(z[0])));a.h+=' '+N(ems.join(' '))}if(pt)a.pt=pt;if(nota&&!(a.nt||'').includes(nota))a.nt=[a.nt,nota].filter(Boolean).join(' ');if(!a.src.includes('P'))a.src+='P'};
    if(cn.startsWith('@')){const dm=cn.toLowerCase();const al=D.filter(d=>d.src!=='P'&&d.em&&d.em.endsWith(dm));al.forEach(ap);const o=MK(['',nome,g(r,'Grupo'),'','','','','','','','','','',oj,pt,nota,g(r,'Telefone'),'P']);o.cat=GCAT(o.s);D.push(o);k++;return}
    let dc=dig(cn);if(dc)dc=dc.length<=8?dc.padStart(8,'0'):dc.padStart(14,'0');
    // casa por CNPJ (Banco Central) ou, sem CNPJ, pelo nome exato na base de Goiás
    const alvo=(dc&&D.find(d=>d.c&&d.src!=='P'&&dig(d.c).slice(0,8)===dc.slice(0,8)))
             ||D.find(d=>d.src==='G'&&d.nn===N(nome));
    if(alvo){ap(alvo);k++;return}
    const o=MK([dc&&dc.length===14?dc.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,'$1.$2.$3/$4-$5'):cn,nome+(setor?' ('+setor+')':''),g(r,'Grupo')||'Órgão público',g(r,'Endereço'),'','','',g(r,'Município'),g(r,'UF'),'','','','',oj,g(r,'Portal'),nota,g(r,'Telefone'),'P']);
    o.cat=GCAT(o.s);D.push(o);k++;
  });
  return k;
}
if(SHEET&&window.fetch){fetch(SHEET,{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{if(t&&fromSheet(t)){chips();municipios();draw()}}).catch(()=>{})}
q.addEventListener('input',draw);draw();
})();

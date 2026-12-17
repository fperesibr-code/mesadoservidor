// Gerador de ofícios: leitura da decisão e montagem do PDF.
// O PDF é escrito aqui mesmo, sem biblioteca: fontes padrão do PDF (Helvetica,
// sem embutir), texto de verdade (pesquisável e legível por IA) e o brasão em
// PNG indexado de 64 cores. Um ofício de uma página fica perto de 17 KB.
const OFI_D=/*OFIDATA*/{};

/* ---------- texto ---------- */
const OFI_UN=["","um","dois","três","quatro","cinco","seis","sete","oito","nove","dez","onze","doze","treze","quatorze","quinze","dezesseis","dezessete","dezoito","dezenove"];
const OFI_DZ=["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"];
const OFI_CT=["","cento","duzentos","trezentos","quatrocentos","quinhentos","seiscentos","setecentos","oitocentos","novecentos"];
function ofiExtenso(n){n=Math.floor(+n);if(!(n>=0)||n>999)return String(n);if(n===0)return"zero";if(n===100)return"cem";
  const p=[],c=Math.floor(n/100),r=n%100;if(c)p.push(OFI_CT[c]);if(r<20){if(r)p.push(OFI_UN[r])}else{const d=Math.floor(r/10),u=r%10;p.push(u?OFI_DZ[d]+" e "+OFI_UN[u]:OFI_DZ[d])}return p.join(" e ")}
const OFI_MES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
function ofiDataExtenso(d){d=d||new Date();return d.getDate()+(d.getDate()===1?"º":"")+" de "+OFI_MES[d.getMonth()]+" de "+d.getFullYear()}
function ofiSemAcento(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"")}
function ofiAutosCurto(a){const m=String(a||"").match(/\d{7}-\d{2}/);return m?m[0]:String(a||"").trim()}
function ofiDestCurto(dest){
  let d=String(dest||"").trim();const sg=d.match(/\(([A-Za-zÀ-ú0-9\-\/]{2,14})\)\s*$/);
  if(sg)d=sg[1];else{d=d.replace(/^(a|à|ao|aos|às)\s+/i,"");if(d.length>40){d=d.slice(0,40);d=d.slice(0,d.lastIndexOf(" ")>15?d.lastIndexOf(" "):40);d=d.replace(/(\s+(de|da|do|das|dos|e|em|a|o))+$/i,"")}}
  return ofiSemAcento(d).replace(/[\/\\]/g,"-").replace(/[^A-Za-z0-9 .\-]/g,"").replace(/\s+/g," ").trim()}
// dest: um nome ou a lista deles. Dois curtos saem os dois; senão, o primeiro "e mais N"
function ofiNomeArquivo(dest,autos){
  const N=[].concat(dest).map(ofiDestCurto).filter(Boolean),dois=N.join(" e ");
  const d=N.length<2?N[0]||"":N.length===2&&dois.length<=40?dois:N[0]+" e mais "+(N.length-1);
  const a=ofiAutosCurto(autos);return["Oficio",d,a].filter(Boolean).join(" - ")+".pdf"}

/* ---------- leitura da decisão ---------- */
const OFI_ABREV=/(?:\bart|\barts|\bn|\bnº|\bfls?|\binc|\bal|\bp|\bpág|\bSr|\bSra|\bDr|\bDra|\bMin|\brel|\bv|\bcfr|\bex|\bLtda|\bS\.A)$/i;
function ofiFrases(t){ // divide o texto em frases sem cortar em "art." ou "nº"
  const out=[];let ini=0;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(ch==="\n"&&t[i+1]==="\n"){out.push(t.slice(ini,i));ini=i+1;continue}
    if(ch!==".")continue;
    const ant=t.slice(Math.max(ini,i-6),i),dep=t.slice(i+1,i+4);
    if(/^\d/.test(dep)||OFI_ABREV.test(ant))continue;
    if(/^\s*(\n|$)/.test(dep)||/^\s+[A-ZÀ-Ú"“(]/.test(dep)){out.push(t.slice(ini,i+1));ini=i+1}}
  out.push(t.slice(ini));return out.map(s=>s.replace(/\s+/g," ").trim()).filter(Boolean)}
// Formas de ordenar ofício na decisão. "Requisite-se" e "solicite-se" entram porque, dirigidas a órgão, viram ofício.
const OFI_ORDEM=/\b(oficie-se|oficiem-se|oficie|oficiar|(?:expe[çc]a(?:m)?-se|expedir|expe[çc]a|expedi[çc][ãa]o\s+de|encaminhe(?:m)?-se|remeta(?:m)?-se|envie(?:m)?-se)\s+(?:o\s+|os\s+|novo\s+|novos\s+)?of[íi]cios?|requisite(?:m)?-se|solicite(?:m)?-se)\b/i;
function ofiLinhaVal(L,rot){ // "POLO ATIVO<tab> Fulano" no cabeçalho do Projudi
  const re=new RegExp("^"+rot+"\\.?:?\\s+(.+)$","i");for(const l of L){const m=l.match(re);if(m)return m[1].trim()}return""}
function ofiPolo(L,rot){
  // 1) bloco do fim da decisão: rótulo sozinho na linha, partes em seguida (Nome | Endereço: ...)
  let i=L.lastIndexOf(rot);
  if(i>=0){const o=[];for(let j=i+1;j<L.length&&L[j]&&!/^POLO /.test(L[j]);j++){const n=L[j].split("|")[0].trim();if(n)o.push(n)}if(o.length)return o}
  // 2) cabeçalho: rótulo e primeira parte na mesma linha, demais nas linhas de baixo
  i=L.findIndex(l=>new RegExp("^"+rot+"\\s+\\S").test(l));
  if(i>=0){const o=[L[i].slice(rot.length).trim()];
    for(let j=i+1;j<L.length;j++){const l=L[j];if(!l)continue;if(/^(POLO |D ?E ?C ?I ?S ?Ã ?O|DESPACHO|S ?E ?N ?T ?E ?N ?Ç ?A|COM FORÇA|EFIC[ÁA]CIA|VALOR DA CAUSA|ASSUNTO|AUTOS|SERVENTIA|PROCEDIMENTO|CLASSE)/i.test(l)||l.length>90)break;
      // "226, DETERMINO:" e rodape nao sao nome de parte
      if(/^[\d(]/.test(l)||/[:;]/.test(l))break;
      o.push(l)}
    return o.filter(Boolean)}
  return[]}
// serventia do processo: "SERVENTIA" no bloco da decisão, "Serventia" na capa ou a última coluna
// da tabela de Responsáveis. Sai sem o nome da comarca na frente ("Hidrolândia - Vara Cível" -> "Vara Cível").
function ofiServ(L){
  let v=ofiLinhaVal(L,"SERVENTIA");
  if(!v){const i=L.findIndex(l=>/Serventia do Processo\s*$/i.test(l));
    if(i>=0)for(let k=i+1;k<Math.min(L.length,i+6);k++){const c=L[k].split("\t").map(s=>s.trim()).filter(Boolean);if(c.length>=3){v=c[c.length-1];break}}}
  return String(v||"").replace(/^[^-]{2,40}\s-\s(?=(Vara|Juizado|Juízo|Ju[ií]zo|\d))/i,"").trim()}
function ofiExtrai(texto){
  const t=String(texto||"").replace(/\r/g,"").replace(/ /g," ");
  const L=t.split("\n").map(s=>s.trim());
  const r={autos:"",classe:"",ativo:[],passivo:[],magNome:"",magCargo:"",forca:false,ordens:[]};
  const cnj=/\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}/;
  let m=t.match(/AUTOS\s+N[º°.]*\s*:?\s*(\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4})/i)||t.match(/(?:processo|autos)\s+(?:n[º°.]*\s*)?(\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4})/i);
  if(m)r.autos=m[1];else{const top=L.slice(0,20).join("\n").match(cnj);if(top)r.autos=top[0]}
  r.classe=ofiLinhaVal(L,"PROCEDIMENTO")||ofiLinhaVal(L,"CLASSE");
  r.serventia=ofiServ(L);
  if(!r.autos){const n=t.match(/N[úu]mero\s+(?:do\s+)?Processo\s*\n?\s*\[?(\d{7}-\d{2}(?:\.\d{4}\.\d\.\d{2}\.\d{4})?)/i);if(n)r.autos=n[1]}
  r.ativo=ofiPolo(L,"POLO ATIVO");r.passivo=ofiPolo(L,"POLO PASSIVO");
  // valor da causa e, do bloco do fim da decisão ("Nome | Endereço: ..."), endereço e CPF de cada parte (mandados)
  r.valor=(ofiLinhaVal(L,"VALOR DA CAUSA").match(/\d[\d.]*,\d{2}|\d[\d.]*/)||[""])[0];
  r.ends={};["POLO ATIVO","POLO PASSIVO"].forEach(rot=>{const i=L.lastIndexOf(rot);if(i<0)return;
    for(let j=i+1;j<L.length&&L[j]&&!/^POLO /.test(L[j]);j++){const pt=L[j].split("|").map(x=>x.trim()),n=pt[0];if(!n||pt.length<2)continue;
      const o={};pt.slice(1).forEach(x=>{let m=x.match(/^Endere[çc]o:?\s*(.+)$/i);if(m)o.end=m[1].replace(/(,\s*)+(?=,)/g,"").replace(/,\s*,/g,",").replace(/^[,\s]+|[,\s]+$/g,"");
        m=x.match(/^(?:CPF|CNPJ)(?:\/CNPJ)?\s*(?:n[º°.]*)?:?\s*(.+)$/i);if(m)o.cpf=m[1].trim()});
      if(o.end||o.cpf)r.ends[n]=o}});
  for(let i=L.length-1;i>0;i--){const c=L[i].match(/^(Ju[íi]za?|Juiz)\s+(de\s+Direito|Substitut[oa])\b.*$/i);
    if(c){let j=i-1;while(j>0&&!L[j])j--;if(L[j]&&L[j].length<80&&!/[.:;]$/.test(L[j])){r.magNome=L[j];r.magCargo=c[0].replace(/\s+/g," ").trim()}break}}
  r.forca=/for[çc]a\s+de\s+[^.\n]{0,40}of[íi]cio|servir[áa]\s+(?:como|de)\s+[^.\n]{0,30}of[íi]cio/i.test(t);
  const F=ofiFrases(t);
  F.forEach((s,k)=>{
    const om=s.match(OFI_ORDEM);if(!om)return;
    if(/^(Atribuo|Confiro|Esta decisão|A presente)/i.test(s)&&/for[çc]a/i.test(s))return;
    let resto=s.slice(om.index+om[0].length).replace(/^[\s,]*(com urg[êe]ncia|imediatamente|novamente)?[\s,]*/i,"");
    // "requisitem-se informações à SEMAD": o que vem antes do "à" é o objeto do pedido
    let objeto="";
    if(!/^(?:a|ao|aos|à|às|o|os|para\s+o|para\s+a)\s/i.test(resto)){const mo=resto.match(/^([^,;.]{1,90}?)\s+(?=(?:ao|aos|à|às)\s)/i);if(mo){objeto=mo[1].trim();resto=resto.slice(mo[0].length)}}
    resto=resto.replace(/^(?:a|ao|aos|à|às|o|os|para\s+o|para\s+a|ao\(à\))\s+/i,"");
    let corte=resto.search(/,\s|;\s|\s+(?:para|requisitando|solicitando|a fim de|determinando|visando|com o fim|com a finalidade|informando|que|sobre|acerca|a respeito|no prazo|certid[ãa]o|c[óo]pias?|informa[çc][õo]es|documentos?|extratos?|o envio|a remessa)\b/i);
    if(corte<0)corte=resto.replace(/\.$/,"").length;
    let dest=resto.slice(0,corte).trim().replace(/\.$/,"");
    let ped=resto.slice(corte).replace(/^[,;]?\s*/,"").replace(/\s*\.$/,"").replace(/^(requisitando|solicitando|determinando|visando|com o fim de|com a finalidade de)\s+/i,"").trim();
    if(objeto)ped=(objeto+(ped?(/^(sobre|acerca|a respeito|de|do|da|no|na|em|referente)\b/i.test(ped)?" ":", ")+ped:"")).trim();
    if(!dest)return;
    const pz=ped.match(/prazo\s+(?:de\s+|m[áa]ximo\s+de\s+)?(\d+)\s*(?:\([^)]*\)\s*)?(dias|horas)/i)||ped.match(/\bem\s+(\d+)\s*(?:\([^)]*\)\s*)?(dias|horas)/i);
    const dests=dest.split(/\s+e\s+(?=(?:ao|aos|à|às|a)\s)/i).map(d=>d.replace(/^(?:ao|aos|à|às|a)\s+/i,"").trim()).filter(Boolean);
    dests.forEach(d=>r.ordens.push({dest:d,pedido:ped?ped[0].toUpperCase()+ped.slice(1)+".":"",prazo:pz?+pz[1]:0,unidade:pz?pz[2].toLowerCase():"dias"}))});
  return r}

/* ---------- QR code ---------- */
// Codificador próprio, sem biblioteca: modo byte, correção M, versões 1 a 10 (até 213 caracteres).
// Devolve a matriz (true = módulo escuro) ou null se o texto não couber.
function ofiQr(txt){
  const B=[...unescape(encodeURIComponent(txt))].map(c=>c.charCodeAt(0)),EC=[0,10,16,26,18,24,16,18,22,22,26],NB=[0,1,1,1,2,2,4,4,4,5,5];
  const bruto=v=>{let n=(16*v+128)*v+64;if(v>1){const a=Math.floor(v/7)+2;n-=(25*a-10)*a-55;if(v>6)n-=36}return n},dados=v=>Math.floor(bruto(v)/8)-EC[v]*NB[v];
  let v=1;while(v<=10&&4+(v<10?8:16)+B.length*8>dados(v)*8)v++;if(v>10)return null;
  const bits=[],poe=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>>i&1)},cap=dados(v)*8;poe(4,4);poe(B.length,v<10?8:16);B.forEach(b=>poe(b,8));
  poe(0,Math.min(4,cap-bits.length));poe(0,(8-bits.length%8)%8);for(let p=236;bits.length<cap;p^=253)poe(p,8);
  const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));
  // Reed-Solomon em GF(256)
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*285);z^=(y>>>i&1)*x}return z},g=new Array(EC[v]-1).fill(0).concat(1);
  for(let i=0,rt=1;i<EC[v];i++){for(let j=0;j<g.length;j++){g[j]=mul(g[j],rt);if(j+1<g.length)g[j]^=g[j+1]}rt=mul(rt,2)}
  const resto=D=>{const R=new Array(EC[v]).fill(0);D.forEach(b=>{const f=b^R.shift();R.push(0);g.forEach((c,i)=>{R[i]^=mul(c,f)})});return R};
  const tot=Math.floor(bruto(v)/8),curtos=NB[v]-tot%NB[v],lc=Math.floor(tot/NB[v]),bl=[];
  for(let i=0,k=0;i<NB[v];i++){const D=cw.slice(k,k+lc-EC[v]+(i<curtos?0:1));k+=D.length;const E=resto(D);if(i<curtos)D.push(null);bl.push(D.concat(E))}
  const fim=[];for(let i=0;i<bl[0].length;i++)bl.forEach(b=>{if(b[i]!=null)fim.push(b[i])});
  const n=v*4+17,M=Array.from({length:n},()=>new Array(n).fill(false)),F=Array.from({length:n},()=>new Array(n).fill(false));
  const s=(x,y,d)=>{M[y][x]=!!d;F[y][x]=true};
  for(let i=0;i<n;i++){s(6,i,i%2===0);s(i,6,i%2===0)}
  [[3,3],[n-4,3],[3,n-4]].forEach(([cx,cy])=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<n&&y>=0&&y<n)s(x,y,d!==2&&d!==4)}});
  const al=[];if(v>1){const q=Math.floor(v/7)+2,st=Math.ceil((v*4+4)/(q*2-2))*2;for(let i=0,p=n-7;i<q-1;i++,p-=st)al.unshift(p);al.unshift(6)}
  al.forEach((cx,i)=>al.forEach((cy,j)=>{if((!i&&!j)||(!i&&j===al.length-1)||(i===al.length-1&&!j))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)s(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}));
  const fmt=m=>{let d=m,e=d;for(let i=0;i<10;i++)e=(e<<1)^((e>>>9)*1335);const b=(d<<10|e)^21522,t=i=>b>>>i&1; // correção M = 00
    for(let i=0;i<=5;i++)s(8,i,t(i));s(8,7,t(6));s(8,8,t(7));s(7,8,t(8));for(let i=9;i<15;i++)s(14-i,8,t(i));
    for(let i=0;i<8;i++)s(n-1-i,8,t(i));for(let i=8;i<15;i++)s(8,n-15+i,t(i));s(8,n-8,1)};
  fmt(0);if(v>6){let e=v;for(let i=0;i<12;i++)e=(e<<1)^((e>>>11)*7973);const b=v<<12|e;for(let i=0;i<18;i++){const a=n-11+i%3,c=Math.floor(i/3);s(a,c,b>>>i&1);s(c,a,b>>>i&1)}}
  let k=0;for(let dir=n-1;dir>=1;dir-=2){if(dir===6)dir=5;for(let q=0;q<n;q++)for(let j=0;j<2;j++){const x=dir-j,y=((dir+1)&2)===0?n-1-q:q;if(!F[y][x]&&k<fim.length*8){M[y][x]=(fim[k>>>3]>>>(7-(k&7))&1)===1;k++}}}
  const MK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
  const aplica=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&MK[m](x,y)===0)M[y][x]=!M[y][x]};
  const pena=()=>{let p=0,esc=0;const ln=f=>{for(let a=0;a<n;a++){let run=1,t="";for(let b=0;b<n;b++){t+=f(a,b)?1:0;if(b&&f(a,b)===f(a,b-1)){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}
      for(const pt of["10111010000","00001011101"])for(let i=t.indexOf(pt);i>=0;i=t.indexOf(pt,i+1))p+=40}};
    ln((a,b)=>M[a][b]);ln((a,b)=>M[b][a]);for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(M[y][x])esc++;if(x&&y&&M[y][x]===M[y-1][x]&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x-1])p+=3}
    return p+Math.floor(Math.abs(esc*20-n*n*10)/(n*n))*10};
  let best=0,bp=Infinity;for(let m=0;m<8;m++){aplica(m);fmt(m);const p=pena();if(p<bp){bp=p;best=m}aplica(m)}
  aplica(best);fmt(best);return M}
// PNG em preto e branco do QR (para o HTML do Projudi, que guarda imagem em base64): 4 módulos de margem, px por módulo
function ofiQrPng(M,px){const n=(M.length+8)*px,w=Math.ceil(n/8),raw=[];
  for(let y=0;y<n;y++){raw.push(0);const my=Math.floor(y/px)-4;for(let b=0;b<w;b++){let o=0;for(let i=0;i<8;i++){const mx=Math.floor((b*8+i)/px)-4;o=o*2+(M[my]&&M[my][mx]?0:1)}raw.push(o)}}
  const u32=v=>[v>>>24&255,v>>>16&255,v>>>8&255,v&255],crc=a=>{let c=-1;a.forEach(b=>{c^=b;for(let k=0;k<8;k++)c=c&1?c>>>1^0xEDB88320:c>>>1});return(c^-1)>>>0};
  const ck=(t,d)=>{const a=[...t].map(c=>c.charCodeAt(0)).concat(d);return u32(d.length).concat(a,u32(crc(a)))};
  let a=1,b=0;raw.forEach(x=>{a=(a+x)%65521;b=(b+a)%65521});const z=[120,1];
  for(let i=0;i<raw.length;i+=65535){const p=raw.slice(i,i+65535);z.push(i+65535>=raw.length?1:0,p.length&255,p.length>>>8,~p.length&255,~p.length>>>8&255,...p)}
  z.push(...u32((b<<16|a)>>>0));
  const by=[137,80,78,71,13,10,26,10].concat(ck("IHDR",u32(n).concat(u32(n),[1,0,0,0,0])),ck("IDAT",z),ck("IEND",[]));
  let s="";by.forEach(x=>{s+=String.fromCharCode(x)});return{b64:btoa(s),n}}

/* ---------- PDF ---------- */
const OFI_1252={0x20ac:128,0x201a:130,0x192:131,0x201e:132,0x2026:133,0x2020:134,0x2021:135,0x2c6:136,0x2030:137,0x160:138,0x2039:139,0x152:140,0x17d:142,0x2018:145,0x2019:146,0x201c:147,0x201d:148,0x2022:149,0x2013:150,0x2014:151,0x2dc:152,0x2122:153,0x161:154,0x203a:155,0x153:156,0x17e:158,0x178:159};
function ofiWin(s){let o="";for(const ch of String(s)){const c=ch.codePointAt(0);
  if(c===9||c===10)o+=" ";else if(c<128||(c>=160&&c<256))o+=String.fromCharCode(c);else if(OFI_1252[c])o+=String.fromCharCode(OFI_1252[c]);else o+="?"}return o}
function ofiEsc(b){return b.replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)")}
const OFI_MM=72/25.4,OFI_W=210,OFI_H=297;
function ofiLarg(s,f,sz){const w=OFI_D.w[f];let n=0;const b=ofiWin(s);for(let i=0;i<b.length;i++)n+=w[b.charCodeAt(i)]||556;return n*sz/1000/OFI_MM} // em mm
function ofiQuebra(s,f,sz,max){const pal=String(s).split(/\s+/).filter(Boolean).reduce((a,w)=>{const u=a[a.length-1];if(u&&/^\(\d\d\)$/.test(u))a[a.length-1]=u+" "+w;else a.push(w);return a},[]),out=[];let cur="";
  for(const p of pal){const t=cur?cur+" "+p:p;if(!cur||ofiLarg(t,f,sz)<=max)cur=t;else{out.push(cur);cur=p}}if(cur)out.push(cur);return out}

// Motor comum dos expedientes. Todo documento é uma lista de blocos com o mesmo
// visual (ofício, certidão, termo, auto). Margens largas, sem rodapé: o Projudi
// carimba a assinatura no topo, no pé e nas laterais da página.
//   spec = {cab:{comarca,vara,end,contato}, titulo, sub, numeroRef, autos, cidade, data, blocos:[...]}
//   blocos: {t:"quadro", linhas:[[rótulo, valor|[valores], negrito?]]}   quadro cinza (autos, partes, bens)
//           {t:"secao", texto}                     rótulo de seção em maiúsculas
//           {t:"dest", nome, envio, mais:[{nome,envio}]}  destinatário do ofício (mais: os outros, um embaixo do outro)
//           {t:"contatos", rotulo, nome, linhas:[[rótulo, contato]], fin}  destinatário com telefones e e-mails:
//                                                  um por faixa, o contato em negrito e o nome de quem é ao lado
//           {t:"envio", rotulo, texto, itens}       quadro de título escuro: o que quem recebe o documento tem de enviar
//           {t:"canais", rotulo, linhas:[[rótulo, texto, link, link à vista]], qr, leg}  para onde responder: contatos em
//                                                  negrito e clicáveis; à direita, o QR code, que também é um link
//           {t:"rotulo", k, v}                     "Assunto: ..." / "Anexo: ..."
//           {t:"par", texto, negrito?}             parágrafo justificado
//           {t:"destaque", rotulo, texto}          parágrafo com fio à esquerda (providência)
//           {t:"prazo", texto, obs, dir:[rótulo, valor]}  caixa de contorno preto
//           {t:"assin", pessoas:[{nome,cargo,obs,manuscrita}]}  1 ou 2 por linha, lado a lado
//           {t:"espaco", mm}
//           {t:"quebra"}                          começa página nova
//           {t:"titulo2", texto, sub}             título centralizado de página interna (folha de pagamento)
//   spec.d100: aviso do Disque 100 depois da assinatura (art. 2º da Recomendação CNJ nº 111/2021):
//              só em mandado e em documento que sai do processo (ofício, carta, edital)
//   spec.semData: título centralizado, sem cidade e data no alto (auto e termo trazem a data no texto)
// título em caixa alta, sem letras espaçadas: a busca e a leitura por IA acham "ATO ORDINATÓRIO"
function ofiTitEsp(s){return String(s).toUpperCase()}
function docPdf(o,D){return docMonta(docPags(o,D),o)}
// Páginas de um documento (conteúdo de cada página, já com a identificação do alto da 2ª em diante).
function docPags(o,D){
  if(o.estilo==="sf"&&typeof sfPags==="function")return sfPags(o,D); // mandados no padrão Simples e Fácil (mand_cat.js)
  // D: densidade (ver docPdfAjustado). K encolhe os espaços entre blocos; S e LH, o corpo do texto.
  D=D||{S:11,LH:5.2,K:1};const K=D.K;
  const F={n:"F1",b:"F2",i:"F3"},pages=[];let cs="",y=0;
  const X=v=>(v*OFI_MM).toFixed(2),Y=v=>((OFI_H-v)*OFI_MM).toFixed(2);
  const L=25,R=185,W=R-L,CX=(L+R)/2,TOP=32,BOT=266;
  const cor=g=>{const v=(g/255).toFixed(3);cs+=`${v} g ${v} G\n`};
  function txt(s,x,yy,f,sz,al,tw){const w=ofiLarg(s,f,sz);if(al==="c")x-=w/2;else if(al==="r")x-=w;
    cs+=`BT /${F[f]} ${sz} Tf ${tw?tw.toFixed(3):0} Tw ${X(x)} ${Y(yy)} Td (${ofiEsc(ofiWin(s))}) Tj ET\n`}
  function linha(x1,y1,x2,y2,lw){cs+=`${(lw*OFI_MM).toFixed(2)} w ${X(x1)} ${Y(y1)} m ${X(x2)} ${Y(y2)} l S\n`}
  // área clicável: fica como comentário no conteúdo da página, e docMonta a transforma em anotação de link
  function liga(x,yy,w,h,u){cs+=`%LIGA ${X(x)} ${Y(yy+h)} ${X(x+w)} ${Y(yy)} ${String(u).replace(/[^\x21-\x7e]/g,encodeURIComponent)}\n`}
  // quadros de canto reto (sem arredondar: decisão do Franco em 14/12/2026)
  function caixa(x,yy,w,h,lw,fill){cs+=`${(lw*OFI_MM).toFixed(2)} w ${X(x)} ${Y(yy+h)} ${(w*OFI_MM).toFixed(2)} ${(h*OFI_MM).toFixed(2)} re ${fill?"B":"S"}\n`}
  let ctx=""; // item em curso (pauta): se a página virar no meio dele, a nova página diz de quem é a continuação
  function pagina(){if(cs)pages.push(cs);cs="";y=TOP}
  function cabe(h){if(y+h>BOT){pagina();cor(25);if(ctx){cor(95);txt(ctx+" (continuação)",L,y,"b",8.5);y+=6;cor(25)}}}
  // linhas já quebradas, justificadas na largura w (a última fica à esquerda)
  function linhasJ(ls,x,y0,w,sz,lh){ls.forEach((l,i)=>{const n=(l.match(/ /g)||[]).length,sob=w-ofiLarg(l,"n",sz);
    txt(l,x,y0+i*lh,"n",sz,"l",i<ls.length-1&&n&&sob>0?sob*OFI_MM/n:0)})}
  function par(s,{f="n",sz=D.S,lh=D.LH,ind=0,just=true}={}){
    const w=W-ind,ls=ofiQuebra(s,f,sz,w);
    ls.forEach((l,i)=>{cabe(lh);const ult=i===ls.length-1,esp=(l.match(/ /g)||[]).length;
      const tw=just&&!ult&&esp?(w-ofiLarg(l,f,sz))*OFI_MM/esp:0;txt(l,L+ind,y,f,sz,"l",tw);y+=lh});y+=2.6*K}
  const B={
    quadro(b){const lab=34,rows=b.linhas.filter(r=>[].concat(r[1]).some(v=>v)),
        ls=rows.map(r=>[].concat(r[1]).filter(Boolean).flatMap(v=>ofiQuebra(v,r[2]?"b":"n",10,W-lab-8)));
      const h=ls.reduce((a,l)=>a+l.length*4.6+1,0)+4.4;cabe(Math.min(h,40));
      cor(246);cs+="0.667 G\n";caixa(L,y,W,h,.2,true);
      let ry=y+5.6;rows.forEach((r,i)=>{cor(95);txt(r[0],L+4,ry,"b",7.5);cor(25);ls[i].forEach(l=>{txt(l,L+4+lab,ry,r[2]?"b":"n",10);ry+=4.6});ry+=1});
      y+=h+Math.max(6,7.5*K);cor(25)},
    secao(b){cabe(24);cor(25);txt(b.texto.toUpperCase(),CX,y,"b",9,"c");y+=5.4},
    dest(b){const T=[b,...(b.mais||[])];cabe(14);B.secao({texto:T.length>1?"Destinatários":"Destinatário"});
      T.forEach((d,i)=>{if(i){y+=1.6;cabe(10)}ofiQuebra(d.nome,"b",11,W).forEach(l=>{txt(l,L,y,"b",11);y+=4.8});
        if(d.envio){cor(95);ofiQuebra(d.envio,"n",9,W).forEach(l=>{txt(l,L,y-.2,"n",9);y+=4.2});cor(25)}});y+=4*K},
    envio(b){const I=b.itens.map(x=>ofiQuebra(x,"b",10.5,W-18)),tx=ofiQuebra(b.texto,"n",10.5,W-10),hh=8.4,h=tx.length*4.8+I.reduce((a,l)=>a+l.length*4.8+1.4,0)+7.4;cabe(hh+h+2);
      cor(45);cs+="0.176 G\n";caixa(L,y,W,hh,.4,true);cs+="1 g\n";txt(b.rotulo.toUpperCase(),L+5,y+5.6,"b",10);y+=hh;cs+="1 g 0.176 G\n";caixa(L,y,W,h,.4,true);cor(20);let ty=y+6.2;
      tx.forEach(l=>{txt(l,L+5,ty,"n",10.5);ty+=4.8});ty+=1.4;I.forEach((ls,i)=>{txt(i+1+".",L+7,ty,"b",10.5);ls.forEach(l=>{txt(l,L+13,ty,"b",10.5);ty+=4.8});ty+=1.4});y+=h+Math.max(6,7.5*K);cor(25)},
    canais(b){const M=b.qr?ofiQr(b.qr):null,lq=M?27:0,wt=W-8-(M?lq+8:0),lab=26,wv=wt-lab,lt=b.linhas.map(r=>({k:r[0],v:ofiQuebra(r[1],"b",11.5,wv),u:r[2],m:r[3]})),lg=M&&b.leg?ofiQuebra(b.leg,"n",8.5,wt):[];
      const ht=7.4+lt.reduce((a,r)=>a+r.v.length*5+(r.m?4.4:0)+3,0)+lg.length*3.8+(lg.length?1.6:0),h=Math.max(ht,M?lq+5:0);cabe(h+2);
      cor(246);cs+="0.667 G\n";caixa(L,y,W,h,.2,true);let ty=y+7.2;cor(85);txt(b.rotulo.toUpperCase(),L+4,y+5,"b",7.5);ty+=4.6;
      lt.forEach(r=>{cor(95);txt(r.k,L+4,ty,"b",7.5);cor(20);r.v.forEach((l,i)=>{txt(l,L+4+lab,ty+i*5,"b",11.5);if(r.u)liga(L+4+lab,ty+i*5-4,ofiLarg(l,"b",11.5),5.2,r.u)});ty+=(r.v.length-1)*5;
        if(r.m){ty+=4.4;cs+="0.07 0.32 0.70 rg\n";txt(r.m,L+4+lab,ty,"n",9);liga(L+4+lab,ty-3,ofiLarg(r.m,"n",9),3.8,r.u)}ty+=8});
      if(lg.length){ty-=2.4;cor(85);lg.forEach(l=>{txt(l,L+4,ty,"n",8.5);ty+=3.8})}
      if(M){const x0=R-lq-2.5,y0=y+(h-lq)/2,m=lq/(M.length+6),c=v=>(v*OFI_MM).toFixed(3);cs+=`1 g ${X(x0)} ${Y(y0+lq)} ${c(lq)} ${c(lq)} re f\n0 g\n`;
        M.forEach((ln,i)=>{for(let j=0;j<ln.length;j++){if(!ln[j])continue;let k=j;while(k<ln.length&&ln[k])k++;cs+=`${c(x0+(j+3)*m)} ${((OFI_H-y0-(i+4)*m)*OFI_MM).toFixed(3)} ${c((k-j)*m)} ${c(m)} re\n`;j=k}});cs+="f\n";liga(x0,y0,lq,lq,b.qr)}
      cor(25);y+=h+Math.max(6,7.5*K)},
    // lista numerada compacta, com a frase de abertura; não se divide entre páginas
    lista(b){const I=b.itens.map(x=>ofiQuebra(x,"n",D.S,W-12)),lh=D.LH;cabe(Math.min(120,(I.reduce((a,l)=>a+l.length,0)+1)*lh+I.length*1.2+3));cor(25);txt(b.texto,L,y,"n",D.S);y+=lh+1.2;
      I.forEach((ls,i)=>{txt(i+1+".",L+4,y,"n",D.S);linhasJ(ls,L+12,y,W-12,D.S,lh);y+=ls.length*lh+1.2});y+=2.6*K},
    junto(b){cabe(b.mm+(b.mk||0)*K)},                       // o que vem a seguir, até b.mm, não se separa
    contatos(b){const lab=40,cx=L+4+lab,wr=W-lab-8,nl=ofiQuebra(b.nome,"b",11,W-8),fin=b.fin?ofiQuebra(b.fin,"n",10,wr):[];
      // coluna do contato: a do maior que deixa o nome ao lado; e-mail mais comprido leva o nome embaixo (e só encolhe se passar da linha)
      const lim=wr-5-Math.min(55,ofiLarg(b.nome,"n",9)+1),lg=b.linhas.map(r=>ofiLarg(r[1],"b",10.5)),cw=Math.max(40,...lg.filter(v=>v<=lim)),wn=wr-cw-5;
      const rows=b.linhas.map((r,i)=>{const emb=lg[i]>lim;return{k:r[0],v:r[1],emb,sz:Math.min(10.5,10.5*wr/lg[i]),n:ofiQuebra(b.nome,"n",9,emb?wr:wn)}});
      const hh=5.6+nl.length*4.8+2.4,hr=r=>r.emb?r.n.length*4+7.6+1.8*K:Math.max(7.4+1.8*K,r.n.length*4+3.4+1.8*K),hf=fin.length?fin.length*4.6+5:0;
      cabe(Math.min(hh+rows.reduce((a,r)=>a+hr(r),0)+hf,BOT-TOP));
      cor(232);cs+="0.667 G\n";caixa(L,y,W,hh,.2,true);cor(85);txt(b.rotulo.toUpperCase(),L+4,y+4.8,"b",7.5);cor(20);nl.forEach((l,i)=>txt(l,L+4,y+9.8+i*4.8,"b",11));y+=hh;
      const faixa=(h,g)=>{cabe(h);cor(g);cs+="0.667 G\n";caixa(L,y,W,h,.2,true)};
      rows.forEach((r,i)=>{const h=hr(r);faixa(h,i%2?255:246);const b0=r.emb?y+4.6+.9*K:y+h/2+1.3;cor(95);txt(r.k,L+4,b0,"b",7.5);cor(20);txt(r.v,cx,b0,"b",r.sz);
        cor(60);r.n.forEach((l,j)=>r.emb?txt(l,cx,b0+4.4+j*4,"n",9):txt(l,cx+cw+5,b0-(r.n.length-1)*2+j*4,"n",9));y+=h});
      if(fin.length){faixa(hf,rows.length%2?255:246);cor(95);txt("Finalidade",L+4,y+5.6,"b",7.5);cor(25);linhasJ(fin,cx,y+5.6,wr,10,4.6);y+=hf}
      cor(25);y+=Math.max(6,7.5*K)},
    rotulo(b){const sz=b.sz||10.5,w=ofiLarg(b.k+" ","b",sz);cabe(b.junto||6);txt(b.k,L,y,"b",sz);
      ofiQuebra(b.v,"n",sz,W-w).forEach((l,i,A)=>{cabe(5);linhasJ(i<A.length-1?[l,""]:[l],L+w,y,W-w,sz,0);y+=4.8});y+=3.4*K},
    par(b){par(b.texto,{f:b.negrito?"b":"n"})},
    nota(b){cor(95);par(b.texto,{sz:8.5,lh:3.9});y-=1.2*K;cor(25)},
    // parágrafo numerado (termo de audiência): número à esquerda, texto recuado e justificado
    npar(b){cabe(D.LH*2);txt(b.n+".",L,y,"n",D.S);par(b.texto,{ind:9})},
    destaque(b){cabe(14);if(b.rotulo){cor(95);txt(b.rotulo.toUpperCase(),L+5,y,"b",7.5);y+=4.6}else y-=1.5;cor(25);
      const y0=y-(b.rotulo?8.2:4.6),pg0=pages.length;par(b.texto,{ind:5});if(pages.length===pg0)linha(L+.6,y0,L+.6,y-2.6*K-2.8,.8);y+=1.5*K},
    // prazo: faixa entre dois fios finos, com ícones vetoriais discretos (relógio e envelope)
    // prazo: faixa entre dois fios finos; à direita, depois de um fio vertical, o canal para resposta. Sem ícones.
    prazo(b){cabe(b.junto||18);const top=y-3.5,temR=b.dir&&[].concat(b.dir[1]).filter(Boolean).length;
      // o canal pode ter mais de uma linha (e-mail ou malote, unidade): a faixa cresce junto
      const ld=temR?[].concat(b.dir[1]).filter(Boolean).flatMap(v=>ofiQuebra(v,"n",10,66)):[],h=15+Math.max(0,ld.length-1)*4.4;
      const xR=temR?R-Math.max(...ld.map(l=>ofiLarg(l,"n",10)),ofiLarg(b.dir[0],"b",7.5)):R;
      cs+="0.62 G\n";linha(L,top,R,top,.25);linha(L,top+h,R,top+h,.25);if(temR)linha(xR-7,top+3,xR-7,top+h-3,.25);
      cor(95);txt(b.rotulo||"PRAZO PARA RESPOSTA",L,top+5.4,"b",7.5);cor(20);
      txt(b.texto,L,top+11,"b",12.5);cor(95);txt(b.obs||"",L+2+ofiLarg(b.texto,"b",12.5),top+11,"n",9);
      if(temR){cor(95);txt(b.dir[0],xR,top+5.4,"b",7.5);cor(20);ld.forEach((l,i)=>txt(l,xR,top+11+i*4.4,"n",10))}
      cor(25);y=top+h+7*K},
    assin(b){y+=6*K;for(let i=0;i<b.pessoas.length;i+=2){const par2=b.pessoas.slice(i,i+2),col=par2.length===2?W/2:W;
      cabe(b.pessoas.some(p=>p.manuscrita)?26:18);let yy=y;
      par2.forEach((p,j)=>{const cx=par2.length===2?L+col*j+col/2:CX;let ly=yy+(!p.manuscrita&&par2.some(q=>q.manuscrita)?9:0); // nomes na mesma linha
        if(p.manuscrita){ly+=9;cor(25);linha(cx-30,ly-4.2,cx+30,ly-4.2,.25)}
        cor(25);txt(p.nome,cx,ly,"b",11,"c");ly+=4.8;txt(p.cargo,cx,ly,"n",10,"c");ly+=4.4;
        cor(95);txt(p.obs||(p.manuscrita?"Assinatura manuscrita ou eletrônica":"Assinado eletronicamente"),cx,ly,"i",8.5,"c")});
      y=yy+(par2.some(p=>p.manuscrita)?9:0)+14}cor(25)},
    espaco(b){y+=b.mm},
    quebra(){pagina();cor(25)},                 // nova página (folha de pagamento, anexo)
    // cartão (pauta): faixa cinza com o essencial numa linha e, embaixo, linhas rótulo/valor numa moldura só.
    // Valor: texto (principal, preto), {s} (complemento, menor e cinza, linha própria) ou {t,d} (principal com
    // detalhe cinza entre parênteses na mesma linha). Linhas do mesmo item juntas; itens separados por um respiro
    // maior; margens internas iguais em cima e embaixo. Vira a página entre itens; a moldura fecha em cada página.
    cartao(b){const dn=!!b.denso,lab=35,pad=4,cw=W-lab-pad*2,SP=10,SS=8.5,LP=dn?4.1:4.3,LS=dn?3.5:3.7,GAP=dn?1.6:3.2,PT=dn?4.9:5.5,PB=dn?2.6:3.6; // denso: termo de audiência // três tamanhos só: 10, 8,5 e 7,5 (rótulos)
      const lin=v=>{const o=[];[].concat(v).filter(x=>x!=null&&x!=="").forEach(it=>{
        if(it.sp){o.push({l:"",sz:SP,lh:it.sp,g:25,sp:1});return} // respiro entre grupos (sp mm a mais antes da próxima linha)
        if(typeof it==="string"||it.q){const f=it.q?"i":"n",ls=ofiQuebra(it.q||it,f,SP,cw);ls.forEach((l,k)=>o.push({l,sz:SP,lh:LP,g:25,f,j:k<ls.length-1}));return}
        if(it.s){ofiQuebra(it.s,"n",SS,cw).forEach(l=>o.push({l,sz:SS,lh:LS,g:95}));return}
        const ls=ofiQuebra(it.t,"n",SP,cw),d=it.d?"("+it.d+")":"";
        ls.forEach((l,k)=>{const r={l,sz:SP,lh:LP,g:25};if(k===ls.length-1&&d){const wl=ofiLarg(l,"n",SP)+1.6;if(wl+ofiLarg(d,"n",SS)<=cw){r.d=d;r.dx=wl}}o.push(r)});
        if(d&&!o[o.length-1].d)ofiQuebra(d,"n",SS,cw).forEach(l=>o.push({l,sz:SS,lh:LS,g:95}))});return o};
      const rows=b.linhas.map(r=>[r[0],lin(r[1]),r[2]]).filter(r=>r[1].length); // r[2]: rótulo em preto (decisão, sentença)
      const hr=(r,last)=>r[1].slice(1).reduce((a,x)=>a+x.lh,0)+(last?0:r[1][r[1].length-1].lh+GAP-LP);
      const semF=!b.forte&&!b.titulo,hh=semF?0:(dn?7.6:9),total=hh+PT+rows.reduce((a,r,k)=>a+hr(r,k===rows.length-1),0)+PB+1;
      ctx="";cabe(Math.min(total,hh+PT+(rows[0]?hr(rows[0],rows.length===1):0)+PB+4));if(!b.parte&&total<=BOT-TOP&&y+total>BOT)cabe(total);ctx=b.cont||""; // parte: pode dividir entre páginas (termo)
      let y0=y;const fecha=()=>{cs+="0.667 G\n";caixa(L,y0,W,y-y0,.2,false);cor(25)};
      if(!semF){cor(232);cs+="0.667 G\n";caixa(L,y,W,hh,.2,true);cor(20);
      const fy=dn?5.3:6;txt(b.forte,L+pad,y+fy,"b",10);const x1=L+pad+ofiLarg(b.forte,"b",10)+3.5;
      const dir=b.dir||"",wd=dir?ofiLarg(dir,"n",8.5):0,tmax=R-pad-wd-6-x1;let tt=b.titulo||"";while(tt&&ofiLarg(tt,"b",10)>tmax)tt=tt.slice(0,-2)+"…";
      txt(tt,x1,y+fy,"n",10);if(dir){cor(95);txt(dir,R-pad,y+fy,"n",8.5,"r")}}cor(25);
      let by=y+hh+PT;  // linha de base da primeira linha
      rows.forEach((r,k)=>{const last=k===rows.length-1,h=r[1].slice(1).reduce((a,x)=>a+x.lh,0);
        if(by+h+PB>BOT){y=by-PT+1;fecha();pagina();cor(25);if(ctx){cor(95);txt(ctx+" (continuação)",L,y,"b",8.5);y+=6;cor(25)}y0=y;by=y+PT}
        cor(r[2]?20:95);txt(r[0].toUpperCase(),L+pad,by,"b",7.5);
        let ly=by;r[1].forEach((x,n)=>{if(n)ly+=x.lh;if(x.sp)return;cor(x.g);const esp=x.j?(x.l.match(/ /g)||[]).length:0;txt(x.l,L+pad+lab,ly,x.f||"n",x.sz,"l",esp?(cw-ofiLarg(x.l,x.f||"n",x.sz))*OFI_MM/esp:0);if(x.d){cor(95);txt(x.d,L+pad+lab+x.dx,ly,"n",SS)}});
        by=ly+(last?0:r[1][r[1].length-1].lh+GAP)});
      y=by+PB;fecha();cor(25);ctx="";y+=(dn?3.6:5.5)*K},
    // cabeçalho de grupo: rótulo em maiúsculas à esquerda e fio fino até a margem (termo)
    grupo(b){cabe(16);y+=3*K;cor(95);txt(b.texto.toUpperCase(),L,y,"b",7.5);cs+="0.75 G\n";linha(L,y+1.8,R,y+1.8,.2);cor(25);y+=7;ctx=b.cont||""},
    // linha de registro sem moldura: rótulo à esquerda e valor ao lado; com cheio, o rótulo fica em cima e o texto ocupa a largura toda
    reg(b){const lab=35,cw=W-lab,SP=10,SS=8.5,LP=4.3,LS=3.8;
      if(b.cheio){cabe(14);cor(95);txt(b.k.toUpperCase(),L,y,"b",7.5);if(b.sub){txt(b.sub,L+ofiLarg(b.k.toUpperCase(),"b",7.5)+2.5,y,"n",8.5)}cor(25);y+=4.8;
        String(b.texto||"").split(/\n\s*\n|\n/).map(v=>v.trim()).filter(Boolean).forEach((v,i,A)=>{par(v,{sz:SP,lh:LP});y-=i<A.length-1?1.2*K:0});y+=.6*K;return}
      const o=[];[].concat(b.v).filter(x=>x!=null&&x!=="").forEach(it=>{
        if(typeof it==="string")ofiQuebra(it,"n",SP,cw).forEach(l=>o.push({l,sz:SP,lh:LP,g:25}));
        else if(it.s)ofiQuebra(it.s,"n",SS,cw).forEach(l=>o.push({l,sz:SS,lh:LS,g:95}));
        else{const ls=ofiQuebra(it.t,"n",SP,cw),d=it.d?"("+it.d+")":"";ls.forEach((l,k)=>{const r={l,sz:SP,lh:LP,g:25};if(k===ls.length-1&&d){const wl=ofiLarg(l,"n",SP)+1.6;if(wl+ofiLarg(d,"n",SS)<=cw){r.d=d;r.dx=wl}}o.push(r)});if(d&&!o[o.length-1].d)ofiQuebra(d,"n",SS,cw).forEach(l=>o.push({l,sz:SS,lh:LS,g:95}))}});
      if(!o.length)return;const h=o.slice(1).reduce((a,x)=>a+x.lh,0)+LP;cabe(Math.min(h+3,40));
      cor(95);txt(b.k.toUpperCase(),L,y,"b",7.5);let ly=y;o.forEach((x,n)=>{if(n){ly+=x.lh;if(ly>BOT){pagina();cor(25);if(ctx){cor(95);txt(ctx+" (continuação)",L,y,"b",8.5);y+=6}ly=y}}cor(x.g);txt(x.l,L+lab,ly,"n",x.sz);if(x.d){cor(95);txt(x.d,L+lab+x.dx,ly,"n",SS)}});
      cor(25);y=ly+LP+2.2*K},
    // rótulo pequeno de subseção, à esquerda (pauta)
    sub(b){cabe(b.junto||12);y+=1.5*K;cor(95);txt(b.texto.toUpperCase(),L,y,"b",7.5);y+=4.4;cor(25)},
    // cabeçalho de item (pauta: hora em destaque e dados ao lado), com fio fino acima a partir do segundo
    item(b){ctx="";cabe(b.junto||60);ctx=b.cont||"";if(b.fio){cs+="0.75 G\n";linha(L,y-2,R,y-2,.2);y+=5*K}cor(20);txt(b.forte,L,y+1,"b",14);
      if(b.resto){cor(85);const x=L+ofiLarg(b.forte,"b",14)+4;ofiQuebra(b.resto,"n",9.5,R-x).forEach((l,i)=>{txt(l,x,y+1+i*4.2,"n",9.5)})}cor(25);y+=8},
    // tabela simples: cabeçalho em versalete cinza, fios finos entre linhas; repete o cabeçalho se a página virar
    tabela(b){const ws=b.larg,tot=ws.reduce((a,v)=>a+v,0),cw=ws.map(v=>W*v/tot),sz=b.sz||9.5,lh=4.3,pad=1.6;
      const cab=()=>{cabe(12);cor(95);let x=L;b.cols.forEach((c,i)=>{txt(String(c).toUpperCase(),x+pad,y,"b",7);x+=cw[i]});
        cs+="0.35 G\n";linha(L,y+1.6,R,y+1.6,.3);y+=5.6;cor(25)};
      cab();b.linhas.forEach(r=>{const cel=r.map((v,i)=>[].concat(v).filter(x=>x!=null&&x!=="").flatMap(t=>ofiQuebra(String(t),i===0&&b.neg0?"b":"n",sz,cw[i]-pad*2)));
        const h=Math.max(1,...cel.map(c=>c.length))*lh+1.4,pg0=pages.length;cabe(h);if(pages.length!==pg0)cab();
        let x=L;cel.forEach((c,i)=>{c.forEach((t,j)=>txt(t,x+pad,y+j*lh,i===0&&b.neg0?"b":"n",sz));x+=cw[i]});
        cs+="0.8 G\n";linha(L,y+h-lh+.6,R,y+h-lh+.6,.15);y+=h});y+=3*K;cor(25)},
    titulo2(b){cabe(20);txt(b.texto,CX,y,"b",13,"c");y+=5;if(b.sub){cor(95);ofiQuebra(b.sub,"i",9,W).forEach(l=>{txt(l,CX,y,"i",9,"c");y+=4});cor(25)}y+=4}};

  // cabeçalho (só na primeira página, como no padrão ofício)
  // como no modelo do Projudi: brasão à esquerda, texto alinhado à esquerda ao lado dele, o conjunto centralizado
  const im=OFI_D.img;{const bw=15,bh=bw*im.h/im.w,gap=4,TW=W-bw-gap;
   const T=[["PODER JUDICIÁRIO","b",10,4.4],["TRIBUNAL DE JUSTIÇA DO ESTADO DE GOIÁS","b",10,4.4]];
   ofiQuebra([o.cab.comarca,o.cab.vara].filter(Boolean).join(" - "),"n",9.5,TW).forEach(l=>T.push([l,"n",9.5,4.2]));
   [o.cab.end,o.cab.contato].filter(Boolean).forEach(s=>ofiQuebra(s,"n",7.5,TW).forEach(l=>T.push([l,"n",7.5,3.3,1])));
   const tw=Math.min(TW,Math.max(...T.map(r=>ofiLarg(r[0],r[1],r[2])))),th=T.reduce((s,r)=>s+r[3],0),x0=CX-(bw+gap+tw)/2,top=20,hh=Math.max(bh,th);
   cs+=`q ${(bw*OFI_MM).toFixed(2)} 0 0 ${(bh*OFI_MM).toFixed(2)} ${X(x0)} ${Y(top+(hh-bh)/2+bh)} cm /Im1 Do Q\n`;
   y=top+(hh-th)/2+3.4;T.forEach(r=>{cor(r[4]?95:25);txt(r[0],x0+bw+gap,y,r[1],r[2]);y+=r[3]});y=top+hh+2.5}
  // sem fios (o Projudi desloca as linhas do HTML quando o juiz assina): o título fica numa faixa cinza
  // que é a primeira linha do quadro do processo, igual no PDF e no HTML
  y+=Math.max(5,7*K);cor(25);
  let corpo=o.blocos.slice();
  if(!o.semData){txt(o.cidade+", "+o.data+".",R,y,"n",10,"r");y+=Math.max(4,5*K)} // ofício: cidade e data no alto
  {const tl=ofiQuebra(ofiTitEsp(o.titulo),"b",12,W-8),sl=o.sub?ofiQuebra(o.sub,"i",9,W-8):[];
   const hb=3.2+tl.length*5.2+sl.length*4+1.6;cabe(hb+20);
   cor(232);cs+="0.667 G\n";caixa(L,y,W,hb,.2,true);cor(20);
   let ty=y+6.2;tl.forEach(l=>{txt(l,CX,ty,"b",12,"c");ty+=5.2});cor(85);sl.forEach(l=>{txt(l,CX,ty-.6,"i",9,"c");ty+=4});cor(25);
   y+=hb;if(corpo[0]&&corpo[0].t==="quadro")B.quadro(corpo.shift());else y+=Math.max(5,7*K)}
  y+=2;
  corpo.forEach(b=>B[b.t](b));
  // aviso do Disque 100 no corpo, depois das assinaturas
  if(o.d100){y+=1;cabe(4);cor(95);txt("É dever de todos proteger crianças e adolescentes contra a violência. Denúncias: Disque 100.",CX,y,"n",7.5,"c");y+=3.3;
  txt("Recomendação CNJ nº 111/2021, art. 2º",CX,y,"n",7.5,"c")}
  pagina();
  // da 2ª página em diante, identificação no alto (dentro da margem segura)
  const n=pages.length,autC=ofiAutosCurto(o.autos);
  const pg=pages.map((c,i)=>{if(!i||o.semPag)return c;cs="";cor(95);
    txt([o.numeroRef,autC?"Autos "+autC:""].filter(Boolean).join("  ·  "),L,TOP-7,"n",8);txt(`Página ${i+1} de ${n}`,R,TOP-7,"n",8,"r");cor(190);linha(L,TOP-5,R,TOP-5,.2);return c+cs});
  return pg}
// Grava as páginas num PDF; o dá os metadados (título, assunto, palavras-chave, autor).
function docMonta(pg,o){
  const im=OFI_D.img;
  const ob=[],add=s=>{ob.push(s);return ob.length};
  const cat=add("<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) >>");add("");
  const fn=["Helvetica","Helvetica-Bold","Helvetica-Oblique"].map(b=>add(`<< /Type /Font /Subtype /Type1 /BaseFont /${b} /Encoding /WinAnsiEncoding >>`));
  const img=atob(im.dat);
  const imo=add(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace [/Indexed /DeviceRGB ${im.pal.length/6-1} <${im.pal}>] /BitsPerComponent ${im.bpc} /Filter /FlateDecode /DecodeParms << /Predictor 15 /Colors 1 /BitsPerComponent ${im.bpc} /Columns ${im.w} >> /Length ${img.length} >>\nstream\n${img}\nendstream`);
  // mandados (estilo "sf"): ícones do modelo Simples e Fácil, em JPEG (DCTDecode), nomes /Ic_<chave>
  let ixo="";if(o&&o.estilo==="sf"&&typeof SF_IC!=="undefined")Object.keys(SF_IC).forEach(k=>{const j=SF_IC[k],b=atob(j.b64);
    const n=add(`<< /Type /XObject /Subtype /Image /Width ${j.w} /Height ${j.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${b.length} >>\nstream\n${b}\nendstream`);ixo+=` /Ic_${k} ${n} 0 R`});
  const res=`<< /Font << /F1 ${fn[0]} 0 R /F2 ${fn[1]} 0 R /F3 ${fn[2]} 0 R >> /XObject << /Im1 ${imo} 0 R${ixo} >> >>`;
  const kids=pg.map(c=>{const an=[];c=c.replace(/%LIGA (\S+) (\S+) (\S+) (\S+) (\S+)\n/g,(_,a,b,d,e,u)=>{an.push(add(`<< /Type /Annot /Subtype /Link /Rect [${a} ${b} ${d} ${e}] /Border [0 0 0] /A << /S /URI /URI (${ofiEsc(u)}) >> >>`));return""});
    const co=add(`<< /Length ${c.length} >>\nstream\n${c}endstream`);
    return add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources ${res} /Contents ${co} 0 R${an.length?" /Annots ["+an.map(k=>k+" 0 R").join(" ")+"]":""} >>`)});
  ob[1]=`<< /Type /Pages /Kids [${kids.map(k=>k+" 0 R").join(" ")}] /Count ${kids.length} >>`;
  // metadados: título, assunto, palavras-chave (tipo, serventia, classe, mov.), autor = a serventia, data.
  // Nada que identifique pessoa (parte, CPF, endereço): o metadado viaja escondido com o arquivo.
  const M=o.meta||{},pe=s=>`(${ofiEsc(ofiWin(String(s)))})`,dt=new Date(),z=n=>String(n).padStart(2,"0");
  const kw=[M.tipo||o.numeroRef||o.titulo,M.serventia,M.classe,M.mov?"mov. "+String(M.mov).replace(/^mov\.?\s*/i,""):""].filter(Boolean).join("; ");
  const autor=[o.cab&&o.cab.vara,o.cab&&o.cab.comarca].filter(Boolean).join(" - ");
  const quando=`D:${dt.getFullYear()}${z(dt.getMonth()+1)}${z(dt.getDate())}${z(dt.getHours())}${z(dt.getMinutes())}${z(dt.getSeconds())}${(o=>(o<=0?"+":"-")+z(Math.floor(Math.abs(o)/60))+"'"+z(Math.abs(o)%60)+"'")(dt.getTimezoneOffset())}`;
  const info=add(`<< /Title ${pe([o.numeroRef||o.titulo,o.autos?"Autos "+o.autos:""].filter(Boolean).join(" - "))}${o.sub?" /Subject "+pe(o.sub):""}${kw?" /Keywords "+pe(kw):""}${autor?" /Author "+pe(autor):""} /Creator (${o.criador||"Gerador de expedientes"}) /CreationDate (${quando}) >>`);
  let s="%PDF-1.4\n%\xe2\xe3\xcf\xd3\n";const off=[];
  ob.forEach((b,i)=>{off.push(s.length);s+=`${i+1} 0 obj\n${b}\nendobj\n`});
  const xr=s.length;s+=`xref\n0 ${ob.length+1}\n0000000000 65535 f \n`+off.map(v=>String(v).padStart(10,"0")+" 00000 n \n").join("");
  s+=`trailer\n<< /Size ${ob.length+1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
  const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;u.paginas=kids.length;return u}

// Encaixe: se o documento passa da página por pouco, refaz mais compacto (corpo nunca abaixo de 10,5 pt).
// Se nem assim couber, fica na densidade normal e o fecho (prazo, resposta, anexo, assinatura) desce junto.
const DOC_DENS=[{S:11,LH:5.2,K:1},{S:11,LH:5,K:.8},{S:10.5,LH:4.85,K:.7},{S:10.5,LH:4.7,K:.55}];
function docPaginas(u){return u.paginas||1}
// Páginas no encaixe: a densidade mais folgada em que o documento cabe numa página só.
// o.alvo: quantas páginas o documento deve ter quando há quebra de propósito (folha do perito); o normal é 1
function docPagsAjustado(o){const alvo=o.alvo||1;
  for(const d of o.dens||DOC_DENS){const pg=docPags(o,d);if(pg.length<=alvo)return pg}
  return docPags(o,DOC_DENS[0])}
// Vários documentos num PDF só (auto e folhas de pagamento): cada um começa em página nova,
// com cabeçalho, quadro e assinatura próprios, e se encaixa sozinho. meta: título e palavras-chave do arquivo.
function docPdfJunto(specs,meta){return docMonta(specs.flatMap(docPagsAjustado),meta)}
function docPdfAjustado(o){
  const alvo=o.alvo||1,u0=docPdf(o,DOC_DENS[0]);if(docPaginas(u0)<=alvo)return u0;
  for(const d of (o.dens||DOC_DENS).slice(1)){const u=docPdf(o,d);if(docPaginas(u)<=alvo)return u}
  return u0}

// Canal para resposta: linhas (o que sai na faixa do prazo) e frase (como entra no texto corrido).
// E-mail em branco usa o canal dos Dados da serventia; no malote, o detalhe é a unidade; em "Outro", a descrição.
const OFI_CANAIS=["E-mail","Malote Digital","E-mail ou Malote Digital","Outro"];
function ofiCanalPadrao(v){v=String(v||"").trim();return !v||/@/.test(v)?["E-mail",""]:/^malote digital$/i.test(v)?["Malote Digital",""]:["Outro",v]}
function ofiCanal(tipo,det,padrao){det=String(det||"").trim();const em=det||String(padrao||"").trim();
  if(tipo==="Malote Digital")return {linhas:["Malote Digital",det],frase:"pelo Malote Digital"+(det?" ("+det+")":"")};
  if(tipo==="Outro")return det?{linhas:[det],frase:"pelo seguinte canal: "+det.replace(/\s*[.;,]$/,"")+","}:null;
  if(!em)return null;
  if(tipo==="E-mail ou Malote Digital")return {linhas:[em,"ou Malote Digital"],frase:"para "+em+" ou pelo Malote Digital"};
  return {linhas:[em],frase:"para "+em}}
// Ofício: monta a lista de blocos a partir dos campos do formulário.
// O anexo leva a assinatura junto (junto:36): assinatura sozinha na página, não.
// p.ord: ofício por ato ordinatório, sem decisão que o determine. Não cita mov., magistrado nem "por ordem", e só tem anexo se for informado.
function ofiSpec(c,p,f){ // c: config da serventia; p: processo; f: ofício
  const ord=!!p.ord;
  // quando o próprio magistrado assina (cargo Juiz/Juíza de Direito), sai sem a fórmula "por ordem"
  const juizAssina=/^ju[íi]za?\s+de\s+direito$/i.test(String(c.cargo||"").trim());
  const fem=/ju[íi]za|substituta/i.test(p.magCargo||""),prazo=f.semPrazo?0:+f.prazo||0;
  const prazoTxt=prazo?`${prazo} (${ofiExtenso(prazo)}) ${f.unidade==="horas"?(prazo===1?"hora":"horas"):(prazo===1?"dia":"dias")}`:"";
  const mov=ord?"":String(p.mov||"").trim(),anexo=(f.anexo||"").trim()||(ord?"":mov?`cópia da decisão de mov. ${mov}`:"cópia da decisão");
  const canal=ofiCanal(f.canal,f.canalDet,c.email);
  const envioDe=x=>[x.envio,(x.destEnd||"").trim()].filter(Boolean).join(": ");
  return {cab:{comarca:c.comarca,vara:c.vara,end:c.end,contato:c.contato},titulo:"OFÍCIO Nº "+f.numero,d100:true,meta:{tipo:"Ofício",serventia:p.serventia,classe:p.classe,mov:ord?"":f.mov||p.mov},numeroRef:"Ofício nº "+f.numero,
    autos:p.autos,cidade:c.cidade,data:ofiDataExtenso(f.dataObj),blocos:[
    {t:"quadro",linhas:[["AUTOS",p.autos,1],["SERVENTIA",p.serventia],["CLASSE",p.classe],["POLO ATIVO",ofiLista(p.ativo)],["POLO PASSIVO",ofiLista(p.passivo)]]},
    {t:"dest",nome:f.dest,envio:envioDe(f),mais:(f.mais||[]).filter(x=>String(x.dest||"").trim()).map(x=>({nome:x.dest.trim(),envio:envioDe(x)}))},
    {t:"rotulo",k:"Assunto:",v:(f.assunto||"").trim()||(ord?"Solicitação de providência":"Cumprimento de decisão judicial")},
    {t:"par",texto:ord?"Nos termos dos arts. 152, VI, e 203, § 4º, do Código de Processo Civil (CPC), solicito, nos autos acima indicados, a providência a seguir.":juizAssina?`Encaminho cópia da decisão${mov?" de mov. "+mov:""} dos autos acima indicados e solicito o cumprimento da providência a seguir.`:`Por ordem ${fem?"da":"do"} ${p.magCargo} ${p.magNome}, encaminho cópia da decisão${mov?" de mov. "+mov:""} dos autos acima indicados e solicito o cumprimento da providência a seguir.`},
    {t:"destaque",rotulo:"Providência solicitada",texto:f.prov},
    ...String(f.info||"").split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean).map((x,i)=>({t:"destaque",rotulo:i?"":"Informações adicionais",texto:x})),
    ...(prazoTxt?[{t:"prazo",junto:62,texto:prazoTxt,obs:"contados do recebimento deste ofício",dir:canal?["RESPOSTA PARA",canal.linhas.filter(Boolean)]:null}]:[]),
    // sem prazo: a faixa não sai e, com ela, sairia o canal de resposta; por isso ele vem no texto
    {t:"par",texto:!prazoTxt?`Eventual resposta, ou a informação sobre impedimento, deve ser encaminhada ${canal?canal.frase:"a este juízo"} e indicar o número dos autos e deste ofício.`:canal?"A resposta, ou a informação sobre eventual impedimento, deve indicar o número dos autos e deste ofício.":"A resposta, ou a informação sobre eventual impedimento, deve ser encaminhada a este juízo e indicar o número dos autos e deste ofício."},
    ...(anexo?[{t:"rotulo",k:"Anexo:",v:anexo.replace(/\.?$/,"."),sz:10,junto:36}]:[]),
    {t:"assin",pessoas:[juizAssina?{nome:p.magNome,cargo:c.cargo,obs:"Assinado eletronicamente"}:{nome:c.nome,cargo:c.cargo,obs:ord?"Assinado eletronicamente":"Assinado eletronicamente, por ordem da autoridade judicial"}]}]}}
function ofiLista(v){return(Array.isArray(v)?v:String(v||"").split("\n")).map(s=>s.trim()).filter(Boolean)}

/* ---------- o mesmo documento em HTML, para colar no editor do Projudi ---------- */
// Segue os modelos do Projudi: Verdana em span, tamanho em px, line-height 1, tabela sem borda,
// duas linhas horizontais emoldurando o título, parágrafos com recuo de 70px.
const OFI_HFONTE="Arial",OFI_HF=12,OFI_HFUNDO="#f4f4f4",OFI_HTIT="#e6e6e6";
function ofiHesc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function ofiHsp(s,{sz=OFI_HF,b=false,i=false,bruto=false}={}){let x=bruto?s:ofiHesc(s);if(b)x="<strong>"+x+"</strong>";if(i)x="<em>"+x+"</em>";
  return `<span style="color:#000000"><span style="font-size:${sz}px"><span style="font-family:${OFI_HFONTE}">${x}</span></span></span>`}
function ofiHpar(s,{al="justify",b=false,sz=OFI_HF,ind=false,bruto=false}={}){
  return `<p style="line-height:1; text-align:${al}${ind&&al==="justify"?"; text-indent:70px":""}">${ofiHsp(s,{b,sz,bruto})}</p>`}
// títulos em caixa alta, sem letras espaçadas (busca e leitura por IA)
function ofiHtit(s){return ofiHesc(String(s).toUpperCase())}
function ofiHcab(c){
  if(!c)return"";
  // o editor do Projudi descarta o estilo do <img> e mostra o tamanho natural: por isso o PNG próprio,
  // já com a altura em que aparece; largura e altura também nos atributos, para quem respeitar
  const ph=OFI_D.png_html,img=ph?`<img alt="Brasão" height="${ph.h}" src="data:image/png;base64,${ph.b64}" style="height:${ph.h}px; width:${ph.w}px" width="${ph.w}" />`:"&nbsp;";
  const cv=[c.comarca,c.vara].filter(Boolean).join(" - ");
  const e=[c.end,c.contato].filter(Boolean).map(ofiHesc).join("<br />\n");
  return `<table align="center" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; width:auto">\n<tbody>\n<tr>\n`+
    `<td style="vertical-align:middle">${img}</td>\n<td style="width:16px">&nbsp;</td>\n`+
    `<td style="vertical-align:middle"><span style="color:#000000"><span style="font-size:14px"><span style="font-family:${OFI_HFONTE}"><strong>PODER JUDICIÁRIO</strong><br />\n`+
    `<strong>TRIBUNAL DE JUSTIÇA DO ESTADO DE GOIÁS</strong>${cv?"<br />\n"+ofiHesc(cv):""}</span></span>`+
    (e?`<br />\n<span style="font-size:11px"><span style="font-family:${OFI_HFONTE}">${e}</span></span>`:"")+`</span></td>\n</tr>\n</tbody>\n</table>`}
function ofiHtab(linhas){
  const F=`background-color:${OFI_HFUNDO}; line-height:1; vertical-align:top`;
  const rows=linhas.filter(r=>[].concat(r[1]).some(v=>v)).map(r=>{
    const v=[].concat(r[1]).filter(Boolean).map(x=>ofiHsp(x,{b:!!r[2]})).join("<br />");
    return `<tr><td style="${F}; white-space:nowrap; width:150px">${ofiHsp(String(r[0]).toUpperCase(),{b:true})}</td><td style="${F}">${v}</td></tr>`});
  return `<table border="0" cellpadding="4" cellspacing="0" style="border-collapse:collapse; width:100%"><tbody>${rows.join("")}</tbody></table>`}
function ofiHassin(P){
  const um=p=>(p.manuscrita?ofiHsp("_______________________________________",{})+"<br />":"")+
    ofiHsp(p.nome,{b:true})+"<br />"+ofiHsp(p.cargo||"")+"<br />"+ofiHsp(p.obs||"Assinado eletronicamente",{i:true});
  if(P.length===2)return `<table align="center" border="0" cellpadding="2" cellspacing="1" style="width:520px"><tbody><tr>`+
    P.map(p=>`<td style="line-height:1; text-align:center; vertical-align:bottom">${um(p)}</td>`).join("")+`</tr></tbody></table>`;
  return P.map(p=>`<p style="line-height:1; text-align:center">${um(p)}</p>`).join("\n")}
const OFI_HD100=`<p style="line-height:1; text-align:center"><span style="color:#000000"><span style="font-size:10px"><span style="font-family:${OFI_HFONTE}">É um dever de todos, sem exceção, proteger crianças e adolescentes contra a violência infantil.<br /><em>Canal de comunicação para proteção de crianças e adolescentes - Disque 100<br />(Art. 2º, Recomendação CNJ nº 111/2021)</em></span></span></span></p>`;
// Vários documentos para colar de uma vez no editor do Projudi, cada um em página nova
// (quebra no formato do editor, que o Projudi respeita ao gerar o PDF).
const OFI_HQUEBRA=`<div style="page-break-after:always"><span style="display:none">&nbsp;</span></div>`;
function docHtmlJunto(specs){return specs.map(docHtml).join(OFI_HQUEBRA+"\n")}
function docHtml(o){
  if(o.estilo==="sf"&&typeof sfHtml==="function")return sfHtml(o);
  const H=[],B=(o.blocos||[]).slice();const c=ofiHcab(o.cab);if(c)H.push(c);
  // sem <hr />: no Projudi, os fios se deslocam quando o juiz assina. O título vai numa faixa cinza,
  // primeira linha do quadro do processo (cor de célula não se desloca)
  H.push(`<p>&nbsp;</p>`);
  if(!o.semData&&o.cidade)H.push(`<p style="line-height:1; text-align:right">${ofiHsp(o.cidade+", "+o.data+".")}</p>`);
  const faixa=`<tr><td colspan="2" style="background-color:${OFI_HTIT}; text-align:center; line-height:1.3; padding:8px">${ofiHsp(ofiHtit(o.titulo),{sz:16,b:true,bruto:true})}`+
    (o.sub?`<br />${ofiHsp(String(o.sub).replace(/^\(|\)$/g,""),{sz:11,i:true})}`:"")+`</td></tr>`;
  if(B[0]&&B[0].t==="quadro")H.push(ofiHtab(B.shift().linhas).replace("<tbody>","<tbody>"+faixa));
  else H.push(`<table border="0" cellpadding="4" cellspacing="0" style="border-collapse:collapse; width:100%"><tbody>${faixa}</tbody></table>`);
  B.forEach(b=>{
    switch(b.t){
      case"quadro":H.push(ofiHtab(b.linhas));break;
      case"secao":H.push(`<p style="line-height:1; text-align:center">${ofiHsp(b.texto.toUpperCase(),{b:true})}</p>`);break;
      case"titulo2":H.push(`<p style="line-height:1; text-align:center">${ofiHsp(ofiHtit(b.texto),{sz:14,b:true,bruto:true})}`+
        (b.sub?`<br />${ofiHsp("("+String(b.sub).replace(/^\(|\)$/g,"")+")",{sz:10,i:true})}`:"")+`</p>`);break;
      case"par":H.push(ofiHpar(b.texto,{b:!!b.negrito}));break;
      case"nota":H.push(ofiHpar(b.texto,{sz:10}));break;
      case"cartao":H.push(ofiHtab([...(b.forte||b.titulo?[[b.forte||"",[b.titulo,b.dir].filter(Boolean).join(" · "),1]]:[]),...b.linhas.map(r=>[r[0],[].concat(r[1]).filter(v=>v&&!v.sp).map(v=>typeof v==="string"?v:v.q||v.s||(v.t+(v.d?" ("+v.d+")":"")))])]));break;
      case"lista":H.push(`<p style="line-height:1.4; text-align:justify">${[ofiHsp(b.texto),...b.itens.map((x,i)=>ofiHsp(i+1+". "+x))].join("<br />")}</p>`);break;
      case"npar":H.push(`<p style="line-height:1; text-align:justify">${ofiHsp(b.n+". "+b.texto)}</p>`);break;
      case"destaque":if(b.rotulo)H.push(`<p style="line-height:1; text-align:center">${ofiHsp(b.rotulo.toUpperCase(),{b:true})}</p>`);H.push(ofiHpar(b.texto));break;
      case"rotulo":H.push(`<p style="line-height:1; text-align:justify">${ofiHsp(b.k,{b:true})} ${ofiHsp(b.v)}</p>`);break;
      case"dest":{const T=[b,...(b.mais||[])];H.push(ofiHtab(T.map((d,i)=>[i?"":T.length>1?"Destinatários":"Destinatário",[d.nome,d.envio].filter(Boolean)])));break}
      case"envio":H.push(`<p style="line-height:1"><span style="font-size:4px">&nbsp;</span></p>`,`<table border="0" cellpadding="9" cellspacing="0" style="border-collapse:collapse; width:100%"><tbody><tr><td style="background-color:#2d2d2d; padding:9px"><span style="color:#ffffff"><span style="font-size:13px"><span style="font-family:${OFI_HFONTE}"><strong>${ofiHesc(b.rotulo.toUpperCase())}</strong></span></span></span></td></tr>`+
        `<tr><td style="background-color:${OFI_HFUNDO}; line-height:1.5; padding:9px">${[ofiHsp(b.texto,{sz:13}),...b.itens.map((x,i)=>ofiHsp(i+1+". "+x,{sz:13,b:true}))].join("<br />")}</td></tr></tbody></table>`,`<p style="line-height:1"><span style="font-size:4px">&nbsp;</span></p>`);break;
      case"canais":{const M=b.qr?ofiQr(b.qr):null,q=M?ofiQrPng(M,3):null,a=(u,x)=>`<a href="${ofiHesc(u).replace(/"/g,"&quot;")}" target="_blank">${x}</a>`,cz=`background-color:${OFI_HFUNDO}; line-height:1.4; padding:9px; vertical-align:middle`;
        H.push(`<table border="0" cellpadding="9" cellspacing="0" style="border-collapse:collapse; width:100%"><tbody><tr><td style="${cz}">${ofiHsp(b.rotulo.toUpperCase(),{sz:11,b:true})}<br />`+
          b.linhas.map(r=>`<br />${ofiHsp(r[0]+": ")}${r[3]?ofiHsp(r[1],{sz:14,b:true})+"<br />"+a(r[2],ofiHsp(r[3],{sz:11})):r[2]?a(r[2],ofiHsp(r[1],{sz:14,b:true})):ofiHsp(r[1],{sz:14,b:true})}`).join("<br />")+
          (q&&b.leg?`<br /><br />${ofiHsp(b.leg,{sz:11})}`:"")+`</td>`+(q?`<td style="${cz}; text-align:center; width:${q.n+18}px">${a(b.qr,`<img alt="QR code do WhatsApp" height="${q.n}" src="data:image/png;base64,${q.b64}" style="height:${q.n}px; width:${q.n}px" width="${q.n}" />`)}</td>`:"")+
          `</tr></tbody></table>`,`<p style="line-height:1"><span style="font-size:4px">&nbsp;</span></p>`);break}
      case"contatos":{const td=(g,x)=>`background-color:${g}; border-bottom:1px solid #cccccc; line-height:1.2; padding:9px; vertical-align:middle${x||""}`;let n=0;const g=()=>n++%2?"#ffffff":OFI_HFUNDO;
        H.push(`<table border="0" cellpadding="9" cellspacing="0" style="border-collapse:collapse; width:100%"><tbody><tr><td colspan="3" style="${td(OFI_HTIT)}">${ofiHsp(b.rotulo.toUpperCase(),{sz:11,b:true})}<br />${ofiHsp(b.nome,{sz:13,b:true})}</td></tr>`+
          b.linhas.map(r=>{const c=g();return `<tr><td style="${td(c,"; white-space:nowrap; width:170px")}">${ofiHsp(String(r[0]).toUpperCase(),{sz:11,b:true})}</td><td style="${td(c,"; white-space:nowrap")}">${ofiHsp(r[1],{sz:13,b:true})}</td><td style="${td(c)}">${ofiHsp(b.nome)}</td></tr>`}).join("")+
          (b.fin?(c=>`<tr><td style="${td(c)}">${ofiHsp("FINALIDADE",{sz:11,b:true})}</td><td colspan="2" style="${td(c,"; text-align:justify")}">${ofiHsp(b.fin)}</td></tr>`)(g()):"")+`</tbody></table>`,`<p style="line-height:1"><span style="font-size:4px">&nbsp;</span></p>`);break}
      case"espaco":H.push(`<p>&nbsp;</p>`);break;
      case"quebra":if(b.ed){H.push(OFI_HQUEBRA);break}H.push(`<p style="page-break-after:always">&nbsp;</p>`);break;
      case"prazo":H.push(ofiHtab([[b.rotulo||"Prazo para resposta",[b.texto,b.obs].filter(Boolean).join(", "),1],[(b.dir&&b.dir[0])||"Resposta para",b.dir&&b.dir[1]]]));break;
      case"assin":H.push(ofiHassin(b.pessoas||[]));break}});
  if(o.d100)H.push(OFI_HD100);
  return H.join("\n")+"\n"}

/* ===== CACE: lógica (sem DOM) ===== */
const CT=/*CACE_T*/"";
const SYSN=["SISBAJUD","RENAJUD","INFOJUD","SERASAJUD","CNIB","INFOSEG","CRCJUD","PENHORA ONLINE-ONR","PREVJUD","SNIPER","SIDAGO"];
const BLN={SISBAJUD:{5:["Data ou período"]},RENAJUD:{10:["Prazo da suspensão","Motivo"]},INFOJUD:{3:["Anos"]},SERASAJUD:{2:["Valor do débito (R$)","Nome(s) do(s) executado(s)"]}};
const ENT={nbsp:" ",amp:"&",lt:"<",gt:">",quot:'"',ordf:"ª",ordm:"º",deg:"°",sect:"§",middot:"·",bull:"•",ndash:"–",mdash:"—"};
"aeiou".split("").forEach(v=>{const m={a:"áàâãä",e:"éèêë",i:"íìîï",o:"óòôõö",u:"úùûü"}[v];["acute","grave","circ","tilde","uml"].forEach((k,i)=>{const c=m[i];if(c&&c.trim()){ENT[v+k]=c;ENT[v.toUpperCase()+k]=c.toUpperCase()}})});
ENT.ccedil="ç";ENT.Ccedil="Ç";
const dec=s=>s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi,(m,e)=>e[0]==="#"?String.fromCodePoint(e[1].toLowerCase()==="x"?parseInt(e.slice(2),16):+e.slice(1)):(ENT[e]!==undefined?ENT[e]:m));
const RENT={};Object.entries(ENT).forEach(([k,v])=>{if(/[^\x00-\x7f]/.test(v)&&!RENT[v])RENT[v]=k});
const enc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/[^\x00-\x7f]/g,c=>RENT[c]?"&"+RENT[c]+";":"&#"+c.codePointAt(0)+";");
const htmlText=h=>dec(h.replace(/\r/g,"").replace(/<br\s*\/?>/gi,"\n").replace(/<\/(p|li|td|tr|div|h\d)>/gi,"\n").replace(/<[^>]+>/g,"")).replace(/\u00a0/g," ");
const MK=/\((?:&nbsp;)?\s?\)/g;
/* estrutura do modelo */
const S0=CT.indexOf("(&nbsp; ) SISBAJUD -");
const S1=CT.indexOf("</span></span></p>",CT.indexOf("(&nbsp; ) SIDAGO -"));
const SEG=SYSN.map((n,i)=>{const a=CT.indexOf("(&nbsp; ) "+n+" -"),b=i+1<SYSN.length?CT.indexOf("(&nbsp; ) "+SYSN[i+1]+" -"):S1;const h=CT.slice(a,b);
  const ms=[...h.matchAll(MK)];const labels=ms.map((m,j)=>h.slice(m.index+m[0].length,j+1<ms.length?ms[j+1].index:h.length));
  return{n,h,ms:ms.map(m=>({i:m.index,l:m[0].length})),labels,plain:labels.map(l=>dec(l.replace(/<br\s*\/?>/g," ")).replace(/\s+/g," ").trim())}});
const short=t=>t.replace(/\s*-\s*informar.*$/,"").replace(/\s*-\s*prazo da suspens.*$/,"").replace(/\s*-\s*valor do d.*$/,"").replace(/\s*de:$/," de").replace(/[;,:\s-]+$/,"").replace(/:\s*_+$/,"");
const OPTS=SEG.map(s=>s.plain.map((p,j)=>j===0?s.n:(s.n==="SISBAJUD"&&j===4?"pesquisa de saldo bancário (item repetido no modelo)":short(p))));
const isObs=(si,j)=>j===SEG[si].labels.length-1;
/* CPF/CNPJ */
const dig=s=>(s||"").replace(/\D/g,"");
function cpfOk(d){if(d.length!==11||/^(\d)\1+$/.test(d))return false;let s=0;for(let i=0;i<9;i++)s+=+d[i]*(10-i);let r=s*10%11%10;if(r!==+d[9])return false;s=0;for(let i=0;i<10;i++)s+=+d[i]*(11-i);r=s*10%11%10;return r===+d[10]}
function cnpjOk(d){if(d.length!==14||/^(\d)\1+$/.test(d))return false;const c=(n)=>{const w=n===12?[5,4,3,2,9,8,7,6,5,4,3,2]:[6,5,4,3,2,9,8,7,6,5,4,3,2];let s=0;for(let i=0;i<n;i++)s+=+d[i]*w[i];const r=s%11;return r<2?0:11-r};return c(12)===+d[12]&&c(13)===+d[13]}
const fmtDoc=d=>{d=dig(d);return d.length===11?d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/,"$1.$2.$3-$4"):d.length===14?d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,"$1.$2.$3/$4-$5"):d};
const docOk=d=>{d=dig(d);return d.length===11?cpfOk(d):d.length===14?cnpjOk(d):false};
const docKind=d=>dig(d).length===14?"CNPJ":"CPF";
/* valores: "R$ 1.234,56" | "1234.56" | "1234,5" -> "1234,56" */
function fmtVal(v){v=String(v||"").replace(/R\$\s*/i,"").trim();if(!v)return"";
  if(/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(v)||/^\d+,\d{1,2}$/.test(v)||/^\d+$/.test(v)){v=v.replace(/\./g,"").replace(",",".")}
  else if(/^\d+\.\d{1,2}$/.test(v)){}else if(/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(v)){v=v.replace(/,/g,"")}else return null;
  const n=Number(v);if(!isFinite(n)||n<=0)return null;return n.toFixed(2).replace(".",",")}
/* estado vazio */
function blank(){return{cab:Object.assign({},CAB0),ex:[{nome:"",doc:"",mae:"",pai:"",nasc:"",valor:""}],bloq:false,teim:"",inf:"",infv:"",ag:"",auto:true,sys:Object.fromEntries(SYSN.map(n=>[n,{on:false,o:[],bl:{},obs:""}]))}}
function ident(st){return st.ex.filter(e=>e.nome||e.doc).map(e=>{const n=(e.nome||"").trim();if(dig(e.doc))return(n?n+" | ":"")+docKind(e.doc)+": "+fmtDoc(e.doc);
  const f=[e.mae&&("Mãe: "+e.mae),e.pai&&("Pai: "+e.pai),e.nasc&&("Nascimento: "+e.nasc)].filter(Boolean).join(" | ");return n+(f?" | "+f:"")}).join(" / ")}
/* gerar HTML */
const MES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const hoje=()=>{const d=new Date();return d.getDate()+" de "+MES[d.getMonth()]+" de "+d.getFullYear()};
const BRASAO=/*BRASAO*/"";
const CAB0={bloco:"vazio",brasao:true,serv:"Comarca de Hidrolândia - 1ª Vara Judicial",tel:"",fecho:"dig",cidade:"Hidrolândia",nome:"",cargo:""};
function cab(h,c,tail){c=Object.assign({},CAB0,c||{});
  if(!tail){h=c.brasao&&BRASAO?h.replace("${brasao}",'<img src="'+BRASAO+'" />'):h.replace(/<p[^>]*>(?:<span[^>]*>)*\$\{brasao\}(?:<\/span>)*<\/p>\r?\n\r?\n/,"");
    h=h.replace("${serventia.nome}",enc(c.serv.trim()||"Serventia"));
    h=c.tel.trim()?h.replace("${serventia.endereco.telefone}",enc(c.tel.trim())):h.replace(/<p[^>]*><span[^>]*><span[^>]*>Telefone: \$\{serventia\.endereco\.telefone\}<\/span><\/span><\/p>\r?\n\r?\n/,"");return h}
  const re=/<p style="text-align:justify; text-indent:70px">[\s\S]*?\$\{data\}\.<\/span><\/span><\/p>\r?\n\r?\n<p style="text-align:center">[\s\S]*?\(Assinado digitalmente\)<\/strong><\/span><\/span><\/p>/;
  const P=t=>'<p style="text-align:center"><span style="font-family:Verdana"><span style="font-size:14px">'+t+'</span></span></p>';
  if(c.fecho==="dig")return h.replace(re,P("Datado e assinado digitalmente."));
  return h.replace(re,'<p style="text-align:justify; text-indent:70px"><span style="font-family:Verdana"><span style="font-size:14px">'+enc((c.cidade||"").trim().toUpperCase())+", "+enc(hoje())+'.</span></span></p>\n\n'+P(enc(c.nome.trim())+"<br />\n<strong>"+enc(c.cargo.trim())+"</strong><br />\n<strong>(Assinado digitalmente)</strong>"))}
function gen(st,raw){let pre=CT.slice(0,S0);
  if(!st.bloq&&(st.cab||CAB0).bloco!=="modelo"){pre=pre.replace("CPF/CNPJ: CPF1; CPF2; ","CPF/CNPJ: ;").replace("Valor do Bloqueio: R$ VALOR1; R$ VALOR2;","Valor do Bloqueio: R$ ;")}
  if(st.bloq){const ex=st.ex.filter(e=>dig(e.doc));
    pre=pre.replace("CPF/CNPJ: CPF1; CPF2; ","CPF/CNPJ: "+ex.map(e=>fmtDoc(e.doc)+";").join(" ")+" ");
    pre=pre.replace("Valor do Bloqueio: R$ VALOR1; R$ VALOR2;","Valor do Bloqueio: "+ex.map(e=>"R$ "+(fmtVal(e.valor)||"")+";").join(" "));
    pre=pre.replace("(teimosinha) em dias: ;","(teimosinha) em dias: "+(dig(st.teim)||"")+";");
    const nm="(&nbsp;&nbsp; ) N&atilde;o&nbsp; (&nbsp;&nbsp; ) Sim. Valor/Percentutal irris&oacute;rio para desbloqueio: ____.";
    let iv=st.inf==="sim"?(fmtVal(st.infv)?"R$ "+fmtVal(st.infv):enc(st.infv.trim())):"____";
    pre=pre.replace(nm,(st.inf==="nao"?"( X )":"(&nbsp;&nbsp; )")+" N&atilde;o&nbsp; "+(st.inf==="sim"?"( X )":"(&nbsp;&nbsp; )")+" Sim. Valor/Percentutal irris&oacute;rio para desbloqueio: "+(st.inf==="sim"&&iv?iv:"____")+".");
    if(dig(st.ag))pre=pre.replace("CEF - Ag&ecirc;ncia ______.","CEF - Ag&ecirc;ncia "+dig(st.ag)+".");}
  const id=st.auto?ident(st):"";
  const mid=SEG.map((s,si)=>{const y=st.sys[s.n];let h=s.h;if(!y.on&&!y.o.length)return h;
    const parts=[];let last=0;
    s.ms.forEach((m,j)=>{parts.push(h.slice(last,m.i));let lab=s.labels[j];
      const obsTxt=isObs(si,j)?[id,(y.obs||"").trim()].filter(Boolean).join(" | "):"";
      const mark=j===0?(y.on||y.o.length>0):(y.o.includes(j)||(isObs(si,j)&&!!obsTxt));
      parts.push(mark?"( X )":h.substr(m.i,m.l));
      if(isObs(si,j)){if(obsTxt)lab=lab.replace(/_+/,enc(obsTxt.replace(/;+\s*$/,"")))}
      else if(y.bl[j]){let k=0;lab=lab.replace(/_+/g,u=>{const v=(y.bl[j][k++]||"").trim();return v?enc(v):u})}
      parts.push(lab);last=m.i+m.l+s.labels[j].length});
    parts.push(h.slice(last));return parts.join("")}).join("");
  if(raw)return pre+mid+CT.slice(S1);
  return cab(pre,st.cab)+mid+cab(CT.slice(S1),st.cab,true)}
/* ler texto/HTML colado */
function parse(raw){const iss=[];const isH=/<\s*(p|span|br|strong|table)\b/i.test(raw);
  let t=(isH?htmlText(raw):raw).replace(/\u00a0/g," ").replace(/\r/g,"");
  t=t.split("\n").filter(l=>!/^\s*(Usuário:|Tribunal de Justiça do Estado de Goiás\s*$|Documento Assinado|Assinado por|Localizar pelo|Processo:|Movimenta[cç][aã]o \d|Arquivo \d|Valor: R\$|HIDROL[AÂ]NDIA - VARA|PROCESSO C[IÍ]VEL)/i.test(l)).join("\n");
  const T1=t.replace(/[ \t]+/g," ");const st=blank();
  if(/\$\{(usuario|serventia|data|brasao)/.test(T1))iss.push(["w","O texto tem variáveis do Projudi (${usuario.nome}, ${data} etc.). Coladas direto no editor, elas não são preenchidas e saem literalmente na certidão. O gerador troca o fecho por \"Datado e assinado digitalmente.\" e o cabeçalho por texto fixo."]);
  if(!/PENHORA ONLINE - CACE - SISBAJUD/i.test(T1))iss.push(["e","Não achei o título \"PENHORA ONLINE - CACE - SISBAJUD\". A certidão precisa partir do código-fonte da CACE."]);
  const g=(re)=>{const m=T1.match(re);return m?m[1].replace(/\s+/g," ").trim():null};
  const cl=g(/CPF\/CNPJ:\s*([\s\S]*?)\s*Valor do Bloqueio:/),vl=g(/Valor do Bloqueio:\s*([\s\S]*?)\s*Prazo da Penhora/),tl=g(/\(teimosinha\) em dias:\s*([\s\S]*?)\s*(?:•\s*)?Valor ínfimo/i);
  if(cl===null||vl===null||tl===null){iss.push(["e","O bloco de dados do robô (CPF/CNPJ, Valor do Bloqueio, Prazo da teimosinha) está ausente ou foi alterado."])}
  else{const ph=/CPF1|CPF2/.test(cl),pv=/VALOR1|VALOR2/.test(vl);
    const vazio=!dig(cl)&&!ph&&!vl.replace(/R\$|;/g,"").trim()&&!tl.replace(/;/g,"").trim()&&/;/.test(cl);
    if(vazio){st.bloq=false;iss.push(["i","Bloco do robô vazio, como no modelo oficial (PROAD 202406000525116, evento 5): lido como pedido sem bloqueio de valores."])}
    else if(ph&&pv&&!tl.replace(/;/g,"").trim()){st.bloq=false;iss.push(["w","Sem bloqueio, o bloco do robô ficou com os marcadores do código-fonte (CPF1; CPF2; e R$ VALOR1; R$ VALOR2;). O modelo oficial do PROAD (evento 5) traz o bloco vazio (\"CPF/CNPJ: ;\"), e a CACE pede para não alterar o campo em pedidos só de consultas. Ponto ainda não confirmado com a CACE; duas certidões devolvidas estavam assim."])}
    else if(ph||pv){iss.push(["e","O bloco do robô está misturado: tem dados reais e marcadores de exemplo ("+[ph&&"CPF1/CPF2",pv&&"VALOR1/VALOR2"].filter(Boolean).join(" e ")+"). Ou se preenche tudo (bloqueio), ou se deixa tudo como no modelo (só consultas)."+(pv?" Como os valores ficaram em branco, li o pedido como só de consultas.":"")]);st.bloq=!pv;
      if(!ph)st.ex=cl.split(";").map(x=>x.trim()).filter(Boolean).map(d=>({nome:"",doc:d,mae:"",pai:"",nasc:"",valor:""}))}
    else{st.bloq=true;
      if(!/;\s*$/.test(cl))iss.push(["e","Linha CPF/CNPJ: cada dado deve terminar com \";\" (instrução 1)."]);
      if(!/;\s*$/.test(vl))iss.push(["e","Linha Valor do Bloqueio: cada valor deve terminar com \";\" (instrução 1)."]);
      if(!/;\s*$/.test(tl))iss.push(["e","Linha da teimosinha: deve terminar com \";\" mesmo quando em branco (instrução 1)."]);
      const ds=cl.split(";").map(x=>x.trim()).filter(Boolean),vs=vl.split(";").map(x=>x.trim()).filter(Boolean);
      ds.forEach(d=>{const n=dig(d);if(!(n.length===11||n.length===14))iss.push(["e",`"${d}" não tem 11 (CPF) nem 14 (CNPJ) dígitos.`]);else if(!docOk(n))iss.push(["e",`${docKind(n)} ${d} é inválido (dígito verificador não confere).`]);else if(d!==fmtDoc(n))iss.push(["e",`${docKind(n)} "${d}" fora do formato padrão; use ${fmtDoc(n)} (instruções 4 e 5).`])});
      vs.forEach(v=>{if(!/^R\$ ?\d+,\d{2}$/.test(v))iss.push(["e",`Valor "${v}" fora do padrão: use R$ sem ponto de milhar e com vírgula nos centavos, ex.: R$ 1000,00 (instrução 6).`])});
      if(ds.length&&vs.length&&ds.length!==vs.length)iss.push(["w",`Há ${ds.length} CPF/CNPJ e ${vs.length} valor(es). Com valores diferentes, a sequência CPF/valor deve ser respeitada (instrução 7).`]);
      const tv=tl.replace(/;/g,"").trim();if(tv&&!/^\d+$/.test(tv))iss.push(["e",`Prazo da teimosinha "${tv}" deve ser só o número de dias, ou ficar em branco.`]);st.teim=dig(tv);
      st.ex=ds.map((d,i)=>({nome:"",doc:d,mae:"",pai:"",nasc:"",valor:(vs[i]||"").replace(/R\$\s*/,"")}))}}
  const im=T1.match(/Valor ínfimo desbloqueável:\s*(\([^)]*\))\s*Não\s*(\([^)]*\))\s*Sim\.\s*Valor\/Percentu\w*\s+irrisório para desbloqueio:\s*([\s\S]*?)\s*(?:•\s*)?Instituição Financeira/i);
  if(im){const n=/x/i.test(im[1]),s=/x/i.test(im[2]);st.inf=n&&!s?"nao":s&&!n?"sim":"";st.infv=im[3].replace(/\.$/,"").replace(/^_+$/,"").trim();
    if(n&&s)iss.push(["e","Valor ínfimo: marque só uma opção (Não ou Sim)."]);}
  else iss.push(["e","Linha do valor ínfimo ausente ou alterada."]);
  const am=T1.match(/Instituição Financeira:\s*CEF\s*-\s*Agência\s*([\s\S]*?)\s*Outras consultas/i);if(am)st.ag=dig(am[1].replace(/_+/g,""));else iss.push(["e","Linha da Instituição Financeira (CEF - Agência) ausente ou alterada."]);
  /* sistemas */
  const starts=SYSN.map(n=>{const re=new RegExp("\\(\\s*[xX]?\\s*\\)\\s*"+n.replace(/[-]/g,"\\-")+"\\s*-");const m=re.exec(T1);return m?m.index:-1});
  let endAll=T1.length;const ends=[/\$\{serventia\.comarca\}/,/\n[^\n]*,\s*\d{1,2}º? de [a-zç]+ de \d{4}/i,/INSTRUÇÕES GERAIS/i];
  if(starts[10]>=0)ends.forEach(re=>{const m=re.exec(T1.slice(starts[10]));if(m&&starts[10]+m.index<endAll)endAll=starts[10]+m.index});
  const allObs=[];
  SYSN.forEach((n,si)=>{if(starts[si]<0){iss.push(["e",`O item do ${n} sumiu ou foi alterado no texto da certidão.`]);return}
    const nx=starts.slice(si+1).find(x=>x>=0);const seg=T1.slice(starts[si],nx!==undefined?nx:endAll).replace(/\s+/g," ").trim();
    const ms=[...seg.matchAll(/\(\s*[xX]?\s*\)/g)];const exp=SEG[si].ms.length;
    if(ms.length!==exp){iss.push(["e",`${n}: o item tem ${ms.length} parênteses de marcação, e o modelo tem ${exp}. O texto do modelo foi alterado.`]);return}
    const y=st.sys[n];y.on=/x/i.test(ms[0][0]);
    ms.forEach((m,j)=>{if(j===0)return;const lab=seg.slice(m.index+m[0].length,j+1<ms.length?ms[j+1].index:seg.length).trim();const mk=/x/i.test(m[0]);
      if(isObs(si,j)){const v=lab.replace(/^outro\/obs\.:\s*/i,"").replace(/[;\s]+$/,"").replace(/^_+$/,"").trim();y.obs=v;if(v)allObs.push([n,v]);if(mk&&!v)iss.push(["w",`${n}: "outro/obs." marcado mas vazio.`]);return}
      if(mk)y.o.push(j);
      const tp=SEG[si].plain[j];if(/_/.test(tp)){const re=new RegExp("^"+tp.replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&").replace(/_+/g,"(.*?)").replace(/\s+/g,"\\s*")+"$");const mm=lab.match(re);
        if(mm){const vals=mm.slice(1).map(v=>v.replace(/^_+$/,"").trim());if(vals.some(Boolean))y.bl[j]=vals;if(mk&&vals.some(v=>!v))iss.push(["e",`${n}: "${OPTS[si][j]}" está marcado, mas o campo a preencher ficou em branco.`])}
        else iss.push(["w",`${n}: o texto de "${OPTS[si][j]}" não confere com o modelo.`])}});
  });
  /* identificação a partir das obs */
  const seen=new Map();st.ex.forEach(e=>{if(dig(e.doc))seen.set(dig(e.doc),e)});
  allObs.forEach(([n,v])=>{const re=/([A-ZÀ-Úa-zà-ú][A-Za-zÀ-ú0-9.&'´ :-]{2,90}?)\s*[|,(]?\s*(?:CPF\/CNPJ|CPF|CNPJ)\s*(?:n[º°.]?\s*)?:?\s*([\d.\/-]{11,20})/g;let m;
    while((m=re.exec(v))){const d=dig(m[2]);if(!docOk(d))continue;let nm=m[1].trim();if(/executad[oa]s?\s/i.test(nm))nm=nm.replace(/^.*executad[oa]s?\s+/i,"");nm=nm.replace(/^executad[oa]s?:\s*/i,"").replace(/[,|\s]+$/,"").trim();
      if(seen.has(d)){if(!seen.get(d).nome)seen.get(d).nome=nm}else{const e={nome:nm,doc:m[2].trim(),mae:"",pai:"",nasc:"",valor:""};seen.set(d,e);if(st.ex.length===1&&!st.ex[0].nome&&!st.ex[0].doc)st.ex=[e];else st.ex.push(e)}}});
  /* todos os CPF/CNPJ do texto */
  const found=new Set();(T1.split(/INSTRUÇÕES GERAIS/i)[0].match(/\b\d{2,3}\.\d{3}\.\d{3}[\/-]\d{0,4}-?\d{0,2}\b/g)||[]).forEach(x=>{if(found.has(x))return;found.add(x);const d=dig(x);if((d.length===11||d.length===14)&&docOk(d))return;
    iss.push(["e",`O número "${x}" no texto parece ${d.length>11?"CNPJ":"CPF"} incompleto ou inválido. Confira o dígito verificador.`])});
  /* estilo das marcações */
  const odd=(T1.match(/\((?: ?x|x ?|X|x)\)/g)||[]).filter(m=>m!=="( X )");if(odd.length)iss.push(["w",`Marcações em formatos diferentes (${[...new Set(odd)].join(", ")}). O gerador padroniza todas como "( X )".`]);
  allObs.forEach(([n,v])=>{if(/\b(defiro|determino|intime-se|cumpra-se)\b/i.test(v)||v.length>180)iss.push(["w",`${n}: o "outro/obs." traz trecho da decisão. Use o campo só para dados (nome, CPF/CNPJ, valor), de forma objetiva.`])});
  if(st.sys.SERASAJUD&&/negativ|inclus/i.test(st.sys.SERASAJUD.obs)&&!st.sys.SERASAJUD.o.includes(2))iss.push(["w","SERASAJUD: a obs. fala em negativação, mas a opção \"inclusão de restrição\" não está marcada (com valor do débito e nome do executado)."]);
  if(st.sys.CNIB&&/indispon/i.test(st.sys.CNIB.obs)&&!st.sys.CNIB.o.includes(1))iss.push(["w","CNIB: a obs. fala em indisponibilidade, mas a opção correspondente não está marcada."]);
  st.ex.forEach(e=>{if(!e.nome&&dig(e.doc))e.nome=""});
  if(!st.ex.length)st.ex=blank().ex;
  st.auto=true;SYSN.forEach(n=>{const y=st.sys[n];if(y.obs){let r=y.obs;st.ex.forEach(e=>{if(dig(e.doc)){r=r.replace(new RegExp("(Executad[oa]s?:\\s*)?"+(e.nome?e.nome.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\s*[|,(]?\\s*":"")+"(CPF\\/CNPJ|CPF|CNPJ)\\s*:?\\s*"+e.doc.replace(/[.*+?^${}()|[\]\\\/]/g,"\\$&")+"\\)?","i"),"")}});y.obs=r.replace(/^[\s|;,/-]+|[\s|;,/-]+$/g,"")}});
  return{st,iss}}
/* checar estado (gerador e conferência) */
function check(st){const iss=[];const c=Object.assign({},CAB0,st.cab||{});
  if(c.fecho==="full"&&(!c.nome.trim()||!c.cargo.trim()||!c.cidade.trim()))iss.push(["e","Fecho com assinante: preencha cidade, nome e cargo em \"Cabeçalho e fecho\", ou use \"Datado e assinado digitalmente.\"."]);
  if(!c.serv.trim())iss.push(["w","Informe o nome da serventia em \"Cabeçalho e fecho\"."]);const any=SYSN.some(n=>st.sys[n].on||st.sys[n].o.length);
  if(!st.bloq&&!any)iss.push(["e","Nada foi pedido: marque o bloqueio Sisbajud ou ao menos uma consulta."]);
  const ex=st.ex.filter(e=>e.nome||e.doc||e.mae||e.nasc);
  if(!ex.length)iss.push(["e","Informe ao menos um executado."]);
  ex.forEach((e,i)=>{const d=dig(e.doc),who=e.nome||("executado "+(i+1));
    if(d){if(!(d.length===11||d.length===14))iss.push(["e",`${who}: CPF/CNPJ com ${d.length} dígitos.`]);else if(!docOk(d))iss.push(["e",`${who}: ${docKind(d)} ${fmtDoc(d)} inválido (dígito verificador).`])}
    else{if(st.bloq)iss.push(["e",`${who}: o bloqueio no Sisbajud exige CPF/CNPJ.`]);if(!(e.mae||e.pai)||!e.nasc)iss.push(["e",`${who}: sem CPF/CNPJ, a CACE exige filiação e data de nascimento.`])}
    if(!e.nome)iss.push(["w",`Executado ${i+1}: informe o nome, para constar no "outro/obs." das consultas.`]);
    if(st.bloq&&d&&fmtVal(e.valor)===null)iss.push(["e",`${who}: valor do bloqueio "${e.valor}" não reconhecido.`]);
    if(st.bloq&&d&&!e.valor)iss.push(["e",`${who}: falta o valor do bloqueio.`])});
  if(st.bloq){if(!st.inf)iss.push(["e","Valor ínfimo: marque Não ou Sim. Sem essa informação, a CACE transfere todos os valores bloqueados."]);
    if(st.inf==="sim"&&!String(st.infv).trim())iss.push(["e","Valor ínfimo marcado como Sim: informe o valor em reais ou o percentual."]);
    if(!dig(st.ag))iss.push(["e","Informe a agência da CEF da comarca (número)."]);
    if(st.teim&&!/^\d+$/.test(String(st.teim).trim()))iss.push(["e","Teimosinha: informe só o número de dias, ou deixe em branco."])}
  SYSN.forEach((n,si)=>{const y=st.sys[n];if(!(y.on||y.o.length))return;
    if(!y.o.length)iss.push(["e",`${n}: marque qual consulta ou providência fazer.`]);
    y.o.forEach(j=>{if(/_/.test(SEG[si].plain[j])){const v=y.bl[j]||[];const need=(SEG[si].plain[j].match(/_+/g)||[]).length;for(let k=0;k<need;k++)if(!(v[k]||"").trim())iss.push(["e",`${n}: preencha "${(BLN[n]&&BLN[n][j]&&BLN[n][j][k])||"campo"}" em "${OPTS[si][j]}".`])}});
    if(n==="RENAJUD"&&y.o.includes(3)&&![4,5,6,7].some(j=>y.o.includes(j)))iss.push(["e","RENAJUD: na inclusão de restrição, marque o tipo (transferência, licenciamento, circulação ou penhora)."]);
    if(n==="RENAJUD"&&[4,5,6,7].some(j=>y.o.includes(j))&&!y.o.includes(3))iss.push(["w","RENAJUD: tipo de restrição marcado sem marcar \"inclusão de restrição de veículo\"."]);
    if(n==="CRCJUD"&&y.o.includes(1)&&![2,3,4,5,6,7,8].some(j=>y.o.includes(j)))iss.push(["e","CRCJUD: marque qual registro (nascimento, casamento, óbito etc.)."]);
    if(!st.auto&&!/\d{3}\.\d{3}|\d{2}\.\d{3}\.\d{3}\/|filia|nasc/i.test(y.obs||""))iss.push(["w",`${n}: o "outro/obs." não identifica o executado (nome e CPF/CNPJ).`]);
    if(/\b(defiro|determino)\b/i.test(y.obs||""))iss.push(["w",`${n}: o "outro/obs." traz trecho da decisão; deixe só os dados.`])});
  return iss}
/* ler decisão (pré-preenchimento) */
function fromDecision(txt,st){st=st||blank();const t=txt.replace(/\s+/g," ");const n=nrmC(t);const got=[];
  const docs=[];const reD=/(?:([A-ZÀ-Ú][A-ZÀ-Úa-zà-ú0-9.&' ]{3,80}?)\s*[,(–-]?\s*(?:inscrit[oa] no |portador[a]? do )?)?(?:CPF\/CNPJ|CPF|CNPJ)(?:\/MF)?\s*(?:n[º°.]?\s*|sob o n[º°.]?\s*)?:?\s*(\d{2,3}\.?\d{3}\.?\d{3}[\/-]?\d{0,4}-?\d{2})/g;let m;
  while((m=reD.exec(t))){const d=dig(m[2]);if(docs.some(x=>dig(x.doc)===d))continue;let nm=(m[1]||"").replace(/^.*\b(executad[oa]s?|devedor[a]?|ré|réu|requerid[oa])\s+/i,"").replace(/[,\s]+$/,"").trim();if(nm.split(" ").length>8)nm=nm.split(" ").slice(-6).join(" ");docs.push({nome:nm,doc:fmtDoc(d),mae:"",pai:"",nasc:"",valor:""})}
  if(docs.length){st.ex=docs;got.push(docs.length+" CPF/CNPJ")}
  const sent=t.split(/(?<=[.;])\s+/);const has=(s,re)=>re.test(nrmC(s));
  const SY={SISBAJUD:/sisbajud|bacenjud|bacen\b/,RENAJUD:/renajud/,INFOJUD:/infojud/,SERASAJUD:/serasajud|serasa/,CNIB:/cnib|central nacional de indisponibilidade/,INFOSEG:/infoseg/,CRCJUD:/crc ?jud|\bcrc\b/,"PENHORA ONLINE-ONR":/\bonr\b|penhora online de imov|sistema de registro eletronico de imov|\bsrei\b/,PREVJUD:/prevjud|cnis/,SNIPER:/sniper/,SIDAGO:/sidago/};
  const set=(k,j)=>{const y=st.sys[k];y.on=true;if(j&&!y.o.includes(j))y.o.push(j)};
  if(/bloqueio|penhora (on ?line|eletronica)|constricao de (valores|ativos)|teimosinha|indisponibilidade de (valores|ativos financeiros)/.test(n)&&/sisbajud|bacenjud|on ?line|teimosinha|ativos financeiros/.test(n)){st.bloq=true;got.push("bloqueio Sisbajud");
    const vs=[...t.matchAll(/R\$\s?([\d.]+,\d{2})/g)].map(x=>x[1]);if(vs.length){const v=vs.sort((a,b)=>parseFloat(b.replace(/\./g,"").replace(",","."))-parseFloat(a.replace(/\./g,"").replace(",",".")))[0];st.ex.forEach(e=>e.valor=fmtVal(v));got.push("valor R$ "+fmtVal(v))}
    const tm=n.match(/teimosinha[^.]{0,80}?(\d{1,3})\s*(?:\(\w+\)\s*)?dias|(\d{1,3})\s*(?:\(\w+\)\s*)?dias[^.]{0,60}teimosinha|reiteracao automatica[^.]{0,80}?(\d{1,3})\s*dias/);if(tm){st.teim=tm[1]||tm[2]||tm[3];got.push("teimosinha "+st.teim+" dias")}}
  sent.forEach(s=>{const ns=nrmC(s);const ks=Object.keys(SY).filter(k=>SY[k].test(ns));if(!ks.length)return;
    ks.forEach(k=>{if(k==="SISBAJUD"&&!/endereco|saldo|agencias|contas|sigilo|extrato/.test(ns))return;st.sys[k].on=true;
      if(/endereco/.test(ns)&&["SISBAJUD","RENAJUD","INFOJUD","SERASAJUD","INFOSEG","PREVJUD","SNIPER"].includes(k))set(k,1);
      if(k==="SISBAJUD"){if(/saldo/.test(ns))set(k,2);if(/agencias|contas/.test(ns))set(k,3);if(/sigilo bancario|quebra/.test(ns))set(k,5)}
      if(k==="RENAJUD"){if(/\bbens|veiculos|pesquisa de veic/.test(ns))set(k,2);if(/restric|bloqueio|impedimento/.test(ns)){set(k,3);if(/transferencia/.test(ns))set(k,4);if(/licenciamento/.test(ns))set(k,5);if(/circulacao/.test(ns))set(k,6);if(/penhora/.test(ns))set(k,7)}if(/alienacao fiduciaria/.test(ns))set(k,8);if(/\bcnh\b|habilitacao/.test(ns))set(k,10)}
      if(k==="INFOJUD"){if(/cpf|cnpj|cadastr/.test(ns)&&!/endereco/.test(ns))set(k,2);if(/declarac|imposto de renda|sigilo fiscal|\bbens\b|dirpf|dimob|dose|decred/.test(ns)){set(k,3);const ys=[...s.matchAll(/\b(20\d{2})\b/g)].map(x=>x[1]);if(ys.length){st.sys.INFOJUD.bl[3]=[[...new Set(ys)].join("/")]}}}
      if(k==="SERASAJUD"){if(/inclus|negativ|inscric/.test(ns)){set(k,2);const v=(s.match(/R\$\s?([\d.]+,\d{2})/)||[])[1];st.sys.SERASAJUD.bl[2]=[v?fmtVal(v):"",st.ex.map(e=>e.nome).filter(Boolean).join(", ")]}if(/historico/.test(ns))set(k,3)}
      if(k==="CNIB"&&/indisponibilidade|inclus/.test(ns))set(k,1);
      if(k==="INFOSEG"&&/vinculo|empregat/.test(ns))set(k,2);
      if(k==="SNIPER"&&/patrimon|bens|investig/.test(ns))set(k,2);
      if(k==="PREVJUD"){if(/medic/.test(ns))set(k,2);if(/previdenc|cnis|vinculo|beneficio/.test(ns))set(k,3)}
      if(k==="PENHORA ONLINE-ONR"){if(/pesquis|consulta|busca/.test(ns))set(k,1);if(/penhora/.test(ns)&&!/penhora online/.test(ns.replace("penhora online-onr","")))set(k,2)}
      if(k==="CRCJUD"){set(k,1);[["nascimento",2],["casamento",3],["obito",4],["emancipac",5],["interdic",6],["ausencia",7],["uniao estavel",8]].forEach(([w,j])=>{if(ns.includes(w))set(k,j)})}
      if(k==="SIDAGO")set(k,1)});
    got.push(ks.join(", "))});
  if(/\bsiel\b/i.test(t))got.push("SIEL não faz parte da certidão da CACE: a própria Secretaria consulta e junta o resultado");
  return{st,got:[...new Set(got)]}}
function nrmC(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}

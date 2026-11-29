/* ===== Checklist da decisão: lógica (sem DOM) ===== */
const CK_N=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const CK_ENT={nbsp:" ",amp:"&",lt:"<",gt:">",quot:'"',ordf:"ª",ordm:"º",sect:"§",ccedil:"ç",Ccedil:"Ç",ldquo:"“",rdquo:"”",lsquo:"‘",rsquo:"’",ndash:"–",mdash:"—",hellip:"…"};
"aeiou".split("").forEach(v=>{const m={a:"áàâãä",e:"éèêë",i:"íìîï",o:"óòôõö",u:"úùûü"}[v];["acute","grave","circ","tilde","uml"].forEach((k,i)=>{const c=m[i];if(c&&c.trim()){CK_ENT[v+k]=c;CK_ENT[v.toUpperCase()+k]=c.toUpperCase()}})});
const ckText=h=>/<\s*(p|br|span|div|strong)\b/i.test(h)?h.replace(/\r/g,"").replace(/<br\s*\/?>/gi,"\n").replace(/<\/(p|li|div|tr|h\d)>/gi,"\n").replace(/<td[^>]*>/gi," ").replace(/<[^>]+>/g,"").replace(/&(#\d+|[a-z]+);/gi,(m,e)=>e[0]==="#"?String.fromCharCode(+e.slice(1)):(CK_ENT[e]!==undefined?CK_ENT[e]:m)):h.replace(/\r/g,"");
/* marcadores */
const CMD=/\b(intime[m]?-se|intimem-se|cite[m]?-se|citem-se|expe[cç]a[m]?-se|oficie[m]?-se|encaminhe[m]?-se|remeta[m]?-se|junte[m]?-se|certifique-se|aguarde-se|notifique[m]?-se|publique-se|arquive[m]?-se|desarquive[m]?-se|retifique-se|anote-se|cadastre-se|inclua-se|exclua-se|designe-se|redesigne-se|evolua-se|altere-se|solicite[m]?-se|requisite[m]?-se|comunique[m]?-se|lavre-se|apense[m]?-se|desapense[m]?-se|d[eê]-se vista|abra-se vista|fa[cç]am-se conclusos|venham(?: os autos)? conclusos|conclusos para|providencie-se|providencie|promova-se|reitere-se|renove-se|proceda-se [aào]|atualize-se|libere-se|transfira-se|bloqueie-se|desbloqueie-se|penhore-se|avalie-se|registre-se|averbe-se|baixe-se|devolva-se|restitua-se|archive|deposite-se|calcule-se|remetam-se|encaminhem-se)\b/i;
const CMD2=/\b(a (secretaria|escrivania|serventia|unidade) (dever[áa]|promover[áa]|expedir[áa]|providenciar[áa]|certificar[áa]|intimar[áa])|dever[áa] a (secretaria|escrivania)|dever[áa]o? ser (intimad|citad|expedid|oficiad|encaminhad|remetid|juntad|certificad|notificad|cadastrad|designad)\w*|ser[áa]o? (intimad|citad|expedid|oficiad|encaminhad|remetid|notificad)\w*)/i;
const FICA=/\bfica[m]? (a |o |as |os )?(parte|partes|autor|autora|r[ée]u|r[ée]|requerente|requerid[oa]|exequente|executad[oa]|advogad|procurador|perit|interessad|ministerio|mp\b|defensoria|intimad|citad)[^.]{0,60}?\b(intimad|citad|notificad)[oa]s?\b|\bfica[m]? intimad[oa]s?\b/i;
const DECI=/\b(fica[m]? (est[ea] )?(desde j[áa] )?nomead[oa]s?|DEFIRO|INDEFIRO|HOMOLOGO|JULGO|CONDENO|FIXO|NOMEIO|DECLARO|RECEBO|DETERMINO a suspens|SUSPENDO|REVOGO|MANTENHO|CONCEDO|DECRETO|EXTINGO|ACOLHO|REJEITO|CONHE[CÇ]O|ADMITO|CONVERTO|ARBITRO|AUTORIZO|DESIGNO|ATRIBUO)\b/i;
const DISP=/\bfica[m]? dispensad[oa]s?\b|\bdispens[ao]\b[^.]{0,40}\b(intima|cita|expedi)/i;
const PARTY=/\b(faculto [àa]s? partes|dever[áa]o? (a parte|as partes|o autor|a autora|o r[ée]u|a r[ée]|o perito|o exequente|o executado|a requerida|o requerido)|o laudo dever[áa]|a resposta dever[áa]|dever[áa] vir acompanhad|dever[áa] (comprovar|apresentar|juntar|recolher|informar|depositar|pagar))\b/i;
const COND=/^(com a juntada|com o laudo|com a contesta|com a resposta|com a manifesta|com o retorno|com a devolu|com a informa|com o cumprimento|com o pagamento|com o dep[oó]sito|informad[oa]|juntad[oa]|apresentad[oa]|cumprid[oa]|decorrido|transcorrido|esgotado|havendo|n[aã]o havendo|em caso de|na hip[oó]tese|se |caso |ap[oó]s|apos|uma vez|sobrevindo|vindo|vindos|retornando|realizad[oa]|efetivad[oa]|frustrad[oa]|infrut[ií]fer[oa]|positiv[oa]|negativ[oa]|quando)/i;
const INHERIT=/^(nesse caso|neste caso|nessa hip[oó]tese|nesta hip[oó]tese|em seguida|ap[oó]s,|ato cont[ií]nuo)/i;
const SKIP=/^(cumpra-se\.?|intimem-se\.?|publique-se\.?|registre-se\.?|p\.?\s?r\.?\s?i\.?|proceda-se conforme o determinado\.?|[àa] secretaria(?: para)? (providenciar|cumprir)\.?|determino o seguinte:?|pois bem\.?)$/i;
const ABBR=/\b(art|arts|n|nº|Rel|fls|fl|p|pp|inc|Dr|Dra|Des|Min|Sr|Sra|Exmo|Exma|Ltda|cf|v|ex|al|Proc|Res|Prov|Port|Dec|Lei|Súm|Sum|S\.A|c\/c|ss|ap|Ag|Resp|REsp|RE)\./g;
function ckPrazo(s){const m=s.match(/\b(?:no prazo (?:comum )?de|em(?: at[ée])?|dentro de|pelo prazo de|prazo de)\s+(\d{1,3})\s*(?:\([^)]*\)\s*)?(dias? [úu]teis|dias? corridos|dias?|horas?|meses|m[eê]s|anos?)/i)||s.match(/\((cinco|dez|quinze|trinta|vinte|cinco dias)\s*dias\)/i);
  if(!m)return"";if(isNaN(+m[1])){const w={cinco:5,dez:10,quinze:15,vinte:20,trinta:30};return(w[CK_N(m[1]).split(" ")[0]]||m[1])+" dias"}return m[1]+" "+m[2].toLowerCase()}
function ckWho(s){const n=CK_N(s).replace(/portaria conjunta[^,;]*?n[o\u00ba]\s*[\d./]+/g,"").replace(/tutela[^,;.]{0,40}requerida/g,"");const L=[["inss|procuradoria federal|pfgo","INSS / Procuradoria"],["ministerio publico|\\bmp\\b|promotor","MP"],["defensoria","Defensoria"],["perit","Perito"],["junta medica","Junta Médica"],["parte autora|\\bautora?\\b|requerente|exequente|promovente","Parte autora"],["parte re\\b|\\breu\\b|\\ba re\\b|parte requerid|\\bo requerido\\b|\\ba requerida\\b|executad|promovid","Parte ré"],["testemunha","Testemunhas"],["partes\\b","Partes"],["detran","Detran"],["cartorio|registro de imoveis|registro civil","Cartório"],["banco|instituicao financeira","Banco"],["empregador|empresa","Empregador"],["conselho tutelar","Conselho Tutelar"],["creas|cras|assistente social|equipe interprofissional|psicossocial","Equipe técnica"]];
  return[...new Set(L.filter(([re])=>new RegExp(re).test(n)).map(x=>x[1]))].slice(0,3)}
function ckSplit(par){const ph=[];let t=par.replace(ABBR,m=>{ph.push(m);return"\u0001"+(ph.length-1)+"\u0002"});
  const out=t.split(/(?<=[.!?])\s+(?=["“(]?[A-ZÀ-Ú0-9])/).map(x=>x.replace(/\u0001(\d+)\u0002/g,(m,i)=>ph[+i]).trim()).filter(Boolean);return out}
function ckClean(txt){let L=ckText(txt).split("\n").map(l=>l.replace(/ /g," ").replace(/[ \t]+/g," ").trim());
  let st=L.findIndex(l=>/^(D ?E ?C ?I ?S ?[AÃ] ?O|DESPACHO|SENTEN[CÇ]A|DECIS[AÃ]O|ATO ORDINAT[OÓ]RIO)\b/i.test(l)&&l.length<80);
  if(st<0)st=0;else st+=1;
  let en=L.length;for(let i=st;i<L.length;i++){if(/^_{5,}/.test(L[i])||/^ANEXO\b/i.test(L[i])||/^AUTOS N\.?\s*:/i.test(L[i])){en=i;break}}
  return L.slice(st,en)}
function isQuote(p){const n=p.trim();if(/^["“”']/.test(n))return true;if(/\((TJ[A-Z]{1,3}|STJ|STF|TRF\d?|TST|TRT\d*)\s*,/.test(n)||/\bRel\.\s/.test(n)&&/julgad[oa] em/i.test(n))return true;
  const w=n.split(/\s+/).slice(0,6).join(" ");return w.length>15&&w===w.toUpperCase()&&/[A-Z]{4,}/.test(w)&&/\.\s/.test(n.slice(0,80))}
function analyze(txt){const lines=ckClean(txt);const items=[];let sec="",prevCond="",lastItem=null,forca=false,signEnd=false;
  const paras=[];let cur=null;
  lines.forEach(l=>{if(!l){cur=null;return}
    if(/^([a-z]|[ivxlc]+|\d{1,2})\)\s+/i.test(l)&&paras.length){paras[paras.length-1].sub.push(l.replace(/^([a-z]|[ivxlc]+|\d{1,2})\)\s+/i,"").replace(/[;.]\s*$/,""));return}
    if(/^\d{1,2}(\.\d)*\.?\s+[A-ZÀ-Ú][^.:]{2,80}$/.test(l)&&l.length<90){paras.push({sec:l.replace(/^\d{1,2}(\.\d)*\.?\s+/,""),t:"",sub:[]});cur=null;return}
    if(/^\$\{|nesta data\.?$|^datado e assinado|^assinado (digital|eletr)/i.test(l)){return}
    if(/^(juiz|ju[ií]za) de direito$|^(desembargador|magistrad)/i.test(l)){return}
    paras.push({t:l,sub:[]})});
  paras.forEach(p=>{if(p.sec!==undefined&&!p.t){sec=p.sec;return}
    if(isQuote(p.t))return;
    if(/for[cç]a de (mandado|of[ií]cio|alvar[áa])|despacho-mandado|servir[áa] (como|de) (mandado|of[ií]cio)/i.test(p.t))forca=true;
    const ss=ckSplit(p.t);
    ss.forEach((s,idx)=>{const n=s.trim();if(!n||SKIP.test(n))return;
      let kind=null;
      if(DISP.test(n))kind="nao";
      else if(CMD.test(n)||CMD2.test(n))kind="fazer";
      else if(FICA.test(n))kind="intimado";
      else if(PARTY.test(n))kind="prazo";
      else if(DECI.test(n))kind="decidido";
      if(!kind){if(lastItem&&/:\s*$/.test(n)===false&&/^(a resposta|o laudo|a perícia|a pericia)\b/i.test(n))kind="prazo";else return}
      let cond="";const head=n.split(/,\s/)[0];
      if(COND.test(n)&&kind!=="decidido"){cond=head.length<140?head:"";}
      if(INHERIT.test(n)&&prevCond)cond=prevCond;
      if(!cond&&/\b(intim[aá]-l[oa]|cit[aá]-l[oa]|-l[oa]s? para)\b/i.test(n)&&lastItem&&lastItem.cond)cond=lastItem.cond;
      if(kind==="decidido"&&COND.test(n)){cond=head.length<140?head:""}
      let who=ckWho(cond?n.slice(head.length):n);if(!who.length&&/-l[oa]s?\b/.test(n)&&lastItem)who=lastItem.who;
      const it={kind,txt:n,cond,sec,prazo:ckPrazo(n),who,sub:idx===ss.length-1?p.sub.slice():[]};
      if(/^(se |caso |havendo |em caso de )/i.test(n))prevCond=cond||head;else if(!INHERIT.test(n))prevCond=cond||prevCond&&idx>0?prevCond:"";
      if(kind==="decidido"&&/nomead|NOMEIO/i.test(n))it.note="Nomeação: intimar o nomeado, se a decisão mandar.";
      items.push(it);lastItem=it});
    if(p.sub.length&&!ss.length&&lastItem)lastItem.sub.push(...p.sub)});
  /* subitens que vieram em parágrafo separado do item "para:" */
  items.forEach(it=>{it.later=!!it.cond;it.id=CK_N(it.txt).replace(/[^a-z0-9]/g,"").slice(0,40)});
  return{items,forca}}

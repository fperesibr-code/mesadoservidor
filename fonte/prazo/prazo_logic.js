/* ===== Contador de prazos: lógica (sem DOM) ===== */
const PZ=/*PZDATA*/{};
const NAC={"01-01":"Confraternização Universal","04-21":"Tiradentes","05-01":"Dia do Trabalho","09-07":"Independência do Brasil","10-12":"Nossa Senhora Aparecida","11-02":"Finados","11-15":"Proclamação da República","11-20":"Dia Nacional de Zumbi e da Consciência Negra","12-25":"Natal"};
const NACF={"10-12":"Lei nº 6.802/1980","11-20":"Lei nº 14.759/2023"};
const CAL_ANOS=[2024,2025,2026];
const pd=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(Date.UTC(y,m-1,d))};
const fd=d=>d.toISOString().slice(0,10);
const add=(s,n)=>{const d=pd(s);d.setUTCDate(d.getUTCDate()+n);return fd(d)};
const br=s=>s.split("-").reverse().join("/");
const DOW=["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado"];
const dow=s=>pd(s).getUTCDay();
const TIDX={};(PZ.T||[]).forEach(e=>{(TIDX[e.d]=TIDX[e.d]||[]).push(e)});
let LOCAIS=[];/* suspensões/feriados acrescentados pelo usuário: {a,b,desc,fund,kind,com} */
let EXCL=[],EXS=new Set();/* datas da base desconsideradas neste navegador: {d,desc} */
function setExcl(a){EXCL=Array.isArray(a)?a:[];EXS=new Set(EXCL.map(x=>x.d))}
/* classifica um dia: kind = util | naoutil | suspensao | reduzido ; reasons = [{t,f}] */
function dia(s,com,eca){const r=[];let k="util";const y=+s.slice(0,4),md=s.slice(5);
  const set=(kk,t,f)=>{r.push({t,f,k:kk});if(kk==="aviso")return;if(kk==="suspensao")k="suspensao";else if(kk==="naoutil"&&k!=="suspensao")k="naoutil";else if(kk==="reduzido"&&k==="util")k="reduzido"};
  const w=dow(s);if(w===0||w===6)set("naoutil",w===0?"Domingo":"Sábado","Art. 216 do CPC");
  const ex=EXS.has(s);/* data desconsiderada: valem só o fim de semana e o que o usuário acrescentou */
  if(!ex){
  (TIDX[s]||[]).forEach(e=>{if(e.only&&!e.only.includes(com))return;set({reduzido:"reduzido",suspensao:"suspensao",aviso:"aviso"}[e.kind]||"naoutil",e.desc+(e.only&&e.only.length<3?" ("+e.only.join(", ")+")":""),e.fund)});
  if(NAC[md]&&!(TIDX[s]||[]).some(e=>e.kind!=="reduzido"&&!e.only))set("naoutil",NAC[md]+" (feriado nacional)",NACF[md]||"Lei nº 662/1949, com a redação da Lei nº 10.607/2002");
  (PZ.REC||[]).forEach(x=>{if(s>=x.a&&s<=x.b)set("naoutil","Recesso forense",x.fund)});
  if(!eca.noRecessoSusp&&(md>="12-20"||md<="01-20"))set("suspensao","Suspensão dos prazos de 20/12 a 20/1","Art. 220 do CPC e art. 3º da Resolução CNJ nº 244/2016");
  (PZ.SUS||[]).forEach(x=>{if(s>=x.a&&s<=x.b)set("suspensao",x.desc,x.fund)});
  ((PZ.MUN||{})[com]||[]).forEach(m=>{if(m.md===md)set("naoutil",m.desc+" (feriado municipal de "+com+")",m.fund+(y!==2026?". Data repetida da lista de "+(PZ.MUNUPD||"2026")+"; confira se não mudou neste ano":""))});
  }
  LOCAIS.forEach(x=>{if(s>=x.a&&s<=(x.b||x.a)&&(!x.com||x.com===com))set(x.kind||"suspensao",x.desc,x.fund||"Acrescentado neste navegador")});
  return{s,k,r,ex,semCal:!CAL_ANOS.includes(y)}}
const util=x=>x.k==="util"||x.k==="reduzido";
/* tem expediente: a suspensão de prazos processuais não impede o vencimento de prazo material */
const expediente=x=>!x.r.some(r=>r.k==="naoutil"||r.k==="reduzido");
function proxExpediente(s,com,o){let d=add(s,1);for(let i=0;i<400;i++){if(expediente(dia(d,com,o)))return d;d=add(d,1)}return d}
/* próximo dia útil (expediente) a partir de s, inclusive se inc */
function proxUtil(s,com,o,inc,semReduzido){let d=inc?s:add(s,1);for(let i=0;i<400;i++){const x=dia(d,com,o);if(x.k==="util"||(x.k==="reduzido"&&!semReduzido))return d;d=add(d,1)}return d}
/* proximo dia contável: útil, sem suspensão e sem expediente reduzido (art. 224, § 1º) */
const proxConta=(s,com,o,inc)=>proxUtil(s,com,o,inc,true);
const MEIOS={
 projudi:{l:"Intimação de advogado expedida no Projudi (vai ao DJEN)",d:"Data da expedição da intimação no Projudi",h:"Use a data da movimentação \"Intimação Expedida\". Como o próprio Projudi registra, a intimação é disponibilizada no 1º dia útil seguinte e publicada no 2º; a contagem começa no 3º dia útil.",f:"Art. 4º, §§ 3º e 4º, da Lei nº 11.419/2006 e art. 224, §§ 2º e 3º, do CPC"},
 djen:{l:"Diário de Justiça Eletrônico, com a data de disponibilização conhecida",d:"Data da disponibilização no DJEN ou DJe",h:"Use quando souber a data exata em que a intimação foi disponibilizada no diário.",f:"Art. 224, §§ 2º e 3º, do CPC"},
 lida:{l:"Intimação eletrônica pessoal lida no Projudi (MP, Defensoria, Procuradoria)",d:"Data da leitura",h:"Use a data da movimentação \"Intimação Lida\" ou da ciência registrada pelo intimado.",f:"Art. 231, V, do CPC e art. 5º, §§ 1º e 2º, da Lei nº 11.419/2006"},
 tacita:{l:"Intimação eletrônica pessoal sem leitura (10 dias)",d:"Data do envio da intimação",h:"Sem leitura, a intimação se considera feita ao fim de 10 dias corridos do envio.",f:"Art. 231, V, do CPC e art. 5º, § 3º, da Lei nº 11.419/2006"},
 domicilio:{l:"Citação pelo Domicílio Judicial Eletrônico, confirmada",d:"Data da confirmação do recebimento",h:"O prazo começa no 5º dia útil seguinte à confirmação.",f:"Art. 231, IX, do CPC"},
 ar:{l:"Correio (AR)",d:"Data da juntada do AR nos autos",h:"Atenção: vale a data em que o AR foi juntado aos autos, e não a data em que o destinatário recebeu a carta.",f:"Art. 231, I, e art. 224 do CPC"},
 mandado:{l:"Oficial de justiça (mandado)",d:"Data da juntada do mandado cumprido",h:"Atenção: vale a juntada do mandado cumprido, e não o dia da diligência do oficial.",f:"Art. 231, II, e art. 224 do CPC"},
 carta:{l:"Carta precatória, rogatória ou de ordem",d:"Data da juntada do comunicado ou da carta cumprida",h:"Vale a juntada do comunicado do juízo deprecado ou, na falta dele, da carta cumprida.",f:"Art. 231, VI, e art. 224 do CPC"},
 cartorio:{l:"Na Secretaria ou em audiência",d:"Data da intimação (data do ato)",h:"Vale o dia em que a intimação foi feita em audiência ou na Secretaria.",f:"Art. 231, III, e art. 224 do CPC"},
 parte:{l:"Ato a ser praticado pela própria parte, sem advogado",d:"Data em que a parte recebeu a comunicação",h:"Ex.: intimação pessoal para pagar, comparecer ou cumprir obrigação. O prazo conta da data da comunicação à parte.",f:"Art. 231, § 3º, e art. 224 do CPC"},
 edital:{l:"Edital de citação ou intimação",d:"Data da disponibilização do edital no diário",h:"Use a data em que o edital foi disponibilizado no DJE. A página soma sozinha o prazo do edital e só depois começa a contar o prazo da resposta.",f:"Art. 231, IV, e art. 257, III, do CPC"},
 carga:{l:"Retirada dos autos em carga",d:"Data da carga",h:"",f:"Art. 231, VIII, e art. 224 do CPC"},
 outro:{l:"Outro marco (dia do começo já definido)",d:"Dia do começo do prazo",h:"A contagem começa no primeiro dia útil seguinte à data informada.",f:"Art. 224 do CPC"}};
/* calcula: o={com,meio,data,dias,dobra:'nao'|'mp'|'faz'|'dp',regime:'uteis'|'eca'} */
function calcula(o){const com=o.com,cor=o.regime==="corridos",E={noRecessoSusp:cor},av=[],passos=[];let ini,gapBase="";
  const n0=parseInt(o.dias,10);if(!(n0>0)||!o.data)return null;
  let n=n0,dobraTxt="";
  if(o.dobra!=="nao"&&cor)av.push("O prazo em dobro é benefício processual (arts. 180, 183 e 186 do CPC) e não alcança prazo de direito material. O prazo foi contado de forma simples.");
  else if(o.dobra!=="nao"){if(o.regime==="eca"&&(o.dobra==="mp"||o.dobra==="faz"))av.push("No ECA, é vedado o prazo em dobro para o Ministério Público e para a Fazenda Pública (art. 152, § 2º, do ECA). O prazo foi contado de forma simples.");
    else{n=n0*2;dobraTxt={mp:"em dobro para o Ministério Público (art. 180 do CPC)",faz:"em dobro para a Fazenda Pública (art. 183 do CPC)",dp:"em dobro para a Defensoria Pública (art. 186 do CPC"+(o.regime==="eca"?"; aplicável ao ECA, conforme o STJ":"")+")"}[o.dobra]}}
  const m=o.data;let base=m;
  if(cor){ini=add(m,1);passos.push(`Dia do começo: ${br(m)}. Exclui-se esse dia e a contagem começa no dia seguinte, ${br(ini)}, computando-se todos os dias, inclusive sábados, domingos e feriados (art. 132 do Código Civil).`)}
  else if(o.meio==="projudi"){const disp=proxUtil(m,com,E,false),pub=proxUtil(disp,com,E,false);base=pub;passos.push(`Intimação expedida no Projudi em ${br(m)}. Disponibilização no DJEN no 1º dia útil seguinte, ${br(disp)}, e publicação no 2º dia útil, ${br(pub)} (art. 4º, § 3º, da Lei nº 11.419/2006 e art. 224, § 2º, do CPC).`);ini=proxConta(pub,com,E,false);passos.push(`A contagem começa no primeiro dia útil seguinte à publicação: ${br(ini)} (art. 4º, § 4º, da Lei nº 11.419/2006 e art. 224, § 3º, do CPC).`)}
  else if(o.meio==="djen"){const pub=proxUtil(m,com,E,false);base=pub;passos.push(`Disponibilizada em ${br(m)}; considera-se publicada em ${br(pub)}, primeiro dia útil seguinte (art. 224, § 2º, do CPC).`);ini=proxConta(pub,com,E,false);passos.push(`A contagem começa no primeiro dia útil seguinte à publicação: ${br(ini)} (art. 224, § 3º, do CPC).`)}
  else if(o.meio==="lida"){let c=m;const x=dia(m,com,E);if(!util(x)){c=proxUtil(m,com,E,false);base=c;passos.push(`Leitura em ${br(m)}, dia não útil: a intimação considera-se feita em ${br(c)} (art. 5º, § 2º, da Lei nº 11.419/2006).`)}else passos.push(`Intimação considerada feita na data da leitura, ${br(c)} (art. 5º, § 1º, da Lei nº 11.419/2006).`);base=c;ini=proxConta(c,com,E,false);passos.push(`A contagem começa no dia útil seguinte: ${br(ini)} (art. 231, V, do CPC).`)}
  else if(o.meio==="tacita"){const t=add(m,10);let c=t;if(!util(dia(t,com,E)))c=proxUtil(t,com,E,false);base=c;passos.push(`Enviada em ${br(m)}; sem leitura, a intimação considera-se feita ao fim dos 10 dias corridos, em ${br(c)}${c!==t?` (o 10º dia, ${br(t)}, não era útil)`:""} (art. 5º, § 3º, da Lei nº 11.419/2006).`);ini=proxConta(c,com,E,false);passos.push(`A contagem começa no dia útil seguinte: ${br(ini)} (art. 231, V, do CPC).`)}
  else if(o.meio==="domicilio"){let d=m;for(let i=0;i<5;i++)d=proxUtil(d,com,E,false);base=d;ini=proxConta(d,com,E,true);passos.push(`Confirmação em ${br(m)}; o prazo começa no quinto dia útil seguinte: ${br(ini)} (art. 231, IX, do CPC).`)}
  else if(o.meio==="edital"){
    const pub=proxUtil(m,com,E,false);base=pub;
    const edN=Math.max(1,parseInt(o.edDias,10)||30),edCor=o.edReg!=="uteis";
    const fimEdital=(cor2=>{let d2=pub,c2=0,g2=0;while(c2<edN&&g2++<2000){d2=add(d2,1);if(cor2||util(dia(d2,com,E)))c2++}return d2});
    const fimEd=fimEdital(edCor),fimOutro=fimEdital(!edCor);
    passos.push(`Edital disponibilizado em ${br(m)}; considera-se publicado em ${br(pub)}, primeiro dia útil seguinte (art. 224, § 2º, do CPC).`);
    passos.push(`O prazo do edital, de ${edN} ${edCor?"dias corridos":"dias úteis"}, corre da publicação e termina em ${br(fimEd)} (art. 257, III, do CPC). Nesse período nada corre contra o citado: serve só para dar publicidade.`);
    ini=proxConta(fimEd,com,E,false);
    if(edCor)gapBase=fimEd;/* no edital em dias corridos, os dias do edital foram contados: só o que vem depois dele é dia pulado */
    passos.push(`Terminado o prazo do edital, a contagem da resposta começa no primeiro dia útil seguinte, ${br(ini)}, que é o 1º dia do prazo (art. 231, IV, do CPC).`);
    av.push(`A forma de contar o prazo do edital é controvertida. Em ${edCor?"dias corridos":"dias úteis"}, como escolhido, ele termina em ${br(fimEd)}; em ${edCor?"dias úteis":"dias corridos"}, terminaria em ${br(fimOutro)}. O TJGO conta em dias corridos (3ª Câmara Cível, AC 5091809-30.2025.8.09.0051, j. 17/03/2026). Troque o campo "Contagem do prazo do edital" para ver o outro resultado inteiro.`)}
  else{ini=proxConta(m,com,E,false);passos.push(`Dia do começo: ${br(m)} (${MEIOS[o.meio].f}). Exclui-se esse dia e a contagem começa no primeiro dia útil seguinte: ${br(ini)} (art. 224 do CPC).`)}
  /* contagem */
  const lista=[];let d=add(m,1),cont=0,fim=null,guard=0;
  while(d<ini&&guard++<500){lista.push({x:dia(d,com,E),c:0});d=add(d,1)}
  d=ini;guard=0;
  while(cont<n&&guard++<1500){const x=dia(d,com,E);let conta=false;
    if(cor)conta=true;else if(o.regime==="eca")conta=x.k!=="suspensao";else conta=util(x);
    if(conta){cont++;lista.push({x,c:cont})}else lista.push({x,c:0});
    if(cont===n){fim=d;break}d=add(d,1)}
  let venc=fim;const xf=dia(fim,com,E);
  const prorroga=cor?!expediente(xf):xf.k!=="util";
  if(prorroga){venc=cor?proxExpediente(fim,com,E):proxConta(fim,com,E,false);
    passos.push(cor
      ?`O último dia (${br(fim)}) não teve expediente; o vencimento fica prorrogado para ${br(venc)} (art. 132, § 1º, do Código Civil).`
      :`O último dia (${br(fim)}) ${xf.k==="reduzido"?"teve expediente reduzido":"não foi útil"}; o vencimento passa para ${br(venc)} (art. 224, § 1º, do CPC).`);
    let dd=add(fim,1);while(dd<=venc){lista.push({x:dia(dd,com,E),c:0,pr:true});dd=add(dd,1)}}
  const pulados=lista.filter(l=>!l.c&&l.x.r.length);
  const antes=lista.filter(l=>l.x.s>(gapBase||base)&&l.x.s<ini&&dow(l.x.s)%6!==0&&l.x.r.some(r=>r.k!=="naoutil"||!/^(Sábado|Domingo)$/.test(r.t)));
  if(antes.length){const U=new Map();antes.forEach(l=>l.x.r.forEach(r=>{if(/^(Sábado|Domingo)$/.test(r.t))return;const k=r.t.replace(/ \(feriado nacional\)$/,"");if(!U.has(k))U.set(k,r.f)}));
    passos.splice(passos.length-1,0,`${antes.length===1||antes[0].x.s===antes[antes.length-1].x.s?"Em "+br(antes[0].x.s):"Entre "+br(antes[0].x.s)+" e "+br(antes[antes.length-1].x.s)} não houve contagem: ${[...U].map(([k,f])=>k+" ("+f+")").join("; ")}.`)}
  if(lista.some(l=>l.x.semCal)||dia(m,com,E).semCal)av.push(`O calendário de feriados do TJGO de ${[...new Set(lista.filter(l=>l.x.semCal).map(l=>l.x.s.slice(0,4)))].join(" e ")||m.slice(0,4)} ainda não foi carregado. Foram considerados os feriados nacionais fixos, a suspensão do art. 220 do CPC, o recesso já publicado e os feriados municipais. Carnaval, Semana Santa, Corpus Christi e pontos facultativos desse ano ainda não entram: confira quando o calendário sair.`);
  const avd=[...new Map(lista.flatMap(l=>l.x.r.filter(r=>r.k==="aviso").map(r=>[l.x.s,r]))).entries()];avd.forEach(([d,r])=>av.push(`${br(d)}: ${r.t} (${r.f}). O dia foi contado normalmente; confira se houve ato posterior suspendendo prazos.`));
  const mov=(PZ.MOV||{})[com];if(mov&&mov.length)av.push(`${com} tem feriado municipal de data móvel, que a contagem não considera: ${mov.map(x=>x.desc+" ("+x.txt+")").join("; ")}.`);
  const exc=[...new Set(lista.filter(l=>l.x.ex).map(l=>l.x.s))];
  if(exc.length)av.push(`${exc.length===1?"A data":"As datas"} ${exc.map(br).join("; ")} ${exc.length===1?"foi":"foram"} desconsiderada${exc.length===1?"":"s"} neste navegador e tratada${exc.length===1?"":"s"} como dia de expediente normal. Na base do TJGO consta como dia sem expediente ou de prazo suspenso.`);
  if(cor)av.push("Regime de prazo de direito material: contam-se todos os dias e não se aplica a suspensão de 20/12 a 20/1 (art. 220 do CPC), que alcança só prazo processual. Confira se o prazo do caso é mesmo material.");
  if(o.regime==="eca")av.push("No ECA, os prazos correm em dias corridos (art. 152, § 2º). A suspensão de 20/12 a 20/1 (art. 220 do CPC) foi aplicada por subsidiariedade; no procedimento infracional, confira a orientação adotada pela vara.");
  return{ini,fim,venc,n,n0,dobraTxt,lista,pulados,passos,av,exc,o}}
function textoCert(R){const o=R.o,M=MEIOS[o.meio];const reg=o.regime==="uteis"?"dias úteis":"dias corridos";
  const pul=R.pulados.filter(l=>(l.x.s>=R.ini||l.pr)&&!(o.regime==="eca"&&l.x.k!=="suspensao"&&!l.pr)&&o.regime!=="corridos").map(l=>`${br(l.x.s)} (${l.x.r.map(r=>r.t).join("; ")})`);
  const pl=(n,r)=>n===1?r.replace("dias úteis","dia útil").replace("dias corridos","dia corrido"):r;
  const marco=o.regime==="corridos"?"":`Marco: ${M.l} (${M.d.charAt(0).toLowerCase()+M.d.slice(1)}: ${br(o.data)}). `;
  return `Prazo de ${R.n0} ${pl(R.n0,reg)}${R.dobraTxt?", contado "+R.dobraTxt+", totalizando "+R.n+" "+pl(R.n,reg):""}. ${marco}${R.passos.join(" ")} Termo final: ${br(R.venc)}${pul.length?". Não foram computados: "+pul.join("; "):""}${R.exc&&R.exc.length?". Desconsideradas, por ato local, as datas: "+R.exc.map(br).join("; "):""}. Comarca considerada: ${o.com}.`}

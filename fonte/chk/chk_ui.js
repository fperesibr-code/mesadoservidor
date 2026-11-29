/* ===== Checklist da decisão: interface ===== */
{
const $=id=>document.getElementById(id);
const E3=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toastEl=document.getElementById("toast");const say3=t=>{toastEl.textContent=t;toastEl.classList.add("on");clearTimeout(say3.t);say3.t=setTimeout(()=>toastEl.classList.remove("on"),1800)};
const HL=new RegExp(CMD.source+"|"+CMD2.source+"|"+FICA.source+"|"+DISP.source+"|\\b(DEFIRO|INDEFIRO|HOMOLOGO|JULGO|CONDENO|FIXO|NOMEIO|DECLARO|DESIGNO|nomead[oa])\\b","gi");
const hl=t=>E3(t).replace(HL,m=>`<mark>${m}</mark>`);
const GR=[["agora","Fazer agora","Providências sem condição. Comece por aqui."],["depois","Fazer quando acontecer","Cada item depende do fato indicado em \"Quando\". Volte a este quadro quando ele ocorrer."],["prazo","Prazos e deveres de terceiros","O que partes, perito ou órgãos devem fazer. Serve para controlar prazo e conferir o que chegar."],["nao","Não fazer","Dispensas expressas na decisão."],["decidido","Decidido no ato","Para conferência e registro (cadastro, tarjas, anotações)."]];
let DK=null,KEY="";
const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return"dk_"+(h>>>0).toString(36)};
const getDone=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){return{}}};
const setDone=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
function grp(it){if(it.kind==="nao")return"nao";if(it.kind==="decidido")return"decidido";if(it.kind==="prazo")return"prazo";return it.cond?"depois":"agora"}
const RULES=[[/\b(intim|fica[m]? intimad)/i,12129],[/(encaminhe[m]?-se|remeta[m]?-se)[^.]{0,80}(junta m[eé]dica|perit|per[ií]cia)/i,10174],[/conclusos para senten/i,45],[/conclusos para decis/i,44],[/\bconclusos\b/i,21],[/\bcit(e|em|ar|a[cç][aã]o)\b|\bcite-se|citem-se/i,12126],[/expe[cç]a[m]?-se (novo )?mandado|mandado de/i,90],[/oficie|of[ií]cio/i,113],[/alvar[áa]/i,27],[/certifique-se/i,222],[/arquive/i,287],[/remet|encaminhe[m]?-se os autos (ao|[àa]) (tribunal|tj)/i,10051],[/cejusc|concilia[cç][aã]o|media[cç][aã]o/i,801],[/contadoria|c[áa]lculo/i,371]];
function movFor(it){if(!window.MOV||!(it.kind==="fazer"||it.kind==="intimado"))return null;const t=it.cond&&it.txt.startsWith(it.cond)?it.txt.slice(it.cond.length):it.txt;
  for(const[re,id]of RULES)if(re.test(t)){const d=window.MOV.get(id);if(d)return d}
  const r=window.MOV.score(t);return r&&r[0]&&r[0].v>16&&(!r[1]||r[0].v-r[1].v>3)?r[0].d:null}
function draw(){const out=$("dk_out");if(!DK){out.innerHTML="";return}
  if(!DK.items.length){out.innerHTML=`<div class="empty">Não encontrei comandos no texto (intime-se, expeça-se, a Secretaria deverá etc.). Confira se colou o ato inteiro.</div>`;return}
  const done=getDone();const act=DK.items.filter(i=>["agora","depois"].includes(grp(i)));const nd=act.filter(i=>done[i.uid]).length;
  let h=`<div class="dkbar"><div><b>${nd} de ${act.length}</b> providências marcadas como feitas</div><div class="bar"><i style="width:${act.length?Math.round(nd/act.length*100):0}%"></i></div>
  <div class="row"><button type="button" class="btn" id="dk_cp">Copiar checklist</button><button type="button" class="btn ghost" id="dk_rs">Desmarcar tudo</button></div></div>`;
  if(DK.forca)h+=`<div class="dkban">O ato tem força de mandado, ofício ou alvará. Em regra, não se expedem documentos apartados: a própria decisão é o instrumento (art. 136 do Código de Normas). Confira o que ela determina sobre vias e autenticação.</div>`;
  GR.forEach(([g,t,d])=>{const L=DK.items.filter(i=>grp(i)===g);if(!L.length)return;
    h+=`<div class="dkg dk-${g}"><p class="bt">${t} <small>${L.length}</small></p><p class="small" style="margin:0 0 8px">${d}</p>`;
    let lastSec=null;
    L.forEach(it=>{if(it.sec&&it.sec!==lastSec){h+=`<p class="dksec">${E3(it.sec)}</p>`;lastSec=it.sec}
      const mv=movFor(it);const chk=["agora","depois"].includes(g);
      h+=`<div class="dki${done[it.uid]?" ok":""}">${chk?`<label class="dkc"><input type="checkbox" data-uid="${it.uid}" ${done[it.uid]?"checked":""}><span class="sr">Feito</span></label>`:`<span class="dkdot"></span>`}
      <div class="dkb">${it.cond?`<p class="dkq">Quando: ${E3(it.cond)}</p>`:""}<p class="dkt">${hl(it.txt)}</p>
      ${it.sub.length?`<ul class="dks">${it.sub.map(s=>`<li>${E3(s)}</li>`).join("")}</ul>`:""}
      <div class="dkm">${it.prazo?`<span class="chip2">Prazo: ${E3(it.prazo)}</span>`:""}${it.who.map(w=>`<span class="chip2">${E3(w)}</span>`).join("")}${it.kind==="intimado"?`<span class="chip2">Intimação sai com a própria decisão</span>`:""}
      ${mv?`<button type="button" class="chip2 mvb" data-ask="${E3(it.cond&&it.txt.startsWith(it.cond)?it.txt.slice(it.cond.length):it.txt)}">Movimento provável: ${E3(mv.n)}</button>`:""}</div></div></div>`});
    h+=`</div>`});
  out.innerHTML=h}
function run(t){if(!t.trim()){DK=null;draw();return}DK=analyze(t);KEY=hash(t);DK.items.forEach((it,i)=>it.uid=i+"_"+it.id);draw();$("dk_out").scrollIntoView({behavior:"smooth",block:"start"})}
$("dk_go").addEventListener("click",()=>run($("dk_in").value));
$("dk_ex").addEventListener("click",()=>{$("dk_in").value=DK_EXAMPLE;run(DK_EXAMPLE)});
$("dk_out").addEventListener("change",e=>{const u=e.target.dataset.uid;if(!u)return;const d=getDone();if(e.target.checked)d[u]=1;else delete d[u];setDone(d);draw()});
$("dk_out").addEventListener("click",e=>{
  if(e.target.id==="dk_rs"){setDone({});draw();return}
  if(e.target.id==="dk_cp"){const d=getDone();let t="CHECKLIST DA DECISÃO (guia sem caráter oficial)\n";
    GR.forEach(([g,tt])=>{const L=DK.items.filter(i=>grp(i)===g);if(!L.length)return;t+="\n"+tt.toUpperCase()+"\n";
      L.forEach(it=>{const box=["agora","depois"].includes(g)?(d[it.uid]?"[x] ":"[ ] "):"- ";t+=box+(it.cond?"Quando "+it.cond.replace(/^./,c=>c.toLowerCase())+": ":"")+it.txt.replace(/^.{0,140}?,\s/,m=>it.cond&&m.startsWith(it.cond)?"":m)+(it.prazo?" (prazo: "+it.prazo+")":"")+"\n";it.sub.forEach(s=>t+="    • "+s+"\n")})});
    try{navigator.clipboard.writeText(t).then(()=>say3("Checklist copiado"),()=>say3("Não foi possível copiar"))}catch(x){say3("Não foi possível copiar")}return}
  const a=e.target.closest("[data-ask]");if(a&&window.MOV)window.MOV.ask(a.dataset.ask)});
}

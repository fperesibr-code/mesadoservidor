// Gerador de expedientes: interface do ofício.
// Regras: buscar elementos só por id (a ferramenta também roda dentro de outras páginas).
(function(){
const $=id=>document.getElementById(id);
if(!$("ex_root"))return;
const KEY="mesa_ofi_cfg";
const CFG_CAMPOS=["comarca","cidade","vara","end","contato","email","whats","magCargo","magNome","nome","cargo"];
let cfg={};try{cfg=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){cfg={}}
let P=null,CARDS=[],seq=0,DL=null,MODO="ofi",A=null,CAT=null,CATD={};
// De onde vem o ofício: "dec" cumpre decisão (mov. obrigatório), "ord" é ato ordinatório (sem mov.), "junta" é a perícia na Junta Médica (documento do catálogo)
let OFQ="dec";const ofOrd=()=>MODO==="ofi"&&OFQ==="ord";
// Na cópia publicada dentro do Claude o navegador não deixa baixar por link: lá se usa o capability "downloads".
try{if(window.claude&&typeof window.claude.use==="function")window.claude.use("downloads").then(d=>{DL=d||null;if(DL&&CARDS.length)desenha()}).catch(()=>{})}catch(e){}
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ----- dados da serventia ----- */
// a caixa fica escondida; a linha "Assina" do passo 3 abre, e fechar esconde de novo
function cfgAbre(){const b=$("ex_cfgbox");b.hidden=false;b.open=true}
$("ex_cfgbox").addEventListener("toggle",()=>{$("ex_cfgbox").hidden=!$("ex_cfgbox").open});
function salvaCfg(){try{localStorage.setItem(KEY,JSON.stringify(cfg))}catch(e){}}
function resumoCfg(){const s=[cfg.comarca,(cfg.vara||"").split(" - ")[0]].filter(Boolean).join(" · ");
  $("ex_cfgsum").textContent=s?s+" · salvo neste navegador":"preencha uma vez; fica salvo neste navegador"}
// Gancho para quem embute a ferramenta (o app de uma unidade): window.MESA_OFI = {padrao:{campo:valor},
// assinantes:[{nome,cargo}], eu:"nome"}. O padrão só preenche campo vazio; o site público não define nada disso.
const EXT=(window.MESA_OFI&&typeof window.MESA_OFI==="object")?window.MESA_OFI:null;
if(EXT&&EXT.padrao){let mud=0;const ant=EXT.padraoAntes||{};
  CFG_CAMPOS.forEach(k=>{const v=EXT.padrao[k],atual=String(cfg[k]||"").trim();
    if(v&&(!atual||(ant[k]&&[].concat(ant[k]).includes(atual)))){cfg[k]=v;mud=1}});if(mud)salvaCfg()}
const ASS=EXT&&Array.isArray(EXT.assinantes)?EXT.assinantes.filter(p=>p&&p.nome):[];
if(ASS.length&&!String(cfg.nome||"").trim()){const eu=ASS.find(p=>p.nome===EXT.eu)||null;if(eu){cfg.nome=eu.nome;salvaCfg()}}
CFG_CAMPOS.forEach(k=>{const el=$("ex_c_"+k);if(cfg[k]!=null)el.value=cfg[k];
  el.addEventListener("input",()=>{cfg[k]=el.value;salvaCfg();resumoCfg();CARDS.forEach(atualiza)})});
if(!cfg.magCargo)cfg.magCargo=$("ex_c_magCargo").value;
// Cargo de quem assina: lista fechada, com "Outro…" para digitar. Juiz(a) de Direito muda o texto do ofício.
const csel=$("ex_c_cargosel"),cinp=$("ex_c_cargo");
const ehJuiz=c=>/^ju[íi]za?\s+de\s+direito$/i.test(String(c||"").trim());
let cargoOutro=false;
function pintaCargo(){const v=String(cfg.cargo||"").trim(),op=[...csel.options].find(o=>o.value&&o.value!=="outro"&&o.value===v);
  csel.value=op?v:(v||cargoOutro?"outro":"");cinp.hidden=csel.value!=="outro";if(!cinp.hidden)cinp.value=v;
  const j=ehJuiz(v);$("ex_c_juiznota").hidden=!j;const q=$("ex_c_quem");if(q)q.disabled=j;$("ex_c_nome").disabled=j}
csel.addEventListener("change",()=>{cargoOutro=csel.value==="outro";if(cargoOutro){cfg.cargo="";cinp.hidden=false;cinp.value="";cinp.focus()}else{cfg.cargo=csel.value;cinp.hidden=true}
  salvaCfg();pintaCargo();CARDS.forEach(atualiza)});
pintaCargo();
if(ASS.length){const inp=$("ex_c_nome"),sel=document.createElement("select");sel.className="in";sel.id="ex_c_quem";
  ASS.forEach((p,i)=>sel.add(new Option(p.nome,String(i))));sel.add(new Option("Outra pessoa…","outra"));
  const i0=ASS.findIndex(p=>p.nome===cfg.nome);sel.value=i0>=0?String(i0):(cfg.nome?"outra":"0");
  inp.parentNode.insertBefore(sel,inp);inp.style.marginTop="8px";inp.hidden=sel.value!=="outra";
  const lb=inp.parentNode.querySelector("label");if(lb)lb.htmlFor="ex_c_quem";
  if(sel.value!=="outra"&&!cfg.nome){cfg.nome=ASS[0].nome;$("ex_c_nome").value=cfg.nome;salvaCfg()}
  // com o cargo no cadastro, a pessoa não escolhe: sai o que o gestor definiu ("Cargo na assinatura")
  const travaCargo=()=>{const p=sel.value!=="outra"?ASS[+sel.value]:null,c=p&&String(p.cargo||"").trim();
    csel.disabled=!!c;cinp.disabled=!!c;const nt=$("ex_c_cargonota");if(nt)nt.hidden=!c;
    if(c&&cfg.cargo!==c){cfg.cargo=c;salvaCfg()}pintaCargo()};
  sel.addEventListener("change",()=>{if(sel.value==="outra"){inp.hidden=false;inp.value="";cfg.nome="";inp.focus()}
    else{const p=ASS[+sel.value];inp.hidden=true;cfg.nome=p.nome;inp.value=p.nome}
    salvaCfg();travaCargo();CARDS.forEach(atualiza)});
  travaCargo()}
pintaCargo();resumoCfg();if(!cfg.comarca||!cfg.vara)cfgAbre();
setTimeout(()=>{tela();const i=EXT&&EXT.abre?TIPOS.findIndex(t=>t.n===EXT.abre):-1;if(i>=0){const b=$("ex_tiles").querySelector(`[data-tp="${i}"]`);if(b)b.click();
  // quem embute pode mandar a certidão de trânsito já com os intimados da calculadora: EXT.transito={com,reg,L}
  const t=EXT.transito;if(t&&Array.isArray(t.L)&&CAT&&CAT.id==="certidao"){CATD.mItem="cert-transito";CATD._cz={"k|dtTrans":{ab:1,ct:0,com:t.com||cfg.cidade||"",reg:t.reg==="eca"?"eca":"uteis",L:t.L.map(x=>czLinha({...x,dias:String(x.dias||"15")}))}};if(P)catDesenha()}}});

/* ----- processo ----- */
function pintaProc(src){
  if(P.classe&&expClasse(P.classe))P.classe=expClasse(P.classe);
  ["autos","serventia","classe","magNome","mov"].forEach(k=>$("ex_p_"+k).value=P[k]||"");clsMarca();servBt();
  poloDesenha("ativo");poloDesenha("passivo");
  const sel=$("ex_p_magCargo");if(P.magCargo&&![...sel.options].some(o=>o.value===P.magCargo))sel.add(new Option(P.magCargo));sel.value=P.magCargo||cfg.magCargo||"Juiz de Direito";P.magCargo=sel.value;
  $("ex_p_magsrc").textContent=src&&P._magLido?"lido da assinatura":"";
  $("ex_p_src").textContent=src?"Autos, serventia, classe e partes copiados do texto colado. Confira antes de gerar; tudo pode ser editado.":"";
  $("ex_forca").hidden=!P.forca||ofOrd();marcaMov()}
// classe: só vale a grafia da TPU; sem lista carregada, não trava
(function(){const dl=$("ex_tpu");if(dl&&EXP_CLS.length)dl.innerHTML=EXP_CLS.map(c=>`<option value="${esc(c)}">`).join("");
  const ds=$("ex_servs");if(ds)ds.innerHTML=(cfg.servs||[]).map(s=>`<option value="${esc(s)}">`).join("")})();
function clsOk(){const v=String((P&&P.classe)||"").trim();return !v||!EXP_CLS.length||!!expClasse(v)}
function clsMarca(){const av=$("ex_p_clsav");if(!av)return;const ok=clsOk();av.hidden=ok;$("ex_p_classe").classList.toggle("ex-need",!ok);
  if(!ok)av.textContent="Esta classe não está na lista da TPU. Escolha uma das opções que aparecem ao digitar."}
$("ex_p_classe").addEventListener("change",()=>{const c=expClasse($("ex_p_classe").value);if(c){$("ex_p_classe").value=c;P.classe=c}clsMarca()});
$("ex_p_classe").addEventListener("blur",clsMarca);
// serventias para escolher com um clique: as que quem embute informar (EXT.serventias) ou, sem elas, as já usadas
function servBt(){const el=$("ex_servbt");if(!el)return;const L=(EXT&&Array.isArray(EXT.serventias)&&EXT.serventias.length?EXT.serventias:cfg.servs||[]).slice(0,8),v=String((P&&P.serventia)||"").trim();
  el.hidden=!L.length;el.innerHTML=L.map(s=>`<button type="button" data-servbt="${esc(s)}" aria-pressed="${s===v}">${esc(s)}</button>`).join("")}
$("ex_servbt").addEventListener("click",e=>{const b=e.target.closest("[data-servbt]");if(!b)return;const i=$("ex_p_serventia");i.value=b.dataset.servbt;i.dispatchEvent(new Event("input",{bubbles:true}));servBt()});
$("ex_p_serventia").addEventListener("input",servBt);
// guarda as serventias já usadas, para aparecerem na lista da próxima vez
function servGuarda(){const s=String((P&&P.serventia)||"").trim();if(!s)return;const L=cfg.servs||[];
  if(!L.includes(s)){cfg.servs=[s,...L].slice(0,12);salvaCfg();const ds=$("ex_servs");if(ds)ds.innerHTML=cfg.servs.map(x=>`<option value="${esc(x)}">`).join("")}}
// partes: uma caixa por nome, com botão para acrescentar e remover (mais simples do que "um nome por linha")
function poloDesenha(k){const L=(P[k]||[]).filter(x=>x!=null);if(!L.length)L.push("");P[k]=L;
  $("ex_p_"+k).innerHTML=L.map((v,i)=>`<div class="ex-pl"><input class="in" data-pk="${k}" data-pi="${i}" value="${esc(v)}" aria-label="${k==="ativo"?"Polo ativo":"Polo passivo"}, parte ${i+1}" placeholder="Nome da parte">${L.length>1?`<button type="button" class="ex-x" data-pkx="${k}" data-pi="${i}" aria-label="Remover esta parte">Remover</button>`:""}</div>`).join("")}
function poloMuda(k){if(!P)return;CARDS.forEach(atualiza)}
$("ex_root").addEventListener("input",e=>{const el=e.target;if(!el.dataset||!el.dataset.pk||!P)return;P[el.dataset.pk][+el.dataset.pi]=el.value;poloMuda(el.dataset.pk)});
$("ex_root").addEventListener("click",e=>{const a=e.target.closest("[data-poloadd],[data-pkx]");if(!a||!P)return;
  if(a.dataset.poloadd){const k=a.dataset.poloadd;(P[k]=P[k]||[]).push("");poloDesenha(k);const ins=$("ex_p_"+k).querySelectorAll("input");ins[ins.length-1].focus()}
  else{const k=a.dataset.pkx;P[k].splice(+a.dataset.pi,1);poloDesenha(k);poloMuda(k)}});
function marcaMov(){$("ex_p_mov").classList.toggle("ex-need",!String(P.mov||"").trim())}
document.querySelectorAll("#ex_root [data-p]").forEach(el=>el.addEventListener("input",()=>{
  const k=el.dataset.p;P[k]=k==="ativo"||k==="passivo"?el.value.split("\n"):el.value;if(k==="mov")marcaMov();
  CARDS.forEach(c=>{if(k==="autos"&&!c._nomeEditado)c.arquivo=cardArq(c);if(k==="mov"&&!c._anexoEditado)c.anexo="";atualiza(c)});
  if(k==="autos"&&A&&!A._nomeEditado){A.arquivo=autoNomeArquivo(P.autos);$("ex_a_arquivo").value=A.arquivo}}));

/* ----- número do Livro de ofícios ----- */
// Só com o gancho window.MESA_OFI.livro (o app da unidade). O número é reservado na hora de baixar ou copiar, e o
// ofício entra no Livro com processo, destinatários, serventia e prazo. Gerar de novo mantém o número e acerta o registro.
// L (c.lv no cartão, CATD.lv na Junta Médica): {n, man: digitou à mão, ab: ajustes abertos, bk, serv, dias, data, sig, dup, novo}
const LVR=EXT&&EXT.livro||null;
const lvNovo=()=>({n:0,man:0,ab:0,bk:LVR.meu,serv:"",dias:"",data:LVR.hoje(),sig:"",dup:null,novo:0});
function lvDe(id){if(!LVR||!P)return null;
  if(id==="j"){const L=CATD.lv=CATD.lv||lvNovo();return {id,L,dests:["Junta Médica Oficial do TJGO"],prazo:15,sp:false,poe:v=>{CATD.numero=v}}}
  const c=card(id);if(!c)return null;const L=c.lv=c.lv||lvNovo();
  return {id,L,dests:cardDests(c),prazo:c.unidade==="horas"?Math.max(1,Math.ceil((+c.prazo||0)/24)):+c.prazo||0,sp:!!c.semPrazo,poe:v=>{c.numero=v}}}
const lvDias=x=>String(x.L.dias).trim()===""?x.prazo:+x.L.dias||0,lvServ=x=>x.L.serv||LVR.servDe(P.serventia)||"";
const lvAno=x=>x.L.n?x.L.ano:LVR.ano(x.L.data); // depois de numerado, o ano não muda mais
const lvAuto=id=>{const x=lvDe(id);return !!x&&!x.L.man&&(x.L.n>0||LVR.prox(x.L.bk,x.L.data)>0)};
// vários ofícios na tela, ainda sem número: cada um mostra o seu na fila
function lvProx(x){const p=LVR.prox(x.L.bk,x.L.data);if(!p)return 0;let k=0;if(x.id!=="j")for(const c of CARDS){if(c.id===+x.id)break;if(!(c.lv&&(c.lv.n||c.lv.man))&&(c.lv?c.lv.bk===x.L.bk&&LVR.ano(c.lv.data)===lvAno(x):x.L.bk===LVR.meu&&LVR.ano()===lvAno(x)))k++}return p+k}
function lvTexto(x){const L=x.L,d=lvDias(x),livro=L.bk==="gab"?"Livro do Gabinete":"Livro da Secretaria",sv=L.bk==="gab"?"":lvServ(x),
    pz=x.sp?"sem prazo, já como cumprido":`prazo de ${d} ${d===1?"dia útil":"dias úteis"}, vence em ${LVR.vence(L.data,d)}`;
  return L.n?`<b class="ex-lvok">✓ Lançado no ${livro}</b> ${esc(sv?sv+"; "+pz:pz.charAt(0).toUpperCase()+pz.slice(1))}. Se mudar algo, baixe ou copie de novo: o número é o mesmo.`
    :`Entra sozinho no ${livro} quando você baixar ou copiar. ${esc(sv?sv+"; "+pz:pz.charAt(0).toUpperCase()+pz.slice(1))}.`}
function lvHtml(id){const x=lvDe(id),L=x.L,a=k=>`data-lv="${id}|${k}"`;
  if(L.man||!(L.n||LVR.prox(L.bk,L.data)))return `<div class="ex-lv" id="ex_lv${id}"><label class="fl" for="ex_num${id}">Nº do ofício<span class="ex-req">obrigatório</span></label><div class="ex-lvm"><input class="in" id="ex_num${id}" ${a("num")} value="${esc(L.num||"")}" placeholder="ex.: 124/${new Date().getFullYear()}">${LVR.prox(L.bk)?`<button type="button" class="btn ghost" ${a("auto")}>Pegar do Livro</button>`:""}</div><p class="small">${LVR.prox(L.bk)?"Número digitado à mão não entra no Livro por aqui.":"O Livro de ofícios ainda não carregou. Espere um instante ou digite o número."}</p></div>`;
  const sv=lvServ(x),ab=L.ab||(L.bk!=="gab"&&!sv),ano=lvAno(x),op=(v,t,s)=>`<option value="${esc(v)}"${v===s?" selected":""}>${esc(t)}</option>`;
  return `<div class="ex-lv${L.n?" ex-lvj":""}" id="ex_lv${id}"><div class="ex-lvh"><p class="ex-lvn"><span>${L.n?"Nº do ofício":"Próximo número"}</span><b id="ex_lvb${id}">${L.n||lvProx(x)}/${ano}</b></p><p class="ex-lvt" id="ex_lvt${id}" aria-live="polite">${lvTexto(x)}</p></div>
  ${L.dup?`<div class="ex-lvd"><p><b>Já existe o ofício nº ${L.dup.n}</b> deste processo para ${esc(L.dup.dest)}, de ${esc(L.dup.data)}. É o mesmo?</p><div class="row"><button type="button" class="btn" ${a("usa")}>É o mesmo, usar o nº ${L.dup.n}</button><button type="button" class="btn ghost" ${a("outro")}>É outro, pegar número novo</button></div></div>`:""}
  ${ab?`<div class="ex-g3 ex-lvg"><div><label class="fl" for="ex_lvd${id}">Prazo no Livro (dias úteis)</label><input class="in" id="ex_lvd${id}" ${a("dias")} inputmode="numeric" value="${esc(L.dias)}" placeholder="${x.prazo}"${x.sp?" disabled":""}></div><div><label class="fl" for="ex_lve${id}">Data do envio</label><input class="in" type="date" id="ex_lve${id}" ${a("data")} value="${esc(L.data)}"></div>
    ${L.bk==="gab"?"":`<div><label class="fl" for="ex_lvs${id}">Serventia</label><select class="in${sv?"":" ex-need"}" id="ex_lvs${id}" ${a("serv")}>${op("","Escolha",sv)}${LVR.servs.map(s=>op(s,s,sv)).join("")}</select></div>`}
    ${L.n?"":`<div><label class="fl" for="ex_lvk${id}">Livro</label><select class="in" id="ex_lvk${id}" ${a("bk")}>${op("sec","Secretaria",L.bk)}${op("gab","Gabinete",L.bk)}</select></div>`}</div>`:""}
  <div class="ex-lvb">${L.ab||!ab?`<button type="button" class="ex-x" ${a("ab")}>${L.ab?"Fechar":"Mudar prazo, data ou serventia"}</button>`:""}${L.n?"":`<button type="button" class="ex-x" ${a("man")}>Já tenho o número</button>`}</div></div>`}
function lvPinta(id){const e=$("ex_lv"+id);if(e)e.outerHTML=lvHtml(id)}
function lvSo(id){const x=lvDe(id),t=$("ex_lvt"+id);if(!x||!t)return;t.innerHTML=lvTexto(x);$("ex_lvb"+id).textContent=(x.L.n||lvProx(x))+"/"+lvAno(x);const d=$("ex_lvd"+id);if(d){d.placeholder=x.prazo;d.disabled=x.sp}}
// botão parado enquanto o Livro responde: clique repetido não pega dois números
async function lvEspera(b,fn){const t=b.textContent;b.disabled=true;b.textContent="Lançando no Livro...";try{return await fn()}finally{b.disabled=false;b.textContent=t}}
function ofAviso(t){const m=$("ex_ofav");m.hidden=!t;m.textContent=t||""}
const lvTodos=()=>[...CARDS.map(c=>c.id),...(CAT&&CAT.id==="ofi-junta"?["j"]:[])];
if(LVR)LVR.aoMudar=()=>{if(P)lvTodos().forEach(id=>$("ex_lvt"+id)?lvSo(id):$("ex_lv"+id)&&!lvDe(id).L.man&&lvPinta(id))};
const lvMuda=id=>{if(id==="j"){catMarca();if($("ex_catarq").dataset.auto!=="0")$("ex_catarq").value=expNomeArquivo(CAT,P||{},CATD)}else CARDS.forEach(atualiza)};
$("ex_root").addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.lv;if(!k)return;const [id,f]=k.split("|"),x=lvDe(id),v=e.target.value;
  if(f==="num"){x.L.num=v;x.poe(v)}else if(f==="dias")x.L.dias=v.replace(/\D/g,"").slice(0,3);else if(f==="data"){if(v)x.L.data=v}lvSo(id);lvMuda(id)});
$("ex_root").addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.lv;if(!k)return;const [id,f]=k.split("|"),x=lvDe(id);if(f==="serv"||f==="bk"){x.L[f]=e.target.value;x.L.ab=1;lvPinta(id);lvMuda(id);const s=$((f==="serv"?"ex_lvs":"ex_lvk")+id);if(s)s.focus({preventScroll:true})}});
let LVVAI=null; // o botão que ficou esperando a resposta sobre o ofício parecido
$("ex_root").addEventListener("click",e=>{const b=e.target.closest("button[data-lv]");if(!b)return;const [id,f]=b.dataset.lv.split("|"),x=lvDe(id),L=x.L;
  if(f==="ab")L.ab=L.ab?0:1;else if(f==="man"){L.man=1;L.dup=null;x.poe(L.num||"")}else if(f==="auto"){L.man=0;x.poe("")}
  else if(f==="usa"){L.n=L.dup.n;L.ano=L.dup.ano;L.k=L.dup.k;x.poe(L.n+"/"+L.ano);L.sig=lvSig(x);L.dup=null}else if(f==="outro"){L.novo=1;L.dup=null}
  lvPinta(id);lvMuda(id);if(f==="man")$("ex_num"+id).focus();if((f==="usa"||f==="outro")&&LVVAI){const v=LVVAI;LVVAI=null;const q=v();if(q)q.click()}});
const lvDados=x=>({data:x.L.data,serv:lvServ(x),proc:P.autos,dias:lvDias(x),sp:x.sp,dests:x.dests}),lvSig=x=>JSON.stringify(lvDados(x));
function lvFalta(id){const x=lvDe(id),f=[];if(x.L.bk!=="gab"&&!lvServ(x))f.push("serventia do Livro de ofícios");return f}
// garante número e registro antes de gerar. Devolve "" se deu certo, "espera" se perguntou algo, ou a mensagem de erro.
async function lvGarante(id,botao){const x=lvDe(id),L=x.L;
  if(!L.n){if(!L.novo){const s=LVR.parecidos(L.bk,P.autos,x.dests)[0];if(s){L.dup=s;LVVAI=botao;lvPinta(id);$("ex_lv"+id).scrollIntoView({behavior:"smooth",block:"center"});return "espera"}}
    try{const d=lvDados(x),s=lvSig(x);const q=await LVR.registra(L.bk,d);L.n=q.n;L.ano=q.ano;L.k=q.k;L.sig=s;x.poe(q.n+"/"+q.ano)}catch(e){return "Não foi possível reservar o número no Livro. Confira a internet e clique de novo."}}
  else if(L.sig!==lvSig(x)){const s=lvSig(x);try{await LVR.atualiza(L.bk,L.k,lvDados(x));L.sig=s}catch(e){return "O ofício tem o nº "+L.n+", mas o Livro não foi atualizado com a mudança. Confira a internet e clique de novo."}}
  LVR.aoMudar();lvPinta(id);lvMuda(id);return ""}

/* ----- cartões ----- */
function novoCard(o){o=o||{};const c={id:++seq,dest:o.dest||"",envio:"E-mail",destEnd:"",numero:"",assunto:"",prov:o.pedido||"",
  prazo:o.prazo||10,unidade:o.unidade||"dias",prazoLido:!!o.prazo,semPrazo:false,mais:[],anexo:"",info:""};
  [c.canal,c.canalDet]=ofiCanalPadrao(cfg.email);
  c.arquivo=cardArq(c);return c}
const cardDests=c=>[c.dest,...c.mais.map(x=>x.dest)].map(x=>String(x||"").trim()).filter(Boolean);
const cardArq=c=>ofiNomeArquivo(cardDests(c),P&&P.autos);
const ENVIOS=["E-mail","Malote Digital","Correios (AR)","Oficial de justiça","Entrega pela parte"];
function cardHtml(c,i){
  const sel=(v,a)=>a.map(x=>`<option${x===v?" selected":""}>${x}</option>`).join("");
  const cab=`<header><span class="ex-n">${i+1}</span><b id="ex_t${c.id}">${esc(c.dest||"Novo ofício")}</b><span class="ex-st" id="ex_s${c.id}"></span><button type="button" class="ex-x" data-acao="rm" data-id="${c.id}" aria-label="Remover este ofício">Remover</button></header>`;
  return`<article class="ex-of" id="ex_card${c.id}">${cab}<div class="ex-bd">
  <label class="fl" for="ex_dest${c.id}">Destinatário</label><input class="in" id="ex_dest${c.id}" data-id="${c.id}" data-f="dest" value="${esc(c.dest)}" placeholder="ex.: Secretaria de Estado de Meio Ambiente e Desenvolvimento Sustentável (SEMAD)">
  ${LVR?lvHtml(c.id):""}
  <div class="ex-pr">
    ${LVR?"":`<div><label class="fl" for="ex_num${c.id}">Nº do ofício<span class="ex-req">obrigatório</span></label><input class="in" id="ex_num${c.id}" data-id="${c.id}" data-f="numero" value="${esc(c.numero)}" placeholder="ex.: 124/${new Date().getFullYear()}"></div>`}
    <div><label class="fl" for="ex_env${c.id}">Forma de envio</label><select class="in" id="ex_env${c.id}" data-id="${c.id}" data-f="envio">${sel(c.envio,ENVIOS)}</select></div>
  </div>
  <label class="fl" for="ex_de${c.id}">E-mail ou endereço do destinatário <span class="ex-src">opcional; sai abaixo do nome</span></label><input class="in" id="ex_de${c.id}" data-id="${c.id}" data-f="destEnd" value="${esc(c.destEnd)}">
  ${c.mais.map((x,j)=>`<div class="ex-dm"><div class="ex-dmh"><b>Destinatário ${j+2}</b><button type="button" class="ex-x" data-acao="rmdest" data-id="${c.id}" data-mi="${j}" aria-label="Remover o destinatário ${j+2}">Remover</button></div>
    <input class="in" id="ex_dest${c.id}_${j}" data-id="${c.id}" data-mi="${j}" data-f="dest" value="${esc(x.dest)}" placeholder="Nome do destinatário" aria-label="Destinatário ${j+2}">
    <div class="ex-dml"><select class="in" data-id="${c.id}" data-mi="${j}" data-f="envio" aria-label="Forma de envio ao destinatário ${j+2}">${sel(x.envio,ENVIOS)}</select><input class="in" data-id="${c.id}" data-mi="${j}" data-f="destEnd" value="${esc(x.destEnd)}" placeholder="E-mail ou endereço (opcional)" aria-label="E-mail ou endereço do destinatário ${j+2}"></div></div>`).join("")}
  <button type="button" class="btn ghost ex-padd" data-acao="maisdest" data-id="${c.id}">+ Adicionar destinatário</button>
  <label class="fl" for="ex_pv${c.id}">Providência solicitada${c.prov?'<span class="ex-src">texto da decisão, pode editar</span>':""}</label><textarea class="ta" style="min-height:120px;margin-top:0" id="ex_pv${c.id}" data-id="${c.id}" data-f="prov" placeholder="O que o destinatário deve fazer, com os dados para identificar o bem, a conta, o registro ou a pessoa">${esc(c.prov)}</textarea>
  <label class="fl" for="ex_pz${c.id}">Prazo para resposta</label><div class="ex-pz"><input class="in" id="ex_pz${c.id}" data-id="${c.id}" data-f="prazo" value="${esc(c.prazo)}" inputmode="numeric" aria-label="Prazo"><select class="in" id="ex_un${c.id}" data-id="${c.id}" data-f="unidade" aria-label="Unidade do prazo">${sel(c.unidade,["dias","horas"])}</select><span id="ex_pzx${c.id}"></span></div>
  <label class="ex-ck"><input type="checkbox" data-id="${c.id}" data-f="semPrazo"${c.semPrazo?" checked":""}><span>Sem prazo para resposta</span></label>
  <div class="ex-mais2" id="ex_mais${c.id}"><p class="ex-sec">Resposta, assunto e anexo</p>
  <label class="fl" for="ex_cn${c.id}">Canal para resposta</label><div class="ex-dml" style="margin-top:0"><select class="in" id="ex_cn${c.id}" data-id="${c.id}" data-f="canal">${sel(c.canal,OFI_CANAIS)}</select><input class="in" style="margin:0" id="ex_cd${c.id}" data-id="${c.id}" data-f="canalDet" value="${esc(c.canalDet)}" aria-label="Detalhe do canal para resposta"></div>
  <label class="fl" for="ex_as${c.id}">Assunto</label><input class="in" id="ex_as${c.id}" data-id="${c.id}" data-f="assunto" value="${esc(c.assunto)}" placeholder="em branco: ${ofOrd()?"Solicitação de providência":"Cumprimento de decisão judicial"}">
  <label class="fl" for="ex_in${c.id}">Informações adicionais <span class="ex-src">opcional: código de acesso aos autos, link da audiência, ordem especial</span></label><textarea class="ta" style="min-height:72px;margin-top:0" id="ex_in${c.id}" data-id="${c.id}" data-f="info" placeholder="ex.: Os autos podem ser consultados no Projudi com o código de acesso ...">${esc(c.info)}</textarea>
  <label class="fl" for="ex_ax${c.id}">Anexo${ofOrd()?' <span class="ex-src">opcional</span>':""}</label><input class="in" id="ex_ax${c.id}" data-id="${c.id}" data-f="anexo" value="${esc(c.anexo)}">
  <label class="fl" for="ex_fn${c.id}">Nome do arquivo</label><input class="in" id="ex_fn${c.id}" data-id="${c.id}" data-f="arquivo" value="${esc(c.arquivo)}">
  </div>
  <div class="ex-fn">
    ${DL?"":`<button type="button" class="btn ghost" data-acao="ver" data-id="${c.id}">Ver prévia</button>`}<button type="button" class="btn ghost" data-acao="html" data-id="${c.id}">Copiar para o Projudi</button><button type="button" class="btn" data-acao="baixar" data-id="${c.id}">Baixar PDF</button></div>
  <p class="ex-miss" id="ex_m${c.id}" hidden></p></div></article>`}
function faltam(c){const f=[];
  if(!cfg.comarca||!cfg.vara)f.push("comarca e vara (Dados da serventia)");if(!ofiCanal(c.canal,c.canalDet,cfg.email))f.push("canal para resposta");if(!cfg.cidade)f.push("cidade da data (Dados da serventia)");
  if(!String(cfg.cargo||"").trim())f.push("cargo de quem assina (Dados da serventia)");else if(!/^ju[íi]za?\s+de\s+direito$/i.test(cfg.cargo.trim())&&!String(cfg.nome||"").trim())f.push("quem assina (Dados da serventia)");
  if(!String(P.autos||"").trim())f.push("número dos autos");if(!ofOrd()&&!String(P.magNome||"").trim())f.push("nome do magistrado");
  if(ofOrd()&&ehJuiz(cfg.cargo))f.push("um servidor em Quem assina (Dados da serventia), porque o ato ordinatório é do servidor");
  if(!clsOk())f.push("a classe como está na TPU (escolha na lista)");
  if(!ofOrd()&&!String(P.mov||"").trim())f.push("mov. da decisão");if(lvAuto(c.id))f.push(...lvFalta(c.id));else if(!c.numero.trim())f.push("nº do ofício");if(!c.dest.trim())f.push("destinatário");
  if(!c.prov.trim())f.push("providência");c.mais.forEach((x,j)=>{if(!x.dest.trim()&&x.destEnd.trim())f.push("nome do destinatário "+(j+2))});
  if(!c.semPrazo&&!(+c.prazo>0))f.push("prazo (ou marque Sem prazo para resposta)");return f}
function atualiza(c){
  const st=$("ex_s"+c.id);if(!st)return;
  const f=faltam(c);const mm=$("ex_m"+c.id);if(mm&&!f.length&&/^Antes/.test(mm.textContent))mm.hidden=true;const cf=!f.length&&c._cf===cfSig(c);st.textContent=f.length?"Falta preencher "+f.length:cf?"✓ Conferido":"Falta conferir";st.dataset.ok=f.length?"0":cf?"1":"2";
  ["ex_pz","ex_un"].forEach(k=>{const e=$(k+c.id);if(e)e.disabled=!!c.semPrazo});
  const cd=$("ex_cd"+c.id);if(cd)cd.placeholder=c.canal==="Malote Digital"?"unidade da serventia no malote (opcional)":c.canal==="Outro"?"descreva: Balcão Virtual, endereço, petição nos autos...":cfg.email?cfg.email+" (em branco, sai este)":"e-mail institucional da serventia";
  const n=+c.prazo,x=$("ex_pzx"+c.id);if(x)x.innerHTML=c.semPrazo?"o ofício sai sem a faixa de prazo; o canal para resposta vai no texto":n>0?`sai no PDF como "${n} (${ofiExtenso(n)}) ${c.unidade==="horas"?(n===1?"hora":"horas"):(n===1?"dia":"dias")}"${c.prazoLido?" · <b>encontrado na decisão</b>":" · padrão, ajuste se a decisão fixar outro"}`:"";
  const ax=$("ex_ax"+c.id);if(ax&&!c._anexoEditado){ax.placeholder=ofOrd()?"em branco, o ofício sai sem anexo; ex.: extrato de mov. 120":P.mov?`cópia da decisão de mov. ${P.mov}`:"cópia da decisão de mov. ...";}
  const ds=cardDests(c);$("ex_t"+c.id).textContent=ds.length?ds[0]+(ds.length>1?" e mais "+(ds.length-1):""):"Novo ofício";
  if(LVR)lvSo(c.id);const num=$("ex_num"+c.id);if(num)num.classList.toggle("ex-need",!c.numero.trim());
  [["ex_dest",c.dest],["ex_pv",c.prov]].forEach(([k,v])=>{const e=$(k+c.id);if(e)e.classList.toggle("ex-need",!v.trim())});
  const fn=$("ex_fn"+c.id);if(fn&&fn.value!==c.arquivo)fn.value=c.arquivo}
/* ----- conferência obrigatória antes de baixar ou copiar ----- */
// Vale para aquele ofício com aqueles dados: mudou qualquer campo, pede de novo.
const cfSig=c=>JSON.stringify([c.dest,c.envio,c.destEnd,c.mais,c.prov,c.prazo,c.unidade,c.semPrazo,c.canal,c.canalDet,c.assunto,c.info,c.anexo]);
let CFV=null; // {id, a}: o ofício e o botão que esperam a conferência
function cfItens(c){const it=[],lido=c._daDecisao&&!ofOrd(),tag=(t,w)=>`<span class="ex-cft${w?" ex-cfw":""}">${t}</span>`;
  const ds=[{dest:c.dest,envio:c.envio,destEnd:c.destEnd},...c.mais].filter(x=>String(x.dest||"").trim());
  it.push({k:ds.length>1?"Destinatários":"Destinatário",t:lido?tag("lido da decisão, confira"):"",v:ds.map(x=>`<b>${esc(x.dest)}</b><br>${esc(x.envio)} · ${String(x.destEnd||"").trim()?esc(x.destEnd):"sem e-mail ou endereço"}`).join("<br><br>")});
  it.push({k:"Providência solicitada",t:lido?tag("lido da decisão, confira"):"",v:`<span class="ex-cfpv">${esc(c.prov.trim())}</span>`});
  const n=+c.prazo,un=c.unidade==="horas"?(n===1?"hora":"horas"):(n===1?"dia":"dias");
  it.push({k:"Prazo para resposta",t:c.semPrazo?"":c.prazoLido&&lido?tag("encontrado na decisão"):tag("padrão do app: confira se a decisão fixou outro",1),v:c.semPrazo?"Sem prazo para resposta":`<b>${n} (${ofiExtenso(n)}) ${un}</b>`});
  const cn=ofiCanal(c.canal,c.canalDet,cfg.email);it.push({k:"Resposta",t:"",v:esc(c.canal)+(cn?": "+esc(cn.frase.replace(/^(para|pelo seguinte canal:|pelo)\s*/,"").replace(/,$/,"")):"")});
  it.push({k:"Assunto",t:c.assunto.trim()?"":tag("em branco, sai o padrão"),v:esc(c.assunto.trim()||(ofOrd()?"Solicitação de providência":"Cumprimento de decisão judicial"))});
  const ax=c.anexo.trim()||(ofOrd()?"":String(P.mov||"").trim()?`cópia da decisão de mov. ${String(P.mov).trim()}`:"cópia da decisão");
  it.push({k:"Anexo",t:"",v:ax?esc(ax):"Sem anexo"});
  if(c.info.trim())it.push({k:"Informações adicionais",t:"",v:`<span class="ex-cfpv">${esc(c.info.trim())}</span>`});
  return it}
function cfAbre(c,a){const d=$("ex_cfdlg"),it=cfItens(c);CFV={id:c.id,a};
  $("ex_cfnum").textContent=CARDS.length>1?"Ofício "+(CARDS.indexOf(c)+1)+" de "+CARDS.length+". ":"";
  $("ex_cflist").innerHTML=it.map((x,i)=>`<label class="ex-cfi"><input type="checkbox" data-xcf="${i}"><span><span class="ex-cfk">${x.k}${x.t}</span><span class="ex-cfv">${x.v}</span></span></label>`).join("");
  const ok=$("ex_cfok");ok.textContent=a==="html"?"Conferi, copiar para o Projudi":"Conferi, baixar o PDF";cfConta();
  if(d.showModal){d.showModal();$("ex_cflist").scrollTop=0}else if(confirm("Conferiu destinatário, providência, prazo, resposta, assunto e anexo deste ofício?"))cfOk()}
function cfConta(){const t=[...$("ex_cflist").querySelectorAll("input[data-xcf]")],m=t.filter(x=>x.checked).length;
  $("ex_cfok").disabled=m<t.length;$("ex_cfcnt").textContent=m<t.length?`Marque cada item depois de conferir: ${m} de ${t.length}.`:"Tudo conferido."}
function cfOk(){const v=CFV;CFV=null;const d=$("ex_cfdlg");if(d.open)d.close();const c=v&&card(v.id);if(!c)return;c._cf=cfSig(c);atualiza(c);
  const b=$("ex_cards").querySelector(`[data-acao="${v.a}"][data-id="${c.id}"]`);if(b)b.click()}
$("ex_cflist").addEventListener("change",cfConta);
$("ex_cfok").addEventListener("click",cfOk);
$("ex_cfno").addEventListener("click",()=>{const v=CFV;CFV=null;$("ex_cfdlg").close();const e=v&&$("ex_card"+v.id);if(e)e.scrollIntoView({behavior:"smooth",block:"start"})});
$("ex_cfdlg").addEventListener("close",()=>{CFV=null});
function desenha(){
  $("ex_cards").innerHTML=CARDS.map(cardHtml).join("");CARDS.forEach(atualiza);
  const n=CARDS.length,o=ofOrd()?0:CARDS.filter(c=>c._daDecisao).length;
  $("ex_cnt").textContent=o?(o===1?"1 ofício encontrado na decisão":o+" ofícios encontrados na decisão"):(n===1?"Ofício":"Ofícios")}
const card=id=>CARDS.find(c=>c.id===+id);
$("ex_cards").addEventListener("input",e=>{const el=e.target;if(!el.dataset.f)return;const c=card(el.dataset.id);if(!c)return;
  const k=el.dataset.f;if(el.dataset.mi!=null)c.mais[+el.dataset.mi][k]=el.value;else c[k]=el.type==="checkbox"?el.checked:el.value;
  if(k==="dest"&&!c._nomeEditado)c.arquivo=cardArq(c);
  if(k==="arquivo")c._nomeEditado=true;if(k==="anexo")c._anexoEditado=!!el.value.trim();if(k==="prazo"||k==="unidade")c.prazoLido=false;
  atualiza(c)});
$("ex_cards").addEventListener("change",e=>{const el=e.target;if(el.tagName==="SELECT"&&el.dataset.f){const c=card(el.dataset.id);
  if(el.dataset.f==="canal"){c.canalDet="";$("ex_cd"+c.id).value=""}(el.dataset.mi!=null?c.mais[+el.dataset.mi]:c)[el.dataset.f]=el.value;atualiza(c)}});
$("ex_cards").addEventListener("click",async e=>{const b=e.target.closest("[data-acao]");if(!b||b.disabled)return;const c=card(b.dataset.id);if(!c)return;
  const a=b.dataset.acao;
  if(a==="rm"){CARDS=CARDS.filter(x=>x!==c);desenha();if(c.lv&&c.lv.n)ofAviso(`O ofício nº ${c.lv.n} saiu desta tela, mas continua no Livro. Se desistiu dele, cancele lá, na aba Ofícios.`);return}
  if(a==="maisdest"||a==="rmdest"){if(a==="maisdest")c.mais.push({dest:"",envio:"E-mail",destEnd:""});else c.mais.splice(+b.dataset.mi,1);
    if(!c._nomeEditado)c.arquivo=cardArq(c);$("ex_card"+c.id).outerHTML=cardHtml(c,CARDS.indexOf(c));atualiza(c);
    const q=$("ex_dest"+c.id+(a==="maisdest"?"_"+(c.mais.length-1):""));if(q)q.focus({preventScroll:a==="rmdest"});return}
  const f=faltam(c),m=$("ex_m"+c.id);
  if(f.length){m.hidden=false;m.textContent="Antes de gerar, preencha: "+f.join(", ")+".";levaFalta(f);return}
  m.hidden=true;
  if(a!=="ver"&&c._cf!==cfSig(c)){cfAbre(c,a);return}
  servGuarda();
  if(a!=="ver"&&lvAuto(c.id)){const r=await lvEspera(b,()=>lvGarante(c.id,()=>document.querySelector(`#ex_cards [data-acao="${a}"][data-id="${c.id}"]`)));if(r){if(r!=="espera"){m.hidden=false;m.textContent=r}return}}
  let sp;try{sp=ofiSpec(cfg,{...P,magCargo:$("ex_p_magCargo").value,ord:ofOrd()},{...c,numero:c.numero||"(prévia, sem número)"})}catch(err){m.hidden=false;m.textContent="Não foi possível montar o ofício: "+err.message;return}
  const nome=(c.arquivo||"Oficio.pdf").replace(/[\\\/:*?"<>|]/g,"-").replace(/(\.pdf)?$/i,".pdf");
  if(a==="html"){autoCopia(docHtml(sp),nome,b);return}
  let u;try{u=docPdfAjustado(sp)}catch(err){m.hidden=false;m.textContent="Não foi possível gerar o PDF: "+err.message;return}
  if(DL){DL.save({filename:nome,data:u}).catch(err=>{if(err&&err.code!=="declined"){m.hidden=false;m.textContent="Não foi possível salvar o arquivo aqui. Abra a Mesa do Servidor em mesadoservidor.com.br para baixar."}});return}
  const url=URL.createObjectURL(new Blob([u],{type:"application/pdf"}));
  if(a==="ver"){const w=window.open(url,"_blank");if(!w){m.hidden=false;m.innerHTML=`O navegador bloqueou a nova aba. <a href="${url}" target="_blank" rel="noopener">Abrir a prévia</a>.`}}
  else{const l=document.createElement("a");l.href=url;l.download=nome;document.body.appendChild(l);l.click();l.remove()}
  setTimeout(()=>URL.revokeObjectURL(url),60000)});

/* ----- novo ato no mesmo processo ----- */
// Outro processo entrou: os campos preenchidos para o anterior (nomes, CPF, endereços, ofícios) não seguem para ele.
let NOVO=null,ESCOLHE=0,NCARDS=0;
function procTroca(autos){const n=s=>String(s||"").replace(/\D/g,"");novoFecha();
  if(!P||!n(P.autos)||n(P.autos)===n(autos))return;CATD={};CARDS=[];A=null;AOBUSCA="";$("ex_catarq").value="";$("ex_catarq").dataset.auto="1"}
function novoFecha(){NOVO=null;ESCOLHE=0;$("ex_novo").hidden=true}
const modoNome=m=>m==="ofi"?"Ofício":m==="auto"?"Auto de divisão e folhas de pagamento":(expDoc(m)||{}).nome||"";
const novoGuarda=()=>({modo:MODO,ofq:OFQ,catd:CATD,arq:$("ex_catarq").value,auto:$("ex_catarq").dataset.auto});
function novoPinta(){const mv=String(CATD.mov||P.mov||"").trim();
  $("ex_novotx").innerHTML=`<b>${ESCOLHE?"Novo ato":"Ato"} nos autos ${esc(ofiAutosCurto(P.autos)||"deste processo")}.</b> Serventia, classe, partes e magistrado foram mantidos${mv&&!ofOrd()?`, e também o mov. ${esc(expMov(mv))}: confira se o novo ato cumpre a mesma decisão`:""}.${ESCOLHE?" Escolha o documento abaixo.":""}`;
  $("ex_novoig").hidden=!ESCOLHE||MODO==="auto";$("ex_novoig").textContent="Outro do mesmo tipo: "+(MODO==="ofi"?"Ofício":modoNome(MODO).replace(/ · escolher na lista$/,""));
  $("ex_novovt").textContent=ESCOLHE?"Voltar ao documento anterior":"Voltar a: "+modoNome(NOVO.modo).replace(/ · escolher na lista$/,"");$("ex_novo").hidden=false}
// Guarda o documento atual (dá para voltar a ele), limpa os campos próprios e leva o mov. da decisão de um tipo para o outro.
function novoAto(){if(!P)return;NOVO=novoGuarda();ESCOLHE=1;NCARDS=CARDS.length;
  const mov=String((CAT&&CATD.mov)||P.mov||"").trim(),aq=CAT?CATD.arq:"";
  CATD={};if(mov)CATD.mov=mov;if(aq)CATD.arq=aq;if(mov&&!String(P.mov||"").trim()){P.mov=mov;$("ex_p_mov").value=mov;marcaMov();CARDS.forEach(atualiza)}
  AOBUSCA="";$("ex_catarq").value="";$("ex_catarq").dataset.auto="1";$("ex_catmiss").hidden=true;if(CAT)catDesenha();
  novoPinta();tpAbre();$("ex_novo").scrollIntoView({behavior:"smooth",block:"center"})}
const cardVazio=c=>!(c.lv&&c.lv.n)&&![c.dest,c.numero,c.prov,c.assunto,c.info].some(x=>String(x||"").trim());
function novoAbre(){const of=MODO==="ofi";ESCOLHE=0;
  if(of&&NCARDS&&!CARDS.some(cardVazio)){CARDS.push(novoCard());desenha()}
  novoPinta();const el=of?$("ex_card"+CARDS[CARDS.length-1].id):$(MODO==="auto"?"ex_auto":"ex_cat");if(el)el.scrollIntoView({behavior:"smooth",block:of?"center":"start"})}
$("ex_root").addEventListener("click",e=>{if(e.target.closest("[data-novo]"))novoAto()});
$("ex_novoig").addEventListener("click",()=>{if(NOVO){ABERTO=false;tela();novoAbre()}});
$("ex_novovt").addEventListener("click",()=>{if(!NOVO)return;const v=NOVO,cur=novoGuarda(),esc0=ESCOLHE;ESCOLHE=0;NOVO=null;CATD=v.catd;
  $("ex_catarq").value=v.arq;$("ex_catarq").dataset.auto=v.auto||"1";OFQ=v.ofq;$("ex_tipo").value=v.modo==="ofi-junta"?"ofi":v.modo;$("ex_tipo").dispatchEvent(new Event("change"));
  // só guarda o documento novo se ele já tinha sido aberto; senão, some o aviso
  if(esc0)novoFecha();else{NOVO=cur;novoPinta()}});
// ofícios ordenados na decisão colada, ou um em branco
function cardsDaDecisao(){const o=P&&P.txt?ofiExtrai(P.txt).ordens:[];return o.length?o.map(x=>Object.assign(novoCard(x),{_daDecisao:true})):[novoCard()]}

/* ----- ações principais ----- */
function msg(t){const m=$("ex_msg");m.hidden=!t;m.textContent=t||""}
$("ex_ler").addEventListener("click",()=>{
  const t=$("ex_in").value;if(!t.trim()){msg("Cole o texto na caixa acima ou clique em Digitar os dados.");return}
  const r=ofiExtrai(t),mv=P&&r.autos&&P.autos===r.autos?P.mov:"";procTroca(r.autos);
  P={autos:r.autos,serventia:r.serventia||"",classe:r.classe,ativo:r.ativo,passivo:r.passivo,magNome:r.magNome||cfg.magNome||"",magCargo:r.magCargo||cfg.magCargo,_magLido:!!r.magNome,forca:r.forca,mov:mv,valor:r.valor||"",ends:r.ends||{},txt:t};
  if(MODO==="auto"){msg("");pintaProc(true);$("ex_out").hidden=false;autoInicia();passo3();return}
  if(CAT){msg("");CATD._areaManual=0;CATD._faseManual=0;pintaProc(true);$("ex_out").hidden=false;catDesenha();passo3();return}
  if(ofOrd()){msg("");if(!CARDS.length)CARDS=[novoCard()]}
  else if(CARDS.some(c=>c.lv&&c.lv.n))msg("Os ofícios já numerados deste processo foram mantidos.");
  else{CARDS=r.ordens.map(o=>Object.assign(novoCard(o),{_daDecisao:true}));
  if(!CARDS.length){CARDS=[novoCard()];msg("Não encontrei ordem de ofício no texto (\"oficie-se\", \"expeça-se ofício\", \"requisite-se\" e variações). Abri um ofício em branco para preencher. Se nenhuma decisão mandou oficiar, clique em Trocar documento, no passo 1, e responda Não.")}else msg("")}
  pintaProc(true);$("ex_out").hidden=false;desenha();passo3()});
$("ex_manual").addEventListener("click",()=>{procTroca("");
  P={autos:"",serventia:"",classe:"",ativo:[],passivo:[],magNome:cfg.magNome||"",magCargo:cfg.magCargo,forca:false,mov:""};
  msg("");pintaProc(false);$("ex_out").hidden=false;
  if(MODO==="auto")autoInicia();else if(CAT)catDesenha();else{CARDS=[novoCard()];desenha()}passo3();$("ex_p_autos").focus({preventScroll:true})});
$("ex_add").addEventListener("click",()=>{CARDS.push(novoCard());desenha();$("ex_dest"+CARDS[CARDS.length-1].id).focus()});

/* ----- auto de divisão ----- */
(function montaTipos(){const s=$("ex_tipo"),g={};
  s.innerHTML="";
  const og=(rot,itens)=>{const o=document.createElement("optgroup");o.label=rot;
    itens.forEach(([v,n])=>{const x=document.createElement("option");x.value=v;x.textContent=n;o.appendChild(x)});s.appendChild(o)};
  og("Ofício",[["ofi","Ofício"]]);
  EXP_DOCS.filter(d=>d.id!=="ofi-junta").forEach(d=>{(g[d.grupo]=g[d.grupo]||[]).push([d.id,d.nome])});
  Object.keys(g).forEach(k=>og(k,g[k]));
  og("Divisão de terras",[["auto","Auto de divisão e folhas de pagamento"]])})();
/* ----- a tela em três passos ----- */
// 1: botões grandes e, se preciso, uma pergunta. 2: colar o processo. 3: conferir e gerar.
// O #ex_tipo continua guardando o tipo, escondido: quem troca de documento por código muda o valor e dispara "change".
const TP_IC={ofi:'<path d="M4 6h16v12H4z"/><path d="m4.5 7 7.5 6 7.5-6"/>',mand:'<path d="M12 3 5 6v5c0 4.6 2.9 8 7 10 4.1-2 7-5.4 7-10V6z"/><path d="m9 12 2.2 2.2L15.2 10"/>',ato:'<path d="M6 3h9l4 4v14H6z"/><path d="M9.5 12h6M9.5 16h6M15 3v4h4"/>',
  cert:'<circle cx="12" cy="9" r="5.5"/><path d="m8.6 13.6-1.4 7 4.8-2.6 4.8 2.6-1.4-7"/>',rem:'<path d="M3 12h14M12 6.5l5.5 5.5-5.5 5.5M21 5v14"/>',alv:'<path d="M3 7h18v10H3z"/><circle cx="12" cy="12" r="2.4"/><path d="M6 10v4M18 10v4"/>',
  cur:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.6-6 6-6s6 2.4 6 6"/><path d="M16 5.2a3 3 0 0 1 0 5.6M17.5 14.4c2.1.7 3.5 2.7 3.5 5.6"/>',
  edi:'<path d="M4 10v4h3l8 4.5v-13L7 10zM18.5 9.5a4 4 0 0 1 0 5"/><path d="M8 14.5 9.5 20"/>',pen:'<rect x="5" y="11" width="14" height="9.5" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 14.8v2.2"/>',auto:'<path d="M4 4h16v16H4z"/><path d="M13 4 10 20M4 12h7.5"/>'};
// o: opções [tipo, nome, explicação, origem do ofício]; p: a pergunta. Com uma opção só, o clique já escolhe.
const TIPOS=[
 {n:"Ofício",s:"Pedir algo a banco, órgão ou empresa",i:"ofi",p:"Alguma decisão mandou expedir este ofício?",o:[
   ["ofi","Sim, uma decisão mandou","Tenha em mãos o número do mov.","dec"],
   ["ofi","Não, é da própria Secretaria","Ato ordinatório. Não serve para bloqueio, levantamento de valores, restrição de bens ou quebra de sigilo.","ord"],
   ["ofi","É para a Junta Médica","Perícia em ação acidentária, determinada por decisão.","junta"]]},
 {n:"Mandado",s:"Para o oficial de justiça ou para o cartório",i:"mand",p:"Quem vai cumprir este mandado?",o:[
   ["mandado","Oficial de justiça","Citar, intimar, penhorar, avaliar, despejar e outras diligências."],
   ["mandado-cartorio","Cartório","Averbar ou registrar o que foi decidido: divórcio, interdição, paternidade, usucapião."]]},
 {n:"Ato ordinatório",s:"Intimar, dar vista, cobrar custas, arquivar",i:"ato",p:"O que você vai fazer?",o:[
   ["ato-ordinatorio","Escolher na lista","Réplica, laudo, AR devolvido, arquivamento e outros."],["ato-custas","Cobrar custas de serviço","Locomoção, postagem, pesquisa em sistemas."],["ato-generico","Escrever o meu texto","Para o que não está na lista."]]},
 {n:"Certidão",s:"Trânsito em julgado, UHD, narrativa e outras",i:"cert",o:[["certidao"]]},
 {n:"Remessa",s:"Enviar a uma Central ou ao CEJUSC",i:"rem",o:[["remessa"]]},
 {n:"Alvará",s:"Liberar valor ou autorizar um ato",i:"alv",p:"O valor está em conta judicial?",o:[
   ["alvara-hibrido","Sim, está em conta judicial","Alvará híbrido, para a transferência bancária."],["alvara-autorizacao","Não, está em outro lugar","INSS, FGTS, banco, restituição de imposto ou outra autorização."]]},
 {n:"Edital",s:"Citação ou sentença de interdição",i:"edi",p:"Para que serve o edital?",o:[
   ["edital-incerto","Citar pessoa em local incerto","O nome é conhecido, o endereço não."],["edital-incertos","Citar interessados incertos","Não se sabe quem são, como na usucapião."],["edital-interdicao","Publicar sentença de interdição","O art. 755, § 3º, do CPC manda dar publicidade."]]},
 {n:"Termo de penhora",s:"Imóvel, veículo, quotas, rosto dos autos",i:"pen",p:"O que foi penhorado?",o:[
   ["penhora-imovel","Imóvel",""],["penhora-veiculo","Veículo",""],["penhora-quotas","Quotas ou ações de sociedade",""],["penhora-diversos","Outros bens e direitos",""],["penhora-rosto","Rosto dos autos de outro processo","O executado tem algo a receber em outra ação. Vai para o juízo de lá."]]},
 {n:"Termo de curatela",s:"Provisória ou definitiva",i:"cur",p:"Qual curatela?",o:[
   ["curatela-prov","Provisória","Uma decisão nomeou, com o processo em andamento."],["curatela-def","Definitiva","A sentença decretou a interdição e nomeou."]]},
 {n:"Auto",s:"Adjudicação ou divisão de terras",i:"auto",p:"Qual auto?",o:[["adjudicacao","Adjudicação","O bem fica com o exequente ou outro legitimado."],["auto","Divisão de terras","Com as folhas de pagamento."]]}];
// documento novo no catálogo que ainda não ganhou lugar acima não some da tela
(function(){const tem=new Set(TIPOS.flatMap(t=>t.o.map(o=>o[0])).concat("ofi-junta")),f=EXP_DOCS.filter(d=>!tem.has(d.id));
  if(f.length)TIPOS.push({n:"Outros",s:"Demais documentos",i:"ato",p:"Qual documento?",o:f.map(d=>[d.id,d.nome,d.sub||""])})})();
let ABERTO=true,TIPO=-1,COLAR=true,PAB=false;
const tile=(a,n,s,i,on)=>`<button type="button" class="ex-tile" ${a}${on==null?"":` aria-pressed="${on}"`}>${i?`<svg viewBox="0 0 24 24" aria-hidden="true">${TP_IC[i]}</svg>`:""}<span><b>${esc(n)}</b>${s?`<small>${esc(s)}</small>`:""}</span></button>`;
function tpAtual(){const v=$("ex_tipo").value;for(const t of TIPOS)for(const o of t.o)if(o[0]===v&&(!o[3]||o[3]===OFQ))return [t,o];return [TIPOS[0],TIPOS[0].o[0]]}
// mandado: depende da escolha de quem assina (CAT.quemD)
function botoesQuem(){const q=CAT&&(CAT.quemD?CAT.quemD(CATD):CAT.quem),jz=/^(juiz|adj)$/.test(q||""),sv=q==="servidor",or=!!(CAT&&CAT.quemD)&&q==="ordem";
  $("ex_cathtml").classList.toggle("ghost",!jz&&!or);$("ex_catpdf").classList.toggle("ghost",jz||or);
  $("ex_catcomo").textContent=jz?"Quem assina é o juiz: copie e cole no editor do Projudi.":sv?"Quem assina é você: baixe o PDF e anexe no Projudi.":or?"Quem assina é você, por ordem do juiz: copie e cole no editor do Projudi, ou baixe o PDF.":""}
const CURTO={dec:"cumpre uma decisão",ord:"ato ordinatório, sem decisão",junta:"perícia na Junta Médica"};
function tela(){
  $("ex_ps1ab").hidden=!ABERTO;$("ex_ps1ok").hidden=ABERTO;$("ex_ps2").hidden=$("ex_ps3").hidden=$("ex_ajuda").hidden=ABERTO;
  if(ABERTO){$("ex_tiles").innerHTML=TIPOS.map((t,i)=>tile(`data-tp="${i}"`,t.n,t.s,t.i,i===TIPO)).join("");
    const t=TIPOS[TIPO],q=$("ex_ops");q.hidden=!t;q.innerHTML=t?`<p class="ex-perg">${esc(t.p)}</p><div class="ex-tiles${t.o.length%3?" d2":""}">${t.o.map((o,j)=>tile(`data-op="${j}"`,o[1],o[2])).join("")}</div>`:"";return}
  const [t,o]=tpAtual(),of=$("ex_tipo").value==="ofi",ord=ofOrd(),sv=CAT&&CAT.quem==="servidor";
  $("ex_ps1tx").innerHTML=`<b>${esc(t.n)}</b>${t.o.length>1?": "+esc(of?CURTO[OFQ]:o[1].charAt(0).toLowerCase()+o[1].slice(1)):""}`;
  $("ex_inrot").textContent=ord?"Cole qualquer ato do processo":of?(OFQ==="junta"?"Cole a decisão que determinou a perícia":"Cole a decisão que mandou oficiar"):sv?"Cole a decisão ou a capa do processo":"Cole a decisão";
  const lido=!!P&&!COLAR;$("ex_ps2ab").hidden=lido;$("ex_ps2ok").hidden=!lido;
  if(lido)$("ex_ps2tx").innerHTML=`<b>Autos ${esc(P.autos||"ainda não informados")}</b>`;
  $("ex_p_magbox").hidden=ord;$("ex_forca").hidden=ord||!(P&&P.forca);
  // o que o juiz assina entra pelo editor do Projudi: o botão azul muda conforme quem assina
  botoesQuem();
  procResumo();quemPinta()}
// processo lido: mostra um resumo para conferir; os campos só abrem para corrigir ou quando falta algo
function procFalta(){const c=k=>!(P[k]||[]).some(x=>String(x||"").trim());
  return !String(P.autos||"").trim()||!String(P.serventia||"").trim()||!String(P.classe||"").trim()||!clsOk()||c("ativo")||c("passivo")||(!$("ex_p_magbox").hidden&&!(CAT&&CAT.quem==="servidor")&&!String(P.magNome||"").trim())}
function procResumo(){if(!P)return;const n=k=>(P[k]||[]).map(x=>String(x||"").trim()).filter(Boolean).map(esc).join("<br>"),L=[["Autos",esc(P.autos)],["Serventia",esc(P.serventia)],["Classe",esc(P.classe)],["Polo ativo",n("ativo")],["Polo passivo",n("passivo")]];
  if(!$("ex_p_magbox").hidden&&!(CAT&&CAT.quem==="servidor"))L.push(["Magistrado",esc([P.magNome,P.magCargo].filter(Boolean).join(", "))]);
  $("ex_psum").hidden=PAB;$("ex_pbox").hidden=!PAB;
  $("ex_psum").innerHTML=`<dl>${L.filter(x=>x[1]).map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join("")}</dl><div class="row"><button type="button" class="btn ghost" id="ex_pabre">Corrigir dados do processo</button></div>`}
function quemPinta(){const j=ehJuiz(cfg.cargo),n=String(cfg.nome||"").trim(),c=String(cfg.cargo||"").trim(),ok=j||(n&&c);
  $("ex_quem").innerHTML=ok?`Sai no documento: <b>${esc(j?c:n)}</b>${j?"":", "+esc(c)}${cfg.vara?" · "+esc(cfg.vara):""}`:`<b class="ex-av">Falta escolher quem assina e o cargo</b>`;$("ex_quemtr").textContent=ok?"Mudar servidor ou serventia":"Escolher"}
["input","change"].forEach(e=>$("ex_cfgbox").addEventListener(e,()=>setTimeout(quemPinta)));
const vai=el=>el&&el.scrollIntoView({behavior:"smooth",block:"start"});
// depois de ler: vai ao passo 3, com o cursor no primeiro campo obrigatório vazio
function passo3(){COLAR=false;PAB=procFalta();tela();foco1(1);vai($("ex_out"))}
function foco1(quieto){const el=[...$("ex_out").querySelectorAll(".ex-need")].find(x=>x.offsetParent);if(el){el.focus({preventScroll:true});if(!quieto)el.scrollIntoView({behavior:"smooth",block:"center"})}return !!el}
// faltou algo na hora de gerar: abre o que estiver fechado e leva até lá
function levaFalta(f){if(f.some(x=>/Dados da serventia/.test(x))){cfgAbre();vai($("ex_cfgbox"));return}
  if(f.some(x=>/autos|classe|magistrado/.test(x))&&!PAB){PAB=true;procResumo()}if(!foco1()){const q=$("ex_catf").querySelector(".ex-rtq");if(q&&q.offsetParent){q.querySelector("button").focus({preventScroll:true});q.scrollIntoView({behavior:"smooth",block:"center"})}}}
function tpEscolhe(i,j){const o=TIPOS[i].o[j];TIPO=i;msg("");
  if(o[3]){ // o mov. já digitado acompanha a troca entre o ofício e o da Junta Médica
    if(P){if(OFQ==="junta"&&!String(P.mov||"").trim()&&CATD.mov){P.mov=CATD.mov;$("ex_p_mov").value=P.mov;marcaMov()}if(o[3]==="junta"&&!CATD.mov&&P.mov)CATD.mov=P.mov}
    OFQ=o[3];if(OFQ==="dec"&&P&&P.txt&&!ESCOLHE&&CARDS.every(cardVazio))CARDS=[]}
  const nv=ESCOLHE;$("ex_tipo").value=o[0];$("ex_tipo").dispatchEvent(new Event("change"));if(MODO==="ofi"&&P)desenha();
  if(!P){$("ex_in").focus({preventScroll:true});vai($("ex_ps1"))}else if(!nv)vai($("ex_out"))}
$("ex_ps1").addEventListener("click",e=>{const a=e.target.closest("[data-tp],[data-op]");if(!a)return;
  if(a.dataset.op){tpEscolhe(TIPO,+a.dataset.op);return}
  TIPO=+a.dataset.tp;if(TIPOS[TIPO].o.length===1){tpEscolhe(TIPO,0);return}
  tela();const q=$("ex_ops");q.querySelector("button").focus({preventScroll:true});q.scrollIntoView({behavior:"smooth",block:"nearest"})});
function tpAbre(){ABERTO=true;TIPO=-1;msg("");tela();$("ex_tiles").querySelector("button").focus({preventScroll:true})}
$("ex_ps1tr").addEventListener("click",()=>{tpAbre();vai($("ex_ps1"))});
$("ex_ps2tr").addEventListener("click",()=>{COLAR=true;$("ex_in").value="";tela();$("ex_in").focus()});
$("ex_ps3").addEventListener("click",e=>{if(e.target.id==="ex_pabre"){PAB=true;procResumo();$("ex_p_autos").focus({preventScroll:true})}
  else if(e.target.id==="ex_pfecha"){PAB=false;tela()}else if(e.target.id==="ex_quemtr"){cfgAbre();vai($("ex_cfgbox"))}});
// colou um texto com número de processo: já lê, sem precisar clicar
$("ex_in").addEventListener("paste",()=>setTimeout(()=>{if(ofiExtrai($("ex_in").value).autos)$("ex_ler").click()}));
$("ex_tipo").addEventListener("change",()=>{
  MODO=$("ex_tipo").value;if(MODO==="ofi"&&OFQ==="junta")MODO="ofi-junta";CAT=expDoc(MODO)||null;
  const au=MODO==="auto";ABERTO=false;
  $("ex_ofi").hidden=au||!!CAT;$("ex_auto").hidden=!au;$("ex_cat").hidden=!CAT;
  $("ex_como_auto").hidden=!au;$("ex_como_ofi").hidden=au||!!CAT;$("ex_como_cat").hidden=!CAT;
  $("ex_p_magrot").textContent=(au||(CAT&&CAT.quem!=="ordem"))?"Magistrado(a)":"Por ordem";
  // mov. da decisão só no ofício e no auto: nos documentos do catálogo, cada um pede o mov. que cita
  $("ex_p_movbox").hidden=!!CAT||ofOrd();
  if(P){tela();if(procFalta())PAB=true}tela();
  if(au&&P&&!A)autoInicia();
  if(CAT&&P)catDesenha();
  if(!au&&!CAT&&P&&!CARDS.length){CARDS=cardsDaDecisao();desenha()}
  if(NOVO&&P){if(ESCOLHE)novoAbre();else novoPinta()}});

/* ----- documentos do catálogo ----- */
function catCampoHtml(f){
  const id="ex_k_"+f.k,v=esc(CATD[f.k]||""),req=f.req?'<span class="ex-req">obrigatório</span>':"",
    dica=f.d?` <span class="ex-src">${esc(f.d)}</span>`:"",rot=`<label class="fl" for="${id}">${esc(f.r)}${req}${dica}</label>`;
  if(f.livro&&LVR)return lvHtml("j");
  if(f.t==="mand")return CAT.picker?CAT.picker(CATD,P||{}):"";
  if(f.t==="chk")return `<label class="ex-ck"><input type="checkbox" id="${id}" data-k="${f.k}"${CATD[f.k]?" checked":""}><span>${esc(f.r)}</span></label>`;
  if(f.t==="dmais")return (CATD.destMais||[]).map((x,j)=>{const c=(k,ph,rot,lista)=>`<input class="in" data-dm="${j}" data-dk="${k}" value="${esc(x[k]||"")}" placeholder="${ph}" aria-label="${rot} do destinatário ${j+2}"${lista?' list="ex_partes" autocomplete="off"':""}>`,av=sfEndAviso(x.end);
    return `<div class="ex-dm"><div class="ex-dmh"><b>Destinatário ${j+2}</b><button type="button" class="ex-x" data-dmx="${j}" aria-label="Remover o destinatário ${j+2}">Remover</button></div>
    <div class="ex-dml2">${c("nome","Nome","Nome",1)}${c("cpf","CPF ou CNPJ (opcional)","CPF ou CNPJ")}</div>
    <textarea class="ta" style="min-height:48px;margin-top:8px" data-dm="${j}" data-dk="end" placeholder="Endereço: rua, número, complemento, bairro, cidade, UF e CEP" aria-label="Endereço do destinatário ${j+2}">${esc(x.end||"")}</textarea><p class="ex-endav" data-dmav="${j}"${av?"":" hidden"}>${esc(av)}</p>
    ${c("tel","Contato: telefone, se houver","Contato")}</div>`}).join("")+`<button type="button" class="btn ghost ex-padd" data-dmadd="1">+ Adicionar destinatário</button>`;
  if(f.t==="cir"){CATD.cir=cirLista(CATD);return `<div id="ex_k_cir">${cirHtml()}</div>`}
  if(f.t==="atos")return rot+`<input class="in ex-aobusca" id="ex_aobusca" placeholder="Buscar o ato: réplica, laudo, endereço, penhora..." autocomplete="off" value="${esc(AOBUSCA)}"><div class="ex-serv" id="${id}">${aoLista()}</div>`;
  if(f.t==="serv"){const S=CATD.servicos||{};
    return rot+`<div class="ex-serv" id="${id}">`+EXP_SERV.map(s=>{const o=S[s.k]||{};
      return `<div class="ex-sv"><label><input type="checkbox" data-sv="${s.k}"${o.on?" checked":""}><span>${esc(s.n.charAt(0).toUpperCase()+s.n.slice(1))} <span class="ex-src">${esc(s.ref)}</span></span></label>`+
        (s.u?`<span class="ex-svq"><input class="in" data-svq="${s.k}" inputmode="numeric" value="${esc(o.qtd||"")}" placeholder="qtd."${o.on?"":" disabled"} aria-label="Quantidade de ${esc(s.u[1])}"> <span class="ex-src">${esc(s.u[1])}${s.d?" · "+esc(s.d):""}</span></span>`:"")+`</div>`}).join("")+`</div>`}
  // aviso ao lado do campo (mandados: endereço talvez incompleto); não trava a geração
  const av=f.av?(m=>`<p class="ex-endav" id="ex_av_${f.k}"${m?"":" hidden"}>${esc(m)}</p>`)(f.av(CATD)):"";
  if(f.t==="ta")return rot+`<textarea class="ta" style="min-height:${f.lin||80}px;margin-top:0" id="${id}" data-k="${f.k}" placeholder="${esc(f.ph||"")}">${v}</textarea>`+av+(f.ins?czBotao("in|"+f.k,"Calcular um prazo e inserir no texto"):"");
  if(f.t==="sel")return rot+`<select class="in" id="${id}" data-k="${f.k}">`+(f.op||[]).map(o=>`<option${o===CATD[f.k]?" selected":""}>${esc(o)}</option>`).join("")+`</select>`+av;
  const extra=(f.t==="num"?' inputmode="numeric"':f.t==="data"?' type="date"':"")+(f.lista?' list="ex_partes" autocomplete="off"':"");
  const cx=`<input class="in" id="${id}" data-k="${f.k}" value="${v}" placeholder="${esc(f.ph||"")}"${extra}${f.off&&f.off(CATD)?" disabled":""}>`;
  if(!f.mais)return rot+cx+(f.calc?czBotao("k|"+f.k):"")+(f.prev?pvHtml("k|"+f.k):"");
  return rot+cx+`<div class="ex-polo ex-mais">${(CATD[f.k+"Mais"]||[]).map((x,j)=>`<div class="ex-pl"><input class="in" data-mk="${f.k}" data-mi="${j}" value="${esc(x)}" aria-label="${esc(f.r)} ${j+2}" placeholder="${esc(f.r)} ${j+2}"><button type="button" class="ex-x" data-mkx="${f.k}" data-mi="${j}" aria-label="Remover ${esc(f.mais)} ${j+2}">Remover</button></div>`).join("")}</div><button type="button" class="btn ghost ex-padd" data-mkadd="${f.k}">+ Adicionar ${esc(f.mais)}</button>`}
/* ----- contagem de prazo dentro do ato ----- */
// Usa a calculadora de prazos de quem embute a ferramenta: EXT.prazos() -> Promise com a API da calculadora (calcula, MEIOS,
// add, br, DOW, dow). Sem ela, nada disto aparece. Chaves: "ao|ato|campo", "k|campo", "in|campo" (frase no texto), "pv|..." (previsão).
const CZ=!!(EXT&&typeof EXT.prazos==="function");let PZ_=null,PZERRO=0;
const AO_PREV={desarquivamento:30,dilacao:15};
const CZ_DOB=[["nao","Não"],["mp","Ministério Público (art. 180 do CPC)"],["faz","Fazenda Pública (art. 183 do CPC)"],["dp","Defensoria Pública (art. 186 do CPC)"]];
// como cada marco entra na frase do documento
const CZ_MARCO={projudi:"intimação expedida no Projudi em",djen:"disponibilização no diário eletrônico em",lida:"leitura da intimação eletrônica em",tacita:"intimação eletrônica enviada, sem leitura, em",domicilio:"confirmação no Domicílio Judicial Eletrônico em",ar:"juntada do AR em",mandado:"juntada do mandado em",carta:"juntada da carta em",cartorio:"intimação na Secretaria ou em audiência em",parte:"comunicação à própria parte em",edital:"edital disponibilizado em",carga:"carga dos autos em",outro:"começo do prazo em"};
function czHoje(){const d=new Date(),z=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())}
function czArma(){if(!CZ||PZ_||czArma.ind)return czArma.ind||Promise.resolve();
  return czArma.ind=Promise.resolve().then(()=>EXT.prazos()).then(z=>{PZ_=z||null;PZERRO=z?0:1}).catch(()=>{PZERRO=1}).then(()=>{czArma.ind=null;$("ex_catf").querySelectorAll("[data-cz]").forEach(b=>czPinta(b.dataset.cz));pvTudo()})}
const czArea=()=>sfAreaClasse((P&&P.classe)||"");
const czReg=()=>czArea()==="I"?"eca":"uteis";
// prazo recursal de partida: muda com a área da classe; a pessoa confere
const czRec=()=>({J:["10","10 dias úteis é o prazo do recurso inominado (arts. 12-A e 42 da Lei nº 9.099/1995)."],I:["10","10 dias corridos é o prazo dos recursos nos procedimentos do ECA (arts. 152, § 2º, e 198, II). Se a ação segue só o CPC, troque a contagem e o prazo."]}[czArea()]||["15","15 dias úteis é o prazo da apelação (art. 1.003, § 5º, do CPC)."]);
function czSpec(key){const [t,a,f]=key.split("|");
  if(t==="ao"){const c=(((AO.find(x=>x.k===a)||{}).c||[]).find(x=>x.k===f)||{}).calc;return typeof c==="function"?c((CATD.atos||{})[a]||{}):c}
  if(t==="k")return((CAT&&CAT.campos.find(x=>x.k===a))||{}).calc;
  if(t==="in")return{m:"fim",dias:15,ins:1};return{m:"fim",pv:1}}
function czLinha(o){return Object.assign({nome:"",meio:"projudi",data:"",dias:"15",dobra:"nao",edDias:"30",edReg:"corridos"},o)}
function czEst(key){const T=CATD._cz=CATD._cz||{};if(T[key])return T[key];const s=czSpec(key)||{},e={ab:s.auto?1:0,ct:0,com:cfg.cidade||"",reg:s.reg||czReg()};
  if(s.m==="transito"){const d=czRec()[0];e.L=[czLinha({nome:"Parte autora",dias:d}),czLinha({nome:"Parte ré",dias:d})]}
  else if(s.m==="susp"){e.ini=czHoje();e.n=String(s.n);e.un=s.un}
  else e.L=[czLinha({nome:s.quem||"",meio:s.meio||"projudi",dias:String(s.dias||15)})];
  return T[key]=e}
function czBotao(key,txt){return CZ?`<div class="ex-cz" data-cz="${key}">${czHtml(key,txt)}</div>`:""}
function czConta(e,r){if(!PZ_||!r.data||!(parseInt(r.dias,10)>0))return null;try{const R=PZ_.calcula({com:e.com,regime:e.reg,meio:r.meio,data:r.data,dias:String(Math.min(365,parseInt(r.dias,10))),dobra:r.dobra,edDias:r.edDias,edReg:r.edReg});return R&&R.venc?R:null}catch(x){return null}}
function czMeses(ini,n,un){if(un==="dias")return PZ_.add(ini,n);const [y,m,d]=ini.split("-").map(Number),t=new Date(Date.UTC(y,m-1+n,1)),u=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate(); // dia igual; se faltar no mês, o imediato (art. 132, § 3º, do Código Civil)
  const z=x=>String(x).padStart(2,"0");return d<=u?t.getUTCFullYear()+"-"+z(t.getUTCMonth()+1)+"-"+z(d):PZ_.add(t.getUTCFullYear()+"-"+z(t.getUTCMonth()+1)+"-"+z(u),1)}
// resultado: data a usar, linhas calculadas e se o prazo ainda está correndo
function czRes(key){const s=czSpec(key),e=czEst(key);if(!PZ_||!s)return null;
  if(s.m==="susp"){const n=parseInt(e.n,10);if(!e.ini||!(n>0))return null;const d=czMeses(e.ini,n,e.un);return{d,alem:d>czMeses(e.ini,s.lim[0],s.lim[1])}}
  const X=e.L.map(r=>({r,R:czConta(e,r)}));if(X.some(x=>!x.R))return null;const u=X.reduce((a,b)=>b.R.venc>a.R.venc?b:a),d=s.m==="transito"?PZ_.add(u.R.venc,1):u.R.venc;
  return{d,X,u,corre:!s.pv&&(s.m==="transito"?d>czHoje():d>=czHoje())}}
const czUn=(e,n)=>e.reg==="uteis"?(n===1?"dia útil":"dias úteis"):(n===1?"dia corrido":"dias corridos");
function czFrase(key){const s=czSpec(key),e=czEst(key),Z=czRes(key);if(!Z||!Z.X)return"";const br=PZ_.br;
  const um=({r,R})=>`${CZ_MARCO[r.meio]} ${br(r.data)}${r.meio==="edital"?`, com prazo de ${r.edDias} dias do edital`:""}, prazo de ${R.n} ${czUn(e,R.n)}${R.n!==R.n0?" (em dobro)":""}, de ${br(R.ini)} a ${br(R.venc)}`;
  if(s.m==="transito")return `Contagem do prazo recursal: ${Z.X.map(x=>`${String(x.r.nome||"").trim()||"intimado"}: ${um(x)}`).join("; ")}. O trânsito em julgado ocorreu no dia seguinte ao fim do último prazo.`;
  return s.ins?`O prazo de ${Z.u.R.n} (${ofiExtenso(Z.u.R.n)}) ${czUn(e,Z.u.R.n)}${Z.u.R.n!==Z.u.R.n0?", já contado em dobro,":""}, com ${CZ_MARCO[Z.u.r.meio]} ${br(Z.u.r.data)}, ${Z.u.R.ini<=czHoje()?"começou":"começa"} em ${br(Z.u.R.ini)} e ${Z.d<czHoje()?"terminou":"termina"} em ${br(Z.d)}.`:`Contagem do prazo: ${um(Z.u)}.`}
const czDia=s=>PZ_.DOW[PZ_.dow(s)]+", "+PZ_.br(s);
function czSaida(key){const s=czSpec(key),e=czEst(key);if(PZERRO)return `<p class="small">Não foi possível carregar o calendário de feriados. Confira a internet e clique em Calcular de novo, ou digite a data.</p>`;if(!PZ_)return `<p class="small">Carregando o calendário de feriados...</p>`;
  const Z=czRes(key);if(!Z)return `<p class="small">${s.m==="susp"?"Informe o começo e a duração.":s.m==="transito"?"Informe a data de cada intimado.":"Informe a data e o número de dias."}</p>`;
  if(s.m==="susp")return `<p class="ex-czr">Último dia: <b>${czDia(Z.d)}</b></p>${Z.alem?`<p class="ex-endav">Passa do limite de ${s.lim[0]} ${s.lim[1]} deste ato.</p>`:""}<div class="row"><button type="button" class="btn" data-czusa="${key}"${Z.alem?" disabled":""}>Usar ${PZ_.br(Z.d)}</button></div>`;
  const av=[...new Set(Z.X.flatMap(x=>x.R.av))],varias=Z.X.length>1;
  return `<p class="ex-czr">${s.m==="transito"?"Trânsito em julgado":Z.d<czHoje()?"O prazo terminou em":"O prazo termina em"}: <b>${czDia(Z.d)}</b></p>`+
    (varias||s.m==="transito"?`<ul class="small ex-czu">${Z.X.map(x=>`<li${x===Z.u?' class="u"':""}><b>${esc(x.r.nome||"Intimado")}</b>: ${PZ_.br(x.R.ini)} a ${PZ_.br(x.R.venc)} (${x.R.n} ${czUn(e,x.R.n)}${x.R.n!==x.R.n0?", em dobro":""})${x===Z.u&&varias?" · último prazo":""}</li>`).join("")}</ul>`:`<p class="small" style="margin:0 0 6px">Começa em ${PZ_.br(Z.u.R.ini)}. ${Z.u.R.n} ${czUn(e,Z.u.R.n)}${Z.u.R.n!==Z.u.R.n0?", em dobro":""}.</p>`)+
    (Z.corre?`<p class="ex-endav">${s.m==="transito"?"Ainda não transitou: há prazo correndo.":"Este prazo ainda está correndo."}</p>`:"")+av.map(a=>`<p class="ex-endav">${esc(a)}</p>`).join("")+
    `<details class="ex-czp"${e.pas?" open":""} data-czpas="${key}"><summary>Como foi contado</summary>${Z.X.map(x=>`${varias?`<p class="small"><b>${esc(x.r.nome||"Intimado")}</b></p>`:""}<ol class="small">${x.R.passos.map(q=>`<li>${esc(q)}</li>`).join("")}</ol>`).join("")}</details>`+
    (s.m==="transito"?`<p class="small">Confira se houve recurso, embargos ou renúncia ao prazo antes de usar a data.</p>`:"")+
    (s.pv?"":`${s.ins?"":`<label class="ex-ck"><input type="checkbox" data-czct="${key}"${e.ct?" checked":""}><span>${s.auto?"Listar na certidão os feriados e os dias sem prazo":"Incluir a contagem no documento"}</span></label>`}${s.auto?"":`<div class="row"><button type="button" class="btn" data-czusa="${key}"${Z.corre&&!s.ins?" disabled":""}>${s.ins?"Inserir no texto":"Usar "+PZ_.br(Z.d)}</button></div>`}`)}
function czHtml(key,txt){const s=czSpec(key),e=czEst(key);if(!s)return"";const pv=s.pv;
  const bt=pv?"":`<button type="button" class="btn ghost ex-padd" data-czab="${key}" data-tx="${esc(txt||"")}" aria-expanded="${!!e.ab}">${e.ab?"Fechar o cálculo":txt||(s.m==="transito"?"Calcular o trânsito":"Calcular a data")}</button>`;
  if(!e.ab)return bt;const d=(i,c)=>`data-czi="${i}" data-czc="${c}" data-czk="${key}"`,sel=(L,v)=>L.map(([k,n])=>`<option value="${k}"${k===v?" selected":""}>${esc(n)}</option>`).join("");
  let h;if(s.m==="susp")h=`<div class="ex-g3"><label class="ex-aoo"><span>Começo da suspensão</span><input class="in" type="date" ${d(-1,"ini")} value="${esc(e.ini)}"></label><label class="ex-aoo"><span>Duração</span><input class="in" inputmode="numeric" ${d(-1,"n")} value="${esc(e.n)}"></label><label class="ex-aoo"><span>Unidade</span><select class="in" ${d(-1,"un")}>${sel([["dias","dias"],["meses","meses"]],e.un)}</select></label></div>`;
  else{const M=PZ_?PZ_.MEIOS:null;if(!M)h="";else h=(s.m==="transito"?`<p class="small">${esc(czRec()[1])}</p>`:s.nota?`<p class="small">${esc(s.nota)}</p>`:"")+e.L.map((r,i)=>`<div class="ex-czi">${s.m==="transito"?`<div class="ex-dmh"><input class="in" ${d(i,"nome")} value="${esc(r.nome)}" placeholder="Quem foi intimado" aria-label="Intimado ${i+1}">${s.auto?`<input class="in" style="flex:0 0 96px;width:96px;margin-left:8px" ${d(i,"mov")} value="${esc(r.mov||"")}" placeholder="mov." aria-label="Mov. da intimação ${i+1}">`:""}${e.L.length>1?`<button type="button" class="ex-x" data-czrm="${key}|${i}" aria-label="Remover o intimado ${i+1}">Remover</button>`:""}</div>`:""}
      <label class="ex-aoo ex-czm"><span>Meio da intimação ou citação</span><select class="in" ${d(i,"meio")}>${sel(Object.keys(M).map(k=>[k,M[k].l]),r.meio)}</select></label>
      <div class="ex-g3"><label class="ex-aoo"><span>${esc(M[r.meio].d)}</span><input class="in" type="date" ${d(i,"data")} value="${esc(r.data)}"></label><label class="ex-aoo"><span>${r.meio==="edital"?"Prazo da resposta (dias)":"Prazo (dias)"}</span><input class="in" inputmode="numeric" ${d(i,"dias")} value="${esc(r.dias)}"></label><label class="ex-aoo"><span>Prazo em dobro</span><select class="in" ${d(i,"dobra")}>${sel(CZ_DOB,r.dobra)}</select></label></div>
      ${r.meio==="edital"?`<div class="ex-g3"><label class="ex-aoo"><span>Prazo do edital (dias)</span><input class="in" inputmode="numeric" ${d(i,"edDias")} value="${esc(r.edDias)}"></label><label class="ex-aoo"><span>Contagem do edital</span><select class="in" ${d(i,"edReg")}>${sel([["corridos","dias corridos"],["uteis","dias úteis"]],r.edReg)}</select></label></div>`:""}
      ${M[r.meio].h?`<p class="small">${esc(M[r.meio].h)}</p>`:""}</div>`).join("")+(s.m==="transito"?`<div class="ex-cb"><button type="button" class="btn ghost ex-padd" data-czad="${key}|mp">+ Ministério Público</button><button type="button" class="btn ghost ex-padd" data-czad="${key}|x">+ Outro intimado</button></div>`:"")+
      `<div class="ex-g3"><label class="ex-aoo"><span>Comarca</span><input class="in" ${d(-1,"com")} value="${esc(e.com)}"></label><label class="ex-aoo"><span>Contagem</span><select class="in" ${d(-1,"reg")}>${sel([["uteis","dias úteis (CPC)"],["eca","dias corridos (ECA)"]],e.reg)}</select></label></div>`}
  return bt+`<div class="ex-czb">${h}<div data-czs="${key}" aria-live="polite">${czSaida(key)}</div></div>`}
const czCaixa=k=>[...$("ex_catf").querySelectorAll("[data-cz]")].find(b=>b.dataset.cz===k);
// certidão de trânsito: a data e a lista dos intimados acompanham o cálculo, sem botão de usar
function czAuto(key){const s=czSpec(key);if(!s||!s.auto||!PZ_)return;const a=key.split("|")[1],e=czEst(key),Z=czRes(key),br=PZ_.br;CATD.trCorre=Z&&Z.corre?1:0;
  if(Z){const M=new Map();Z.X.forEach(x=>x.R.pulados.filter(l=>l.x.s>=x.R.ini||l.pr).forEach(l=>l.x.r.filter(r=>!/^(Sábado|Domingo)$/.test(r.t)).forEach(r=>{const q=M.get(r.t)||[l.x.s,l.x.s];M.set(r.t,[l.x.s<q[0]?l.x.s:q[0],l.x.s>q[1]?l.x.s:q[1]])})));
    CATD.trL=Z.X.map(({r,R})=>({n:String(r.nome||"").trim()||"Intimado",mov:r.mov||"",p:`${R.n} ${czUn(e,R.n)}${R.n!==R.n0?" (em dobro)":""}, de ${br(R.ini)} a ${br(R.venc)}`,m:`${CZ_MARCO[r.meio]} ${br(r.data)}${r.meio==="edital"?`, com prazo de ${r.edDias} dias do edital`:""}`}));
    CATD.trD=Z.d;CATD.trReg=e.reg;CATD.trCom=e.com;CATD.trPul=e.ct?[...M].map(([t,[i,f]])=>(i===f?br(i):`de ${br(i)} a ${br(f)}`)+` (${t})`).join("; "):""}
  else CATD.trL=null;
  if(Z||CATD.trAuto){const v=Z&&!Z.corre?Z.d:"";CATD[a]=v;CATD.trAuto=v?1:0;const el=$("ex_k_"+a);if(el)el.value=v}
  catDescPinta();catMarca()}
function czPinta(key){const b=czCaixa(key);if(!b)return;czAuto(key);const bt=b.querySelector("[data-czab]");b.innerHTML=czHtml(key,bt&&bt.dataset.tx||"")}
function czSo(key){const b=[...$("ex_catf").querySelectorAll("[data-czs]")].find(x=>x.dataset.czs===key);if(b)b.innerHTML=czSaida(key);czAuto(key)}
function czUsa(key){const s=czSpec(key),e=czEst(key),Z=czRes(key);if(!Z)return;const [t,a,f]=key.split("|"),ct=e.ct&&Z.X?czFrase(key):"";
  if(t==="in"){const el=$("ex_k_"+a),v=String(CATD[a]||"").replace(/\s+$/,"");CATD[a]=(v?v+" ":"")+czFrase(key);el.value=CATD[a]}
  else if(t==="k"){CATD[a]=s.br?PZ_.br(Z.d):Z.d;if(ct)CATD[a+"Ct"]=ct;else delete CATD[a+"Ct"];$("ex_k_"+a).value=CATD[a]}
  else{const S=CATD.atos=CATD.atos||{},o=S[a]=S[a]||{};o[f]=Z.d;if(ct)o[f+"Ct"]=ct;else delete o[f+"Ct"];const el=$("ex_catf").querySelector(`[data-aof="${a}|${f}"]`);if(el)el.value=Z.d}
  e.ab=0;czPinta(key);catDescPinta();catMarca();const b=czCaixa(key),x=b&&b.querySelector("[data-czab]");if(x)x.focus({preventScroll:true})}
$("ex_catf").addEventListener("click",ev=>{const b=ev.target.closest("[data-czab],[data-czusa],[data-czad],[data-czrm],[data-pvab]");if(!b)return;const D=b.dataset;
  if(D.czab){const e=czEst(D.czab);e.ab=e.ab?0:1;if(e.ab){PZERRO=0;czArma()}czPinta(D.czab);return}
  if(D.czusa){czUsa(D.czusa);return}
  if(D.pvab){const key="pv|"+D.pvab,e=czEst(key),q=pvDados(D.pvab);e.ab=e.ab?0:1;if(e.ab&&q){Object.assign(e.L[0],q.r);e.reg=q.reg}pvTudo();czPinta(key);return}
  const m=(D.czad||D.czrm).match(/^(.*)\|([^|]+)$/),e=czEst(m[1]);
  if(D.czrm)e.L.splice(+m[2],1);else e.L.push(m[2]==="mp"?czLinha({nome:"Ministério Público",meio:"lida",dias:czRec()[0],dobra:e.reg==="eca"?"nao":"mp"}):czLinha({dias:czRec()[0]}));czPinta(m[1])});
function czMuda(ev){const el=ev.target,D=el.dataset;if(!D)return;if(D.czct){czEst(D.czct).ct=el.checked?1:0;czAuto(D.czct);return}if(!D.czk)return;const e=czEst(D.czk),i=+D.czi,o=i<0?e:e.L[i];if(o[D.czc]===el.value&&ev.type==="change")return;o[D.czc]=el.value;
  if(D.czc==="meio"){czPinta(D.czk);const b=czCaixa(D.czk),x=b&&b.querySelector(`[data-czi="${i}"][data-czc="data"]`);if(x)x.focus({preventScroll:true})}else czSo(D.czk)}
$("ex_catf").addEventListener("input",czMuda);$("ex_catf").addEventListener("change",czMuda);
$("ex_catf").addEventListener("toggle",ev=>{const k=ev.target.dataset&&ev.target.dataset.czpas;if(k)czEst(k).pas=ev.target.open?1:0},true);
// previsão: quando terminaria o prazo que o ato abre, se a intimação saísse hoje. Só orienta quem preenche; não sai no documento.
function pvHtml(q){return CZ?`<p class="ex-pv" data-pv="${q}" hidden></p><div class="ex-cz" data-cz="pv|${q}">${czEst("pv|"+q).ab?czHtml("pv|"+q):""}</div>`:""}
function pvDados(q){const [t,a]=q.split("|"),h=czHoje();
  if(q==="per"){const p=CATD.cirPer||{},n=parseInt(p.prazo,10);return n>0&&p.un==="dias úteis"?{reg:"uteis",r:{meio:"parte",data:h,dias:String(n)},tx:"Se o perito receber a intimação hoje, o prazo termina em"}:null}
  if(t==="ao"){const A=AO.find(x=>x.k===a);if(!A)return null;const o=(CATD.atos||{})[a]||{},n=parseInt(o.prazo,10)||aoVal(A.pz,o)||AO_PREV[a];return n>0?{reg:A.reg?A.reg(o):czReg(),r:{meio:"projudi",data:h,dias:String(n)},tx:"Se a intimação for expedida hoje no Projudi, o prazo termina em"}:null}
  const f=CAT&&CAT.campos.find(x=>x.k===a),n=parseInt(CATD[a],10);if(!f||!(n>0))return null;
  return f.prev==="edital"?{reg:"uteis",ed:1,r:{meio:"edital",data:h,dias:"15",edDias:String(n)},tx:"Se o edital for disponibilizado no diário hoje, o prazo para contestar termina em"}:{reg:czReg(),r:{meio:"projudi",data:h,dias:String(n)},tx:"Se a intimação for expedida hoje no Projudi, o prazo termina em"}}
function pvTudo(){if(!CZ)return;const V=[...$("ex_catf").querySelectorAll("[data-pv]")];if(!V.length)return;if(!PZ_){if(!PZERRO)czArma();return}
  V.forEach(p=>{const q=pvDados(p.dataset.pv),e=czEst("pv|"+p.dataset.pv),R=q&&czConta({com:cfg.cidade||"",reg:q.reg},czLinha(q.r));
    const h=R?`${q.tx} <b>${czDia(R.venc)}</b>.${R.av.some(x=>/ainda não foi carregado/.test(x))?` O calendário de feriados de ${R.venc.slice(0,4)} do TJGO ainda não saiu: confira Carnaval, Semana Santa e pontos facultativos.`:""} <button type="button" class="ex-x" data-pvab="${p.dataset.pv}" aria-expanded="${!!e.ab}">${e.ab?"Fechar":"Ver ou mudar a contagem"}</button>`:"";
    if(p._h!==h){p._h=h;p.innerHTML=h}p.hidden=!h})}
if(CZ&&window.MutationObserver){let ag=0;new MutationObserver(()=>{if(ag)return;ag=1;Promise.resolve().then(()=>{ag=0;if([...$("ex_catf").querySelectorAll("[data-pv]")].some(p=>p._h==null))pvTudo()})}).observe($("ex_catf"),{childList:true,subtree:true})}
// lista dos atos ordinatórios: caixa de marcar; marcado, abre as opções do ato logo abaixo.
// Mais usados: quem embute a ferramenta pode dar EXT.carregaFavs() -> Promise<[chaves]> e, para quem
// pode marcar, EXT.podeFav=true e EXT.salvaFavs([chaves]) -> Promise. Sem favoritos, a lista vem inteira.
let AOBUSCA="",AOFAV=[],AOTODOS=false;
const AOPODE=!!(EXT&&EXT.podeFav&&typeof EXT.salvaFavs==="function");
if(EXT&&typeof EXT.carregaFavs==="function")Promise.resolve().then(()=>EXT.carregaFavs()).then(L=>{
  AOFAV=Array.isArray(L)?L.filter(k=>AO.some(a=>a.k===k)):[];const l=$("ex_k_atos");if(l)l.innerHTML=aoLista()}).catch(()=>{});
// quem é intimado, pelo nome: partes lidas do processo, para marcar, e outras pessoas, com a qualidade de cada uma
function nmHtml(k,o){const N=aoPessoas(),M=o.nom||{},O=o.outros||[];
  return `<div class="ex-nm">${N.map(x=>`<label class="ex-aoc"><input type="checkbox" data-nm="${k}" value="${esc(x.n)}"${M[x.n]?" checked":""}><span>${esc(x.n)} <span class="ex-src">${esc(x.l)}</span></span></label>`).join("")||`<p class="small">Nenhuma parte preenchida no quadro Processo.</p>`}
  ${O.map((x,i)=>`<div class="ex-nmo"><input class="in" data-nmo="${k}|${i}|nome" value="${esc(x.nome||"")}" placeholder="Nome da outra pessoa" aria-label="Nome da outra pessoa ${i+1}"><input class="in" data-nmo="${k}|${i}|qual" value="${esc(x.qual||"")}" placeholder="quem é? ex.: perito, terceiro interessado" aria-label="Quem é a outra pessoa ${i+1}"><button type="button" class="ex-x" data-nmx="${k}|${i}" aria-label="Remover a outra pessoa ${i+1}">Remover</button></div>`).join("")}
  <button type="button" class="btn ghost ex-padd" data-nmadd="${k}">+ Outra pessoa</button></div>`}
// ausente, recusado, não procurado ou não atendido: confere saldo ou gratuidade e vai para o gerador de mandados
const arJec=()=>/juizado especial c/.test(expNorm(P&&P.classe));
function arLocHtml(k,o){const M=arDiv(o).M,sim=o.loc&&o.loc!=="sem",so=arSo5(o),jec=arJec(),mv=M.flatMap(g=>g.L.flatMap(x=>x.movs));
  return `<div class="ex-arq"><p class="fl">Confira nos autos: ${jec?"o Juizado não cobra despesas em primeiro grau. Expedir o mandado?":"há saldo de locomoção ou gratuidade da justiça?"}<span class="ex-req">obrigatório</span></p><div class="ex-cb ex-arbs">${AR_LOC.filter(([c])=>c===o.loc||(c==="jec")===jec).map(([c,n])=>`<button type="button" class="btn ghost ex-padd" data-arloc="${k}|${c}" aria-pressed="${c===o.loc}">${esc(n)}</button>`).join("")}</div>
  ${sim?`<p class="small">${so?"O mandado é gerado em outra tela. Este ato, opcional, só registra nos autos a expedição.":"O mandado é gerado em outra tela. Este ato sai para intimar sobre os demais ARs."}</p><button type="button" class="btn ex-armand" data-armand="${k}">Gerar o mandado${mv.length?" ("+(mv.length>1?"ARs":"AR")+" de "+esc(arMv(mv))+")":""}</button>`
  :o.loc==="sem"?(so?`<p class="small">A intimação para recolher é gerada no ato de custas, que já explica como emitir a guia. Não é preciso baixar este ato também.</p><button type="button" class="btn ex-armand" data-arcusta="${k}">Gerar o ato de custas de locomoção</button>`
    :`<p class="small">Este ato já pede o recolhimento da locomoção, junto com a manifestação sobre os demais ARs.</p>`):""}</div>`}
const arSo5=o=>{const L=arLista(o).map(arMot).filter(Boolean);return L.length>0&&L.every(m=>m.b===5)};
// abre outro documento já preenchido; o ato do AR fica guardado em "Voltar ao documento anterior"
function arVai(tipo,d){NOVO=novoGuarda();ESCOLHE=1;CATD=d;AOBUSCA="";$("ex_catarq").value="";$("ex_catarq").dataset.auto="1";$("ex_catmiss").hidden=true;
  $("ex_tipo").value=tipo;$("ex_tipo").dispatchEvent(new Event("change"))}
// mandado: leva os destinatários desses ARs, com o endereço lido da decisão
function arMandado(k){const N=[...new Set(arLista(aoSt(k)).filter(x=>(arMot(x)||{}).b===5).map(arDest).filter(Boolean))],E=n=>((P&&P.ends)||{})[n]||{},d={};
  if(N[0]){d.destNome=N[0];d.destEnd=E(N[0]).end||"";d.destCpf=E(N[0]).cpf||""}
  if(N.length>1)d.destMais=N.slice(1).map(n=>({nome:n,cpf:E(n).cpf||"",end:E(n).end||"",tel:""}));arVai("mandado",d)}
// custas: locomoção marcada, a mesma parte e prazo, e o motivo na observação; a quantidade fica para o servidor
function arCusta(k){const o=aoSt(k),G=arDiv(o).L,p=o.parte||aoRot("ativo"),d={parte:EXP_PARTES.includes(p)?p:aoRot("ativo"),prazo:o.prazo||"5",servicos:{loc:{on:true}}};
  d.obs=`O recolhimento é necessário para a expedição do mandado, nos termos do art. 130, V, ${CNPFJ}, em razão do retorno ${arFrase(G,1)}.`;arVai("ato-custas",d)}
// retorno de AR: uma linha por carta
function arHtml(k,o){const L=o.ars=o.ars&&o.ars.length?o.ars:[{}],N=aoPessoas(),n=L.length,ok=x=>N.some(y=>y.n===x.dest);
  const D=[...new Set(L.flatMap(x=>{const m=arMot(x);return m?[m.dica||(m.b===5?AR_DICA5:m.e?AR_DICAE:"")]:[]}).filter(Boolean))];
  return `<div class="ex-ars">${L.map((x,i)=>{const c=f=>`data-ar="${k}|${i}|${f}"`,rot=(r,h,q,w)=>`<label class="ex-aoo${w?" ex-ar2":""}"><span>${r}${q?' <span class="ex-req">obrigatório</span>':""}</span>${h}</label>`;
    if(x.dest&&x.dest!=="*"&&!ok(x)){x.destOut=x.dest;x.dest="*"}if(!N.length&&!x.dest)x.dest="";
    return `<div class="ex-ar">${n>1?`<div class="ex-dmh"><b>AR ${i+1}</b><button type="button" class="ex-x" data-arx="${k}|${i}" aria-label="Remover o AR ${i+1}">Remover</button></div>`:""}<div class="ex-arl">
    ${rot("Mov. do AR",`<input class="in" ${c("mov")} value="${esc(x.mov||"")}" placeholder="ex.: 20, ou 20 e 22">`,1)}
    ${rot("Como retornou",`<select class="in" ${c("mot")}><option value="">Escolha</option>${[["Motivo de devolução, como no AR",m=>m.b],["Carta entregue",m=>!m.b]].map(([g,f])=>`<optgroup label="${g}">${AR_MOT.filter(f).map(m=>`<option value="${m.k}"${m.k===x.mot?" selected":""}>${esc(m.n)}</option>`).join("")}</optgroup>`).join("")}</select>`,1)}
    ${rot('Para quem era a carta <span class="ex-src">opcional</span>',`<select class="in" ${c("dest")}><option value="">Não informar</option>${N.map(y=>`<option value="${esc(y.n)}"${y.n===x.dest?" selected":""}>${esc(y.n)}</option>`).join("")}<option value="*"${x.dest==="*"?" selected":""}>Outra pessoa</option></select>`)}
    ${x.mot==="outro"?rot("Motivo, como está no AR",`<input class="in" ${c("motOut")} value="${esc(x.motOut||"")}" placeholder="ex.: imóvel fechado">`,1,1):""}
    ${x.dest==="*"?rot("Nome de quem receberia",`<input class="in" ${c("destOut")} value="${esc(x.destOut||"")}" placeholder="ex.: testemunha ou terceiro">`,1):""}</div></div>`}).join("")}
  <button type="button" class="btn ghost ex-padd" data-aradd="${k}">+ Outro AR</button>${arTem5(o)?arLocHtml(k,o):""}${D.map(x=>`<p class="small ex-ardica">${esc(x)}</p>`).join("")}</div>`}
const aoSt=k=>{const S=CATD.atos=CATD.atos||{};return S[k]=S[k]||{}};
const aoVai=q=>{aoRedesenha();const x=q&&$("ex_catf").querySelector(q);if(x)x.focus({preventScroll:true})};
const aoPinta=()=>{catDescPinta();catMarca()};
$("ex_catf").addEventListener("input",e=>{const el=e.target,D=el.dataset;if(!D||el.tagName==="SELECT")return;
  if(D.ar){const [k,i,f]=D.ar.split("|");aoSt(k).ars[+i][f]=el.value;aoPinta()}
  else if(D.nmo){const [k,i,f]=D.nmo.split("|");aoSt(k).outros[+i][f]=el.value;aoPinta()}});
$("ex_catf").addEventListener("change",e=>{const el=e.target,D=el.dataset;if(!D)return;
  if(D.ar&&el.tagName==="SELECT"){const [k,i,f]=D.ar.split("|"),x=aoSt(k).ars[+i];x[f]=el.value;
    aoVai(`[data-ar="${k}|${i}|${f==="mot"&&el.value==="outro"?"motOut":f==="dest"&&el.value==="*"?"destOut":f}"]`)}
  else if(D.nm){const o=aoSt(D.nm);(o.nom=o.nom||{})[el.value]=el.checked?1:0;aoPinta()}
  else if(D.aof&&/\|parte$/.test(D.aof)){const [k,f]=D.aof.split("|");aoSt(k)[f]=el.value;aoVai(`[data-aof="${D.aof}"]`)}});
$("ex_catf").addEventListener("click",e=>{const b=e.target.closest("[data-arloc],[data-armand],[data-arcusta]");if(!b)return;
  if(b.dataset.arcusta){arCusta(b.dataset.arcusta);return}
  if(b.dataset.armand){arMandado(b.dataset.armand);return}
  const [k,c]=b.dataset.arloc.split("|"),o=aoSt(k);o.loc=c;aoVai(`[data-arloc="${k}|${c}"]`);if(!arSo5(o))return;
  if(c!=="sem")arMandado(k);else if(arMovs(arLista(o)[0]).length)arCusta(k)});
$("ex_catf").addEventListener("click",e=>{const b=e.target.closest("[data-aradd],[data-arx],[data-nmadd],[data-nmx]");if(!b)return;const D=b.dataset;
  if(D.aradd){const L=aoSt(D.aradd).ars,u=L[L.length-1];L.push({mot:u.mot==="outro"?"":u.mot||""});aoVai(`[data-ar="${D.aradd}|${L.length-1}|mov"]`)}
  else if(D.arx){const [k,i]=D.arx.split("|");aoSt(k).ars.splice(+i,1);aoVai(`[data-aradd="${k}"]`)}
  else if(D.nmadd){const o=aoSt(D.nmadd);(o.outros=o.outros||[]).push({nome:"",qual:""});aoVai(`[data-nmo="${D.nmadd}|${o.outros.length-1}|nome"]`)}
  else{const [k,i]=D.nmx.split("|");aoSt(k).outros.splice(+i,1);aoVai(`[data-nmadd="${k}"]`)}});
// mudaram as partes ou a classe: as listas de nomes acompanham (a espera evita redesenhar no meio de um clique)
const aoPartesMudou=()=>setTimeout(()=>{if(CAT&&CAT.id==="ato-ordinatorio"&&$("ex_catf").querySelector("[data-ar],[data-nmadd],.ex-rt")&&!$("ex_catf").contains(document.activeElement))aoRedesenha()},250);
["ex_p_ativo","ex_p_passivo","ex_p_classe"].forEach(i=>$(i).addEventListener("change",aoPartesMudou));
["ex_p_ativo","ex_p_passivo"].forEach(i=>$(i).addEventListener("click",e=>{if(e.target.closest("[data-pkx]"))aoPartesMudou()}));
// apelação e recurso inominado: uma pergunta por vez; a respondida encolhe para uma linha e o ato sai no fim
function rtHtml(k,o){const r=rtRito(o);
  if(o._r&&o._r!==r)rtLimpa(k,o,1);o._r=r; // mudou o rito (classe corrigida ou caixa da Infância): as perguntas são outras
  const L=rtPassos(o),u=L[L.length-1],f=rtFim(o),av=rtAviso(o);
  // só na apelação: o ECA muda o prazo e a retratação; vem marcada pela classe
  const inf=o.rec==="ape"?`<label class="ex-aoc ex-rti"><input type="checkbox" data-rtinf="${k}"${r==="I"?" checked":""}><span>É processo da Infância e Juventude (ECA)</span></label>`:"";
  const feitas=L.filter(p=>p.r).map(p=>`<div class="ex-feito"><p>${esc(p.q)} <b>${esc(p.r[1])}</b></p><button type="button" class="btn ghost" data-rtm="${k}|${p.k}" aria-label="Mudar a resposta: ${esc(p.q)}">Mudar</button></div>${p.k==="rec"?(av?`<p class="ex-endav">${esc(av)}</p>`:"")+inf:""}`).join("");
  let fim="";
  if(!u.r)fim=`<div class="ex-rtq"><p class="ex-perg">${esc(u.q)}</p><div class="ex-tiles${u.op.length%3?" d2":""}">${u.op.map(([v,n,s])=>tile(`data-rt="${k}|${u.k}|${v}"`,n,s)).join("")}</div>${u.nota?`<p class="small">${esc(u.nota)}</p>`:""}</div>`;
  else if(f==="para")fim=`<div class="ex-arq ex-rtp" tabindex="-1"><p class="fl">Não gere a remessa</p><p class="small">${esc(rtPara(o))}</p></div>`;
  else if(f==="dir")fim=`<div class="ex-arq ex-rtp ex-rtd" tabindex="-1"><p class="fl">Não precisa de certidão: faça a conclusão</p><p class="small">${esc(rtDir(o).replace("Não precisa de certidão: faça","Faça"))}</p></div>`;
  else{const J=r==="J",x={rem:`Baixe o PDF, insira no processo e remeta os autos ${J?"à Turma Recursal":"ao Tribunal"}.`,int:"Baixe o PDF, insira no processo e expeça a intimação. Terminado o prazo, "+(rtEmb(o)?"faça os autos conclusos, sem outra certidão.":"volte aqui e gere a remessa."),
      conc:"Baixe o PDF, insira no processo e faça os autos conclusos para decisão.",cit:"O mandado é gerado em outra tela. Este ato, opcional, só registra nos autos a expedição."}[f];
    fim=`<div class="ex-arq ex-rtf" tabindex="-1"><p class="fl">Sai: ${esc(rtNome(o))}</p><p class="small">${esc(x)}</p>${f==="cit"?`<button type="button" class="btn ex-armand" data-rtmand="${k}">Gerar o mandado de citação</button>`:""}</div>`}
  return `<div class="ex-rt">${feitas}${fim}</div>`}
const RT_ORD=["rec","mer","ret","adm","ctr"];
// apaga as respostas a partir da de número i e o que dependia delas
function rtLimpa(k,o,i){RT_ORD.slice(i).forEach(q=>delete o[q]);if(!i)delete o.inf;["parte","prazo","nom","outros","fim","fimCt"].forEach(q=>delete o[q]);if(CATD._cz){delete CATD._cz["ao|"+k+"|fim"];delete CATD._cz["pv|ao|"+k]}}
function rtVai(){aoRedesenha();const q=$("ex_catf").querySelector(".ex-rtq .ex-tile,.ex-rtf,.ex-rtp");if(!q)return;q.focus({preventScroll:true});(q.closest(".ex-rtq")||q).scrollIntoView({behavior:"smooth",block:"nearest"})}
$("ex_catf").addEventListener("click",e=>{const b=e.target.closest("[data-rt],[data-rtm],[data-rtmand]");if(!b)return;const D=b.dataset;
  if(D.rtmand){rtMandado(D.rtmand);return}
  const [k,q,v]=(D.rt||D.rtm).split("|"),o=aoSt(k);rtLimpa(k,o,RT_ORD.indexOf(q));if(D.rt)o[q]=v;rtVai()});
$("ex_catf").addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.rtinf;if(!k)return;aoSt(k).inf=e.target.checked?"1":"";aoVai(`[data-rtinf="${k}"]`)});
// parte ré ainda não citada: mandado de citação para responder à apelação, com o destinatário e o endereço lidos da decisão
function rtMandado(k){const o=aoSt(k),N=aoPessoas().filter(x=>x.k==="passivo").map(x=>x.n),E=n=>((P&&P.ends)||{})[n]||{},d={mItem:"citacao",mTipo:"Resposta à apelação (arts. 331 e 332 do CPC)"};
  if(sfAreaClasse(P&&P.classe)==="J"){d.mArea="C";d._areaManual=1}if(o.movRet)d.mov=expMov(o.movRet);
  if(N[0]){d.destNome=N[0];d.destEnd=E(N[0]).end||"";d.destCpf=E(N[0]).cpf||""}
  if(N.length>1)d.destMais=N.slice(1).map(n=>({nome:n,cpf:E(n).cpf||"",end:E(n).end||"",tel:""}));arVai("mandado",d)}
function aoItem(a,S){const o=S[a.k]||{},on=!!o.on,fav=AOFAV.includes(a.k);
  const guia=on&&a.guia?rtHtml(a.k,o):"",si=a.semInt&&a.semInt(o),op=on?guia+(a.faltam===arFaltam?aoOpcoes(a,o).sort((x,y)=>(y.t==="ars")-(x.t==="ars")):aoOpcoes(a,o)).filter(f=>!si||(f.k!=="parte"&&f.k!=="prazo")).map(f=>{const v=o[f.k]!=null?o[f.k]:(f.k==="parte"?aoVal(a.p,o):f.def||"");
    if(f.t==="ars")return arHtml(a.k,o);
    if(f.t==="chk")return `<label class="ex-aoc"><input type="checkbox" data-aof="${a.k}|${f.k}"${v==="1"?" checked":""}><span>${esc(f.r)}</span></label>`;
    const ctl=f.t==="sel"?`<select class="in" data-aof="${a.k}|${f.k}">${f.op.map(x=>`<option${x===v?" selected":""}>${esc(x)}</option>`).join("")}</select>`
      :`<input class="in" data-aof="${a.k}|${f.k}" value="${esc(v)}"${f.t==="num"?' inputmode="numeric"':f.t==="data"?' type="date"':""} placeholder="${esc(f.ph||"")}">`;
    return `<label class="ex-aoo"><span>${esc(f.r)}${f.req?' <span class="ex-req">obrigatório</span>':f.d?' <span class="ex-src">'+esc(f.d)+'</span>':""}</span>${ctl}</label>`+(f.k==="parte"&&v===AO_NOME?nmHtml(a.k,o):"")+(f.calc?`<div class="ex-czl">${czBotao("ao|"+a.k+"|"+f.k)}</div>`:"")}).join("")+((a.i&&!si)||AO_PREV[a.k]?`<div class="ex-czl">${pvHtml("ao|"+a.k)}</div>`:""):"";
  const est=AOPODE?`<button type="button" class="ex-fav${fav?" on":""}" data-aofav="${a.k}" aria-pressed="${fav}" title="${fav?"Tirar dos mais usados":"Pôr nos mais usados"}" aria-label="${fav?"Tirar dos mais usados":"Pôr nos mais usados"}: ${esc(a.n)}">${fav?"★":"☆"}</button>`:"";
  return `<div class="ex-sv"><label><input type="checkbox" data-ao="${a.k}"${on?" checked":""}><span>${esc(a.n)}${a.i?"":' <span class="ex-src">sem prazo para a parte</span>'}</span></label>${est}${op?`<div class="ex-aop">${op}</div>`:""}</div>`}
const aoCasa=(t,q)=>/^[a-z]{1,2}$/.test(q)?new RegExp("\\b"+q+"s?\\b").test(t):t.includes(q); // sigla curta (AR, MP) só como palavra inteira
const aoAtalho=q=>AO_ATALHOS.filter(a=>!q?a.geral:a.geral?aoCasa(expNorm(a.n+" "+a.sin),q):!/^remessa/.test(q)&&aoCasa(expNorm(a.n+" "+a.sin),q)).map(a=>`<div class="ex-sv ex-atl"><span>${esc(a.n)} <span class="ex-src">${a.geral?"Contadoria, CEAGO, CPA, intimação remota e outras":"formulário próprio"}</span></span><button type="button" class="btn ghost" data-aoir="${a.id}"${a.item?` data-aoitem="${a.item}"`:""}>Abrir</button></div>`).join("");
function aoLista(){const S=CATD.atos||{},q=expNorm(AOBUSCA);
  const tx=a=>a.n+" "+(a.sin||"")+" "+(typeof a.ds==="string"?a.ds:"")+" "+(typeof a.dsx==="string"?a.dsx:"");
  if(q){const vis=AO.filter(a=>(S[a.k]&&S[a.k].on)||aoCasa(expNorm(tx(a)),q));
    const at=aoAtalho(q);if(!vis.length&&at)return at;
    if(!vis.length)return `<p class="small">Nenhum ato com esse nome. Para um caso sem modelo, use "Ato ordinatório · texto livre".</p>`;
    return at+vis.map(a=>aoItem(a,S)).join("")}
  const F=AOFAV.map(k=>AO.find(a=>a.k===k)).filter(Boolean);
  if(!F.length)return (AOPODE?`<p class="small ex-favdica">Marque a estrela dos atos mais usados: eles passam a aparecer primeiro para toda a equipe.</p>`:"")+aoAtalho()+AO.map(a=>aoItem(a,S)).join("");
  const R=AO.filter(a=>!AOFAV.includes(a.k)),abre=AOTODOS||R.some(a=>S[a.k]&&S[a.k].on);
  return `<p class="ex-aog">Mais usados</p>`+F.map(a=>aoItem(a,S)).join("")+aoAtalho()+
    `<details class="ex-aotodos" id="ex_aotodos"${abre?" open":""}><summary>Todos os atos (${R.length})</summary><div class="ex-serv">${R.map(a=>aoItem(a,S)).join("")}</div></details>`}
function aoRedesenha(){const el=$("ex_k_atos");if(el)el.innerHTML=aoLista();catDescPinta();catMarca();
  if($("ex_catarq").dataset.auto!=="0")$("ex_catarq").value=expNomeArquivo(CAT,P||{},CATD)}
$("ex_catf").addEventListener("input",e=>{const el=e.target;
  if(el.id==="ex_aobusca"){AOBUSCA=el.value;const l=$("ex_k_atos");if(l)l.innerHTML=aoLista();return}
  if(el.dataset&&el.dataset.aof&&el.type!=="checkbox"){const [k,f]=el.dataset.aof.split("|");const S=CATD.atos=CATD.atos||{};(S[k]=S[k]||{})[f]=el.value;delete S[k][f+"Ct"];catDescPinta();catMarca();pvTudo()}});
$("ex_catf").addEventListener("change",e=>{const el=e.target;
  if(el.dataset&&el.dataset.ao){const S=CATD.atos=CATD.atos||{};const o=S[el.dataset.ao]=S[el.dataset.ao]||{},A=AO.find(a=>a.k===el.dataset.ao);o.on=el.checked;if(A&&A.auto&&!o.parte)o.parte=A.auto();aoRedesenha();
    if(el.checked){const q=$("ex_catf").querySelector(`[data-aof^="${el.dataset.ao}|"]`);const r=el.dataset.ao==="carta-endereco"&&$("ex_catf").querySelector('[data-ar$="|0|mov"]');if(r)r.focus();else if(q)q.focus()}}
  else if(el.dataset&&el.dataset.aof){const [k,f]=el.dataset.aof.split("|");const S=CATD.atos=CATD.atos||{};(S[k]=S[k]||{})[f]=el.type==="checkbox"?(el.checked?"1":""):el.value;
    // ato com campos que dependem da resposta (ex.: alvará de levantamento): redesenha e volta ao campo
    const A=AO.find(a=>a.k===k);if(A&&el.tagName==="SELECT"&&f!=="parte"&&((A.c||[]).some(x=>x.se)||A.semInt)){aoRedesenha();const q=$("ex_catf").querySelector(`[data-aof="${k}|${f}"]`);if(q)q.focus()}
    catDescPinta();catMarca()}});
$("ex_catf").addEventListener("toggle",e=>{if(e.target.id==="ex_aotodos")AOTODOS=e.target.open},true);
$("ex_catf").addEventListener("click",e=>{const b=e.target.closest("[data-aofav]");if(!b||!AOPODE)return;e.preventDefault();
  const k=b.dataset.aofav,antes=AOFAV.slice();AOFAV=AOFAV.includes(k)?AOFAV.filter(x=>x!==k):AOFAV.concat(k);
  const l=$("ex_k_atos");if(l)l.innerHTML=aoLista();
  Promise.resolve().then(()=>EXT.salvaFavs(AOFAV.slice())).catch(()=>{AOFAV=antes;const l2=$("ex_k_atos");if(l2)l2.innerHTML=aoLista();
    alert("Não foi possível salvar os mais usados. Tente de novo.")})});
function catDesenha(){
  if(!CAT)return;
  if(CAT.pre)CAT.pre(CATD,P||{}); // mandados: destinatário, endereço e valor da causa vindos da decisão
  CAT.campos.forEach(f=>{if(f.t==="sel"&&!CATD[f.k])CATD[f.k]=(f.op||[])[0];if(f.def!=null&&CATD[f.k]==null)CATD[f.k]=f.def});
  const H=[];let fila=[];
  const descarrega=()=>{if(!fila.length)return;
    H.push(fila.length>1?`<div class="ex-pr">${fila.map(x=>"<div>"+x+"</div>").join("")}</div>`:fila[0]);fila=[]};
  CAT.campos.forEach(f=>{const h=catCampoHtml(f);
    if(f.meia&&!(f.livro&&LVR)){fila.push(h);if(fila.length===2)descarrega()}else{descarrega();H.push(h)}});
  descarrega();
  const partes=[...new Set([...((P&&P.ativo)||[]),...((P&&P.passivo)||[])].map(x=>String(x||"").trim()).filter(Boolean))];
  H.push(`<datalist id="ex_partes">${partes.map(x=>`<option value="${esc(x)}">`).join("")}</datalist>`);
  $("ex_catf").innerHTML=`<p class="ex-sec">${esc(CAT.nome.replace(/ · escolher na lista$/,""))}</p>`+(CAT.aviso?`<p class="small ex-aviso">${esc(CAT.aviso)}</p>`:"")+`<div class="box">${H.join("")}${CAT.nota?CAT.nota(CATD,P||{}):""}</div>`+
    (CAT.desc?`<div class="box ex-desc"><label class="fl" for="ex_catdesc">Copie e cole no Projudi, no campo "Descrição da Movimentação" <span class="ex-src">até 80 caracteres</span></label><div class="ex-dl"><input class="in" id="ex_catdesc" readonly><button type="button" class="btn ghost" id="ex_catdesccp">Copiar</button></div></div>`:"");
  if(CAT.campos.some(f=>f.calc&&f.calc.auto)){if(PZ_)$("ex_catf").querySelectorAll("[data-cz]").forEach(b=>czAuto(b.dataset.cz));else czArma()}
  catDescPinta();
  if(!$("ex_catarq").value||$("ex_catarq").dataset.auto!=="0")
    {$("ex_catarq").value=expNomeArquivo(CAT,P||{},CATD);$("ex_catarq").dataset.auto="1"}
  catMarca()}
$("ex_catarq").addEventListener("input",()=>{$("ex_catarq").dataset.auto="0"});
function catDescPinta(){const el=$("ex_catdesc");if(el&&CAT&&CAT.desc)el.value=CAT.desc(CATD)}
$("ex_catf").addEventListener("click",e=>{if(e.target.id!=="ex_catdesccp")return;const el=$("ex_catdesc");
  autoCopiaTxt(el.value,ok=>{e.target.textContent=ok?"Copiado":"Copie à mão";setTimeout(()=>{e.target.textContent="Copiar"},2000)},()=>{})});
$("ex_catf").addEventListener("change",e=>{const el=e.target;if(!el.dataset.sv)return;
  const S=CATD.servicos=CATD.servicos||{},o=S[el.dataset.sv]=S[el.dataset.sv]||{};o.on=el.checked;
  const q=$("ex_catf").querySelector(`[data-svq="${el.dataset.sv}"]`);if(q){q.disabled=!el.checked;if(el.checked)q.focus()}
  catDescPinta();catMarca()});
$("ex_catf").addEventListener("input",e=>{const el=e.target;if(el.dataset.svq){const S=CATD.servicos=CATD.servicos||{};
    (S[el.dataset.svq]=S[el.dataset.svq]||{}).qtd=el.value.replace(/\D/g,"");catDescPinta();return}
  if(!el.dataset.k)return;CATD[el.dataset.k]=el.type==="checkbox"?(el.checked?"1":""):el.value;delete CATD[el.dataset.k+"Ct"];pvTudo();
  if(CAT)CAT.campos.filter(f=>f.off).forEach(f=>{const x=$("ex_k_"+f.k);if(x)x.disabled=!!f.off(CATD)});
  if(CAT&&CAT.liga)CAT.liga(el.dataset.k,CATD,P||{},(k,v)=>{const x=$("ex_k_"+k);if(x)x.value=v});
  if(CAT)CAT.campos.filter(f=>f.av).forEach(f=>{const a=$("ex_av_"+f.k);if(a){const m=f.av(CATD);a.textContent=m;a.hidden=!m}});catDescPinta();
  if($("ex_catarq").dataset.auto!=="0")$("ex_catarq").value=expNomeArquivo(CAT,P||{},CATD);catMarca()});
$("ex_catf").addEventListener("change",e=>{const el=e.target;if(el.tagName==="SELECT"&&el.dataset.k){CATD[el.dataset.k]=el.value;
  if(CAT&&CAT.redesenha&&CAT.redesenha(el.dataset.k)){catDesenha();return}catDescPinta();catMarca()}});
// mandado: área, busca e escolha na lista (o formulário muda conforme o mandado escolhido)
$("ex_catf").addEventListener("change",e=>{const el=e.target;if(!CAT||!CAT.picker)return;
  if(el.id==="ex_marea"){CATD.mArea=el.value;CATD._areaManual=1;catDesenha();return}
  if(el.dataset&&el.dataset.mitem){CATD.mItem=el.dataset.mitem;CATD._mLista=0;CATD._mBusca="";catDesenha();
    const x=$("ex_catf").querySelector("[data-k]");if(x)x.focus({preventScroll:true})}});
// certidão: a fase do processo filtra a lista
$("ex_catf").addEventListener("click",e=>{const b=e.target.closest("[data-cfase]");if(!b)return;const k=b.dataset.cfase;CATD.cFase=k;CATD._faseManual=1;catDesenha();
  const x=$("ex_catf").querySelector(`[data-cfase="${k}"]`);if(x)x.focus({preventScroll:true})});
// a classe mudou: a fase da certidão acompanha
$("ex_p_classe").addEventListener("change",()=>{if(P&&CAT&&CAT.id==="certidao"&&!CATD._faseManual)catDesenha()});
$("ex_catf").addEventListener("input",e=>{if(e.target.id!=="ex_mbusca"||!CAT||!CAT.lista)return;CATD._mBusca=e.target.value;$("ex_mlista").innerHTML=CAT.lista(CATD,P||{},e.target.value)});
$("ex_catf").addEventListener("click",e=>{if(!e.target.closest("[data-mtroca]")||!CAT)return;CATD._mLista=1;catDesenha();const b=$("ex_mbusca");if(b)b.focus()});
function catFaltam(){const f=[];
  if(!cfg.comarca||!cfg.vara)f.push("comarca e vara (Dados da serventia)");if(!cfg.cidade)f.push("cidade (Dados da serventia)");
  if(!String(cfg.nome||"").trim()||!String(cfg.cargo||"").trim())f.push("quem assina e o cargo (Dados da serventia)");
  if(!String((P&&P.autos)||"").trim())f.push("número dos autos");
  if(!clsOk())f.push("a classe como está na TPU (escolha na lista)");
  if(CAT.quem!=="servidor"&&!String((P&&P.magNome)||"").trim())f.push("nome do magistrado");
  CAT.campos.filter(x=>x.req).forEach(x=>{
    if(x.t==="serv"){if(!expServMarcados(CATD).length)f.push("ao menos um serviço")}
    else if(x.t==="atos"){if(!aoMarcados(CATD).length)f.push("ao menos um ato")}
    else if(x.livro&&lvAuto("j"))f.push(...lvFalta("j"));
    else if(!String(CATD[x.k]||"").trim())f.push(x.r.toLowerCase().replace(/\b(cpf|cnpj)\b/g,m=>m.toUpperCase()))});
  if(CAT.faltam)CAT.faltam(CATD,cfg).forEach(x=>f.push(x));
  if(CAT.quemD&&CAT.quemD(CATD)==="ordem"&&ehJuiz(cfg.cargo))f.push("um servidor em Quem assina (Dados da serventia), porque o mandado sai por ordem");
  return f}
function catMarca(){const m=$("ex_catmiss");if(!m.hidden&&!catFaltam().length)m.hidden=true;
  // obrigatório vazio fica azul, como no ofício
  CAT.campos.filter(x=>x.req&&!["serv","atos","mand"].includes(x.t)).forEach(x=>{const e=$("ex_k_"+x.k);if(e)e.classList.toggle("ex-need",/^(Selecione)?$/.test(String(CATD[x.k]||"").trim()))});botoesQuem();envPinta()}
// documento que se envia por e-mail depois de assinado (edital, ao diário): destinatário, assunto, texto e anexos prontos
function envPinta(){const b=$("ex_catenv"),v=CAT&&CAT.envio?CAT.envio(CATD,{...(P||{}),magCargo:$("ex_p_magCargo").value},cfg):null;b.hidden=!v;b._v=v;if(!v)return;
  const ln=(r,k,x)=>`<div class="ex-envl"><span class="ex-clr">${r}</span><span class="ex-envt">${esc(x)}</span><button type="button" class="btn ghost" data-env="${k}" aria-label="Copiar: ${r.toLowerCase()}">Copiar</button></div>`;
  b.innerHTML=`<p class="ex-sec">Depois de assinado, envie ao diário</p><div class="box">${ln("Para","para",v.para)}${ln("Assunto","assunto",v.assunto)}${ln("Mensagem","texto",v.texto)}
    <p class="small" style="margin:10px 0 0"><b>Anexe em PDF os ${v.anexos.length} documentos listados na mensagem.</b> Quando o diário responder, certifique nos autos a edição e a data.</p></div>`}
$("ex_catenv").addEventListener("click",e=>{const b=e.target.closest("[data-env]"),v=$("ex_catenv")._v;if(!b||!v)return;
  autoCopiaTxt(v[b.dataset.env],ok=>{b.textContent=ok?"Copiado":"Copie à mão";setTimeout(()=>{b.textContent="Copiar"},2000)},()=>{b.textContent="Copie à mão"})});
async function catGera(acao,bt){
  const m=$("ex_catmiss"),f=catFaltam(),br=CAT.barra?CAT.barra(CATD):"";
  if(br){m.hidden=false;m.textContent=br;m.scrollIntoView({behavior:"smooth",block:"center"});return}
  if(CAT.id==="ato-custas"&&/juizado/i.test((P&&P.classe)||"")){m.hidden=false;m.textContent="Este processo é do Juizado Especial ("+P.classe+"). Lá, as custas de serviço não são cobradas: só nos casos da Tabela XI da Resolução TJGO n. 81/2017.";return}
  if(f.length){m.hidden=false;m.textContent="Antes de gerar, preencha: "+f.join(", ")+".";m.scrollIntoView({behavior:"smooth",block:"center"});levaFalta(f);return}
  m.hidden=true;servGuarda();
  const lv=CAT.id==="ofi-junta"&&lvAuto("j"),doc=CAT,dd=CATD;
  if(lv&&acao!=="ver"){const q=$(acao==="html"?"ex_cathtml":"ex_catpdf"),r=await lvEspera(q,()=>lvGarante("j",()=>q));if(r){if(r!=="espera"){m.hidden=false;m.textContent=r}return}if(CAT!==doc||CATD!==dd)return}
  const pp={...P,magCargo:$("ex_p_magCargo").value};
  let spec;try{spec=expSpec(CAT,cfg,pp,lv&&!CATD.numero?{...CATD,numero:"(prévia, sem número)"}:CATD,new Date())}catch(err){m.hidden=false;m.textContent="Não foi possível montar o documento: "+err.message;return}
  const nome=($("ex_catarq").value||"Documento.pdf").replace(/[\\\/:*?"<>|]/g,"-").replace(/(\.pdf)?$/i,".pdf");
  if(acao==="html"){autoCopia(docHtml(spec),nome,bt);return}
  let u;try{u=docPdfAjustado(spec)}catch(err){m.hidden=false;m.textContent="Não foi possível gerar o PDF: "+err.message;return}
  if(DL){DL.save({filename:nome,data:u}).catch(()=>{});return}
  const url=URL.createObjectURL(new Blob([u],{type:"application/pdf"}));
  if(acao==="ver"){const w=window.open(url,"_blank");if(!w){m.hidden=false;m.innerHTML=`O navegador bloqueou a nova aba. <a href="${url}" target="_blank" rel="noopener">Abrir a prévia</a>.`}}
  else{const l=document.createElement("a");l.href=url;l.download=nome;document.body.appendChild(l);l.click();l.remove()}
  setTimeout(()=>URL.revokeObjectURL(url),60000)}
/* ----- certidão à Central de Intimação Remota: destinatários com telefones e e-mails ----- */
// Um contato por linha, com o nome de quem é ao lado. Em cada campo: data-ci (destinatário), data-ck (campo), data-cj (linha).
function cirHtml(){const L=CATD.cir,n=L.length,ar=(x,i)=>`aria-label="${x} do destinatário ${i+1}"`;
  const linhas=(x,i,k,rot,ph,tipo)=>x[k].map((v,j)=>{const e=k==="fones"?cirFoneErro(v,cirTodosFones(CATD)):cirMailErro(v),um=x[k].length===1;
    return `<div class="ex-cl"><span class="ex-clr">${rot}${um?"":" "+(j+1)}</span><input class="in" type="${tipo}" data-ci="${i}" data-ck="${k}" data-cj="${j}" value="${esc(v)}" placeholder="${ph}" ${ar(rot+" "+(j+1),i)} autocomplete="off"><span class="ex-cln" data-cnome="${i}">${esc(x.nome)}</span><button type="button" class="ex-x" data-cx="${i}|${k}|${j}" aria-label="Remover ${rot.toLowerCase()} ${j+1} do destinatário ${i+1}">Remover</button><p class="ex-endav" data-cav="${i}|${k}|${j}"${e?"":" hidden"}>${esc(e)}</p></div>`}).join("");
  return L.map((x,i)=>`<div class="ex-cir"><div class="ex-dmh"><b>Destinatário${n>1?" "+(i+1):""}</b>${n>1?`<button type="button" class="ex-x" data-cx="${i}" aria-label="Remover o destinatário ${i+1}">Remover</button>`:""}</div>
    <div class="ex-cq"><select class="in" data-ci="${i}" data-ck="pos" ${ar("Posição",i)}><option value="">Quem é?</option>${CIR_POS.map(o=>`<option${o===x.pos?" selected":""}>${o}</option>`).join("")}</select>${x.pos==="Outro"?`<input class="in" data-ci="${i}" data-ck="qual" value="${esc(x.qual)}" placeholder="qual? ex.: testemunha" ${ar("Qual posição",i)}>`:""}<input class="in" data-ci="${i}" data-ck="nome" value="${esc(x.nome)}" placeholder="Nome de quem será intimado" list="ex_partes" autocomplete="off" ${ar("Nome",i)}></div>
    ${linhas(x,i,"fones","Telefone","(62) 99999-9999","tel")}${linhas(x,i,"mails","E-mail","nome@exemplo.com","email")}
    ${x.fin!=null?`<div class="ex-cl ex-clf"><span class="ex-clr">Finalidade</span><textarea class="ta" data-ci="${i}" data-ck="fin" placeholder="só deste destinatário" ${ar("Finalidade",i)}>${esc(x.fin)}</textarea><button type="button" class="ex-x" data-cx="${i}|fin" aria-label="Remover a finalidade própria do destinatário ${i+1}">Remover</button></div>`:""}
    <div class="ex-cb"><button type="button" class="btn ghost ex-padd" data-cadd="${i}|fones">+ Telefone</button><button type="button" class="btn ghost ex-padd" data-cadd="${i}|mails">+ E-mail</button>${x.fin==null&&n>1?`<button type="button" class="btn ghost ex-padd" data-cadd="${i}|fin">+ Finalidade só deste</button>`:""}</div></div>`).join("")+`<button type="button" class="btn ghost ex-padd" data-cadd="novo">+ Adicionar destinatário</button>`+cirPerHtml()}
// Orientações ao perito: aparecem ao escolher "Perito", já preenchidas
function cirPerHtml(){if(!cirPerito(CATD))return"";const p=CATD.cirPer=CATD.cirPer||cirPerNovo(cfg);
  const lista=(k,tit,mais,ph)=>`<p class="fl">${tit}</p>${p[k].map((v,j)=>`<div class="ex-pl ex-perl"><textarea class="ta" rows="1" data-per="${k}" data-pj="${j}" placeholder="${ph}" aria-label="${tit}, item ${j+1}">${esc(v)}</textarea><button type="button" class="ex-x" data-px="${k}|${j}" aria-label="Remover o item ${j+1}">Remover</button></div>`).join("")}<button type="button" class="btn ghost ex-padd" data-padd="${k}">+ ${mais}</button>`;
  return `<div class="ex-cir ex-per"><label class="ex-ck" style="margin:0"><input type="checkbox" data-per="on"${p.on?" checked":""}><span><b>Orientações ao perito</b> <span class="ex-src">saem em folha própria, depois da assinatura; mude, retire ou acrescente o que precisar</span></span></label>${p.on?`
    <label class="ex-ck"><input type="checkbox" data-per="copia"${p.copia?" checked":""}><span>Pedir à Central que envie ao perito cópia desta certidão, da decisão e dos quesitos</span></label>
    <label class="fl" for="ex_per_pz">Prazo para dizer se aceita <span class="ex-src">em branco, sai "o fixado na decisão"</span></label><div class="ex-pz"><input class="in" id="ex_per_pz" data-per="prazo" inputmode="numeric" value="${esc(p.prazo)}"><select class="in" data-per="un" aria-label="Contagem do prazo">${["dias úteis","dias corridos"].map(o=>`<option${o===p.un?" selected":""}>${o}</option>`).join("")}</select></div>${pvHtml("per")}
    ${lista("aceite","O que informar no aceite","Item","ex.: currículo")}${lista("geral","Outras orientações","Orientação","ex.: comparecer à audiência")}`:""}</div>`}
// a finalidade da nomeação entra sozinha e sai se o perito sair, desde que ninguém a tenha mudado
function cirFinPer(){const x=$("ex_k_finalidade"),v=cirT(CATD.finalidade);if(cirPerito(CATD)){if(!v)CATD.finalidade=CIR_FINPER}else if(v===CIR_FINPER)CATD.finalidade="";if(x)x.value=CATD.finalidade||""}
function cirPinta(foco){const b=$("ex_k_cir");b.innerHTML=cirHtml();catMaisPinta();const x=foco&&b.querySelector(foco);if(x)x.focus({preventScroll:true})}
function cirAvisos(){CATD.cir.forEach((x,i)=>["fones","mails"].forEach(k=>x[k].forEach((v,j)=>{const a=$("ex_catf").querySelector(`[data-cav="${i}|${k}|${j}"]`);if(!a)return;
  const e=k==="fones"?cirFoneErro(v,cirTodosFones(CATD)):cirMailErro(v);a.textContent=e;a.hidden=!e})))}
const cirPolo=n=>{const N=expNorm(n),t=k=>ofiLista((P&&P[k])||[]).some(x=>expNorm(x)===N);return !N?"":t("ativo")?"Parte autora":t("passivo")?"Parte ré":""};
$("ex_catf").addEventListener("input",e=>{const el=e.target,k=el.dataset&&el.dataset.per;if(!k||!CATD.cirPer||el.type==="checkbox"||el.tagName==="SELECT")return;const p=CATD.cirPer;
  if(el.dataset.pj!=null)p[k][+el.dataset.pj]=el.value;else p[k]=el.value.replace(/\D/g,"");catMarca();pvTudo()});
$("ex_catf").addEventListener("change",e=>{const el=e.target,k=el.dataset&&el.dataset.per;if(!k||!CATD.cirPer)return;
  if(el.type==="checkbox"){CATD.cirPer[k]=el.checked?1:0;if(k==="on")cirPinta('[data-per="on"]')}else if(k==="un"){CATD.cirPer.un=el.value;pvTudo()}else if(k==="prazo")el.value=CATD.cirPer.prazo;catMarca()});
$("ex_catf").addEventListener("click",e=>{const b=e.target.closest("[data-padd],[data-px]");if(!b||!CATD.cirPer)return;const p=CATD.cirPer;
  if(b.dataset.padd){const k=b.dataset.padd;p[k].push("");cirPinta(`[data-per="${k}"][data-pj="${p[k].length-1}"]`)}else{const [k,j]=b.dataset.px.split("|");p[k].splice(+j,1);cirPinta()}});
$("ex_catf").addEventListener("input",e=>{const el=e.target,D=el.dataset;if(!D||D.ci==null||el.tagName==="SELECT")return;const x=CATD.cir[+D.ci];
  if(D.cj!=null)x[D.ck][+D.cj]=el.value;else x[D.ck]=el.value;
  if(D.ck==="nome"){$("ex_catf").querySelectorAll(`[data-cnome="${D.ci}"]`).forEach(s=>{s.textContent=el.value});
    const p=cirPolo(el.value);if(p&&x.pos!==p){x.pos=p;const tinha=$("ex_catf").querySelector(`[data-ci="${D.ci}"][data-ck="qual"]`);if(tinha)cirPinta(`[data-ci="${D.ci}"][data-ck="nome"]`);else $("ex_catf").querySelector(`[data-ci="${D.ci}"][data-ck="pos"]`).value=p}}
  catMaisPinta()});
$("ex_catf").addEventListener("change",e=>{const el=e.target,D=el.dataset;if(!D||D.ci==null)return;const x=CATD.cir[+D.ci];
  if(D.ck==="pos"){x.pos=el.value;const k=x.pos==="Parte autora"?"ativo":x.pos==="Parte ré"?"passivo":"",N=k?ofiLista((P&&P[k])||[]):[];
    // a troca de posição só mexe no nome vazio ou no que veio do outro polo
    if(k&&(!cirT(x.nome)||(cirPolo(x.nome)&&cirPolo(x.nome)!==x.pos)))x.nome=N.length===1?N[0]:"";
    cirFinPer();cirPinta(`[data-ci="${D.ci}"][data-ck="${x.pos==="Outro"?"qual":"nome"}"]`);return}
  if(D.ck==="fones"){const S=cirSepara(el.value);if(S){x.fones.splice(+D.cj,1,...S);cirPinta();return}el.value=x.fones[+D.cj]=cirFone(el.value)}
  else if(D.ck==="mails"){const S=el.value.split(/[;,\s]+/).filter(Boolean);if(S.length>1&&S.every(m=>!cirMailErro(m))){x.mails.splice(+D.cj,1,...S);cirPinta();return}el.value=x.mails[+D.cj]=cirT(el.value)}
  cirAvisos();catMaisPinta()});
$("ex_catf").addEventListener("click",e=>{const ir=e.target.closest("[data-aoir]");
  if(ir){if(ir.dataset.aoir==="remessa"){CATD.mItem=ir.dataset.aoitem||"";CATD._mLista=0;CATD._mBusca=""}$("ex_tipo").value=ir.dataset.aoir;$("ex_tipo").dispatchEvent(new Event("change"));$("ex_cat").scrollIntoView({block:"start"});return}
  const b=e.target.closest("[data-cadd],[data-cx]");if(!b||!CATD.cir)return;const L=CATD.cir;
  if(b.dataset.cadd==="novo"){L.push(cirNovo());cirPinta(`[data-ci="${L.length-1}"][data-ck="pos"]`);return}
  const [i,k,j]=(b.dataset.cadd||b.dataset.cx).split("|"),x=L[+i];
  if(b.dataset.cadd){if(k==="fin"){x.fin="";cirPinta(`[data-ci="${i}"][data-ck="fin"]`)}else{x[k].push("");cirPinta(`[data-ci="${i}"][data-ck="${k}"][data-cj="${x[k].length-1}"]`)}return}
  if(!k){L.splice(+i,1);cirFinPer()}else if(k==="fin")x.fin=null;else x[k].splice(+j,1);cirPinta()});
// mais de um destinatário: nomes soltos (data-mk, alvará e ofício) ou ficha completa (data-dm, mandado)
function catMaisPinta(){catDescPinta();if($("ex_catarq").dataset.auto!=="0")$("ex_catarq").value=expNomeArquivo(CAT,P||{},CATD);catMarca()}
$("ex_catf").addEventListener("input",e=>{const el=e.target,D=el.dataset;if(!D)return;
  if(D.mk){(CATD[D.mk+"Mais"]=CATD[D.mk+"Mais"]||[])[+D.mi]=el.value;catMaisPinta();return}
  if(D.dm==null)return;const x=CATD.destMais[+D.dm],cx=k=>$("ex_catf").querySelector(`[data-dm="${D.dm}"][data-dk="${k}"]`);x[D.dk]=el.value;
  // parte escolhida na lista: traz o endereço e o CPF lidos da decisão, sem apagar o que foi digitado
  if(D.dk==="nome"){const l=((P&&P.ends)||{})[el.value.trim()];if(l)["end","cpf"].forEach(k=>{if(l[k]&&!String(x[k]||"").trim()){x[k]=l[k];cx(k).value=l[k]}})}
  const a=$("ex_catf").querySelector(`[data-dmav="${D.dm}"]`),m=sfEndAviso(x.end);a.textContent=m;a.hidden=!m;catMaisPinta()});
$("ex_catf").addEventListener("click",e=>{const b=e.target.closest("[data-mkadd],[data-mkx],[data-dmadd],[data-dmx]");if(!b)return;const D=b.dataset;let foco;
  if(D.mkadd){const M=CATD[D.mkadd+"Mais"]=CATD[D.mkadd+"Mais"]||[];M.push("");foco=`[data-mk="${D.mkadd}"][data-mi="${M.length-1}"]`}
  else if(D.mkx){CATD[D.mkx+"Mais"].splice(+D.mi,1);foco="#ex_k_"+D.mkx}
  else if(D.dmadd){const M=CATD.destMais=CATD.destMais||[];M.push({nome:"",cpf:"",end:"",tel:""});foco=`[data-dm="${M.length-1}"][data-dk="nome"]`}
  else{CATD.destMais.splice(+D.dmx,1);foco="#ex_k_destNome"}
  catDesenha();const x=$("ex_catf").querySelector(foco);if(x)x.focus({preventScroll:true})});
$("ex_catver").addEventListener("click",()=>{catGera("ver")});
$("ex_cathtml").addEventListener("click",e=>catGera("html",e.currentTarget));
$("ex_catpdf").addEventListener("click",()=>catGera("baixar"));
let fseq=0;
function novaFolha(o){return Object.assign({id:++fseq,rotulo:"",quinhoeiros:"",denominacao:"",area:"",perimetro:"",referencia:"",baseTec:"",linhas:"",benf:"",serv:""},o||{})}
function autoInicia(){
  const hoje=new Date(),iso=hoje.getFullYear()+"-"+String(hoje.getMonth()+1).padStart(2,"0")+"-"+String(hoje.getDate()).padStart(2,"0");
  A={imovel:"",matricula:"",areaTotal:"",divisas:"",divisasRef:"",classif:"",divman:"",base:"",obs:"",anexos:"",data:iso,perm:"perito",peritoNome:"",peritoCargo:"",dispMov:"",
    arquivo:autoNomeArquivo(P.autos),memo:null,grupo:-1,
    folhas:[novaFolha({rotulo:"Quinhão do autor",quinhoeiros:ofiLista(P.ativo).join("\n")}),novaFolha({rotulo:"Quinhão dos réus",quinhoeiros:ofiLista(P.passivo).join("\n")})]};
  document.querySelectorAll("#ex_auto [data-a]").forEach(el=>{el.value=A[el.dataset.a]==null?"":A[el.dataset.a]});
  $("ex_a_memo").value="";$("ex_a_memores").hidden=true;$("ex_a_memouso").hidden=true;
  pintaPerm();folhasDesenha();autoMarca()}
document.querySelectorAll("#ex_auto [data-a]").forEach(el=>el.addEventListener(el.tagName==="SELECT"?"change":"input",()=>{
  if(!A)return;const k=el.dataset.a;A[k]=el.value;if(k==="arquivo")A._nomeEditado=true;if(k==="perm")pintaPerm();autoMarca()}));
function pintaPerm(){const d=A&&A.perm==="disp";$("ex_a_peritobox").hidden=d;$("ex_a_dispbox").hidden=!d}
function folhaHtml(f,i){
  const n=A.folhas.length,campo=(k,rot,ph,extra)=>`<label class="fl" for="ex_f${k}${f.id}">${rot}</label><input class="in" id="ex_f${k}${f.id}" data-fid="${f.id}" data-fk="${k}" value="${esc(f[k])}"${ph?` placeholder="${esc(ph)}"`:""}${extra||""}>`;
  return`<article class="ex-of"><header><span class="ex-n">${i+1}</span><b>Folha de pagamento nº ${i+1}${f.rotulo?" · "+esc(f.rotulo):""}</b>${n>2?`<button type="button" class="ex-x" data-frm="${f.id}" aria-label="Remover esta folha">Remover</button>`:""}</header><div class="ex-bd">
  ${campo("rotulo","Quinhão de quem <span class=\"ex-src\">sai abaixo do título da folha</span>","ex.: Quinhão do autor")}
  <label class="fl" for="ex_fquinhoeiros${f.id}">Quinhoeiros <span class="ex-src">um por linha, com a qualificação que vai ao registro</span></label><textarea class="ta" style="min-height:64px;margin-top:0" id="ex_fquinhoeiros${f.id}" data-fid="${f.id}" data-fk="quinhoeiros" placeholder="ex.: Fulano de Tal, CPF ..., casado com ... pelo regime da comunhão parcial de bens">${esc(f.quinhoeiros)}</textarea>
  <div class="ex-g3"><div>${campo("area","Área (ha)","",' inputmode="decimal"')}</div><div>${campo("perimetro","Perímetro (m) <span class=\"ex-src\">opcional</span>","",' inputmode="decimal"')}</div><div>${campo("denominacao","Denominação <span class=\"ex-src\">opcional</span>","")}</div></div>
  <div class="ex-pr"><div>${campo("referencia","Referência geodésica <span class=\"ex-src\">opcional</span>","ex.: SIRGAS 2000, SGL-SIGEF")}</div><div>${campo("baseTec","Base técnica <span class=\"ex-src\">opcional</span>","ex.: memorial e planta de mov. 80, arqs. 2 e 3")}</div></div>
  <label class="fl" for="ex_flinhas${f.id}">Linhas divisórias do quinhão, com as confrontações <span class="ex-src">art. 597, § 4º, I</span></label><textarea class="ta" style="min-height:110px;margin-top:0" id="ex_flinhas${f.id}" data-fid="${f.id}" data-fk="linhas">${esc(f.linhas)}</textarea>
  ${campo("benf","Benfeitorias e culturas <span class=\"ex-src\">do quinhoeiro e as indenizadas</span>","em branco: nenhuma foi indicada nos autos")}
  ${campo("serv","Servidões instituídas","em branco: nenhuma")}
  <div class="ex-fn"><div class="small">Sai em PDF próprio, para seguir sozinha ao registro deste quinhão.</div>
    <button type="button" class="btn ghost" data-fver="${f.id}">Ver prévia</button><button type="button" class="btn ghost" data-fhtml="${f.id}">Copiar para o Projudi</button><button type="button" class="btn" data-fdl="${f.id}">Baixar esta folha</button></div>
  </div></article>`}
function folhasDesenha(){$("ex_a_folhas").innerHTML=A.folhas.map(folhaHtml).join("");
  const sel=$("ex_a_memofolha"),v=sel.value;sel.innerHTML=A.folhas.map((f,i)=>`<option value="${f.id}">folha nº ${i+1}${f.rotulo?" · "+esc(f.rotulo):""}</option>`).join("");if(v)sel.value=v}
$("ex_a_folhas").addEventListener("input",e=>{const el=e.target;if(!el.dataset.fk||!A)return;const f=A.folhas.find(x=>x.id===+el.dataset.fid);if(!f)return;f[el.dataset.fk]=el.value;
  if(el.dataset.fk==="rotulo"){const b=el.closest("article").querySelector("header b");const i=A.folhas.indexOf(f);b.textContent=`Folha de pagamento nº ${i+1}${f.rotulo?" · "+f.rotulo:""}`}
  // com duas folhas, a área da outra sai por diferença em relação à área total da matrícula
  if(el.dataset.fk==="area"&&A.folhas.length===2){const o=A.folhas.find(x=>x!==f),oi=A.folhas.indexOf(o);
    const tot=parseFloat(String(A.areaTotal).replace(/\./g,"").replace(",","."))||0,q=parseFloat(String(el.value).replace(/\./g,"").replace(",","."))||0;
    if(tot>0&&q>0&&q<tot&&!String(o.area).trim()){o.area=autoNum(tot-q,4);const c=$("ex_farea"+o.id);if(c)c.value=o.area}}
  autoMarca()});
$("ex_a_folhas").addEventListener("click",e=>{
  const rm=e.target.closest("[data-frm]");
  if(rm){A.folhas=A.folhas.filter(f=>f.id!==+rm.dataset.frm);folhasDesenha();autoMarca();return}
  const b=e.target.closest("[data-fdl],[data-fver],[data-fhtml]");if(!b)return;
  const id=+(b.dataset.fdl||b.dataset.fver||b.dataset.fhtml),i=A.folhas.findIndex(f=>f.id===id);
  if(i>=0)autoGera(b.dataset.fhtml?"html":b.dataset.fver?"ver":"baixar",i+1,b)});
$("ex_a_addf").addEventListener("click",()=>{A.folhas.push(novaFolha());folhasDesenha();autoMarca();$("ex_frotulo"+A.folhas[A.folhas.length-1].id).focus()});
// memorial
$("ex_a_ler").addEventListener("click",()=>{if(!A)return;const t=$("ex_a_memo").value,box=$("ex_a_memores");
  if(!t.trim()){box.hidden=false;box.innerHTML='<span class="ex-av">Cole o texto do memorial na caixa acima.</span>';return}
  const r=autoMemorial(t);A.memo=r.vertices.length?r:null;
  if(!A.memo){box.hidden=false;box.innerHTML=`<span class="ex-av">${esc(r.avisos.join(" "))}</span>`;$("ex_a_memouso").hidden=true;A.grupo=-1;$("ex_a_divmanbox").hidden=false;autoMarca();return}
  const ok=r.avisos.length?"":(r.perimetro&&r.area?` · perímetro e área conferidos pelas coordenadas`:` · sem o cabeçalho do memorial, não dá para conferir o perímetro e a área declarados`);
  box.hidden=false;box.innerHTML=`<b>${esc(autoNome(r.imovel)||"Memorial lido")}</b>: ${r.vertices.length} vértices, ${r.segs.length} segmentos${r.areaTxt?", "+esc(r.areaTxt)+" ha":""}${r.perimetroTxt?", perímetro de "+esc(r.perimetroTxt)+" m":""}${ok}.
    <ul>${r.grupos.map(g=>`<li>${esc(g.de)} a ${esc(g.ate)}: ${esc(g.conf)} (${g.n} ${g.n===1?"segmento":"segmentos"}${r.completo?", "+autoNum(g.total,2)+" m":""})</li>`).join("")}</ul>
    ${r.avisos.map(a=>`<div class="ex-av">${esc(a)}</div>`).join("")}`;
  // a divisa provável é a confrontação com a própria matrícula do imóvel
  const mat=String(A.matricula||"").replace(/\D/g,"");let gi=r.grupos.findIndex(g=>mat&&String(g.conf).replace(/\D/g,"").includes(mat));if(gi<0)gi=0;
  $("ex_a_memogrupo").innerHTML=r.grupos.map((g,i)=>`<option value="${i}">${esc(g.de)} a ${esc(g.ate)} · ${esc(g.conf)}</option>`).join("")+'<option value="-1">Nenhuma: descrevo a linha à mão</option>';
  $("ex_a_memogrupo").value=String(gi);A.grupo=gi;$("ex_a_divmanbox").hidden=true;$("ex_a_memouso").hidden=false;autoMarca()});
$("ex_a_memogrupo").addEventListener("change",e=>{A.grupo=+e.target.value;$("ex_a_divmanbox").hidden=A.grupo>=0;autoMarca()});
$("ex_a_usar").addEventListener("click",()=>{const r=A&&A.memo;if(!r)return;
  const fid=+$("ex_a_memofolha").value,f=A.folhas.find(x=>x.id===fid)||A.folhas[0],k=A.folhas.indexOf(f)+1,g=r.grupos[A.grupo];
  const ref=/SIRGAS\s*2000/i.test($("ex_a_memo").value)?"SIRGAS 2000"+(/SGL/i.test($("ex_a_memo").value)?", Sistema Geodésico Local (SGL-SIGEF)":""):"";
  f.area=r.areaTxt||f.area;f.perimetro=r.perimetroTxt||f.perimetro;
  f.denominacao=[autoNome(r.imovel),r.sncr?"código SNCR "+r.sncr:""].filter(Boolean).join(", ")||f.denominacao;f.referencia=ref||f.referencia;
  f.baseTec=["Memorial descritivo"+(r.tecnico?" de "+autoNome(r.tecnico):""),r.crea?"CREA "+r.crea:"",r.credencial?"credenciamento INCRA "+r.credencial:""].filter(Boolean).join(", ");
  // linhas do quinhão do memorial: a divisa passa a apontar para o item IV
  const r2=Object.assign({},r,{grupos:r.grupos.map((x,i)=>i===A.grupo?Object.assign({},x,{conf:`o outro quinhão, pela linha divisória descrita no item IV do auto`}):x)});
  f.linhas=autoLinhas(r2);
  if(g){A.folhas.filter(x=>x!==f).forEach(o=>{if(!String(o.linhas).trim())o.linhas=`O quinhão mantém as divisas descritas na matrícula, salvo na parte destacada para a folha nº ${k}, da qual passa a se separar pela linha divisória descrita no item IV do auto, percorrida em sentido inverso, do vértice ${g.ate} ao vértice ${g.de}.`});
    const tot=parseFloat(String(A.areaTotal).replace(/\./g,"").replace(",",".")),qa=r.area;
    if(A.folhas.length===2&&tot>0&&qa>0){const o=A.folhas.find(x=>x!==f);if(!String(o.area).trim())o.area=autoNum(tot-qa,4)}}
  folhasDesenha();autoMarca();$("ex_a_folhas").scrollIntoView({behavior:"smooth",block:"start"})});
function autoFaltam(){const f=[];if(!clsOk())f.push("a classe como está na TPU (escolha na lista)");
  if(!cfg.comarca||!cfg.vara)f.push("comarca e vara (Dados da serventia)");if(!cfg.cidade)f.push("cidade (Dados da serventia)");
  if(!String(cfg.nome||"").trim()||!String(cfg.cargo||"").trim())f.push("quem lavra o auto e o cargo (Dados da serventia)");
  if(!String(P.autos||"").trim())f.push("número dos autos");if(!String(P.magNome||"").trim())f.push("nome do magistrado");if(!String(P.mov||"").trim())f.push("mov. da decisão");
  if(!A.imovel.trim())f.push("imóvel");if(!String(A.areaTotal).trim())f.push("área total");if(!A.divisas.trim())f.push("divisas da matrícula");if(!A.classif.trim())f.push("classificação e avaliação das terras");
  if(!(A.memo&&A.grupo>=0)&&!A.divman.trim())f.push("linha divisória");
  if(A.folhas.length<2)f.push("ao menos duas folhas de pagamento");
  A.folhas.forEach((x,i)=>{const q=[];if(!x.quinhoeiros.trim())q.push("quinhoeiros");if(!String(x.area).trim())q.push("área");if(!x.linhas.trim())q.push("linhas divisórias");if(q.length)f.push(`folha nº ${i+1} (${q.join(", ")})`)});
  if(A.perm==="perito"&&!A.peritoNome.trim())f.push("nome do perito (ou marque a perícia como dispensada)");
  return f}
function autoMarca(){if(!A)return;const m=$("ex_a_miss");if(!m.hidden&&!autoFaltam().length)m.hidden=true}
// copia o HTML com os dois sabores: text/html para colar no editor, text/plain para colar no código-fonte
function autoCopia(h,nome,bt){
  const aviso=ok=>{if(!bt)return;const t0=bt.textContent;bt.textContent=ok?"Copiado":"Baixando o HTML";setTimeout(()=>{bt.textContent=t0},2200)};
  const baixa=()=>{const l=document.createElement("a");l.href=URL.createObjectURL(new Blob([h],{type:"text/html;charset=utf-8"}));
    l.download=String(nome||"documento").replace(/\.pdf$/i,"")+".html";document.body.appendChild(l);l.click();l.remove();aviso(false)};
  try{if(navigator.clipboard&&window.ClipboardItem){
      navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([h],{type:"text/html"}),"text/plain":new Blob([h],{type:"text/plain"})})])
        .then(()=>aviso(true),()=>autoCopiaTxt(h,aviso,baixa));return}}catch(e){}
  autoCopiaTxt(h,aviso,baixa)}
function autoCopiaTxt(h,aviso,baixa){
  const ta=document.createElement("textarea");ta.value=h;ta.style.position="fixed";ta.style.top="-2000px";document.body.appendChild(ta);ta.select();
  let ok=false;try{ok=document.execCommand("copy")}catch(e){}
  ta.remove();ok?aviso(true):baixa()}
// idx 0: o auto. idx 1..n: a folha de pagamento daquele quinhão (art. 597, § 1º, do CPC).
function autoGera(acao,idx,bt){const m=$("ex_a_miss"),f=autoFaltam();
  if(f.length){m.hidden=false;m.textContent="Antes de gerar, preencha: "+f.join(", ")+".";m.scrollIntoView({behavior:"smooth",block:"center"});levaFalta(f);return}
  m.hidden=true;const dd=String(A.data||"").split("-"),data=dd.length===3?new Date(+dd[0],+dd[1]-1,+dd[2]):new Date();
  const dados={data,imovel:A.imovel,matricula:A.matricula,areaTotal:A.areaTotal,divisas:A.divisas,divisasRef:A.divisasRef,classif:A.classif,base:A.base,obs:A.obs,anexos:A.anexos,arquivo:A.arquivo,
    divisa:A.memo&&A.grupo>=0?{memo:A.memo,grupo:A.grupo}:{texto:A.divman},perito:A.perm==="perito"?{nome:A.peritoNome,cargo:A.peritoCargo}:null,dispensaMov:A.dispMov,
    quem:{nome:cfg.nome,cargo:cfg.cargo},folhas:A.folhas};
  const pp={...P,magCargo:$("ex_p_magCargo").value};
  // idx "tudo": o auto e todas as folhas num documento só, cada um em página nova
  let doc;try{doc=idx==="tudo"?autoJunto(cfg,pp,dados):autoDocs(cfg,pp,dados)[idx||0]}catch(err){m.hidden=false;m.textContent="Não foi possível gerar o PDF: "+err.message;return}
  if(acao==="html"){autoCopia(doc.specs?docHtmlJunto(doc.specs):docHtml(doc.spec),doc.nome,bt);return}
  let u;try{u=doc.specs?docPdfJunto(doc.specs,doc.meta):docPdfAjustado(doc.spec)}catch(err){m.hidden=false;m.textContent="Não foi possível gerar o PDF: "+err.message;return}
  const nome=(doc.nome||"Auto de divisao.pdf").replace(/[\\\/:*?"<>|]/g,"-").replace(/(\.pdf)?$/i,".pdf");
  if(DL){DL.save({filename:nome,data:u}).catch(()=>{});return}
  const url=URL.createObjectURL(new Blob([u],{type:"application/pdf"}));
  if(acao==="ver"){const w=window.open(url,"_blank");if(!w){m.hidden=false;m.innerHTML=`O navegador bloqueou a nova aba. <a href="${url}" target="_blank" rel="noopener">Abrir a prévia</a>.`}}
  else{const l=document.createElement("a");l.href=url;l.download=nome;document.body.appendChild(l);l.click();l.remove()}
  setTimeout(()=>URL.revokeObjectURL(url),60000)}
$("ex_a_html").addEventListener("click",e=>autoGera("html",0,e.currentTarget));
$("ex_a_ver").addEventListener("click",()=>autoGera("ver",0));$("ex_a_baixar").addEventListener("click",()=>autoGera("baixar",0));
$("ex_j_html").addEventListener("click",e=>autoGera("html","tudo",e.currentTarget));
$("ex_j_ver").addEventListener("click",()=>autoGera("ver","tudo"));$("ex_j_baixar").addEventListener("click",()=>autoGera("baixar","tudo"));
})();

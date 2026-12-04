// Gerador de expedientes: interface do ofício.
// Regras: buscar elementos só por id (a ferramenta também roda dentro de outras páginas).
(function(){
const $=id=>document.getElementById(id);
if(!$("ex_root"))return;
const KEY="mesa_ofi_cfg";
const CFG_CAMPOS=["comarca","cidade","vara","end","contato","email","magCargo","magNome","nome","cargo"];
let cfg={};try{cfg=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){cfg={}}
let P=null,CARDS=[],seq=0,DL=null;
// Na cópia publicada dentro do Claude o navegador não deixa baixar por link: lá se usa o capability "downloads".
try{if(window.claude&&typeof window.claude.use==="function")window.claude.use("downloads").then(d=>{DL=d||null;if(DL&&CARDS.length)desenha()}).catch(()=>{})}catch(e){}
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ----- dados da serventia ----- */
function salvaCfg(){try{localStorage.setItem(KEY,JSON.stringify(cfg))}catch(e){}}
function resumoCfg(){const s=[cfg.comarca,(cfg.vara||"").split(" - ")[0]].filter(Boolean).join(" · ");
  $("ex_cfgsum").textContent=s?s+" · salvo neste navegador":"preencha uma vez; fica salvo neste navegador"}
// Gancho para quem embute a ferramenta (o app de uma unidade): window.MESA_OFI = {padrao:{campo:valor},
// assinantes:[{nome,cargo}], eu:"nome"}. O padrão só preenche campo vazio; o site público não define nada disso.
const EXT=(window.MESA_OFI&&typeof window.MESA_OFI==="object")?window.MESA_OFI:null;
if(EXT&&EXT.padrao){let mud=0;CFG_CAMPOS.forEach(k=>{const v=EXT.padrao[k];if(v&&!String(cfg[k]||"").trim()){cfg[k]=v;mud=1}});if(mud)salvaCfg()}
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
  sel.addEventListener("change",()=>{if(sel.value==="outra"){inp.hidden=false;inp.value="";cfg.nome="";inp.focus()}
    else{const p=ASS[+sel.value];inp.hidden=true;cfg.nome=p.nome;inp.value=p.nome}
    salvaCfg();CARDS.forEach(atualiza)})}
pintaCargo();resumoCfg();if(!cfg.comarca||!cfg.vara)$("ex_cfgbox").open=true;

/* ----- processo ----- */
function pintaProc(src){
  ["autos","classe","magNome","mov"].forEach(k=>$("ex_p_"+k).value=P[k]||"");
  $("ex_p_ativo").value=(P.ativo||[]).join("\n");$("ex_p_passivo").value=(P.passivo||[]).join("\n");
  const sel=$("ex_p_magCargo");if(P.magCargo&&![...sel.options].some(o=>o.value===P.magCargo))sel.add(new Option(P.magCargo));sel.value=P.magCargo||cfg.magCargo||"Juiz de Direito";P.magCargo=sel.value;
  $("ex_p_magsrc").textContent=src&&P._magLido?"lido da assinatura":"";
  $("ex_p_src").textContent=src?"Autos, classe e partes copiados do texto colado (bloco das partes do Projudi). Confira antes de gerar; tudo pode ser editado.":"";
  $("ex_forca").hidden=!P.forca;marcaMov()}
function marcaMov(){$("ex_p_mov").classList.toggle("ex-need",!String(P.mov||"").trim())}
document.querySelectorAll("#ex_root [data-p]").forEach(el=>el.addEventListener("input",()=>{
  const k=el.dataset.p;P[k]=k==="ativo"||k==="passivo"?el.value.split("\n"):el.value;if(k==="mov")marcaMov();
  CARDS.forEach(c=>{if(k==="autos"&&!c._nomeEditado)c.arquivo=ofiNomeArquivo(c.dest,P.autos);if(k==="mov"&&!c._anexoEditado)c.anexo="";atualiza(c)})}));

/* ----- cartões ----- */
function novoCard(o){o=o||{};const c={id:++seq,dest:o.dest||"",envio:"E-mail",destEnd:"",numero:"",assunto:"",prov:o.pedido||"",
  prazo:o.prazo||10,unidade:o.unidade||"dias",prazoLido:!!o.prazo,anexo:"",info:""};
  c.arquivo=ofiNomeArquivo(c.dest,P&&P.autos);return c}
function cardHtml(c,i){
  const sel=(v,a)=>a.map(x=>`<option${x===v?" selected":""}>${x}</option>`).join("");
  const cab=`<header><span class="ex-n">${i+1}</span><b id="ex_t${c.id}">${esc(c.dest||"Novo ofício")}</b><span class="ex-st" id="ex_s${c.id}"></span><button type="button" class="ex-x" data-acao="rm" data-id="${c.id}" aria-label="Remover este ofício">Remover</button></header>`;
  return`<article class="ex-of" id="ex_card${c.id}">${cab}<div class="ex-bd">
  <label class="fl" for="ex_dest${c.id}">Destinatário</label><input class="in" id="ex_dest${c.id}" data-id="${c.id}" data-f="dest" value="${esc(c.dest)}" placeholder="ex.: Secretaria de Estado de Meio Ambiente e Desenvolvimento Sustentável (SEMAD)">
  <div class="ex-pr">
    <div><label class="fl" for="ex_num${c.id}">Nº do ofício<span class="ex-req">obrigatório</span></label><input class="in" id="ex_num${c.id}" data-id="${c.id}" data-f="numero" value="${esc(c.numero)}" placeholder="ex.: 124/${new Date().getFullYear()}"></div>
    <div><label class="fl" for="ex_env${c.id}">Forma de envio</label><select class="in" id="ex_env${c.id}" data-id="${c.id}" data-f="envio">${sel(c.envio,["E-mail","Malote Digital","Correios (AR)","Oficial de justiça","Entrega pela parte"])}</select></div>
  </div>
  <label class="fl" for="ex_de${c.id}">E-mail ou endereço do destinatário <span class="ex-src">opcional; sai abaixo do nome</span></label><input class="in" id="ex_de${c.id}" data-id="${c.id}" data-f="destEnd" value="${esc(c.destEnd)}">
  <label class="fl" for="ex_as${c.id}">Assunto</label><input class="in" id="ex_as${c.id}" data-id="${c.id}" data-f="assunto" value="${esc(c.assunto)}" placeholder="em branco: Cumprimento de decisão judicial">
  <label class="fl" for="ex_pv${c.id}">Providência solicitada${c.prov?'<span class="ex-src">texto da decisão, pode editar</span>':""}</label><textarea class="ta" style="min-height:120px;margin-top:0" id="ex_pv${c.id}" data-id="${c.id}" data-f="prov" placeholder="O que o destinatário deve fazer, com os dados para identificar o bem, a conta, o registro ou a pessoa">${esc(c.prov)}</textarea>
  <label class="fl" for="ex_in${c.id}">Informações adicionais <span class="ex-src">opcional: código de acesso aos autos, link da audiência, ordem especial</span></label><textarea class="ta" style="min-height:72px;margin-top:0" id="ex_in${c.id}" data-id="${c.id}" data-f="info" placeholder="ex.: Os autos podem ser consultados no Projudi com o código de acesso ...">${esc(c.info)}</textarea>
  <label class="fl" for="ex_pz${c.id}">Prazo para resposta</label><div class="ex-pz"><input class="in" id="ex_pz${c.id}" data-id="${c.id}" data-f="prazo" value="${esc(c.prazo)}" inputmode="numeric" aria-label="Prazo"><select class="in" id="ex_un${c.id}" data-id="${c.id}" data-f="unidade" aria-label="Unidade do prazo">${sel(c.unidade,["dias","horas"])}</select><span id="ex_pzx${c.id}"></span></div>
  <label class="fl" for="ex_ax${c.id}">Anexo</label><input class="in" id="ex_ax${c.id}" data-id="${c.id}" data-f="anexo" value="${esc(c.anexo)}">
  <div class="ex-fn"><div><label class="fl" for="ex_fn${c.id}">Nome do arquivo</label><input class="in" id="ex_fn${c.id}" data-id="${c.id}" data-f="arquivo" value="${esc(c.arquivo)}"></div>
    ${DL?"":`<button type="button" class="btn ghost" data-acao="ver" data-id="${c.id}">Ver prévia</button>`}<button type="button" class="btn" data-acao="baixar" data-id="${c.id}">Baixar PDF</button></div>
  <p class="ex-miss" id="ex_m${c.id}" hidden></p></div></article>`}
function faltam(c){const f=[];
  if(!cfg.comarca||!cfg.vara)f.push("comarca e vara (Dados da serventia)");if(!String(cfg.email||"").trim())f.push("canal para resposta (Dados da serventia)");if(!cfg.cidade)f.push("cidade da data (Dados da serventia)");
  if(!String(cfg.cargo||"").trim())f.push("cargo de quem assina (Dados da serventia)");else if(!/^ju[íi]za?\s+de\s+direito$/i.test(cfg.cargo.trim())&&!String(cfg.nome||"").trim())f.push("quem assina (Dados da serventia)");
  if(!String(P.autos||"").trim())f.push("número dos autos");if(!String(P.magNome||"").trim())f.push("nome do magistrado");
  if(!String(P.mov||"").trim())f.push("mov. da decisão");if(!c.numero.trim())f.push("nº do ofício");if(!c.dest.trim())f.push("destinatário");
  if(!c.prov.trim())f.push("providência");if(!(+c.prazo>0))f.push("prazo");return f}
function atualiza(c){
  const st=$("ex_s"+c.id);if(!st)return;
  const f=faltam(c);const mm=$("ex_m"+c.id);if(mm&&!f.length&&/^Antes/.test(mm.textContent))mm.hidden=true;st.textContent=f.length?"Falta preencher "+f.length:"Pronto para conferir";st.dataset.ok=f.length?"0":"1";
  const n=+c.prazo,x=$("ex_pzx"+c.id);if(x)x.innerHTML=n>0?`sai no PDF como "${n} (${ofiExtenso(n)}) ${c.unidade==="horas"?(n===1?"hora":"horas"):(n===1?"dia":"dias")}"${c.prazoLido?" · <b>encontrado na decisão</b>":" · padrão, ajuste se a decisão fixar outro"}`:"";
  const ax=$("ex_ax"+c.id);if(ax&&!c._anexoEditado){ax.placeholder=P.mov?`cópia da decisão de mov. ${P.mov}`:"cópia da decisão de mov. ...";}
  $("ex_t"+c.id).textContent=c.dest||"Novo ofício";
  const num=$("ex_num"+c.id);if(num)num.classList.toggle("ex-need",!c.numero.trim());
  const fn=$("ex_fn"+c.id);if(fn&&fn.value!==c.arquivo)fn.value=c.arquivo}
function desenha(){
  $("ex_cards").innerHTML=CARDS.map(cardHtml).join("");CARDS.forEach(atualiza);
  const n=CARDS.length,o=CARDS.filter(c=>c._daDecisao).length;
  $("ex_cnt").textContent=o?(o===1?"1 ofício encontrado na decisão":o+" ofícios encontrados na decisão"):(n===1?"Ofício":"Ofícios")}
const card=id=>CARDS.find(c=>c.id===+id);
$("ex_cards").addEventListener("input",e=>{const el=e.target;if(!el.dataset.f)return;const c=card(el.dataset.id);if(!c)return;
  const k=el.dataset.f;c[k]=el.value;
  if(k==="dest"&&!c._nomeEditado)c.arquivo=ofiNomeArquivo(c.dest,P.autos);
  if(k==="arquivo")c._nomeEditado=true;if(k==="anexo")c._anexoEditado=!!el.value.trim();if(k==="prazo"||k==="unidade")c.prazoLido=false;
  atualiza(c)});
$("ex_cards").addEventListener("change",e=>{const el=e.target;if(el.tagName==="SELECT"&&el.dataset.f){const c=card(el.dataset.id);c[el.dataset.f]=el.value;atualiza(c)}});
$("ex_cards").addEventListener("click",e=>{const b=e.target.closest("[data-acao]");if(!b)return;const c=card(b.dataset.id);if(!c)return;
  const a=b.dataset.acao;
  if(a==="rm"){CARDS=CARDS.filter(x=>x!==c);desenha();return}
  const f=faltam(c),m=$("ex_m"+c.id);
  if(f.length){m.hidden=false;m.textContent="Antes de gerar, preencha: "+f.join(", ")+".";if(f.some(x=>/serventia/.test(x)))$("ex_cfgbox").open=true;return}
  m.hidden=true;
  let u;try{u=docPdfAjustado(ofiSpec(cfg,{...P,magCargo:$("ex_p_magCargo").value},{...c}))}catch(err){m.hidden=false;m.textContent="Não foi possível gerar o PDF: "+err.message;return}
  const nome=(c.arquivo||"Oficio.pdf").replace(/[\\\/:*?"<>|]/g,"-").replace(/(\.pdf)?$/i,".pdf");
  if(DL){DL.save({filename:nome,data:u}).catch(err=>{if(err&&err.code!=="declined"){m.hidden=false;m.textContent="Não foi possível salvar o arquivo aqui. Abra a Mesa do Servidor em mesadoservidor.com.br para baixar."}});return}
  const url=URL.createObjectURL(new Blob([u],{type:"application/pdf"}));
  if(a==="ver"){const w=window.open(url,"_blank");if(!w){m.hidden=false;m.innerHTML=`O navegador bloqueou a nova aba. <a href="${url}" target="_blank" rel="noopener">Abrir a prévia</a>.`}}
  else{const l=document.createElement("a");l.href=url;l.download=nome;document.body.appendChild(l);l.click();l.remove()}
  setTimeout(()=>URL.revokeObjectURL(url),60000)});

/* ----- ações principais ----- */
function msg(t){const m=$("ex_msg");m.hidden=!t;m.textContent=t||""}
$("ex_ler").addEventListener("click",()=>{
  const t=$("ex_in").value;if(!t.trim()){msg("Cole a decisão na caixa acima.");return}
  const r=ofiExtrai(t);
  P={autos:r.autos,classe:r.classe,ativo:r.ativo,passivo:r.passivo,magNome:r.magNome||cfg.magNome||"",magCargo:r.magCargo||cfg.magCargo,_magLido:!!r.magNome,forca:r.forca,mov:""};
  CARDS=r.ordens.map(o=>Object.assign(novoCard(o),{_daDecisao:true}));
  if(!CARDS.length){CARDS=[novoCard()];msg("Não encontrei ordem de ofício no texto (\"oficie-se\", \"expeça-se ofício\", \"requisite-se\" e variações). Abri um ofício em branco para preencher.")}else msg("");
  pintaProc(true);$("ex_out").hidden=false;desenha();$("ex_p_mov").focus({preventScroll:true});$("ex_out").scrollIntoView({behavior:"smooth",block:"start"})});
$("ex_manual").addEventListener("click",()=>{
  P={autos:"",classe:"",ativo:[],passivo:[],magNome:cfg.magNome||"",magCargo:cfg.magCargo,forca:false,mov:""};
  CARDS=[novoCard()];msg("");pintaProc(false);$("ex_out").hidden=false;desenha();$("ex_p_autos").focus()});
$("ex_add").addEventListener("click",()=>{CARDS.push(novoCard());desenha();$("ex_dest"+CARDS[CARDS.length-1].id).focus()});
})();

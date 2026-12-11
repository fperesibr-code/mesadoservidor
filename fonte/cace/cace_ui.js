/* ===== CACE: interface ===== */
const $=id=>document.getElementById(id);
const toastEl=document.getElementById("toast");function say2(t){toastEl.textContent=t;toastEl.classList.add("on");clearTimeout(say2.t);say2.t=setTimeout(()=>toastEl.classList.remove("on"),1800)}
function copy(t){try{navigator.clipboard.writeText(t).then(()=>say2("Copiado"),()=>say2("Não foi possível copiar; use o campo do código"))}catch(e){say2("Não foi possível copiar")}}
const E2=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let ST=blank();
try{const a=localStorage.getItem("cace_ag");if(a)ST.ag=a}catch(e){}
try{const c=JSON.parse(localStorage.getItem("cace_cab")||"null");if(c)ST.cab=Object.assign({},CAB0,c)}catch(e){}
const keep=()=>({ag:ST.ag,cab:ST.cab});const restore=k=>{ST.ag=dig(ST.ag)?ST.ag:k.ag;ST.cab=k.cab};
function drawCab(){const c=ST.cab;$("c_bras").checked=c.brasao!==false;$("c_serv").value=c.serv;$("c_tel").value=c.tel;$("c_cid").value=c.cidade;$("c_nome").value=c.nome;$("c_cargo").value=c.cargo;
  $("cabbox").querySelectorAll('input[name=fecho]').forEach(r=>r.checked=r.value===c.fecho);$("cabbox").querySelectorAll('input[name=bloco]').forEach(r=>r.checked=r.value===(c.bloco||"vazio"));$("c_full").hidden=c.fecho!=="full"}
$("cabbox").addEventListener("input",e=>{const m={c_serv:"serv",c_tel:"tel",c_cid:"cidade",c_nome:"nome",c_cargo:"cargo"};const k=m[e.target.id];if(k)ST.cab[k]=e.target.value;if(e.target.id==="c_bras")ST.cab.brasao=e.target.checked;if(e.target.name==="bloco")ST.cab.bloco=e.target.value;if(e.target.name==="fecho"){ST.cab.fecho=e.target.value;$("c_full").hidden=ST.cab.fecho!=="full"}
  try{localStorage.setItem("cace_cab",JSON.stringify(ST.cab))}catch(x){}out()});
function issuesHtml(list,okMsg){if(!list.length)return`<div class="ok">${okMsg}</div>`;
  const ord={e:0,w:1,i:2},lab={e:"Erro",w:"Atenção",i:"Informação"};
  return`<ul class="iss">${list.slice().sort((a,b)=>ord[a[0]]-ord[b[0]]).map(([k,m])=>`<li class="k-${k}"><b>${lab[k]}</b> ${E2(m)}</li>`).join("")}</ul>`}
function docBadge(d){const n=dig(d);if(!n)return"";if(n.length!==11&&n.length!==14)return`<span class="bd bad">${n.length} dígitos</span>`;return docOk(n)?`<span class="bd good">${docKind(n)} válido</span>`:`<span class="bd bad">${docKind(n)} inválido</span>`}
function drawEx(){$("exs").innerHTML=ST.ex.map((e,i)=>{const nodoc=!!e.nodoc;return`<div class="exr" data-i="${i}">
  <div class="g3"><div><label class="fl">Nome</label><input class="in" data-f="nome" value="${E2(e.nome)}"></div>
  <div><label class="fl">CPF/CNPJ ${docBadge(e.doc)}</label><input class="in" data-f="doc" inputmode="numeric" value="${E2(e.doc)}" ${nodoc?"disabled":""} placeholder="000.000.000-00"></div>
  ${ST.bloq?`<div><label class="fl">Valor do bloqueio (R$)</label><input class="in" data-f="valor" inputmode="decimal" value="${E2(e.valor)}" placeholder="1000,00"></div>`:"<div></div>"}</div>
  <label class="ck"><input type="checkbox" data-f="nodoc" ${nodoc?"checked":""}> Executado sem CPF/CNPJ (informar filiação e nascimento)</label>
  ${nodoc?`<div class="g3"><div><label class="fl">Mãe</label><input class="in" data-f="mae" value="${E2(e.mae)}"></div><div><label class="fl">Pai</label><input class="in" data-f="pai" value="${E2(e.pai)}"></div><div><label class="fl">Nascimento</label><input class="in" data-f="nasc" value="${E2(e.nasc)}" placeholder="dd/mm/aaaa"></div></div>`:""}
  ${ST.ex.length>1?`<button type="button" class="lnk" data-rm="${i}">Remover executado</button>`:""}</div>`}).join("")}
function drawBloq(){$("bloq").checked=ST.bloq;$("bloqf").innerHTML=ST.bloq?`<div class="g3">
  <div><label class="fl">Teimosinha (dias)</label><input class="in" id="teim" inputmode="numeric" value="${E2(ST.teim)}" placeholder="em branco se não houver"></div>
  <div><label class="fl">Agência da CEF da comarca</label><input class="in" id="ag" inputmode="numeric" value="${E2(ST.ag)}" placeholder="número da agência"></div>
  <div><label class="fl">Valor ínfimo desbloqueável</label><div class="rd"><label><input type="radio" name="inf" value="nao" ${ST.inf==="nao"?"checked":""}> Não</label><label><input type="radio" name="inf" value="sim" ${ST.inf==="sim"?"checked":""}> Sim</label></div></div></div>
  ${ST.inf==="sim"?`<label class="fl">Valor ou percentual irrisório para desbloqueio</label><input class="in" id="infv" value="${E2(ST.infv)}" placeholder="ex.: 100,00 ou 1%">`:""}
  <p class="small">A agência fica guardada neste navegador para os próximos pedidos.</p>`:""}
function drawSys(){$("auto").checked=ST.auto;$("syss").innerHTML=SEG.map((s,si)=>{const y=ST.sys[s.n];const act=y.on||y.o.length>0;
  return`<details class="sy${act?" act":""}" ${act?"open":""} data-s="${E2(s.n)}"><summary><label class="ck in-sum"><input type="checkbox" data-sys="${E2(s.n)}" ${act?"checked":""}> <b>${E2(s.n)}</b></label><small>${y.o.length?y.o.length+" marcado(s)":""}</small></summary>
  <div class="opts">${s.labels.map((l,j)=>{if(j===0)return"";if(isObs(si,j))return`<div class="ob"><label class="fl">Outro/obs. (dados adicionais, sem trecho da decisão)</label><input class="in" data-obs="${E2(s.n)}" value="${E2(y.obs)}"></div>`;
    if(s.n==="SISBAJUD"&&j===4)return"";
    const bl=BLN[s.n]&&BLN[s.n][j];const on=y.o.includes(j);
    return`<div class="op"><label class="ck"><input type="checkbox" data-opt="${E2(s.n)}" data-j="${j}" ${on?"checked":""}> ${E2(OPTS[si][j])}</label>${bl&&on?`<div class="g2">${bl.map((b,k)=>`<div><label class="fl">${E2(b)}</label><input class="in" data-bl="${E2(s.n)}" data-j="${j}" data-k="${k}" value="${E2((y.bl[j]||[])[k]||"")}"></div>`).join("")}</div>`:""}</div>`}).join("")}</div></details>`}).join("")}
function drawAll(){drawCab();drawEx();drawBloq();drawSys();out()}
let pvOn=false;
function marked(){const l=[];if(ST.bloq)l.push("SISBAJUD: bloqueio de valores"+(dig(ST.teim)?" (teimosinha de "+dig(ST.teim)+" dias)":""));
  SEG.forEach((s,si)=>{const y=ST.sys[s.n];if(!y.on&&!y.o.length)return;const ops=y.o.filter(j=>!isObs(si,j)).map(j=>OPTS[si][j]);l.push(s.n+(ops.length?": "+ops.join("; "):""))});return l}
function out(){const iss=check(ST);if(ST.dec)iss.push(ST.decOk?["i","Conferência com a decisão confirmada."]:["w","Sistemas marcados pela leitura da decisão: confira se todas as constrições foram determinadas, e não só citadas ou indeferidas. A confirmação é pedida ao copiar."]);const h=gen(ST);$("html").value=h;
  const errs=iss.filter(x=>x[0]==="e").length;
  $("genchk").innerHTML=issuesHtml(iss,"Tudo certo: a certidão segue o padrão da CACE.");
  $("cphtml").textContent=errs?`Copiar HTML (${errs} erro${errs>1?"s":""} pendente${errs>1?"s":""})`:"Copiar HTML";
  $("cphtml").classList.toggle("warn",!!errs);
  if(pvOn)preview(h)}
function preview(h){const box=$("pv");box.hidden=false;let sh=box.shadowRoot||box.attachShadow({mode:"open"});
  const body=h.replace(/\$\{brasao\}/g,"[brasão]").replace(/\$\{serventia\.nome\}/g,"[nome da serventia]").replace(/\$\{serventia\.endereco\.telefone\}/g,"[telefone]").replace(/\$\{serventia\.comarca\}/g,"[comarca]").replace(/\$\{data\}/g,"[data]").replace(/\$\{usuario\.nome\}/g,"[seu nome]").replace(/\$\{usuario\.cargo\}/g,"[seu cargo]");
  sh.innerHTML=`<style>:host{display:block}.pvfolha{display:block;background:#fff;color:#000;border-radius:10px;padding:18px;overflow:auto;max-height:560px;font-family:Verdana,system-ui,sans-serif}table{max-width:100%!important;width:100%!important}</style><div class="pvfolha">${body}</div>`}
/* eventos */
$("exs").addEventListener("input",e=>{const r=e.target.closest(".exr");if(!r)return;const i=+r.dataset.i,f=e.target.dataset.f;if(!f||f==="nodoc")return;ST.ex[i][f]=e.target.value;
  if(f==="doc"){const lab=e.target.previousElementSibling;if(lab)lab.innerHTML="CPF/CNPJ "+docBadge(e.target.value)}out()});
$("exs").addEventListener("change",e=>{const r=e.target.closest(".exr");if(!r)return;const i=+r.dataset.i;
  if(e.target.dataset.f==="nodoc"){ST.ex[i].nodoc=e.target.checked;if(e.target.checked)ST.ex[i].doc="";drawEx();out()}
  if(e.target.dataset.f==="doc"){const d=dig(e.target.value);if(d.length===11||d.length===14){ST.ex[i].doc=fmtDoc(d);e.target.value=ST.ex[i].doc;out()}}
  if(e.target.dataset.f==="valor"){const v=fmtVal(e.target.value);if(v){ST.ex[i].valor=v;e.target.value=v;out()}}});
$("exs").addEventListener("click",e=>{const b=e.target.closest("[data-rm]");if(!b)return;ST.ex.splice(+b.dataset.rm,1);drawEx();out()});
$("addex").addEventListener("click",()=>{ST.ex.push({nome:"",doc:"",mae:"",pai:"",nasc:"",valor:""});drawEx();out()});
$("bloq").addEventListener("change",e=>{ST.bloq=e.target.checked;drawEx();drawBloq();out()});
$("bloqf").addEventListener("input",e=>{const t=e.target;if(t.id==="teim")ST.teim=t.value;if(t.id==="ag"){ST.ag=t.value;try{localStorage.setItem("cace_ag",dig(t.value))}catch(x){}}if(t.id==="infv")ST.infv=t.value;out()});
$("bloqf").addEventListener("change",e=>{if(e.target.name==="inf"){ST.inf=e.target.value;drawBloq();out()}});
$("auto").addEventListener("change",e=>{ST.auto=e.target.checked;out()});
$("syss").addEventListener("click",e=>{if(e.target.closest(".in-sum input"))e.stopPropagation()});
$("syss").addEventListener("change",e=>{const t=e.target;
  if(t.dataset.sys){const y=ST.sys[t.dataset.sys];y.on=t.checked;if(!t.checked){y.o=[];y.bl={}}drawSys();out();return}
  if(t.dataset.opt){const y=ST.sys[t.dataset.opt],j=+t.dataset.j;if(t.checked){if(!y.o.includes(j))y.o.push(j);y.o.sort((a,b)=>a-b);y.on=true}else{y.o=y.o.filter(x=>x!==j);delete y.bl[j]}
    const open=[...document.querySelectorAll("#syss details[open]")].map(d=>d.dataset.s);drawSys();open.forEach(n=>{const d=document.querySelector(`#syss details[data-s="${CSS.escape(n)}"]`);if(d)d.open=true});out()}});
$("syss").addEventListener("input",e=>{const t=e.target;
  if(t.dataset.obs!==undefined){ST.sys[t.dataset.obs].obs=t.value;out()}
  if(t.dataset.bl!==undefined){const y=ST.sys[t.dataset.bl],j=+t.dataset.j,k=+t.dataset.k;y.bl[j]=y.bl[j]||[];y.bl[j][k]=t.value;out()}});
$("dodec").addEventListener("click",()=>{const t=$("decin").value.trim();if(!t)return;const k=keep();const r=fromDecision(t,blank());ST=r.st;restore(k);ST.dec=r.got.length>0;ST.decOk=false;
  $("decout").innerHTML=r.got.length?"Encontrado: "+E2(r.got.join("; "))+". <b>Nome, CPF/CNPJ e valor do bloqueio nunca são preenchidos a partir da decisão: digite cada um conferindo nos autos.</b>":"Não identifiquei sistemas no texto. Preencha manualmente.";drawAll()});
$("cphtml").addEventListener("click",()=>{if(!ST.dec||ST.decOk)return copy($("html").value);
  const l=marked();$("declist").innerHTML=l.length?l.map(x=>`<li>${E2(x)}</li>`).join(""):"<li>Nenhum sistema marcado.</li>";const d=$("decdlg");if(d.showModal)d.showModal();else if(confirm("Conferiu na decisão se todas as constrições marcadas foram determinadas?")){ST.decOk=true;out();copy($("html").value)}});
$("decok").addEventListener("click",()=>{ST.decOk=true;$("decdlg").close();out();copy($("html").value)});
$("decno").addEventListener("click",()=>{$("decdlg").close();$("syss").scrollIntoView({behavior:"smooth",block:"start"})});
$("pvbtn").addEventListener("click",()=>{pvOn=!pvOn;$("pvbtn").textContent=pvOn?"Esconder prévia":"Ver como vai ficar";if(pvOn)preview($("html").value);else $("pv").hidden=true});
$("clr").addEventListener("click",()=>{const k=keep();ST=blank();restore(k);$("decin").value="";$("decout").textContent="";drawAll()});
/* conferência */
let LAST=null;
$("dochk").addEventListener("click",()=>{const raw=$("chkin").value;if(!raw.trim()){$("chkout").innerHTML=`<div class="empty">Cole a certidão acima.</div>`;return}
  const r=parse(raw);const iss=r.iss.concat(check(r.st).filter(c=>!r.iss.some(p=>p[1]===c[1])));
  const tp=$("chkt").value.trim(),ds=$("chkd").value.trim();
  if(tp&&nrmC(tp)!=="certidao expedida")iss.push(["e",`Tipo de movimentação "${tp}": deve ser "Certidão Expedida".`]);
  if(ds&&ds!=="PEDIDO CACE")iss.push(["e",`Descrição "${ds}": deve ser exatamente "PEDIDO CACE". É o requisito 1 da CACE e a causa mais comum de devolução.`]);
  const errs=iss.filter(x=>x[0]==="e").length;LAST=r.st;
  $("chkout").innerHTML=`<div class="verdict ${errs?"bad":"good"}">${errs?`${errs} erro${errs>1?"s":""} encontrado${errs>1?"s":""}. Use "Corrigir no gerador" para refazer o código.`:"Nenhum erro no texto da certidão."}</div>`+issuesHtml(iss,"")+
    (!errs?`<p class="small">Se esta certidão foi devolvida mesmo assim, a causa provável está no lançamento: descrição diferente de PEDIDO CACE, tipo diferente de Certidão Expedida, ou falta da pendência PEDIDO CACE.</p>`:"");
  $("tofix").hidden=false});
$("tofix").addEventListener("click",()=>{if(!LAST)return;const k=keep();ST=LAST;restore(k);ST.ex.forEach(e=>{if(!dig(e.doc)&&(e.mae||e.nasc))e.nodoc=true});setMode("gen");drawAll();$("m-gen").scrollIntoView({behavior:"smooth"})});
function setMode(m){$("cacemodo").querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.mode===m));$("m-gen").hidden=m!=="gen";$("m-chk").hidden=m!=="chk"}
$("cacemodo").addEventListener("click",e=>{const b=e.target.closest("[data-mode]");if(b)setMode(b.dataset.mode)});
drawAll();

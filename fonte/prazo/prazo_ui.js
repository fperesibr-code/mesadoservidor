/* ===== Contador de prazos: interface ===== */
{
const $=id=>document.getElementById(id);
const E4=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toastEl=document.getElementById("toast");const say4=t=>{toastEl.textContent=t;toastEl.classList.add("on");clearTimeout(say4.t);say4.t=setTimeout(()=>toastEl.classList.remove("on"),1800)};
const cp=t=>{try{navigator.clipboard.writeText(t).then(()=>say4("Copiado"),()=>say4("Não foi possível copiar"))}catch(e){say4("Não foi possível copiar")}};
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
LOCAIS=LS("pz_locais")||[];
const today=fd(new Date(Date.now()-3*3600e3));
$("pz_coms").innerHTML=PZ.COM.map(c=>`<option value="${E4(c)}">`).join("");
$("pz_com").value=LS("pz_com")||"Hidrolândia";
$("pz_meio").innerHTML=Object.entries(MEIOS).map(([k,v])=>`<option value="${k}">${E4(v.l)}</option>`).join("");
$("pz_data").value=today;
const st=()=>({com:$("pz_com").value.trim(),regime:document.querySelector('input[name=pz_reg]:checked').value});
function comInfo(){const c=st().com;const m=(PZ.MUN[c]||[]),v=(PZ.MOV[c]||[]);
  $("pz_cominfo").textContent=!PZ.COM.includes(c)?"Comarca fora da lista de feriados municipais do TJGO: a contagem considera só feriados nacionais, estaduais e do TJGO.":`Feriados municipais de ${c}: ${m.map(x=>x.md.split("-").reverse().join("/")+" ("+x.desc+")").join("; ")||"nenhum de data fixa"}${v.length?"; de data móvel: "+v.map(x=>x.desc+" ("+x.txt+")").join("; "):""}. Lista do TJGO atualizada em ${PZ.MUNUPD}.`}
function wd(s){return DOW[dow(s)]}
function card(R){const pr=R.lista.filter(l=>l.x.s>=R.ini||l.pr);
  return `<article class="best pzres"><span class="tag">Termo final</span><h3>${wd(R.venc)}, ${br(R.venc)}</h3>
  <div class="meta"><span>Início da contagem <b>${br(R.ini)}</b></span><span>Prazo <b>${R.n}${R.n!==R.n0?" ("+R.n0+" em dobro)":""} ${R.o.regime==="eca"?"dias corridos":"dias úteis"}</b></span><span>Comarca <b>${E4(R.o.com)}</b></span></div>
  <ol class="pzsteps">${R.passos.map(p=>`<li>${E4(p)}</li>`).join("")}</ol>
  ${R.av.map(a=>`<div class="dkban">${E4(a)}</div>`).join("")}
  <div class="row"><button type="button" class="btn" data-cp="1">Copiar fundamentação</button></div>
  <details class="gl"${pr.length<=25?" open":""}><summary>Dia a dia (${pr.length} dias)</summary><div class="pzdays">${pr.map(l=>`<div class="pzd ${l.c?"on":"off"}${l.x.s===R.venc?" end":""}"><span class="pzn">${l.c?l.c:"–"}</span><span class="pzdt">${br(l.x.s)} <small>${wd(l.x.s)}</small></span><span class="pzr">${l.c?(l.x.k==="reduzido"?"contado (expediente reduzido)":l.x.r.length?"contado · "+E4(l.x.r.map(r=>r.t).join("; ")):"contado"):E4(l.x.r.map(r=>r.t).join("; ")||"não contado")}${l.x.r.length&&!/^(Sábado|Domingo)$/.test(l.x.r[0].t)?`<small>${E4([...new Set(l.x.r.map(r=>r.f))].join("; "))}</small>`:""}</span></div>`).join("")}</div></details></article>`}
let LASTR=null;
function runUm(){const s=st();LS("pz_com",s.com);comInfo();const MM=MEIOS[$("pz_meio").value];$("pz_dlab").textContent=MM.d;$("pz_hint").textContent=MM.h||"";
  const R=calcula({com:s.com,regime:s.regime,meio:$("pz_meio").value,data:$("pz_data").value,dias:$("pz_dias").value,dobra:$("pz_dobra").value});LASTR=R;
  $("pz_out").innerHTML=R?card(R):`<div class="empty">Informe a data e o número de dias.</div>`}
["pz_meio","pz_data","pz_dias","pz_dobra"].forEach(i=>$(i).addEventListener("input",runUm));
$("pz_com").addEventListener("change",()=>{runUm();runTj();drawCal()});
document.querySelectorAll('input[name=pz_reg]').forEach(r=>r.addEventListener("change",()=>{runUm();runTj()}));
$("pz_out").addEventListener("click",e=>{if(e.target.dataset.cp&&LASTR)cp(textoCert(LASTR))});
/* trânsito */
let TJ=LS("pz_tj")||[{nome:"Parte autora",meio:"projudi",data:today,dias:15,dobra:"nao"},{nome:"Parte ré",meio:"projudi",data:today,dias:15,dobra:"nao"}];
function drawTj(){$("tj_rows").innerHTML=TJ.map((r,i)=>`<div class="exr tjr" data-i="${i}"><div class="g3"><div><label class="fl">Intimado</label><input class="in" data-f="nome" value="${E4(r.nome)}"></div>
  <div><label class="fl">Meio</label><select class="in" data-f="meio">${Object.entries(MEIOS).map(([k,v])=>`<option value="${k}" ${k===r.meio?"selected":""}>${E4(v.l)}</option>`).join("")}</select></div>
  <div><label class="fl">${E4(MEIOS[r.meio].d)}</label><input class="in" type="date" data-f="data" value="${E4(r.data)}"></div></div>
  <div class="g3"><div><label class="fl">Prazo recursal (dias)</label><input class="in" type="number" min="1" data-f="dias" value="${E4(r.dias)}"></div>
  <div><label class="fl">Prazo em dobro</label><select class="in" data-f="dobra">${[["nao","Não"],["mp","Ministério Público"],["faz","Fazenda Pública"],["dp","Defensoria Pública"]].map(([k,v])=>`<option value="${k}" ${k===r.dobra?"selected":""}>${v}</option>`).join("")}</select></div>
  <div style="align-self:end">${TJ.length>1?`<button type="button" class="lnk" data-rm="${i}">Remover</button>`:""}</div></div></div>`).join("")}
function runTj(){LS("pz_tj",TJ);const s=st();const Rs=TJ.map(r=>({r,R:calcula({com:s.com,regime:s.regime,meio:r.meio,data:r.data,dias:r.dias,dobra:r.dobra})})).filter(x=>x.R);
  if(!Rs.length){$("tj_out").innerHTML="";return}
  const last=Rs.reduce((a,b)=>b.R.venc>a.R.venc?b:a);const tr=add(last.R.venc,1);
  const txt=`Certifico que a sentença transitou em julgado em ${br(tr)}, dia seguinte ao término do último prazo recursal (${E4(last.r.nome)}, encerrado em ${br(last.R.venc)}). Prazos considerados: ${Rs.map(x=>`${x.r.nome}: ${MEIOS[x.r.meio].l} em ${br(x.r.data)}, prazo de ${x.R.n} ${s.regime==="eca"?"dias corridos":"dias úteis"}, de ${br(x.R.ini)} a ${br(x.R.venc)}`).join("; ")}. Comarca: ${s.com}.`;
  $("tj_out").innerHTML=`<article class="best"><span class="tag">Trânsito em julgado</span><h3>${br(tr)}</h3><div class="meta"><span>Último prazo <b>${E4(last.r.nome)}, ${br(last.R.venc)}</b></span></div>
  <div class="tjt">${Rs.map(x=>`<div class="tjl${x===last?" last":""}"><b>${E4(x.r.nome)}</b><span>${br(x.R.ini)} a ${br(x.R.venc)}</span><small>${E4(MEIOS[x.r.meio].l)}, ${x.R.n} dias${x.R.av.length?" · ver avisos no contador individual":""}</small></div>`).join("")}</div>
  <p class="small">O trânsito ocorre no dia seguinte ao fim do último prazo. Confira se houve recurso, embargos ou renúncia ao prazo antes de certificar.</p>
  <div class="row"><button type="button" class="btn" id="tj_cp">Copiar texto da certidão</button></div></article>`;
  $("tj_cp").onclick=()=>cp(txt)}
$("tj_rows").addEventListener("input",e=>{const r=e.target.closest(".tjr");if(!r)return;const f=e.target.dataset.f;TJ[+r.dataset.i][f]=e.target.value;if(f==="meio")drawTj();runTj()});
$("tj_rows").addEventListener("click",e=>{const b=e.target.closest("[data-rm]");if(!b)return;TJ.splice(+b.dataset.rm,1);drawTj();runTj()});
$("tj_add").addEventListener("click",()=>{TJ.push({nome:"Intimado "+(TJ.length+1),meio:"projudi",data:today,dias:15,dobra:"nao"});drawTj();runTj()});
/* calendário */
const anos=[2024,2025,2026,2027];$("cal_ano").innerHTML=anos.map(a=>`<option ${a===+today.slice(0,4)?"selected":""}>${a}</option>`).join("");
function drawCal(){const y=+$("cal_ano").value,c=st().com;let d=y+"-01-01";const L=[];
  while(d.startsWith(String(y))){const x=dia(d,c,{noRecessoSusp:false});const r=x.r.filter(q=>!/^(Sábado|Domingo)$/.test(q.t));if(r.length)L.push({d,k:x.k,r});d=add(d,1)}
  $("cal_list").innerHTML=(!CAL_ANOS.includes(y)?`<div class="dkban">O calendário do TJGO de ${y} ainda não foi carregado. A lista mostra só feriados nacionais fixos, a suspensão do art. 220 do CPC, o recesso já publicado, os feriados municipais e as suspensões cadastradas.</div>`:"")+
  `<div class="pzdays">${L.map(l=>`<div class="pzd off"><span class="pzn">${l.k==="suspensao"?"S":l.k==="reduzido"?"½":"F"}</span><span class="pzdt">${br(l.d)} <small>${wd(l.d)}</small></span><span class="pzr">${E4(l.r.map(q=>q.t).join("; "))}<small>${E4([...new Set(l.r.map(q=>q.f))].join("; "))}</small></span></div>`).join("")}</div>
  <p class="small">F: sem expediente. S: prazos suspensos. ½: expediente reduzido (não pode ser início nem vencimento do prazo, art. 224, § 1º, do CPC).</p>`}
$("cal_ano").addEventListener("change",drawCal);
function drawLoc(){$("lc_list").innerHTML=LOCAIS.length?`<ul class="iss" style="margin-top:12px">${LOCAIS.map((x,i)=>`<li class="k-i"><b>${x.kind==="suspensao"?"Suspensão":"Sem expediente"}</b> ${br(x.a)}${x.b&&x.b!==x.a?" a "+br(x.b):""}: ${E4(x.desc)} (${E4(x.fund||"sem fundamento")})${x.com?" · só "+E4(x.com):""} <button type="button" class="lnk" data-rl="${i}">Remover</button></li>`).join("")}</ul>`:""}
$("lc_add").addEventListener("click",()=>{const a=$("lc_a").value;if(!a||!$("lc_d").value.trim()){say4("Informe a data e a descrição");return}
  LOCAIS.push({a,b:$("lc_b").value||a,kind:$("lc_k").value,desc:$("lc_d").value.trim(),fund:$("lc_f").value.trim(),com:$("lc_c").checked?st().com:""});LS("pz_locais",LOCAIS);drawLoc();drawCal();runUm();runTj();["lc_a","lc_b","lc_d","lc_f"].forEach(i=>$(i).value="")});
$("lc_list").addEventListener("click",e=>{const b=e.target.closest("[data-rl]");if(!b)return;LOCAIS.splice(+b.dataset.rl,1);LS("pz_locais",LOCAIS);drawLoc();drawCal();runUm();runTj()});
$("pz_seg").addEventListener("click",e=>{const b=e.target.closest("[data-pm]");if(!b)return;document.querySelectorAll("#pz_seg button").forEach(x=>x.classList.toggle("on",x===b));["um","tj","cal"].forEach(m=>$("pz_"+m).hidden=m!==b.dataset.pm)});
drawTj();runUm();runTj();drawCal();drawLoc();
window.PZAPI={dia,PZ,add,br,dow,DOW,CAL_ANOS,setCom:c=>{$("pz_com").value=c;LS("pz_com",c);runUm();runTj();drawCal()}};
}

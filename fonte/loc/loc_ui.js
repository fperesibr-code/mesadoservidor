(()=>{
const R=/*LOCROWS*/[];
const N=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const NOTA={1:'Exige mais de uma diligência',2:'Exige mais de uma diligência e oficial de justiça companheiro'};
const AL=[["veiculo|alienacao fiduciaria|911","busca e apreensao, deposito e citacao decreto-lei 911/69"],["autos|processo extraviado|devolucao de autos","busca e apreensao de processo"],["juizado|9.099|9099|jec","citacao procedimento sumarissimo"],["fazenda|juizado da fazenda","citacao lei 12.153/2009"],["prisao civil|devedor de alimentos","mandado de prisao"],["cumprimento de sentenca","citacao e penhora cumprimento de sentenca intimacao para pagamento"],["leilao|praca|hasta","mandado de venda judicial"],["imissao","imissao na posse"],["testemunha","intimacao e notificacao de testemunha"],["oficio","entrega de oficio"],["obra","nunciacao de obra nova"],["usucapiao","usucapiao"],["interdicao|curatela","registro de interdicao"],["protesto","sustacao de protesto"],["obito","retificacao de obito"]];
const GR=[["Citação",r=>/^cita/.test(r)&&!/penhora/.test(r)],["Intimação",r=>/^intima/.test(r)||/notificacao/.test(r)],["Busca e apreensão",r=>/busca/.test(r)],["Penhora e execução",r=>/penhora|arresto|sequestro|avaliacao|remocao|leilao|praca/.test(r)],["Posse e despejo",r=>/posse|despejo|desocupa/.test(r)],["Registro e averbação",r=>/registro|averba|retifica|cancelamento|sustacao|hipoteca/.test(r)]];
const D=R.map(([n,mi,ma,no])=>{const k=N(n);let g='Outros';for(const[gn,f]of GR)if(f(k)){g=gn;break}return{n,mi,ma,no,k,g,ex:''}});
D.forEach(d=>{AL.forEach(([a,t])=>{if(N(t).split(' ').every(w=>d.k.includes(w)))d.ex+=' '+a.replace(/\|/g,' ')})});
const q=document.getElementById('lc_q'),out=document.getElementById('lc_out'),gEl=document.getElementById('lc_g'),nEl=document.getElementById('lc_n');
let G='';
const gs=['Todos',...GR.map(x=>x[0]),'Outros'];
gEl.innerHTML=gs.map(g=>`<button type="button" class="chip${g==='Todos'?' on':''}" data-g="${g}">${g}</button>`).join('');
gEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;G=b.dataset.g==='Todos'?'':b.dataset.g;gEl.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));draw()});
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function draw(){
  const ws=N(q.value).replace(/[–-]/g,' ').split(/\s+/).filter(w=>w.length>1&&!['de','da','do','e','o','a','para','com','em'].includes(w));
  let L=D.filter(d=>(!G||d.g===G)&&ws.every(w=>(d.k+' '+d.ex).includes(w)));
  if(ws.length){L=L.map(d=>({d,s:ws.reduce((a,w)=>a+(d.k.startsWith(w)?3:0)+(d.k.includes(w)?2:1),0)-d.k.length/200})).sort((a,b)=>b.s-a.s).map(x=>x.d)}
  nEl.textContent=L.length?`${L.length} tipo${L.length>1?'s':''} de mandado`:'';
  out.innerHTML=L.length?L.map(d=>{
    const odd=d.ma<d.mi||d.ma===0;
    return `<div class="lci"><div class="lcn"><b>${esc(d.n)}</b>${d.no?`<span class="lct">${NOTA[d.no]}</span>`:''}${odd?`<span class="lcw">Assim consta na tabela homologada (máximo ${d.ma===0?'zero':'menor que o mínimo'}). Confira no sistema.</span>`:''}</div><div class="lcv"><span><em>${d.mi}</em>mínimo</span><span><em>${d.ma}</em>máximo por guia</span></div></div>`}).join(''):`<p class="small">Nenhum tipo encontrado. Tente uma palavra só, como "citação", "penhora" ou "posse".</p>`;
}
q.addEventListener('input',draw);draw();
})();

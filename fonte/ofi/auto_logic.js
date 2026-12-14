// Auto de divisão (art. 597 do CPC): leitura do memorial descritivo do SIGEF e montagem do auto,
// com uma folha de pagamento por quinhão, no mesmo motor de blocos do ofício.

/* ---------- memorial descritivo (formato do SIGEF) ---------- */
// O texto copiado de PDF chega com quebras no meio de palavras e números ("Longitu de", "- 16°", "16, 64").
function autoLimpa(t){
  let s=String(t||"").replace(/\r/g,"").replace(/[ \t]+/g," ").replace(/\s*\n\s*/g," ");
  s=s.replace(/L\s*o\s*n\s*g\s*i\s*t\s*u\s*d\s*e/g,"Longitude").replace(/L\s*a\s*t\s*i\s*t\s*u\s*d\s*e/g,"Latitude")
     .replace(/v\s*[ée]\s*r\s*t\s*i\s*c\s*e/gi,"vértice").replace(/A\s*l\s*t\s*i\s*t\s*u\s*d\s*e/g,"Altitude");
  s=s.replace(/([A-Z0-9]{2,6})\s*-\s*([A-Z])\s*-\s*(\d{2,6})/g,"$1-$2-$3"); // TYCO- P-0083
  s=s.replace(/-\s+(\d)/g,"-$1").replace(/(\d)\s*°\s*/g,"$1°").replace(/(\d)\s*'\s*/g,"$1'").replace(/(\d),\s+(\d)/g,"$1,$2").replace(/(\d)\s+,(\d)/g,"$1,$2")
     .replace(/\ba\s+t\s*é(?=\s)/g,"até").replace(/\bat\s+é(?=\s)/g,"até");
  return s}
function autoGms(g,m,s){return(+g+(+m)/60+parseFloat(String(s).replace(",","."))/3600)}
const AUTO_VX=/vértice\s+([A-Z0-9]{2,6}-[A-Z]-\d{2,6})\s*,?\s*(?:de coordenadas\s*)?\(\s*Longitude:\s*(-?)(\d+)°(\d+)'([\d,.]+)"\s*,?\s*Latitude:\s*(-?)(\d+)°(\d+)'([\d,.]+)"/g;
// vértices numerados em sequência: um buraco na numeração denuncia trecho perdido na cópia
function autoFalta(r){
  const g={};r.vertices.forEach(v=>{const m=v.id.match(/^(.+-)(\d+)$/);if(m)(g[m[1]]=g[m[1]]||[]).push({n:+m[2],d:m[2].length})});
  const f=[];Object.keys(g).forEach(p=>{const l=g[p].map(x=>x.n).sort((a,b)=>a-b),dg=g[p][0].d;
    for(let i=1;i<l.length;i++)for(let k=l[i-1]+1;k<l[i]&&k<l[i-1]+8;k++)f.push(p+String(k).padStart(dg,"0"))});
  if(f.length)r.avisos.push("Faltou "+(f.length>1?"os vértices ":"o vértice ")+f.slice(0,8).join(", ")+(f.length>8?" e outros":"")+": o texto colado perdeu esse trecho. Copie o memorial de novo.")}
function autoMemorial(texto){
  let s=autoLimpa(texto);
  // alguns visualizadores de PDF juntam "TYCO-\nP-0083" como "TYCOP-0083": repara pelos prefixos já vistos
  const pref=new Set();s.replace(/\b([A-Z0-9]{2,6})-([A-Z])-\d{2,6}\b/g,(m,x,y)=>{pref.add(x+"|"+y);return m});
  pref.forEach(k=>{const[x,y]=k.split("|");s=s.replace(new RegExp("\\b"+x+y+"-(\\d{2,6})\\b","g"),x+"-"+y+"-$1")});
  const r={vertices:[],segs:[],grupos:[],avisos:[]};
  const campo=re=>{const m=s.match(re);return m?m[1].trim():""};
  r.imovel=campo(/Im[óo]vel\s*:\s*(.+?)\s+(?:Propriet[áa]rio|Munic[íi]pio)\s*:/i)||campo(/Denomina[çc][ãa]o\s*:\s*(.+?)\s+(?:Propriet[áa]rio|Natureza|Munic[íi]pio)/i);
  r.proprietario=campo(/Propriet[áa]rio(?:\(a\))?\s*:\s*(.+?)\s+(?:Munic[íi]pio|Matr[íi]cula)/i);
  r.matricula=campo(/Matr[íi]cula(?:\s+do\s+im[óo]vel)?\s*:\s*([\d.]+)/i);
  r.sncr=campo(/C[óo]digo\s+SNCR\s*:\s*([\d.\-]+)/i);
  const ar=campo(/[ÁA]rea\s*\(ha\)\s*:\s*([\d.,]+)/i)||campo(/[ÁA]rea\s*\([^)]*\)\s*:\s*([\d.,]+)\s*ha/i),pe=campo(/Per[íi]metro\s*\(m\)\s*:\s*([\d.,]+)/i);
  r.area=ar?parseFloat(ar.replace(/\./g,"").replace(",",".")):0;r.perimetro=pe?parseFloat(pe.replace(/\./g,"").replace(",",".")):0;
  r.areaTxt=ar;r.perimetroTxt=pe;
  r.crea=campo(/CREA\s*:?\s*([\d\-\/A-Z]+-?\/?[A-Z]{0,2}-?GO|[\d][\d\-\/ A-Z]{5,20})/i);
  r.credencial=campo(/Credenciamento INCRA\s*:\s*([A-Z0-9]{2,6})/i)||campo(/Cred\.\s*INCRA\.?\s*:\s*([A-Z0-9]{2,6})/i);
  r.tecnico=campo(/Respons[áa]vel T[ée]cnico\s*:\s*_*\s*([A-ZÀ-Ú][A-ZÀ-Ú ]{5,60}?)\s+(?:T[ÉE]CN|ENG|AGRIM|CREA|Credenciamento)/i);
  // formato em tabela (memorial certificado gerado pelo SIGEF): código, longitude, latitude, altitude,
  // código seguinte, azimute, distância e confrontação na mesma linha
  const TB=/([A-Z0-9]{2,6}-[A-Z]-\d{2,6})\s+(-?)(\d+)°(\d+)'([\d,.]+)"\s+(-?)(\d+)°(\d+)'([\d,.]+)"\s+[\d.,]+\s+([A-Z0-9]{2,6}-[A-Z]-\d{2,6})\s+(\d{1,3})°(\d{1,2})'\s*([\d.,]+)\s+(.*?)(?=\s+[A-Z0-9]{2,6}-[A-Z]-\d{2,6}\s+-?\d+°|\s+Este Memorial|\s+P[áa]gina|$)/g;
  const tb=[...s.matchAll(TB)];
  if(tb.length>=3&&!/até\s*o\s*vértice/i.test(s)){
    tb.forEach(m=>{const v={id:m[1],lon:(m[2]?-1:1)*autoGms(m[3],m[4],m[5]),lat:(m[6]?-1:1)*autoGms(m[7],m[8],m[9]),lonTxt:`${m[2]}${m[3]}°${m[4]}'${m[5]}"`,latTxt:`${m[6]}${m[7]}°${m[8]}'${m[9]}"`};
      if(!r.vertices.some(x=>x.id===v.id))r.vertices.push(v);
      let c=m[14].replace(/^CNS:?\s*[\d.\-]+\s*\|\s*/i,"").trim();const mt=c.match(/Mat\.?\s*([\d.]+)\s*\|\s*(.+)/i);
      c=mt?autoConf(mt[2]+", Matrícula nº "+mt[1]):autoConf(c);
      r.segs.push({de:m[1],ate:m[10],az:`${m[11]}°${m[12].padStart(2,"0")}'`,d:parseFloat(m[13].replace(/\./g,"").replace(",",".")),conf:c})});
    r.inicio=r.vertices[0].id;r.tabela=true}
  // vértices, na ordem do texto (formato corrido: "até o vértice X, (Longitude..., Latitude...)")
  let m;const pos=[];AUTO_VX.lastIndex=0;
  while(!r.tabela&&(m=AUTO_VX.exec(s))){const id=m[1];
    const v={id,lon:(m[2]?-1:1)*autoGms(m[3],m[4],m[5]),lat:(m[6]?-1:1)*autoGms(m[7],m[8],m[9]),
      lonTxt:`${m[2]}${m[3]}°${m[4]}'${m[5]}"`,latTxt:`${m[6]}${m[7]}°${m[8]}'${m[9]}"`};
    pos.push({i:m.index,fim:AUTO_VX.lastIndex,v})}
  if(!pos.length&&!r.tabela){r.avisos.push("Não encontrei vértices no texto. Copie o memorial inteiro, do título até a última coordenada.");return r}
  // segmentos: entre um vértice e o próximo vem "azimute e distância até o"; a confrontação muda em "segue confrontando com"
  let conf="";
  for(let k=0;!r.tabela&&k<pos.length;k++){const p=pos[k];
    const antes=s.slice(k?pos[k-1].fim:0,p.i);
    const cm=antes.match(/confrontando\s+com\s+(?:a\s+|o\s+)?(.+?)(?:,\s*com os seguintes azimutes|\s*com os seguintes azimutes|$)/i);
    if(cm)conf=autoConf(cm[1]);
    // o último "azimute e distância até o" antes do vértice (no meio pode haver cabeçalho de página)
    const sms=[...antes.matchAll(/(\d{1,3})°(\d{1,2})'\s*e\s*([\d.,]+)\s*m\s*até\s*o\b/gi)],sm=sms[sms.length-1];
    if(k===0){r.inicio=p.v.id}
    if(k>0&&sm){r.segs.push({de:pos[k-1].v.id,ate:p.v.id,az:`${sm[1]}°${sm[2].padStart(2,"0")}'`,d:parseFloat(sm[3].replace(/\./g,"").replace(",",".")),conf})}
    if(!r.vertices.some(x=>x.id===p.v.id))r.vertices.push(p.v)}
  // fechamento: último segmento volta ao vértice inicial ("até o vértice X, ponto inicial")
  const fimTxt=r.tabela?"":s.slice(pos[pos.length-1].fim);
  const fm=fimTxt.match(/(\d{1,3})°(\d{1,2})'\s*e\s*([\d.,]+)\s*m\s*até\s*o\s*vértice\s+([A-Z0-9]{2,6}-[A-Z]-\d{2,6})/i);
  if(fm&&fm[4]===r.inicio)r.segs.push({de:pos[pos.length-1].v.id,ate:fm[4],az:`${fm[1]}°${fm[2].padStart(2,"0")}'`,d:parseFloat(fm[3].replace(",",".")),conf});
  // grupos de segmentos seguidos com o mesmo confrontante
  r.segs.forEach(g=>{const u=r.grupos[r.grupos.length-1];
    if(u&&u.conf===g.conf){u.ate=g.ate;u.n++;u.total+=g.d;u.segs.push(g)}else r.grupos.push({conf:g.conf,de:g.de,ate:g.ate,n:1,total:g.d,segs:[g]})});
  // conferências: segmentos lidos, perímetro e área pelas coordenadas
  const n=r.vertices.length,soma=r.segs.reduce((a,g)=>a+g.d,0);r.somaSegs=soma;r.completo=r.segs.length===n;
  if(!r.completo)r.avisos.push(`Li ${r.segs.length} segmentos para ${n} vértices: confira se o texto foi copiado inteiro. Os comprimentos por confrontante ficam de fora.`);
  else if(r.perimetro&&Math.abs(soma-r.perimetro)>0.5)r.avisos.push(`A soma das distâncias (${autoNum(soma,2)} m) difere do perímetro declarado (${autoNum(r.perimetro,2)} m).`);
  autoFalta(r);
  if(n>=3){const lat0=r.vertices.reduce((a,v)=>a+v.lat,0)/n*Math.PI/180,a=6378137,e2=.00669438,sn=Math.sin(lat0);
    const M=a*(1-e2)/Math.pow(1-e2*sn*sn,1.5),N=a/Math.sqrt(1-e2*sn*sn);
    const X=r.vertices.map(v=>v.lon*Math.PI/180*N*Math.cos(lat0)),Y=r.vertices.map(v=>v.lat*Math.PI/180*M);let A=0;
    for(let i=0;i<n;i++){const j=(i+1)%n;A+=X[i]*Y[j]-X[j]*Y[i]}
    r.areaCalc=Math.abs(A)/2/1e4;
    if(r.area&&Math.abs(r.areaCalc-r.area)/r.area>0.01)r.avisos.push(`A área pelas coordenadas (${autoNum(r.areaCalc,4)} ha) difere mais de 1% da declarada (${autoNum(r.area,4)} ha).`)}
  return r}
// "FAZENDA X, cadastrado no INCRA..., Matrícula nº 474, ..., de propriedade de FULANO" -> "Fazenda X (matrícula nº 474)"
function autoConf(t){t=String(t).replace(/\s*,\s*$/,"").trim();const mt=t.match(/Matr[íi]cula\s*n?[º°]?\s*([\d.]+)/i);
  let nome=t.split(/,\s*(?:cadastrad|matr[íi]cula|CNS|de propriedade|CPF|CNPJ|c[óo]digo)/i)[0].trim();
  nome=autoNome(nome);if(/^(margem|fazenda|ch[áa]cara|gleba|estrada|rodovia|[áa]rea|faixa|rua|avenida|propriedade)\b/i.test(nome))nome="a "+nome;
  else if(/^(s[íi]tio|lote|im[óo]vel|c[óo]rrego|rio|ribeir[ãa]o|loteamento|remanescente)\b/i.test(nome))nome="o "+nome;
  return mt?`${nome} (matrícula nº ${mt[1]})`:nome}
function autoNum(x,c){return Number(x).toLocaleString("pt-BR",{minimumFractionDigits:c,maximumFractionDigits:c})}
function autoVx(r,id){return r.vertices.find(v=>v.id===id)}
function autoCoord(r,id){const v=autoVx(r,id);return v?`${id} (long. ${v.lonTxt}, lat. ${v.latTxt})`:id}
// "FAZENDA SOLAR DAS LAJES, cadastrado..." -> "Fazenda Solar das Lajes, cadastrado..."; siglas ficam.
const AUTO_SIGLA=/^(INCRA|SNCR|CNS|CPF|CNPJ|SIGEF|CRI|RGI|ME|EPP|LTDA|S\/A|SA|II|III|IV|GO|BR)$/;
function autoNome(t){return String(t||"").replace(/[A-ZÀ-Ú][A-ZÀ-Ú'\-]+/g,(w,i)=>{
  if(AUTO_SIGLA.test(w))return w;const lw=w.toLowerCase();
  if(w.length<=2&&!/^(da|de|do|e)$/.test(lw))return w; // MP, SP: sigla curta fica
  if(i>0&&/^(da|das|de|do|dos|e)$/.test(lw))return lw;return lw.charAt(0).toUpperCase()+lw.slice(1)})}
// Linhas divisórias do quinhão descrito no memorial, por confrontante.
function autoLinhas(r){
  if(!r.grupos.length)return"";
  const ps=[];
  r.grupos.forEach((g,i)=>{const fim=g.ate===r.inicio?`até o vértice ${g.ate}, ponto inicial`:`até o vértice ${g.ate}`;
    const ext=r.completo?`, em ${autoNum(g.total,2)} m,`:"";
    ps.push(i?`Daí, confronta com ${g.conf}${ext} ${fim}.`:`Começa no vértice ${autoCoord(r,r.inicio)} e confronta com ${g.conf}${ext} ${fim}.`)});
  return ps.join(" ").replace(/ ,/g,",")}

/* ---------- datas ---------- */
function autoAbertura(d){const dia=d.getDate(),m=OFI_MES[d.getMonth()],a=d.getFullYear();
  return dia===1?`No primeiro dia de ${m} de ${a}`:`Aos ${ofiExtenso(dia)} dias de ${m} de ${a}`}
function autoDataCurta(d){return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+d.getFullYear()}

/* ---------- montagem do auto e das folhas ---------- */
// Art. 597, § 1º, do CPC: o auto vai "acompanhado de uma folha de pagamento para cada
// condômino". São documentos distintos, e cada folha segue sozinha ao registro do seu
// quinhão, então cada um sai em PDF próprio, com cabeçalho e assinaturas.
// c: config da serventia; p: processo; a: dados do auto
// a = {data:Date, imovel, matricula, areaTotal, divisas, divisasRef, classif, base, obs, anexos,
//      divisa:{texto}|{memo:r, grupo:i}, perito:{nome,cargo}|null, dispensaMov, quem:{nome,cargo},
//      folhas:[{rotulo, quinhoeiros:[...], denominacao, area, perimetro, referencia, baseTec, linhas, benf, serv}]}
function autoDocs(c,p,a){
  const d=a.data||new Date(),dc=autoDataCurta(d),cab={comarca:c.comarca,vara:c.vara,end:c.end,contato:c.contato};
  const out=[{nome:a.arquivo||autoNomeArquivo(p.autos),spec:autoSpecAuto(cab,c,p,a,d,dc)}];
  a.folhas.forEach((f,i)=>out.push({nome:autoNomeFolha(p.autos,i+1,f),spec:autoSpecFolha(cab,c,p,a,f,i+1,dc)}));
  return out}
// Tudo num arquivo só: o auto e as folhas, cada documento em página nova e inteiro (cabeçalho,
// quadro e "Assinado eletronicamente" no fim), para inserir uma vez e o juiz assinar uma vez.
function autoJunto(c,p,a){const docs=autoDocs(c,p,a),sp=docs[0].spec,n=docs.length-1;
  return {nome:(a.arquivo?String(a.arquivo).replace(/\.pdf$/i,"")+" - com folhas":["Auto de divisao e folhas de pagamento",ofiAutosCurto(p.autos)].filter(Boolean).join(" - "))+".pdf",
    specs:docs.map(d=>d.spec),
    meta:{cab:sp.cab,autos:p.autos,numeroRef:"Auto de divisão e folhas de pagamento",sub:`Auto de divisão e ${n} ${n===1?"folha":"folhas"} de pagamento (art. 597 do CPC)`,
      meta:{tipo:"Auto de divisão e folhas de pagamento",serventia:p.serventia,classe:p.classe,mov:p.mov}}}}
// o campo pode vir digitado como "226", "mov. 226" ou "Mov 226": sai sempre um "mov." só
function autoMov(v){return String(v||"").trim().replace(/^mov\.?\s*/i,"")}
function autoSemPerito(a){return !a.perito||!String(a.perito.nome||"").trim()}
function autoAssin(p,a){
  const L=[{nome:p.magNome,cargo:p.magCargo||"Juiz de Direito",obs:"Assinado eletronicamente"}];
  if(!autoSemPerito(a))L.push({nome:a.perito.nome,cargo:a.perito.cargo||"Perito",obs:"Assinado eletronicamente"});
  return {t:"assin",pessoas:L}}
// o texto colado vem com quebras no meio da qualificação: só começa outro quinhoeiro
// a linha que vem depois de um ponto final ou de um CPF/CNPJ
function autoQuinhoeiros(v){
  const out=[];ofiLista(v).forEach(l=>{const p=out[out.length-1];
    if(!p||/\.\s*$/.test(p)||/\d{3}\.\d{3}\.\d{3}-\d{2}\s*$|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\s*$/.test(p))out.push(l);
    else out[out.length-1]=p+" "+l});
  return out}
function autoQuem(a){const q=a.quem||{};return [q.nome,q.cargo].filter(Boolean).join(", ")}
function autoSpecAuto(cab,c,p,a,d,dc){
  const vara=String(c.vara||"").split(" - ")[0].trim()||"Secretaria";
  const local=`na Secretaria da ${vara}${c.comarca?" da "+c.comarca:""}`,B=[];
  B.push({t:"quadro",linhas:[["AUTOS",p.autos,1],["SERVENTIA",p.serventia],["CLASSE",p.classe],["POLO ATIVO",ofiLista(p.ativo)],["POLO PASSIVO",ofiLista(p.passivo)],["IMÓVEL",a.imovel]]});
  B.push({t:"par",texto:`${autoAbertura(d)}, ${local}, ${autoQuem(a)?autoQuem(a)+", ":""}em cumprimento à decisão de mov. ${autoMov(p.mov)} e nos termos do art. 597, §§ 1º, 3º e 4º, do Código de Processo Civil (CPC), lavra o auto de divisão do imóvel acima.${a.base?" "+a.base.trim().replace(/\.?$/,"."):""}`});
  B.push({t:"secao",texto:"I. Confinações e extensão do imóvel"});
  B.push({t:"par",texto:`O imóvel tem ${a.areaTotal} ha${a.matricula?" e é descrito na matrícula "+a.matricula:" e é descrito no título"} pelas seguintes divisas: "${String(a.divisas).trim().replace(/^"|"$/g,"")}"${a.divisasRef?" ("+a.divisasRef.trim()+")":""}.`});
  B.push({t:"secao",texto:"II. Classificação e avaliação das terras"});
  String(a.classif).split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean).forEach(x=>B.push({t:"par",texto:x}));
  B.push({t:"secao",texto:"III. Quinhões"});
  const lin=a.folhas.map((f,i)=>[`FOLHA Nº ${i+1}`,`${f.area} ha · ${autoQuinhoeiros(f.quinhoeiros).map(q=>q.split(",")[0].trim()).join("; ")}`]);
  if(String(a.obs||"").trim())lin.push(["OBSERVAÇÃO",a.obs.trim()]);
  B.push({t:"quadro",linhas:lin});
  B.push({t:"secao",texto:"IV. Linha divisória entre os quinhões"});
  autoDivisaBlocos(a).forEach(x=>B.push(x));
  const anexos=String(a.anexos||"").trim();
  B.push({t:"par",texto:`Acompanham este auto ${a.folhas.length===1?"a folha de pagamento do quinhão":a.folhas.length+" folhas de pagamento, uma para cada quinhão"}${anexos?", e integram-no "+anexos.replace(/\.$/,""):""}.`+
    (autoSemPerito(a)?` Como não houve perito nomeado, em razão da dispensa da prova pericial${autoMov(a.dispensaMov)?" (mov. "+autoMov(a.dispensaMov)+")":""}, o auto vai assinado pelo juiz.`:"")});
  B.push(autoAssin(p,a));
  return {cab,titulo:"AUTO DE DIVISÃO",sub:"Art. 597 do Código de Processo Civil",semData:true,
    numeroRef:"Auto de divisão",meta:{tipo:"Auto de divisão",serventia:p.serventia,classe:p.classe,mov:p.mov},autos:p.autos,cidade:c.cidade,data:dc,blocos:B}}
function autoDivisaBlocos(a){
  const dv=a.divisa||{},B=[];
  if(dv.memo&&dv.memo.grupos[dv.grupo]){const r=dv.memo,g=r.grupos[dv.grupo];
    B.push({t:"par",texto:`Do vértice ${autoCoord(r,g.de)}, segue pelos azimutes e distâncias abaixo até o vértice ${autoCoord(r,g.ate)}, somando ${autoNum(g.total,2)} m.`});
    const rows=g.segs.map(x=>[`ATÉ ${x.ate}`,`azimute ${x.az}  ·  ${autoNum(x.d,2)} m`]);
    for(let i=0;i<rows.length;i+=30)B.push({t:"quadro",linhas:rows.slice(i,i+30)})}
  else String(dv.texto||"").split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean).forEach(x=>B.push({t:"par",texto:x}));
  return B}
function autoSpecFolha(cab,c,p,a,f,k,dc){
  const q=autoQuinhoeiros(f.quinhoeiros),B=[];
  B.push({t:"quadro",linhas:[["AUTOS",p.autos,1],["IMÓVEL DIVIDENDO",a.imovel],
    [q.length>1?"QUINHOEIROS":"QUINHOEIRO",q,1],["DENOMINAÇÃO",f.denominacao],
    ["ÁREA",f.area?f.area+" ha"+(f.perimetro?" · perímetro de "+f.perimetro+" m":""):""],
    ["REFERÊNCIA",f.referencia],["BASE TÉCNICA",f.baseTec]]});
  String(f.linhas||"").split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean).forEach((x,i)=>B.push({t:"destaque",rotulo:i?"":"Linhas divisórias",texto:x}));
  B.push({t:"rotulo",k:"Benfeitorias e culturas:",v:(String(f.benf||"").trim()||"nenhuma foi indicada nos autos.").replace(/\.?$/,"."),sz:10});
  B.push({t:"rotulo",k:"Servidões instituídas:",v:(String(f.serv||"").trim()||"nenhuma.").replace(/\.?$/,"."),sz:10});
  if(autoQuem(a))B.push({t:"rotulo",k:"Lavrada por:",v:autoQuem(a)+".",sz:10});
  B.push(autoAssin(p,a));
  return {cab,titulo:"FOLHA DE PAGAMENTO Nº "+k,sub:[f.rotulo,`integra o auto de divisão lavrado em ${dc} nos autos acima`].filter(Boolean).join(" · "),
    semData:true,meta:{tipo:"Folha de pagamento",serventia:p.serventia,classe:p.classe,mov:p.mov},numeroRef:"Folha de pagamento nº "+k,autos:p.autos,cidade:c.cidade,data:dc,blocos:B}}
function autoNomeArquivo(autos){const a=ofiAutosCurto(autos);return["Auto de divisao",a].filter(Boolean).join(" - ")+".pdf"}
function autoNomeFolha(autos,k,f){
  const q=ofiLista(f.quinhoeiros)[0]||"",nome=ofiSemAcento(q.split(",")[0]).replace(/[^A-Za-z0-9 .\-]/g,"").trim().slice(0,40).trim();
  return["Folha de pagamento "+k,nome,ofiAutosCurto(autos)].filter(Boolean).join(" - ")+".pdf"}

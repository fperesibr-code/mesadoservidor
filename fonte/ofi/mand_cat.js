// Mandados no padrão "Simples e Fácil" do TJGO (faixa azul, ordem judicial em destaque, "Importante" e
// "Dúvidas"), refeitos a partir dos 84 modelos de 1º grau. Mesmo visual em PDF (sfPags) e no HTML para o
// editor do Projudi (sfHtml). Sem QR Code nem link do processo: fora do Projudi as variáveis não se preenchem.
// Texto neutro (sem "(a)"); Juiz ou Juíza conforme a assinatura da decisão colada.

const SF_IC={}; // nada de JPEG no PDF: os ícones do PDF são desenhados em vetor (sfIcone)
// ícones próprios, no estilo do modelo (documento, alerta, interrogação, exclamação), redesenhados nítidos em 14/12/2026:
// o original era JPEG de 18 px esticado. No HTML, PNG já no tamanho em que aparece (o editor do Projudi mostra o tamanho natural).
const SF_ICH={"doc":{"w":18,"h":18,"b64":"iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAAABmJLR0QA/wD/AP+gvaeTAAABlElEQVQ4jZXUP2vqYBQG8OecW0vgIuSCLgVRhAzilMSQxcHlrheEm6WFiu7iWunm5Ce4W3Bqh5v9Dk7d/QBO3l15cYpbfU+XpjTtm6LPlLwn55ec/CO8xnXdK2a+J6ILGEJEP7TW35vN5q8kSY6f6tmG7/vXAB6q1eozM8vHAw+HA6dp+o2ZHxuNxq0JAwB4nnfj+75st1sxJY5jCYJAOp2ODoLgb6/Xy105G9WCEBFGoxGJyO80Tf+12+3LsyHLsnA8HhHHMUSEROSnZVl3Wd14Y02Jogiu6wIA9vs9JpMJROT/2VCpVEKr1QIA7Ha7bPntoRihzWaDJEmgtc6tMzOiKEK5XP7UY4SUUliv10ZIKXU6FIYhwjA0lYD8aF9Dq9UKi8XCiAyHQ9Tr9dMg27ZRq9Ugkn/BiQi2bRtPYIQcx8F0OjU24JzRlssl5vN5bq3b7WI2mxXiRsjzPIzH49xojuMUIoVQpVJBv9//srEQIiIBgMFgYPyNvI/WmgBcZD05SGv9xMx/lFKnfjbPWuunbOcFoKuhDuj/GEQAAAAASUVORK5CYII="},"alerta":{"w":18,"h":18,"b64":"iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAAABmJLR0QA/wD/AP+gvaeTAAABlklEQVQ4jaWST0tUURiHn/fcuTrOjBYoBeIwBIKMH0CwT9Di1kZo2bgfKIII2gktChwXbmrt1o1/xqml275By2gjiJCg994huPf+Wqg11Z0/6g8OHN7z8rzPORwYkm6HWrdDbVifDTrUNl40wVeAcpe6PSXt1+sGgeISDYx5jPm4RONGRjqkGEZ8M3EPwyROKvDAHhNfyygKec4FxAFmxnTkaF7L6HSHu77Pd8HUh4MKAM0gxCBMCtTuPOLHSEb+GG/MKEmwuT/J5v4kmUBQ9BJej3S1aI9ZxAuJggS9CygAL+NdqkNB8nh7+S75MSzzWBsIOvvMgsQqwu8LEj7G6vknFvuCXMa6s/6f7reUkZLxLhcUt1lCBOKPjedgbiZlbibF6xkp4Rs8OTvg4VWtcLXJjBaQ9tYAPjZP860g8aAFFzADiDoEEu1/m89jY/nVfQC+bBxTmVAeMCgHdJzWcMp4f2nzV4pjol5NqFcTxv3/IRipoKVtPAvbPMPYyvUfNaLhBCu3ggCCFdMhxZ8Rs7cBjZc5+gXkpYV53VGTEwAAAABJRU5ErkJggg=="},"ajuda":{"w":18,"h":18,"b64":"iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAAABmJLR0QA/wD/AP+gvaeTAAABiElEQVQ4ja2TPWsUURSGn3NnAoEUYquCLNmd3W2S7Ir56GOVMvEXpApYCIpa20kaC8HOP6BFChtBSBMlhMTNJGhmdgIpUwsK8WPva+GurPsxWULe6tzz8Zxz7+HCJcmGBZJ6eQrv7zu4LfDAtm8FL6qHyeHIoKRWXDXZS2CsJ/RT0lolPn51LiidjmYxfQBCxJkZb70wgyWMceC3zC1UGulud50bMOMDIAS+KXBz0X52txJnKzibB74DodF62FvWD0KzAILXlU/pQcdbbjRj4A2AZAsjgPj6dzD72NfCOGu/R9AbC/swgS3yi2p00NzqdqfT0XWk5TZor7ds6Po7+lIr3HQK7zlsVegqgJndiRrN9/kTdSmpla+Z/GdgQqhzv6fR/v+Qc0HW0iSOifZp08s/q8bZu0G5uSCMH/9s8aQaH+/k5g+TwCUzpfVkprSuwRsebSIDn8qed+y83NwuR/XJW5hOMJ1kU8X6hUEmK7Q/7pgCK1wYdHrlxobgscGjUjHbyMu9NP0BkZp8UGEfUxYAAAAASUVORK5CYII="},"exc":{"w":18,"h":18,"b64":"iVBORw0KGgoAAAANSUhEUgAAABIAAAASCAYAAABWzo5XAAAABmJLR0QA/wD/AP+gvaeTAAAAnklEQVQ4je2QsQnDMBBF3xmCG4OXkN3KlSfIDlkjWSYTZAqTIdLaatzaI6Q4pRGkcWQkSBPyqwf3eXwOduKMKZ0x5V6viB1H2/ZayaKVLKNt+2wRhZ6AGqgDZ4pUDpucLErIX/SDIv/c5kSRiNyAFVgDf+5G94C4rjkCNA93F/BZiybbXjwMHobJmnOsG/+RqH0zXbZIVK7ADMyBv58X07soBvyhqwsAAAAASUVORK5CYII="}};
const SF_AZUL=[207,226,243],SF_AZUL_H="#cfe2f3",SF_AZF=[159,197,232],SF_AZF_H="#9fc5e8",SF_AZC=[237,244,251],SF_AZC_H="#edf4fb",SF_AMAR=[255,242,204],SF_AMAR_H="#fff2cc"; // sem ícones: só cor de fundo e negrito, que o editor do Projudi mantém

/* ---------- formatação ---------- */
function sfComarca(c){return String(c.comarca||"").replace(/^\s*comarca\s+de\s+/i,"").trim()}
function sfFem(P){return /ju[íi]za|substituta/i.test(P.magCargo||"")}
const SF_SEM=["domingo","segunda-feira","terça-feira","quarta-feira","quinta-feira","sexta-feira","sábado"];
function sfData(v){const m=String(v||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return String(v||"").trim();
  const d=new Date(+m[1],+m[2]-1,+m[3]);return `${m[3]}/${m[2]}/${m[1]} (${SF_SEM[d.getDay()]})`}
function sfHora(v){const s=String(v||"").trim().toLowerCase().replace(/\s/g,"");const m=s.match(/^(\d{1,2})(?:[:h.](\d{2})?)?(?:min)?$/);
  if(!m)return String(v||"").trim();const h=String(+m[1]),mm=m[2]&&m[2]!=="00"?m[2]:"";return h+"h"+mm}
function sfAud(d){return [sfData(d.audData),d.audHora?"às "+sfHora(d.audHora):""].filter(Boolean).join(", ")}
function sfTit(t){return String(t||"").replace(/:\s*$/,"").toUpperCase()}
function sfFrase(t){t=String(t||"");return t.charAt(0)+t.slice(1).toLowerCase()}
function sfSemPonto(s){return String(s||"").trim().replace(/[\s.;]+$/,"")}
// "15 dias úteis" -> "15 (quinze) dias úteis"
function sfPrazo(v){const s=String(v||"").trim(),m=s.match(/^(\d{1,3})\s*(.*)$/);
  if(!m)return s;const n=+m[1],r=m[2]||(n===1?"dia":"dias");return `${n} (${ofiExtenso(n)}) ${r}`.trim()}
// valor em reais, com o extenso: "R$ 1.234,56 (mil duzentos e trinta e quatro reais e cinquenta e seis centavos)"
function sfNum(v){let s=String(v||"").replace(/[^\d,.]/g,"");if(!s)return NaN;
  if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");else if(/\.\d{3}(\.|$)/.test(s))s=s.replace(/\./g,"");return +s}
function sfExtInt(n){if(n===0)return"zero";const G=[["",""],["mil","mil"],["milhão","milhões"],["bilhão","bilhões"]];
  const gr=[];let x=n;while(x>0){gr.push(x%1000);x=Math.floor(x/1000)}
  const p=[];for(let i=gr.length-1;i>=0;i--){const g=gr[i];if(!g)continue;
    let t=i===1&&g===1?"mil":ofiExtenso(g)+(i?" "+(g===1?G[i][0]:G[i][1]):"");p.push({t,g,i})}
  // "e" só antes do último grupo, quando ele é menor que cem ou centena redonda (mil e duzentos; um milhão e quinhentos mil)
  return p.map((x,k)=>k&&k===p.length-1&&(x.g<100||x.g%100===0)?"e "+x.t:x.t).join(" ")}
function sfReais(v){const n=sfNum(v);if(!(n>=0))return String(v||"").trim();
  const r=Math.floor(n+1e-9),c=Math.round((n-r)*100);
  const fmt=n.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
  const re=r?sfExtInt(r)+(r>=1e6&&r%1e6===0?" de reais":r===1?" real":" reais"):"";
  const ce=c?sfExtInt(c)+(c===1?" centavo":" centavos"):"";
  return `R$ ${fmt} (${[re,ce].filter(Boolean).join(" e ")||"zero real"})`}

/* ---------- textos comuns ---------- */
const SF_OAB="procure a Subseção ou a Delegacia da Ordem dos Advogados do Brasil (OAB) no seu município para a indicação de advogado dativo, pago pelo Estado";
const SF_T={
  advDef:`Para se defender, você precisa de advogado. Se não puder pagar, ${SF_OAB}.`,
  advMan:`Para se manifestar no processo, você precisa de advogado. Se não puder pagar, ${SF_OAB}.`,
  advOri:`Se precisar de orientação jurídica, procure advogado. Se não puder pagar, ${SF_OAB}.`,
  jecAdv:a=>`Nas causas de até 20 (vinte) salários mínimos, você pode ${a||"se defender"} sem advogado. Acima desse valor, é preciso advogado. Se quiser advogado e não puder pagar, ${SF_OAB}.`,
  revel:"Se não apresentar defesa no prazo, a Justiça pode considerar verdadeiro o que a outra parte disse, e o processo continua mesmo sem a sua participação.",
  acordoV:"Se quiser fazer um acordo, converse com seu advogado ou procure a Vara.",
  acordoJ:"Se quiser fazer um acordo, converse com seu advogado ou procure o Juizado.",
  hcCit:"Se houver suspeita de que você se esconde para não receber a citação, ela poderá ser feita com hora marcada (citação por hora certa). Nesse caso, se não houver defesa, será nomeado curador especial, e o processo seguirá normalmente, com risco de condenação.",
  hcInt:"Se houver suspeita de que você se esconde para não receber a intimação, ela poderá ser feita com hora marcada (intimação por hora certa), e o processo seguirá normalmente.",
  horario:"Os mandados judiciais podem ser cumpridos a qualquer hora e em qualquer dia da semana, inclusive fora do horário das 6h às 20h, conforme a lei permite.",
  forca:"Se necessário, o cumprimento deste mandado pode incluir arrombamento e apoio policial, com registro por escrito do que aconteceu.",
  policia:"Se necessário, o cumprimento deste mandado pode contar com apoio policial e ocorrer em horário especial.",
  duvV:"Se tiver dúvidas ou precisar apresentar alguma justificativa, fale com seu advogado ou procure a Vara.",
  duvJ:"Se tiver dúvidas ou precisar apresentar alguma justificativa, fale com seu advogado ou procure o Juizado.",
  juntada:"contado da juntada deste mandado ao processo",
  receb:"contado do dia útil seguinte ao recebimento deste mandado",
  cap:"Quer falar com o cartório judicial onde está o processo? Mande um WhatsApp para a Central de Atendimento ao 1º Grau do TJGO (CAP): (62) 3018-6000.",
  d100:"“É um dever de todos, sem exceção, proteger crianças e adolescentes contra a violência infantil”. Canal de comunicação para proteção de crianças e adolescentes - Disque 100 (Art. 2º, Recomendação CNJ nº 111/2021).",
  fecho:"Documento datado e assinado eletronicamente, conforme certificação digital."};

// troca {campo} pelo valor do formulário; {aud} vira data e hora da audiência; {valor:k} vira reais com extenso
// o que é próprio do caso (nome, data, valor, prazo) sai em negrito, para ser achado sem ler o texto todo
function sfTok(s,d){s=String(s).replace(/\{(\w+)(?::(\w+))?\}/g,(_,k,a,pos,tudo)=>{
    const v=String(k==="aud"?sfAud(d):k==="valor"?sfReais(d[a]):k==="prazo"?sfPrazo(d[a]):sfSemPonto(d[k])||"[...]").replace(/\*\*/g,"");
    return !v||(tudo.slice(0,pos).split("**").length%2)===0?v:`**${v}**`});
  // prazo escrito no texto: "prazo de 15 (quinze) dias úteis"
  return s.split("**").map((t,i)=>i%2?t:t.replace(/(prazo (?:para cumprir é )?de )(\d{1,3} \([^)]+\) dias?(?: úteis| corridos)?)/g,"$1**$2**")).join("**")}

/* ---------- quadro de destaque ----------
   O que o mandado tem de próprio (bem, imóvel, liminar, providência, audiência) sai num quadro logo abaixo da
   ordem, e o texto corrido só remete a ele. Veículo é separado em placa, chassi, ano, cor e Renavam. */
const SF_DQ={bem:1,imovel:1,dilig:1,liminar:{tit:"O que a liminar determina",pz:"prazoLim"},prov:{tit:"O que você deve fazer",pz:"prazo"},pessoa:{tit:"Pessoa a ser buscada",mais:["entregar","Entregar a"]}};
// lê o veículo do texto livre. Só separa quando há placa ou chassi, e um só de cada; o que não for
// reconhecido fica na primeira linha, para nada se perder
function sfVeiculo(t){t=String(t||"").replace(/\s+/g," ").trim();const L="(?:[,;.]?\\s*(?:\\be\\b|\\bcom\\b|\\bde\\b|\\bda\\b|\\bna\\b|\\bsob\\b|\\bo\\b|\\ba\\b)?\\s*)*",N="\\s*(?:n\\.?[ºo°]?|n[uú]mero)?\\s*[:\\-]?\\s*";
  const D=[["Placa",L+"\\bplacas?"+N+"([A-Z]{3}[- ]?\\d[A-Z0-9]\\d{2})\\b(?:\\s*[\\/-]\\s*(?:GO|[A-Z]{2})\\b)?"],["Chassi",L+"\\bchassis?"+N+"([A-HJ-NPR-Z0-9]{17})\\b"],
    ["Renavam",L+"\\b(?:c[oó]d(?:igo)?\\.?\\s*)?renavam"+N+"(\\d[\\d.\\-]{6,13}\\d)"],
    ["Ano/modelo",L+"\\bano(?:\\s*(?:\\/|de|e)?\\s*(?:fabrica[çc][ãa]o|modelo|fab\\.?|mod\\.?))*"+N+"(\\d{4}(?:\\s*\\/\\s*\\d{2,4})?)(?!\\d)"],
    ["Cor",L+"\\bcor(?:\\s+predominante)?\\s*:?\\s+([a-zà-ú]+(?:[ -](?:met[áa]lic[ao]|escur[ao]|clar[ao]|s[óo]lid[ao]|perolizad[ao]|fosc[ao]))?)(?![a-zà-ú])"]];
  let r=t;const o={};
  for(const [k,re] of D){const x=new RegExp(re,"gi"),m=[...t.matchAll(x)];if(m.length>1)return null;if(!m.length)continue;
    const q=r.match(new RegExp(re,"i"));if(!q)continue;o[k]=q[1].trim();
    const uf=k==="Placa"&&q[0].match(/[\/-]\s*([A-Z]{2})$/);if(uf&&!o[k].endsWith(uf[1]))o[k]+="/"+uf[1];
    r=r.slice(0,q.index)+", "+r.slice(q.index+q[0].length)}
  if(!o.Placa&&!o.Chassi)return null;
  r=r.replace(/(?:\s*[,;]\s*)+/g,", ").replace(/\s+([.,;])/g,"$1").replace(/^[\s,;.]+|[\s,;.]+$/g,"").replace(/,\s*(?:e|de|com)\s*(?=,|$)/gi,"").trim();
  if(o["Ano/modelo"]&&!/\//.test(o["Ano/modelo"])){o.Ano=o["Ano/modelo"];delete o["Ano/modelo"]}
  return Object.assign({desc:r.charAt(0).toUpperCase()+r.slice(1)},o)}
function sfDestaques(def,d){const S=def.sf,o=[];
  (def.campos||[]).forEach(f=>{const q=SF_DQ[f.k];if(!q||!String(d[f.k]||"").trim())return;
    const v=expParas(d[f.k]).map(x=>x.trim()).filter(Boolean),b={tit:q.tit||f.r,grade:[],txt:[]};
    const ve=f.k==="bem"&&v.length===1?sfVeiculo(v[0]):null;
    if(ve){if(ve.desc)b.grade.push([["Veículo",ve.desc]]);
      const c=["Placa","Cor","Ano/modelo","Ano","Renavam"].filter(k=>ve[k]).map(k=>[k,ve[k]]);for(let i=0;i<c.length;i+=2)b.grade.push(c.slice(i,i+2));
      if(ve.Chassi)b.grade.push([["Chassi",ve.Chassi]])}
    else if(f.k==="pessoa")b.grade.push([["Nome",v.join(" ")]]);
    else b.txt=v.map(x=>{x=x.charAt(0).toUpperCase()+x.slice(1);return expPonto(x)});
    if(q.pz&&String(d[q.pz]||"").trim())b.grade.push([["Prazo",sfPrazo(sfSemPonto(d[q.pz]))]]);
    if(q.mais&&String(d[q.mais[0]]||"").trim())b.grade.push([[q.mais[1],sfSemPonto(d[q.mais[0]])]]);
    o.push(b)});
  if(S.aud&&(d.audData||d.audHora)){const loc=sfSemPonto(d.audLocal),g=[[["Data",sfData(d.audData)],["Horário",sfHora(d.audHora)]].filter(x=>x[1])];
    const modo=S.presencial?"Presencial":(d.audModo||"Presencial");g.push([["Forma",modo]]);
    if(loc&&!/https?:|www\.|\.\w{2,3}\//i.test(loc))g.push([["Local",loc]]);
    o.push({tit:S.audRot||"Audiência",grade:g,txt:[]})}
  return o}
// com o quadro, o item não repete a descrição: "o seguinte bem: {bem}" vira "o bem descrito no quadro acima"
function sfRemete(s,d){const tem=k=>String(d[k]||"").trim();
  return String(s).replace(/\{(bem|imovel|dilig|liminar|prov)\}/,(m,k)=>tem(k)?"\u0001":m).replace(/^([\s\S]*)\u0001([\s\S]*)$/,(_,a,z)=>{
    a=a.replace(/seguinte bem de sua propriedade/,"bem de sua propriedade descrito no quadro acima").replace(/seguinte (bem|imóvel)/,"$1 descrito no quadro acima")
      .replace(/seguinte (situação|tarefa)/,"$1 descrita no quadro acima").replace(/cumprido o seguinte: $/,"cumprido o que consta no quadro acima")
      .replace(/medida liminar com a seguinte determinação: $/,"medida liminar descrita no quadro acima").replace(/você deve $/,"você deve cumprir o que consta no quadro acima").replace(/:\s*$/,"");
    return a+z})}

// outros destinatários do mesmo mandado (além do primeiro, que fica nos campos dest*); em branco, não contam
function sfMais(d){return (d.destMais||[]).filter(x=>["nome","cpf","end","tel"].some(k=>String(x[k]||"").trim()))}
function sfMaisFaltam(d){const f=[];(d.destMais||[]).forEach((x,i)=>{if(!sfMais({destMais:[x]}).length)return;
  if(!String(x.nome||"").trim())f.push("nome do destinatário "+(i+2));if(!String(x.end||"").trim())f.push("endereço do destinatário "+(i+2))});return f}

/* ---------- o documento ---------- */
// def.sf: {ordem, itens, secoes, polos, aud, ...}; itens e seções aceitam texto, função (d,c,P) ou null (omite)
function sfSpec(def,c,P,d,data){
  const S=def.sf,ev=x=>typeof x==="function"?x(d,c,P):x,lista=L=>(L||[]).map(ev).flat().filter(Boolean).map(x=>sfTok(sfRemete(x,d),d));
  const pol=S.polos||["Parte autora","Parte ré"],nm=v=>ofiLista(v).join("; ");
  const linhas=[["Mandado",String(d.numMand||"").trim(),String(d.numMand||"").trim()||"${mandadoCentral.numeroMandadoExpedido}"],
    ["Processo",P.autos],["Classe",P.classe],[sfFem(P)?"Juíza":"Juiz",P.magNome],[pol[0],nm(P.ativo)],[pol[1],nm(P.passivo)]];
  if(!S.semValor)linhas.push(["Valor da causa",d.valor?"R$ "+String(d.valor).replace(/^R\$\s*/,""):""]);
  const mais=sfMais(d),dests=[{nome:d.destNome,cpf:d.destCpf,end:d.destEnd,tel:d.destTel},...mais].map((x,i)=>
    [["Destinatário"+(mais.length?" "+(i+1):""),x.nome,1],["CPF/CNPJ",x.cpf],["Endereço",x.end,1],["Contato",x.tel]]);
  const secoes=[{ic:"alerta",tit:"Importante:",itens:lista(S.itens)}];
  if(S.aud&&!S.semOrient){const o=sfOrient(d,S);if(o.length)secoes.push({ic:"",tit:S.orientTit||"Orientações para participar da audiência:",itens:o.map(x=>sfTok(x,d))})}
  (S.secoes||[]).map(ev).filter(Boolean).forEach(x=>{const it=lista(x.itens),pa=lista(x.pars);if(it.length||pa.length)secoes.push({ic:x.ic||"",tit:x.tit,itens:it,pars:pa})});
  secoes.push({ic:"ajuda",tit:"Dúvidas?",itens:[SF_T.cap]});
  const comp=expParas(d.obs).map(x=>expPonto(x));
  return {estilo:"sf",dens:[...DOC_DENS,{S:10.5,LH:4.65,K:.35}],cab:{comarca:c.comarca,vara:c.vara,end:c.end,contato:c.contato},titulo:def.titulo,sub:def.sub||"",
    numeroRef:sfFrase(def.titulo),autos:P.autos,
    meta:{tipo:def.nome.replace(/\s*·\s*/g," - "),serventia:P.serventia,classe:P.classe},
    sf:{linhas,dests,dq:sfDestaques(def,d),ordem:"Ordem Judicial: o Juízo da Comarca de "+sfComarca(c)+" "+sfTok(ev(S.ordem),d),secoes,comp,d100:SF_T.d100,fecho:SF_T.fecho,ass:assPessoa(d,c,P)}}}
// orientações da audiência, conforme a forma (presencial ou por videoconferência)
function sfOrient(d,S){const o=[],loc=sfSemPonto(d.audLocal),modo=S.presencial?"Presencial":(d.audModo||"Presencial");
  if(/video/i.test(modo)){o.push(`A audiência será por videoconferência${loc?", pelo seguinte link de acesso: "+loc:""}.`);
    o.push("No dia e no horário marcados, entre pelo link com câmera e microfone ligados, em local silencioso, e tenha à mão documento oficial de identificação com foto.")}
  else{if(loc)o.push(`A audiência será presencial, no seguinte local: ${loc}.`);
    o.push("Chegue com antecedência e leve documento oficial de identificação com foto.")}
  expParas(d.audObs).forEach(x=>o.push(expPonto(x)));return o}

/* ---------- PDF ---------- */
// texto com trechos em negrito marcados por **...**, quebrado em linhas de até max mm
function sfRico(s,sz,max){const W=[];let b=false,esp=true;
  String(s).split("**").forEach((pt,i)=>{if(i)b=!b;pt.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){esp=true;return}
    W.push({t:w,f:b?"b":"n",gl:!esp&&W.length>0});esp=false})}); // gl: colado ao anterior (vírgula depois do negrito)
  const sp=ofiLarg(" ","n",sz),L=[];let cur=[],wc=0;
  W.forEach(w=>{const ww=ofiLarg(w.t,w.f,sz),g=cur.length&&!w.gl?sp:0;
    if(cur.length&&!w.gl&&wc+g+ww>max){L.push(cur);cur=[];wc=0}
    const x=cur.length?wc+(w.gl?0:sp):0;cur.push(Object.assign({},w,{x}));wc=x+ww});
  if(cur.length)L.push(cur);return L}
function sfPags(o,D){
  D=D||{S:11,LH:5.2,K:1};const K=D.K,S=D.S-.5,LH=D.LH-.25;
  const F={n:"F1",b:"F2",i:"F3"},pages=[];let cs="",y=0;
  const X=v=>(v*OFI_MM).toFixed(2),Y=v=>((OFI_H-v)*OFI_MM).toFixed(2);
  const L=25,R=185,W=R-L,CX=(L+R)/2,TOP=32,BOT=266;
  const cor=g=>{const v=(g/255).toFixed(3);cs+=`${v} g ${v} G\n`};
  const rgb=a=>{cs+=a.map(v=>(v/255).toFixed(3)).join(" ")+" rg\n"};
  function txt(s,x,yy,f,sz,al){const w=ofiLarg(s,f,sz);if(al==="c")x-=w/2;else if(al==="r")x-=w;
    cs+=`BT /${F[f]} ${sz} Tf ${X(x)} ${Y(yy)} Td (${ofiEsc(ofiWin(s))}) Tj ET\n`}
  function linha(x1,y1,x2,y2,lw){cs+=`${(lw*OFI_MM).toFixed(2)} w ${X(x1)} ${Y(y1)} m ${X(x2)} ${Y(y2)} l S\n`}
  function fundo(x,yy,w,h,c){rgb(c||SF_AZUL);cs+=`${X(x)} ${Y(yy+h)} ${(w*OFI_MM).toFixed(2)} ${(h*OFI_MM).toFixed(2)} re f\n`}
  function icone(k,x,yy,h){const s=h/16,P=(a,b)=>X(x+a*s)+" "+Y(yy+b*s),lw=v=>((v*s)*OFI_MM).toFixed(2)+" w ";
    const arco=(cx,cy,r,a1,a2,ini)=>{let o="";for(let i=0;i<=16;i++){const a=a1+(a2-a1)*i/16;o+=P(cx+r*Math.cos(a),cy+r*Math.sin(a))+(i||!ini?" l\n":" m\n")}return o};
    const disco=(cx,cy,r)=>arco(cx,cy,r,0,2*Math.PI,1)+"h f\n";
    cs+="q 1 J 1 j\n";
    if(k==="doc"){cs+="1 1 1 rg 0.2 0.2 0.2 RG "+lw(1.3)+P(3,1)+" m "+P(10,1)+" l "+P(13,4)+" l "+P(13,15)+" l "+P(3,15)+" l h B\n"+P(10,1)+" m "+P(10,4)+" l "+P(13,4)+" l S\n"+lw(1.2);
      [[5.5,10.5,7.2],[5.5,10.5,9.7],[5.5,9,12.2]].forEach(([a,b,c])=>{cs+=P(a,c)+" m "+P(b,c)+" l S\n"})}
    else if(k==="alerta"){cs+="0.957 0.706 0 rg 0.957 0.706 0 RG "+lw(1.2)+P(8,1.2)+" m "+P(15.2,14.6)+" l "+P(.8,14.6)+" l h B\n0.1 0.1 0.1 rg 0.1 0.1 0.1 RG "+lw(1.8)+P(8,5.6)+" m "+P(8,9.9)+" l S\n"+disco(8,12.3,1)}
    else if(k==="ajuda"){cs+="0.851 0.188 0.145 rg 0.851 0.188 0.145 RG "+lw(2.2)+arco(8,5.4,3.3,Math.PI,Math.PI*2.3,1)+P(8,8.9)+" l "+P(8,10.2)+" l S\n"+disco(8,13.5,1.25)}
    else if(k==="exc"){cs+="0.851 0.188 0.145 rg 0.851 0.188 0.145 RG "+lw(2.8)+P(8,2.2)+" m "+P(8,10.2)+" l S\n"+disco(8,13.6,1.5)}
    cs+="Q\n"}
  function pagina(){if(cs)pages.push(cs);cs="";y=TOP}
  function cabe(h){if(y+h>BOT){pagina();cor(25)}}
  function linhaJ(l,x,yy,w,sz,ult){const fim=l[l.length-1],sob=w-(fim.x+ofiLarg(fim.t,fim.f,sz)),gaps=l.filter((t,i)=>i&&!t.gl).length;
    const e=!ult&&gaps&&sob>0?sob/gaps:0;let a=0;l.forEach((t,i)=>{if(i&&!t.gl)a+=e;txt(t.t,x+t.x+a,yy,t.f,sz)})}
  function rico(s,x,w,sz,lh){const ls=sfRico(s,sz,w);ls.forEach((l,i)=>{cabe(lh);linhaJ(l,x,y,w,sz,i===ls.length-1);y+=lh})}
  // cabeçalho, como no modelo: brasão à esquerda e o texto ao lado, alinhado à esquerda
  const im=OFI_D.img;{const bw=15,bh=bw*im.h/im.w,gap=5,tx=L+bw+gap,TW=R-tx;
    const T=[["PODER JUDICIÁRIO","b",9.5,4.2],["Tribunal de Justiça do Estado de Goiás","n",9.5,4.2]];
    [o.cab.comarca,o.cab.vara].filter(Boolean).forEach(s=>ofiQuebra(s,"b",9.5,TW).forEach(l=>T.push([l,"b",9.5,4.2])));
    ofiQuebra([o.cab.end,o.cab.contato].filter(Boolean).join(" | "),"n",7.5,TW).forEach(l=>T.push([l,"n",7.5,3.3,1]));
    const th=T.reduce((s,r)=>s+r[3],0),top=18,hh=Math.max(bh,th);
    cs+=`q ${(bw*OFI_MM).toFixed(2)} 0 0 ${(bh*OFI_MM).toFixed(2)} ${X(L)} ${Y(top+(hh-bh)/2+bh)} cm /Im1 Do Q\n`;
    y=top+(hh-th)/2+3.2;T.forEach(r=>{cor(r[4]?70:20);txt(r[0],tx,y,r[1],r[2]);y+=r[3]});y=top+hh+6+2*K}
  const rot=(rows,sz)=>rows.forEach(r=>{const v=r[1];if(!v)return;const k=r[0]+": ",wk=ofiLarg(k,"b",sz);
    const ls=ofiQuebra(v,r[2]?"b":"n",sz,W-wk);cabe(5);cor(20);txt(k,L,y,"b",sz);ls.forEach((l,i)=>{cabe(4.6);txt(l,L+wk,y,r[2]?"b":"n",sz);y+=4.6});y+=.9*K});
  rot(o.sf.linhas,10);y+=.5*K-1.5;
  // faixa azul do título
  {const tl=ofiQuebra(o.titulo.toUpperCase(),"b",12,W-10),sl=o.sub?ofiQuebra("("+o.sub.toUpperCase()+")","b",10.5,W-10):[];
    const h=3.4+tl.length*5.4+sl.length*4.8;cabe(h+20);fundo(L,y,W,h);cor(15);let ty=y+5.6+(sl.length?0:.4);
    tl.forEach(l=>{txt(l,CX,ty,"b",12,"c");ty+=5.4});sl.forEach(l=>{txt(l,CX,ty,"b",10.5,"c");ty+=4.8});y+=h+3.5+2*K}
  o.sf.dests.forEach((g,i)=>{if(i){y+=2*K;cabe(16)}rot(g,10)});y+=.5*K-1.5;
  // ordem judicial: quadro azul com o ícone do documento
  {const sz=10.5,lh=4.9,ls=sfRico("**"+o.sf.ordem.replace(/^Ordem Judicial:/,"Ordem Judicial:**"),sz,W-14),h=ls.length*lh+6;cabe(h+10);
    fundo(L,y,W,h);icone("doc",L+2.6,y+3,5);let ty=y+3+3.6;cor(15);ls.forEach((l,i)=>{linhaJ(l,L+10,ty,W-14,sz,i===ls.length-1);ty+=lh});y+=h+3*K}
  // complemento: quadro azul com a exclamação vermelha, logo depois da ordem, para o oficial ver primeiro
  if(o.sf.comp.length){const sz=10.5,lh=4.9,ps=o.sf.comp.map((p,i)=>sfRico(i?p:"**Complemento ao mandado:** "+p,sz,W-14));
    const h=ps.reduce((a,l)=>a+l.length*lh,0)+(ps.length-1)*1.6+6;cabe(Math.min(h,60)+6);fundo(L,y,W,h,SF_AMAR);icone("exc",L+2.6,y+3,5);
    let ty=y+3+3.6;cor(15);ps.forEach(ls=>{ls.forEach((l,i)=>{linhaJ(l,L+10,ty,W-14,sz,i===ls.length-1);ty+=lh});ty+=1.6});y+=h+3*K}
  // quadro de destaque: faixa azul mais forte com o título e, embaixo, rótulo e valor em negrito
  o.sf.dq.forEach(b=>{const sz=10.5,lh=4.9,pad=3,RW=24,meio=W/2,cel=(v,w)=>ofiQuebra(v,"b",sz,w);
    const G=b.grade.map(r=>{const cs=r.map(([k,v],i)=>({k,x:i*meio,ls:cel(v,(r.length>1?meio:W)-RW-pad*2)}));return{cs,h:Math.max(...cs.map(c=>c.ls.length))*lh}});
    const longo=b.txt.join(" ").length>220,TX=b.txt.map(t=>sfRico(longo?t:"**"+t.replace(/\*\*/g,"")+"**",sz,W-pad*2));
    const h=7+pad+TX.reduce((a,l)=>a+l.length*lh+1,0)+G.reduce((a,g)=>a+g.h+.8,0)+pad-3;cabe(Math.min(h,120)+4);
    fundo(L,y,W,h,SF_AZC);fundo(L,y,W,7,SF_AZF);cor(15);txt(b.tit.toUpperCase(),L+pad,y+4.8,"b",10);let ty=y+7+pad+2.6;
    TX.forEach(ls=>{ls.forEach((l,i)=>{linhaJ(l,L+pad,ty,W-pad*2,sz,i===ls.length-1);ty+=lh});ty+=1});
    G.forEach(g=>{g.cs.forEach(c=>{cor(60);txt(c.k,L+pad+c.x,ty,"n",9.5);cor(15);c.ls.forEach((l,i)=>txt(l,L+pad+c.x+RW,ty+i*lh,"b",sz))});ty+=g.h+.8});
    y+=h+3*K});
  // seções: título com ícone e itens em lista
  y+=4+1.5*K;
  o.sf.secoes.forEach(sc=>{cabe(18);cor(15);let x=L;if(sc.ic){icone(sc.ic,L,y-3.7,4.6);x=L+6.5}txt(sc.tit,x,y,"b",11);y+=Math.max(6.2*K+1,5.4);
    (sc.pars||[]).forEach(p=>{cor(25);rico(p,L,W,S,LH);y+=1.6*K});
    (sc.itens||[]).forEach(it=>{cabe(LH*2);cor(25);txt("•",L+2.2,y,"n",S);rico(it,L+7,W-7,S,LH);y+=1.1*K});y+=4*K});
  cabe(o.sf.ass?24:12);cor(60);{const ls=ofiQuebra(o.sf.d100,"i",8.5,W);ls.forEach((l,i)=>{const n=(l.match(/ /g)||[]).length,tw=i<ls.length-1&&n?(W-ofiLarg(l,"i",8.5))*OFI_MM/n:0;
    cs+=`BT /F3 8.5 Tf ${tw.toFixed(3)} Tw ${X(L)} ${Y(y)} Td (${ofiEsc(ofiWin(l))}) Tj ET\n`;y+=3.8})}y+=5*K;
  if(o.sf.ass){const a=o.sf.ass;y+=1.5*K;cor(15);txt(a.nome,CX,y,"b",11,"c");y+=4.6;txt(a.cargo,CX,y,"n",10,"c");y+=4.6;if(a.por){txt(a.por,CX,y,"n",10,"c");y+=4.6}}
  cabe(6);cor(15);txt(o.sf.fecho,CX,y,"b",10,"c");
  pagina();
  const n=pages.length,autC=ofiAutosCurto(o.autos);
  return pages.map((c,i)=>{if(!i)return c;cs="";cor(95);
    txt([o.numeroRef,autC?"Autos "+autC:""].filter(Boolean).join("  ·  "),L,TOP-7,"n",8);txt(`Página ${i+1} de ${n}`,R,TOP-7,"n",8,"r");cor(190);linha(L,TOP-5,R,TOP-5,.2);return c+cs})}

/* ---------- HTML para o editor do Projudi (mesma estrutura do modelo do TJGO) ---------- */
function sfHr(s){return ofiHesc(s).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>")}
function sfHs(x,sz){return `<span style="font-size:${sz||14}px"><span style="font-family:${OFI_HFONTE}">${x}</span></span>`}
const SF_HJ=`style="text-align:justify"`;
function sfHic(k,alt){const j=SF_ICH[k];if(!j)return"";return `<img alt="${alt||""}" height="${j.h}" src="data:image/png;base64,${j.b64}" style="height:${j.h}px; width:${j.w}px; vertical-align:middle" width="${j.w}" />`}
// Regras tiradas do código do iText 5.4.4, que é quem monta o PDF no Projudi:
// - célula com cor de fundo leva texto alinhado à ESQUERDA. Justificado, com negrito no meio, o ajuste de
//   espaço se perde de um trecho para o outro, a linha abre buracos e vaza do quadro;
// - ícone fica em célula própria, sem dividir a linha com o texto, e mais largo que a célula ele some;
// - vertical-align:top soma 6 pt em cima: usar middle.
// Espaço entre blocos: tabela fininha (sfVao), nunca <p>&nbsp;</p>, que abre uns 50 px na tela.
function sfVao(h){return `<table border="0" cellpadding="0" cellspacing="0" style="width:100%"><tbody><tr><td style="font-size:${h}px; line-height:1"><span style="font-size:${h}px">&nbsp;</span></td></tr></tbody></table>`}
function sfHtml(o){
  const T=rows=>`<table border="0" cellpadding="2" cellspacing="0" style="border-collapse:collapse; width:100%"><tbody>`+
    rows.filter(r=>r[1]).map(r=>`<tr><td>${sfHs(`<strong>${ofiHesc(r[0])}</strong>: ${r[2]?"<strong>":""}${ofiHesc(r[1])}${r[2]?"</strong>":""}`)}</td></tr>`).join("")+`</tbody></table>`;
  const Q=(cor,ic,alt,x)=>`<table border="0" cellpadding="6" cellspacing="0" style="border-collapse:collapse; width:100%"><tbody><tr><td style="background-color:${cor}; text-align:center; vertical-align:middle; width:7%">${sfHic(ic,alt)}</td>`+
    `<td style="background-color:${cor}; text-align:left; vertical-align:middle; width:93%">${x}</td></tr></tbody></table>`;
  const ph=OFI_D.png_html;
  const img=ph?`<img alt="Brasão" height="${ph.h}" src="data:image/png;base64,${ph.b64}" style="height:${ph.h}px; width:${ph.w}px" width="${ph.w}" />`:"&nbsp;";
  const c=o.cab,H=[];
  H.push(`<table border="0" cellpadding="3" cellspacing="0" style="width:100%"><tbody><tr><td style="text-align:left; vertical-align:middle; width:14%">${img}</td><td style="vertical-align:middle; width:86%">`+
    sfHs(`<strong>PODER JUDICIÁRIO</strong><br />Tribunal de Justiça do Estado de Goiás<br /><strong>${[c.comarca,c.vara].filter(Boolean).map(ofiHesc).join("<br />")}</strong>`+
      ([c.end,c.contato].filter(Boolean).length?`<br /><span style="font-size:11px">${[c.end,c.contato].filter(Boolean).map(ofiHesc).join(" | ")}</span>`:""),12)+`</td></tr></tbody></table>`,sfVao(6));
  H.push(T(o.sf.linhas.map(r=>[r[0],r[1]||r[2]])),sfVao(8));
  H.push(`<table border="0" cellpadding="8" cellspacing="0" style="width:100%"><tbody><tr><td style="background-color:${SF_AZUL_H}; text-align:center">`+
    sfHs(`<strong>${ofiHesc(o.titulo.toUpperCase())}${o.sub?"<br />("+ofiHesc(o.sub.toUpperCase())+")":""}</strong>`,16)+`</td></tr></tbody></table>`,sfVao(8));
  H.push(o.sf.dests.map(g=>T(g)).join("\n"+sfVao(8)+"\n"),sfVao(8));
  H.push(Q(SF_AZUL_H,"doc","Ordem",sfHs(sfHr("**"+o.sf.ordem.replace(/^Ordem Judicial:/,"Ordem Judicial:**")))),sfVao(8));
  if(o.sf.comp.length)H.push(Q(SF_AMAR_H,"exc","Atenção",sfHs("<strong>Complemento ao mandado:</strong> "+o.sf.comp.map(ofiHesc).join("<br /><br />"))),sfVao(8));
  // quadro de destaque
  o.sf.dq.forEach(b=>{const td=(x,w,n)=>`<td${n?` colspan="${n}"`:""} style="background-color:${SF_AZC_H}; text-align:left; vertical-align:middle${w?`; width:${w}%`:""}">${x}</td>`;
    const rot=k=>sfHs(ofiHesc(k),13),val=v=>sfHs(`<strong>${ofiHesc(v)}</strong>`),longo=b.txt.join(" ").length>220;
    const par=b.grade.some(r=>r.length>1);
    H.push(`<table border="0" cellpadding="5" cellspacing="0" style="border-collapse:collapse; width:100%"><tbody><tr><td${b.grade.length?` colspan="${par?4:2}"`:""} style="background-color:${SF_AZF_H}; text-align:left">${sfHs(`<strong>${ofiHesc(b.tit.toUpperCase())}</strong>`)}</td></tr>`+
      (b.txt.length?`<tr>${td(sfHs(b.txt.map(t=>longo?ofiHesc(t):`<strong>${ofiHesc(t)}</strong>`).join("<br />")),0,b.grade.length?(par?4:2):0)}</tr>`:"")+
      b.grade.map(r=>`<tr>${!par?td(rot(r[0][0]),13)+td(val(r[0][1]),87):r.length>1?r.map(([k,v])=>td(rot(k),13)+td(val(v),37)).join(""):td(rot(r[0][0]),13)+td(val(r[0][1]),0,3)}</tr>`).join("")+`</tbody></table>`,sfVao(8))});
  o.sf.secoes.forEach(sc=>{
    H.push(`<p style="margin-bottom:4px; margin-top:6px">${sc.ic?sfHic(sc.ic,sc.ic==="alerta"?"Alerta":sc.ic==="ajuda"?"Ajuda":"Atenção")+"&nbsp; ":""}${sfHs("<strong>"+ofiHesc(sc.tit)+"</strong>",15)}</p>`);
    (sc.pars||[]).forEach(p=>H.push(`<p ${SF_HJ}>${sfHs(sfHr(p))}</p>`));
    if((sc.itens||[]).length)H.push(`<ul style="margin-bottom:6px; margin-top:4px">${sc.itens.map(x=>`<li ${SF_HJ}>${sfHs(sfHr(x))}</li>`).join("")}</ul>`)});
  H.push(sfVao(6),`<p ${SF_HJ}>${sfHs(`<em>${ofiHesc(o.sf.d100)}</em>`,12)}</p>`);
  if(o.sf.ass){const a=o.sf.ass;H.push(`<p style="text-align:center">${sfHs(`<strong>${ofiHesc(a.nome)}</strong><br />${ofiHesc(a.cargo)}${a.por?"<br />"+ofiHesc(a.por):""}`)}</p>`)}
  H.push(`<p style="text-align:center">${sfHs(`<strong>${ofiHesc(o.sf.fecho)}</strong>`)}</p>`);
  return H.join("\n")+"\n"}

/* ---------- conferência do endereço ----------
   Aviso, sem travar: o que parece faltar para o oficial de justiça achar o destinatário. */
function sfEndAviso(v){const s=String(v||"").trim();if(!s)return"";const n=expNorm(s),f=[];
  const rural=/\b(fazenda|chacara|sitio|zona rural|area rural|povoado|rodovia|estrada|ramal|assentamento|km\s*\d)/.test(n);
  const cep=/\b\d{5}-?\d{3}\b/.test(s),semCep=s.replace(/\b\d{5}-?\d{3}\b/g,"");
  if(!/\b(rua|r\.|avenida|av\.?|alameda|al\.|travessa|tv\.|praca|rodovia|estrada|viela|beco|via|quadra|qd\.?|q\.|fazenda|chacara|sitio|povoado|ramal|br-?\d|go-?\d)\b/.test(n))f.push("rua, avenida ou quadra");
  if(!rural&&!/\bs\/?n\b|sem numero|\d/.test(expNorm(semCep)))f.push("número (ou s/n, quadra e lote)");
  if(!rural&&!/\b(setor|bairro|jardim|jd\.?|vila|residencial|res\.|parque|pq\.|conjunto|conj\.|centro|loteamento|condominio|chacaras|nucleo|distrito)\b/.test(n))f.push("bairro ou setor");
  if(!/\b(go|df|ac|al|ap|am|ba|ce|es|ma|mt|ms|mg|pa|pb|pr|pe|pi|rj|rn|rs|ro|rr|sc|sp|se|to)\b|goias/.test(n))f.push("cidade e UF");
  if(!cep)f.push("CEP");
  if(rural&&!/referencia|proximo|perto|ao lado|em frente|apos|depois d|km\s*\d|coordenada|-\d{1,2}[.,]\d{3,}|latitude/.test(n))f.push("ponto de referência ou coordenadas, por ser endereço rural");
  if(!f.length)return s.length<25?"Endereço muito curto: confira se está completo.":"";
  return "Endereço talvez incompleto. Falta: "+f.join(", ")+". Sem isso, o oficial de justiça pode não localizar o destinatário: confira na inicial e nas consultas do processo."}

/* ---------- campos ---------- */
const SF_F={
  dest:[{k:"destNome",r:"Destinatário",t:"in",req:1,meia:1,lista:1,ph:"nome de quem recebe o mandado",d:"as partes lidas aparecem na lista"},
    {k:"destCpf",r:"CPF ou CNPJ",t:"in",meia:1},
    {k:"destEnd",r:"Endereço",t:"ta",lin:48,req:1,ph:"rua, número, complemento, bairro, cidade, UF e CEP",av:d=>sfEndAviso(d.destEnd)},
    {k:"destTel",r:"Contato",t:"in",meia:1,ph:"telefone, se houver"},{k:"destMais",t:"dmais"}],
  // número do mandado: vazio, o HTML leva a variável do Projudi e o PDF omite a linha
  num:{k:"numMand",r:"N. do mandado",t:"in",meia:1,d:"deixe vazio: o Projudi preenche"},
  valor:{k:"valor",r:"Valor da causa (R$)",t:"in",meia:1,ph:"ex.: 12.500,00",d:"lido da decisão"},
  aud:(pres)=>[{k:"audData",r:"Data da audiência",t:"data",req:1,meia:1},{k:"audHora",r:"Horário",t:"in",req:1,meia:1,ph:"ex.: 14h30"},
    ...(pres?[]:[{k:"audModo",r:"Forma da audiência",t:"sel",op:["Presencial","Por videoconferência"],meia:1}]),
    {k:"audLocal",r:pres?"Local":"Local ou link de acesso",t:"in",meia:pres?0:1,ph:pres?"sala e endereço do Fórum":"sala e endereço, ou link da sala virtual"},
    {k:"audObs",r:"Outras orientações para a audiência",t:"ta",lin:48,ph:"opcional. Linha em branco começa outro item."}],
  bem:(r,ph)=>({k:"bem",r:r||"Bem",t:"ta",lin:56,req:1,ph:ph||"descrição do bem: tipo, marca, modelo, placa, número de série etc."}),
  imovel:{k:"imovel",r:"Imóvel",t:"ta",lin:56,req:1,ph:"endereço e descrição do imóvel, com a matrícula, se houver"},
  liminar:[{k:"liminar",r:"O que a liminar determina",t:"ta",lin:56,req:1,ph:"ex.: a desocupação do imóvel e a entrega das chaves à parte autora"},
    {k:"prazoLim",r:"Prazo para cumprir a liminar",t:"in",meia:1,ph:"ex.: 15 dias",d:"opcional"}],
  prov:[{k:"prov",r:"O que a pessoa deve fazer",t:"ta",lin:56,req:1,ph:"comece pelo verbo. ex.: apresentar o comprovante de pagamento das parcelas vencidas"},
    {k:"prazo",r:"Prazo",t:"in",meia:1,ph:"ex.: 15 dias úteis",d:"opcional"}],
  dilig:(r,ph)=>({k:"dilig",r:r||"O que deve ser feito",t:"ta",lin:56,req:1,ph:ph||"descreva a diligência que o oficial de justiça deve cumprir"}),
  reais:(k,r,req)=>({k,r,t:"in",meia:1,req:req?1:0,ph:"ex.: 1.234,56",d:"o valor por extenso sai sozinho"}),
  obs:{k:"obs",r:"Complemento ao mandado",t:"ta",lin:56,d:"sai em destaque, logo abaixo da ordem judicial",ph:"opcional: o que o oficial de justiça ou o destinatário precisa saber além do padrão. Linha em branco começa outro parágrafo."}};

/* ---------- trechos que se repetem ---------- */
const SF_CIT="determinou sua **CITAÇÃO** para que saiba que existe um processo judicial em aberto contra você e, caso queira, faça sua defesa.";
const SF_P15=`Você tem o prazo de 15 (quinze) dias úteis para apresentar defesa, ${SF_T.juntada}.`;
const SF_P15J=`Você tem o prazo de 15 (quinze) dias úteis para apresentar defesa, ${SF_T.receb}.`;
const SF_LIM=d=>"A Justiça concedeu medida liminar com a seguinte determinação: {liminar}."+(d.prazoLim?` O prazo para cumprir é de ${sfPrazo(d.prazoLim)}.`:"");
const SF_PROV=d=>"Por esta intimação, você deve {prov}"+(d.prazo?`, no prazo de ${sfPrazo(d.prazo)}`:"")+".";
const SF_EXEC={
  intro:"Você recebe esta citação para responder a uma ação de execução, que cobra uma dívida reconhecida em contrato, cheque, nota promissória ou outro documento.",
  pag:"Você tem o prazo de 3 (três) dias úteis, contado da citação, para pagar o valor cobrado ou indicar bens à penhora. Se pagar nesse prazo, os honorários do advogado da outra parte caem pela metade.",
  emb:`Se entender que a cobrança é indevida, você pode apresentar defesa (embargos à execução) no prazo de 15 (quinze) dias úteis, ${SF_T.juntada}.`,
  parc:"Em vez da defesa, você pode pagar 30% (trinta por cento) do valor cobrado, com custas e honorários, e pedir para parcelar o restante em até 6 (seis) vezes mensais, com correção e juros de 1% (um por cento) ao mês. O pedido será analisado pela Justiça.",
  pen:"Se a defesa for rejeitada ou se as parcelas não forem pagas corretamente, podem ser aplicadas multas, aumento dos honorários do advogado da outra parte e outras penalidades previstas em lei.",
  seg:"Se não pagar nem apresentar defesa, a execução continua, com a penhora de bens para pagar a dívida."};
const SF_POSS={
  intro:"Você recebe esta citação para responder a uma ação possessória.",
  expl:"Nesse tipo de processo, alguém busca proteger ou recuperar a posse de um imóvel ou terreno que diz ter sido invadido, ameaçado ou perturbado.",
  revel:"Se não apresentar defesa no prazo, a Justiça pode considerar verdadeiro o que a outra parte disse e decidir se o bem volta para a outra parte ou permanece com você. O processo continua mesmo sem a sua participação."};
const SF_CS={
  intro:"Esta intimação informa que foi iniciado contra você o cumprimento de uma sentença, decisão judicial que já reconheceu uma dívida ou obrigação.",
  venc:"A parte vencedora pede que a decisão seja cumprida."};
const SF_ENTRA=o=>`O mandado será cumprido mesmo que não haja ninguém no local ou que haja resistência, porque a Justiça já autorizou ${o}. O cumprimento ocorre com ou sem colaboração, dentro da lei, e pode ser feito a qualquer hora e em qualquer dia da semana, inclusive fora do horário das 6h às 20h, conforme a lei permite.`;
const SF_PRES_OBR="Sua presença na audiência é obrigatória, mesmo que você tenha advogado.";
const SF_JEC_REV="Se você faltar, a Justiça pode considerar verdadeiro o que a outra parte disse e julgar o processo sem ouvir você.";
const SF_JEC_AUT="Sua presença é obrigatória. Se faltar sem motivo justificado, o processo será encerrado, e você poderá ter de pagar as custas.";
const SF_AUDMARC="A audiência foi marcada para {aud}, e será realizada conforme as orientações abaixo.";
const SF_PERDE=(o)=>`Se não apresentar defesa no prazo, você pode perder ${o}, que será usado para pagar total ou parcialmente a dívida cobrada.`;
const SF_TRAB="Se você trabalha, a falta ao serviço para depor é justificada: peça a declaração de comparecimento no dia da audiência.";
// direitos da vítima (Infância)
const SF_VIT=[
  "Se você precisar comparecer a uma audiência como vítima, sua falta ao trabalho pode ser justificada. Peça a declaração de comparecimento à equipe do Fórum no dia da audiência.",
  "Se tiver medo ou se sentir desconfortável, você pode pedir para não ter contato com a pessoa acusada no Fórum ou na audiência virtual, e para ficar em sala separada das outras testemunhas e das partes antes de a audiência começar. Avise a equipe do Fórum ao chegar ou ao entrar na sala virtual.",
  "Você pode pedir que seu endereço e outras informações pessoais não apareçam no processo, para sua segurança e privacidade. O pedido pode ser feito à Justiça ou ao Ministério Público.",
  "Nos casos de violência sexual ou de violência contra a mulher, ninguém pode desqualificar você na audiência com perguntas sobre sua vida pessoal ou sexual anterior.",
  "Durante o depoimento, você tem o direito de ficar em silêncio, se não quiser responder a perguntas."];

/* ---------- montagem ---------- */
const SF_AREA={C:["civ","Mandados · Cível"],F:["fam","Mandados · Família"],J:["jec","Mandados · Juizado Especial Cível"],I:["inf","Mandados · Infância e Juventude"]};
function sfDef(area,key,nome,titulo,sub,o){
  const A=SF_AREA[area];
  const def={id:"mand-"+A[0]+"-"+key,grupo:A[1],nome,titulo,sub:sub||"",quem:"mandado",sf:o,
    arq:("Mandado - "+ofiSemAcento(nome).replace(/\s*·\s*/g," - ")).replace(/[\\\/:*?"<>|]/g,"-"),
    campos:[...SF_F.dest,...(o.semValor?[SF_F.num]:[SF_F.valor,SF_F.num]),...(o.campos||[]),...(o.aud?SF_F.aud(o.presencial):[]),SF_F.obs],
    blocos(){return[]},
    aviso:o.aviso||"",
    desc(d){const n=String(d.destNome||"").trim();return expDesc80(sfFrase(titulo)+(n?" para "+n:""),n?1+sfMais(d).length:1)},
    pre(d,P){const pol=o.dest||"passivo",nomes=pol==="outro"?[]:(P[pol]||[]).map(x=>String(x||"").trim()).filter(Boolean);
      const auto=!d.destNome||d.destNome===d._destAuto;
      if(auto){const n=nomes[0]||"";if(d.destNome!==n){d.destNome=n;d._destAuto=n;sfEndAuto(d,P,true)}}
      if(!d.valor&&P.valor)d.valor=P.valor},
    liga(k,d,P,set){if(k!=="destNome")return;sfEndAuto(d,P,false,set)}};
  if(o.faltam)def.faltam=o.faltam;
  return def}
// endereço e CPF lidos da decisão para o destinatário escolhido, sem apagar o que a pessoa digitou
function sfEndAuto(d,P,troca,set){const e=(P.ends||{})[String(d.destNome||"").trim()]||{};
  [["destEnd","end","_endAuto"],["destCpf","cpf","_cpfAuto"]].forEach(([k,f,a])=>{
    if(!d[k]||d[k]===d[a]||(troca&&!e[f]&&d[k]===d[a])){d[k]=e[f]||"";d[a]=d[k];if(set)set(k,d[k])}})}

const SF_DOCS=[
/* ===================== CÍVEL ===================== */
sfDef("C","arresto","Arresto e citação · execução","MANDADO DE ARRESTO E CITAÇÃO","EXECUÇÃO",{
  ordem:"determinou o **ARRESTO** de bens para garantir o pagamento da dívida e sua **CITAÇÃO** para que saiba que existe um processo de execução contra você.",
  itens:["Este mandado é uma ordem da Justiça para apreender (arrestar) bens seus, que ficam reservados para garantir o pagamento da dívida cobrada no processo.",
    "A dívida é cobrada com base em documento que a lei considera título executivo, como contrato, cheque ou nota promissória.",
    "Você tem o prazo de 3 (três) dias úteis, contado da citação, para pagar o valor cobrado. Se não pagar, o arresto se converte em penhora.",
    SF_EXEC.emb,SF_T.advDef,"Se não pagar nem apresentar defesa, a execução continua, e a Justiça pode tomar outras medidas para garantir o pagamento da dívida.",
    SF_T.acordoV,SF_T.hcCit,SF_T.forca,SF_T.horario]}),
sfDef("C","avaliacao","Avaliação","MANDADO DE AVALIAÇÃO","",{campos:[SF_F.bem("Bem a avaliar")],
  ordem:"determinou a **AVALIAÇÃO** do bem indicado.",
  itens:["Este mandado é uma ordem da Justiça para avaliar o seguinte bem: {bem}.",
    "A avaliação serve para saber o valor justo do bem, necessário para o andamento do processo.",SF_T.advOri,SF_T.horario]}),
sfDef("C","averiguacao","Averiguação","MANDADO DE AVERIGUAÇÃO","",{campos:[SF_F.dilig("O que deve ser verificado","descreva a situação a averiguar")],
  ordem:"determinou a **AVERIGUAÇÃO** de uma situação.",
  itens:["Este mandado é uma ordem da Justiça para verificar a seguinte situação: {dilig}.",
    "A medida serve para confirmar uma informação importante para o processo.",SF_T.duvV,SF_T.horario]}),
sfDef("C","busca","Busca e apreensão","MANDADO DE BUSCA E APREENSÃO","",{campos:[SF_F.bem("Bem a buscar e apreender")],
  ordem:"determinou a **BUSCA E APREENSÃO** do bem indicado.",
  itens:["Este mandado é uma ordem da Justiça para buscar e apreender o seguinte bem, que está em seu poder: {bem}.",
    "A medida serve para manter o bem em segurança até a decisão do processo.",SF_T.advOri,SF_T.forca,SF_T.horario]}),
sfDef("C","dl911","Busca, apreensão, depósito e citação · DL 911/1969","MANDADO DE BUSCA, APREENSÃO, DEPÓSITO E CITAÇÃO","DECRETO-LEI N. 911/1969",{
  campos:[SF_F.bem("Bem a buscar e apreender","ex.: veículo marca/modelo, ano, cor, placa, Renavam e chassi")],
  ordem:"determinou a **BUSCA E APREENSÃO** do bem indicado e sua **CITAÇÃO** para que saiba que existe um processo judicial em aberto contra você e, caso queira, pague a dívida ou apresente defesa.",
  itens:["Este mandado é uma ordem da Justiça para buscar e apreender o seguinte bem, dado em garantia (alienação fiduciária) em contrato de financiamento que não foi pago: {bem}.",
    "Você tem o prazo de 5 (cinco) dias, contado do cumprimento da apreensão, para pagar a dívida pendente, conforme os valores apresentados pelo credor. Se pagar, o bem é devolvido livre da garantia.",
    "Se não pagar nesse prazo, a propriedade e a posse do bem passam ao credor.",
    "Você tem o prazo de 15 (quinze) dias, contado do cumprimento da apreensão, para apresentar defesa, mesmo que tenha pago a dívida.",
    SF_T.advDef,SF_T.revel,SF_T.hcCit,SF_T.forca,SF_T.horario]}),
sfDef("C","cit-justificacao","Citação · audiência de justificação prévia (possessória)","MANDADO DE CITAÇÃO PARA AUDIÊNCIA DE JUSTIFICAÇÃO PRÉVIA","AÇÃO POSSESSÓRIA",{aud:1,
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo judicial em aberto contra você e para que compareça à audiência marcada.",
  itens:["Você recebe esta citação para responder a uma ação possessória e para comparecer à audiência de justificação prévia.",
    "Na ação possessória, alguém pede proteção da posse de um imóvel ou terreno que diz ter sido invadido, ameaçado ou perturbado. Na audiência de justificação, a parte autora apresenta provas da posse, e depois a Justiça decide se concede medida liminar (reintegração ou manutenção de posse).",
    SF_AUDMARC,
    "O prazo de 15 (quinze) dias úteis para apresentar defesa começa a contar da intimação da decisão que conceder ou negar a liminar.",
    SF_T.advDef,"Se não apresentar defesa no prazo, a Justiça pode considerar verdadeiro o que a outra parte disse e determinar sua saída do imóvel. O processo continua mesmo sem a sua participação.",
    SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-busca","Citação · ação de busca e apreensão","MANDADO DE CITAÇÃO","AÇÃO DE BUSCA E APREENSÃO",{ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a uma ação de busca e apreensão.",
    "Esse tipo de processo normalmente é usado por bancos ou financeiras para pedir a devolução de um bem, como um veículo, por falta de pagamento do contrato.",
    SF_P15,SF_T.advDef,SF_T.revel,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-execucao","Citação · ação de execução (sem penhora)","MANDADO DE CITAÇÃO","AÇÃO DE EXECUÇÃO",{
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo de execução contra você e, caso queira, faça sua defesa.",
  itens:[SF_EXEC.intro,SF_EXEC.pag,SF_EXEC.emb,SF_EXEC.parc,SF_EXEC.pen,SF_T.advDef,SF_EXEC.seg,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-contas","Citação · ação de prestação de contas","MANDADO DE CITAÇÃO","AÇÃO DE PRESTAÇÃO DE CONTAS",{
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo judicial em aberto contra você e, caso queira, apresente as contas ou faça sua defesa.",
  itens:["Você recebe esta citação para responder a uma ação de prestação de contas.",
    "Nesse tipo de processo, alguém pede que outra pessoa explique e comprove como usou ou administrou dinheiro ou bens que não eram dela.",
    `Você tem o prazo de 15 (quinze) dias úteis, ${SF_T.juntada}, para apresentar as contas, com os documentos que as comprovem, ou apresentar defesa.`,
    SF_T.advDef,"Se não apresentar as contas nem defesa no prazo, a Justiça pode considerar verdadeiro o que a outra parte disse e decidir o processo de imediato.",
    SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-usucapiao","Citação · ação de usucapião","MANDADO DE CITAÇÃO","AÇÃO DE USUCAPIÃO",{ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a uma ação de usucapião.",
    "Nesse tipo de processo, alguém pede à Justiça que reconheça sua propriedade sobre um imóvel que ocupa há muito tempo, de forma contínua e sem oposição.",
    "Você recebe este mandado porque pode ter interesse no imóvel: seu nome pode constar no registro, você pode ter terra que faz divisa com a área ou ter outro direito sobre ela.",
    SF_P15,SF_T.revel,SF_T.advDef,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","monitoria-coisa","Citação · ação monitória (entrega de coisa)","MANDADO DE CITAÇÃO","AÇÃO MONITÓRIA",{campos:[SF_F.bem("Bem a entregar")],ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a uma ação monitória.",
    "Nesse tipo de processo, alguém cobra um direito comprovado por documento escrito que não tem força de título executivo, como um contrato ou um comprovante de entrega.",
    `Você tem o prazo de 15 (quinze) dias úteis, ${SF_T.juntada}, para entregar o seguinte bem ou apresentar defesa (embargos): {bem}.`,
    "Se entregar o bem no prazo, você fica isento das custas do processo e paga honorários de 5% (cinco por cento) do valor da causa ao advogado da outra parte.",
    "Se não entregar o bem nem apresentar defesa, a ordem de entrega passa a valer como título executivo, e a Justiça pode tomar medidas para obrigar a entrega.",
    SF_T.advDef,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","monitoria-quantia","Citação · ação monitória (pagamento em quantia)","MANDADO DE CITAÇÃO","AÇÃO MONITÓRIA",{campos:[SF_F.reais("valorCob","Valor cobrado (R$)",1)],ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a uma ação monitória.",
    "Nesse tipo de processo, alguém cobra uma dívida comprovada por documento escrito que não tem força de título executivo, como um contrato, um boleto ou um comprovante de entrega.",
    `Você tem o prazo de 15 (quinze) dias úteis, ${SF_T.juntada}, para pagar a quantia de {valor:valorCob} ou apresentar defesa (embargos).`,
    "Se pagar no prazo, você fica isento das custas do processo e paga honorários de 5% (cinco por cento) do valor da causa ao advogado da outra parte.",
    SF_EXEC.parc,
    "Se não pagar nem apresentar defesa, a cobrança passa a valer como título executivo, e seus bens podem ser penhorados para pagar a dívida.",
    SF_T.advDef,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-possessoria","Citação · ação possessória","MANDADO DE CITAÇÃO","AÇÃO POSSESSÓRIA",{ordem:SF_CIT,
  itens:[SF_POSS.intro,SF_POSS.expl,SF_P15,SF_T.advDef,SF_POSS.revel,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-consig-locacao","Citação · consignação em pagamento (locação)","MANDADO DE CITAÇÃO","CONSIGNAÇÃO EM PAGAMENTO · LOCAÇÃO",{ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a uma ação de consignação em pagamento de aluguéis.",
    "Nesse tipo de processo, quem aluga o imóvel quer pagar o aluguel, mas quem deve recebê-lo não aceita, ou há dúvida sobre o valor ou a forma de pagar. A parte autora depositou na Justiça o valor que considera correto, para evitar multa, juros ou despejo.",
    `Você tem o prazo de 15 (quinze) dias úteis, ${SF_T.juntada}, para retirar o valor depositado ou apresentar defesa.`,
    SF_T.advDef,SF_T.revel,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-consignacao","Citação · consignação em pagamento","MANDADO DE CITAÇÃO","CONSIGNAÇÃO EM PAGAMENTO",{ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a uma ação de consignação em pagamento.",
    "Nesse tipo de processo, alguém quer pagar uma dívida, mas quem deve receber não aceita, ou há dúvida sobre quem deve receber ou sobre o valor. A parte autora depositou na Justiça o valor que considera correto.",
    `Você tem o prazo de 15 (quinze) dias úteis, ${SF_T.juntada}, para retirar o valor depositado ou apresentar defesa.`,
    SF_T.advDef,SF_T.revel,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-apelacao","Citação · resposta à apelação (arts. 331 e 332 do CPC)","MANDADO DE CITAÇÃO","RESPOSTA À APELAÇÃO",{
  ordem:"determinou sua **CITAÇÃO** para responder a um recurso de **APELAÇÃO**.",
  itens:["Você recebe esta citação para responder a um recurso de apelação.",
    "A parte autora não concorda com a sentença dada neste processo e pediu ao Tribunal de Justiça que a analise de novo. O Tribunal pode manter ou mudar o que foi decidido.",
    `Você tem o prazo de 15 (quinze) dias úteis para apresentar resposta (contrarrazões), ${SF_T.juntada}.`,
    SF_T.advDef,SF_T.horario]}),
sfDef("C","cit-arbitral","Citação · cumprimento de sentença arbitral","MANDADO DE CITAÇÃO","CUMPRIMENTO DE SENTENÇA ARBITRAL",{
  ordem:"determinou sua **CITAÇÃO** para que pague a dívida ou se manifeste.",
  itens:["Você recebe esta citação porque foi iniciado contra você o cumprimento de uma sentença arbitral, decisão dada em procedimento de arbitragem que reconheceu uma dívida ou obrigação.",
    SF_CS.venc,`Você tem o prazo de 15 (quinze) dias úteis, ${SF_T.juntada}, para pagar a dívida.`,
    "Se não pagar nesse prazo, a dívida aumenta em 10% (dez por cento) de multa e mais 10% (dez por cento) de honorários do advogado da outra parte, e seus bens podem ser penhorados. Depois disso, começa novo prazo de 15 (quinze) dias úteis para você apresentar defesa (impugnação).",
    SF_T.advMan,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-demarcacao","Citação · demarcação ou divisão","MANDADO DE CITAÇÃO","DEMARCAÇÃO OU DIVISÃO",{ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a uma ação de demarcação ou de divisão de terras.",
    "Nesse tipo de processo, vizinhos ou condôminos de um imóvel rural ou urbano pedem à Justiça que defina os limites da propriedade (demarcação) ou que divida a área entre os donos (divisão). Seu nome consta na ação porque você pode ter terra que faz divisa com a área ou parte dela.",
    SF_P15,SF_T.advDef,SF_T.revel,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-hora-certa","Citação · hora certa","MANDADO DE CITAÇÃO","HORA CERTA",{ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a um processo.",
    "Como há suspeita de que você se esconde para não receber a citação, ela está sendo feita com hora marcada (citação por hora certa). Se não houver defesa, será nomeado curador especial, e o processo seguirá normalmente, com risco de condenação.",
    SF_P15,SF_T.advDef,SF_T.revel,SF_T.acordoV,SF_T.horario]}),
sfDef("C","cit-cautelar","Citação · tutela cautelar antecedente","MANDADO DE CITAÇÃO","TUTELA CAUTELAR ANTECEDENTE",{ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a um pedido de tutela cautelar em caráter antecedente.",
    "Nesse tipo de pedido, alguém pede à Justiça uma medida urgente, antes de apresentar o pedido principal.",
    `Você tem o prazo de 5 (cinco) dias úteis, ${SF_T.juntada}, para apresentar defesa e indicar as provas que pretende produzir.`,
    SF_T.advDef,SF_T.revel,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-int-conciliacao","Citação e intimação · audiência de conciliação","MANDADO DE CITAÇÃO E INTIMAÇÃO","AUDIÊNCIA DE CONCILIAÇÃO",{aud:1,
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo judicial em aberto contra você e sua **INTIMAÇÃO** para comparecer à audiência marcada.",
  itens:["Você recebe esta citação para comparecer a uma audiência de conciliação em um processo movido contra você.",SF_AUDMARC,
    "Sua presença na audiência é obrigatória, com advogado. Você também pode enviar representante com procuração específica, com poderes para negociar e fazer acordo.",
    "Se faltar à audiência sem motivo justificado, você pode receber multa de até 2% (dois por cento) do valor da causa.",
    "Se não houver acordo, você terá o prazo de 15 (quinze) dias úteis para apresentar defesa, contado da data da audiência.",
    SF_T.advDef,SF_T.revel,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-int-possessoria","Citação e intimação · ação possessória (liminar)","MANDADO DE CITAÇÃO E INTIMAÇÃO","AÇÃO POSSESSÓRIA",{campos:SF_F.liminar,
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo judicial em aberto contra você e, caso queira, faça sua defesa, e sua **INTIMAÇÃO** sobre a medida **LIMINAR** concedida.",
  itens:[SF_POSS.intro,SF_POSS.expl,SF_P15,SF_LIM,SF_T.advDef,SF_POSS.revel,SF_T.acordoV,SF_T.hcCit,SF_T.policia,SF_T.horario]}),
sfDef("C","cit-int-liminar","Citação e intimação de liminar","MANDADO DE CITAÇÃO E INTIMAÇÃO DE LIMINAR","",{campos:SF_F.liminar,
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo judicial em aberto contra você e, caso queira, faça sua defesa, e sua **INTIMAÇÃO** sobre a medida **LIMINAR** concedida.",
  itens:["Você recebe esta citação para responder a um processo movido contra você e, assim, tem a oportunidade de se defender.",
    SF_P15,SF_LIM,SF_T.advDef,SF_T.revel,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","cit-despejo","Citação e intimação para desocupação · despejo","MANDADO DE CITAÇÃO E INTIMAÇÃO PARA DESOCUPAÇÃO","AÇÃO DE DESPEJO",{
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo judicial em aberto contra você e, caso queira, faça sua defesa, e sua **INTIMAÇÃO** para desocupar o imóvel.",
  itens:["Você recebe esta citação para responder a uma ação de despejo.",
    "Nesse tipo de processo, quem alugou o imóvel pede à Justiça que ele seja desocupado, por falta de pagamento, fim do contrato ou outro motivo previsto em lei.",
    SF_P15,SF_T.revel,
    "A Justiça concedeu decisão provisória (liminar) que determina a desocupação do imóvel e a entrega dele vazio à parte autora no prazo de 15 (quinze) dias.",
    SF_T.advDef,SF_T.acordoV,SF_T.hcCit,SF_T.forca,SF_T.horario]}),
sfDef("C","cit-penhora","Citação, penhora e avaliação · execução","MANDADO DE CITAÇÃO, PENHORA E AVALIAÇÃO","EXECUÇÃO",{
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo de execução contra você e, se não houver pagamento, a **PENHORA** e a **AVALIAÇÃO** de bens para garantir a dívida.",
  itens:[SF_EXEC.intro,
    "Se o pagamento não for feito no prazo, este mandado autoriza a penhora de bens, como veículos e imóveis, e a avaliação deles, para que possam ser vendidos e o valor usado no pagamento da dívida.",
    SF_EXEC.pag,SF_EXEC.emb,SF_EXEC.parc,SF_EXEC.pen,SF_T.advDef,SF_T.acordoV,SF_T.hcCit,SF_T.forca,SF_T.horario]}),
sfDef("C","citacao","Citação","MANDADO DE CITAÇÃO","",{ordem:SF_CIT,
  itens:["Você recebe esta citação para responder ao processo.",SF_P15,SF_T.advDef,SF_T.revel,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("C","conducao","Condução coercitiva","MANDADO DE CONDUÇÃO COERCITIVA","",{aud:1,dest:"outro",orientTit:"Local e orientações:",
  ordem:"determinou sua **CONDUÇÃO COERCITIVA** para garantir sua presença em audiência.",
  itens:["Este mandado é uma ordem da Justiça para conduzir você até a audiência, com apoio policial, se necessário.",
    "A medida foi determinada porque houve ausência em audiência anterior, sem justificativa, depois da intimação, ou porque sua presença é necessária para a audiência.",
    "A audiência foi marcada para {aud}.",
    "A condução serve apenas para garantir sua presença na audiência e não significa prisão.",SF_T.duvV,SF_T.horario]}),
sfDef("C","constatacao","Constatação","MANDADO DE CONSTATAÇÃO","",{campos:[SF_F.dilig("O que deve ser constatado","descreva a situação a constatar")],
  ordem:"determinou a **CONSTATAÇÃO** de uma situação.",
  itens:["Este mandado é uma ordem da Justiça para verificar e registrar a seguinte situação: {dilig}.",
    "A medida serve para confirmar uma informação importante para o processo.",SF_T.duvV,SF_T.horario]}),
sfDef("C","precatoria","Cumprimento de carta precatória","MANDADO DE CUMPRIMENTO DE CARTA PRECATÓRIA","",{
  campos:[{k:"deprecante",r:"Juízo que enviou a carta (deprecante)",t:"in",ph:"ex.: 2ª Vara Cível da Comarca de Goiânia"},SF_F.dilig("O que deve ser cumprido","ex.: citação da parte ré, intimação de testemunha, penhora de bem")],
  ordem:"determinou o **CUMPRIMENTO** de uma **CARTA PRECATÓRIA**.",
  itens:[d=>"Este mandado serve para cumprir um pedido de outro juízo"+(String(d.deprecante||"").trim()?" ("+sfSemPonto(d.deprecante)+")":"")+", enviado por carta precatória.",
    "Deve ser cumprido o seguinte: {dilig}.",SF_T.duvV,SF_T.horario]}),
sfDef("C","despejo","Despejo","MANDADO DE DESPEJO","",{campos:[SF_F.imovel],
  ordem:"determinou o **DESPEJO** dos ocupantes do imóvel indicado.",
  itens:["Este mandado é uma ordem da Justiça para que todas as pessoas que ocupam o seguinte imóvel o desocupem: {imovel}.",
    "No cumprimento, a ordem será explicada, será verificado se o imóvel já foi desocupado e, se preciso, será acompanhada a retirada das pessoas e dos bens.",
    "Se o prazo para sair já terminou, a desocupação pode ser feita à força. Se ainda estiver no prazo, você pode sair por conta própria e evitar o uso de força policial.",
    SF_T.advOri,SF_T.forca,SF_T.horario]}),
sfDef("C","diligencia","Diligência","MANDADO DE DILIGÊNCIA","",{campos:[SF_F.dilig()],
  ordem:"determinou uma **DILIGÊNCIA** para o andamento do processo.",
  itens:["Este mandado é uma ordem da Justiça para realizar a seguinte tarefa, necessária ao andamento do processo: {dilig}.",SF_T.duvV,SF_T.horario]}),
sfDef("C","entrega-bem","Entrega de bem móvel","MANDADO DE ENTREGA DE BEM MÓVEL","",{
  campos:[SF_F.bem("Bem a entregar"),{k:"receb",r:"A quem o bem deve ser entregue",t:"in",ph:"ex.: à parte autora, ou ao depositário Fulano de Tal",d:"vazio: à outra parte do processo"}],
  ordem:"determinou a **ENTREGA DE BEM MÓVEL** em favor da outra parte.",
  itens:[d=>"Você recebe este mandado porque a Justiça determinou que o seguinte bem seja entregue "+(sfSemPonto(d.receb)||"à outra parte do processo")+": {bem}.",
    SF_T.forca,SF_ENTRA("a entrega")]}),
sfDef("C","entrega-oficio","Entrega de ofício","MANDADO DE ENTREGA DE OFÍCIO","",{campos:[{k:"oficio",r:"Ofício n.",t:"in",meia:1,d:"opcional"}],semValor:1,
  ordem:"determinou a **ENTREGA DE OFÍCIO** para o andamento do processo.",
  itens:[d=>"Este mandado é uma ordem da Justiça para entregar um documento do processo (ofício"+(String(d.oficio||"").trim()?" n. "+sfSemPonto(d.oficio):"")+") a quem consta como destinatário.",
    "Se tiver dúvidas, procure a Vara."]}),
sfDef("C","imissao","Imissão na posse","MANDADO DE IMISSÃO NA POSSE","",{campos:[SF_F.imovel],
  ordem:"determinou a **IMISSÃO NA POSSE** do imóvel indicado em favor da outra parte.",
  itens:["Você recebe este mandado de imissão na posse porque a Justiça determinou que o seguinte imóvel seja entregue à outra parte do processo: {imovel}.",
    "A decisão resulta de processo em que a outra parte comprovou ter direito à posse do imóvel. Por isso, a Justiça autorizou a desocupação.",
    "Para garantir a entrada e a entrega do imóvel, o cumprimento pode incluir arrombamento e apoio policial, se necessário, com registro por escrito do que aconteceu.",
    SF_ENTRA("a imissão na posse")]}),
sfDef("C","int-depoimento","Intimação · depoimento pessoal","MANDADO DE INTIMAÇÃO","DEPOIMENTO PESSOAL",{aud:1,
  ordem:"determinou sua **INTIMAÇÃO** para prestar **DEPOIMENTO PESSOAL**.",
  itens:["Esta intimação chama você para prestar depoimento em audiência.",
    "A medida foi determinada porque é necessário que você esclareça fatos do processo à Justiça.",SF_AUDMARC,
    "Se você faltar sem motivo justificado, ou se recusar a depor, a Justiça pode considerar verdadeiros os fatos que dependem do seu esclarecimento.",SF_T.horario]}),
sfDef("C","int-extincao","Intimação · extinção do processo","MANDADO DE INTIMAÇÃO","EXTINÇÃO DO PROCESSO",{dest:"ativo",
  ordem:"determinou sua **INTIMAÇÃO** para que dê andamento ao processo.",
  itens:["Esta intimação dá a você o prazo de 5 (cinco) dias úteis para dar andamento ao processo.",
    "A medida foi determinada porque o processo está parado e pode ser encerrado sem que a Justiça decida o pedido.",SF_T.horario]}),
sfDef("C","int-hora-certa","Intimação · hora certa","MANDADO DE INTIMAÇÃO","HORA CERTA",{campos:SF_F.prov,
  ordem:"determinou sua **INTIMAÇÃO** para que cumpra o que está determinado abaixo.",
  itens:[SF_PROV,"Como há suspeita de que você se esconde para não receber a intimação, ela está sendo feita com hora marcada (intimação por hora certa).",
    "Se você não se manifestar no prazo, o processo seguirá normalmente.",SF_T.advMan,SF_T.acordoV,SF_T.horario]}),
sfDef("C","int-prosseguimento","Intimação · prosseguimento do feito","MANDADO DE INTIMAÇÃO","PROSSEGUIMENTO DO FEITO",{dest:"ativo",
  ordem:"determinou sua **INTIMAÇÃO** para dar andamento ao processo.",
  itens:["Esta intimação dá a você o prazo de 5 (cinco) dias para dar andamento ao processo.","Se nada for feito nesse prazo, o processo poderá ser encerrado.",SF_T.horario]}),
sfDef("C","int-penhora-online","Intimação da penhora on-line","MANDADO DE INTIMAÇÃO DA PENHORA ON-LINE","",{campos:[SF_F.reais("valorPen","Valor penhorado (R$)",1)],
  ordem:"determinou sua **INTIMAÇÃO** para que saiba da penhora de valores em sua conta bancária e, caso queira, faça sua defesa.",
  itens:["Esta intimação informa que foi penhorado o valor de {valor:valorPen} em sua conta bancária, e você pode se manifestar.",
    SF_T.advMan,SF_P15,SF_PERDE("o valor penhorado"),SF_T.acordoV,SF_T.hcInt,SF_T.horario]}),
sfDef("C","int-penhora","Intimação da penhora","MANDADO DE INTIMAÇÃO DA PENHORA","",{campos:[SF_F.bem("Bem penhorado")],
  ordem:"determinou sua **INTIMAÇÃO** para que saiba que foi penhorado o bem descrito abaixo e, caso queira, faça sua defesa.",
  itens:["Esta intimação informa a penhora do seguinte bem, e você pode se manifestar: {bem}.",
    SF_T.advMan,SF_P15,SF_PERDE("o bem penhorado"),SF_T.acordoV,SF_T.hcInt,SF_T.horario]}),
sfDef("C","int-indisponibilidade","Intimação de indisponibilidade de valores","MANDADO DE INTIMAÇÃO DE INDISPONIBILIDADE DE VALORES","",{campos:[SF_F.reais("valorBl","Valor bloqueado (R$)",1)],
  ordem:"determinou sua **INTIMAÇÃO** para que saiba do bloqueio de valores em sua conta bancária e, caso queira, se manifeste.",
  itens:["Esta intimação informa que foi bloqueado o valor de {valor:valorBl} em sua conta bancária, e você pode se manifestar.",
    SF_T.advMan,`Você tem o prazo de 5 (cinco) dias úteis para se manifestar, ${SF_T.juntada}.`,
    "Nesse prazo, você pode comprovar que o valor é impenhorável, como salário ou poupança até o limite legal, ou que o bloqueio passou do necessário.",
    "Se não se manifestar no prazo, o bloqueio pode ser convertido em penhora, e o valor será usado para pagar total ou parcialmente a dívida cobrada.",
    SF_T.acordoV,SF_T.hcInt,SF_T.horario]}),
sfDef("C","int-liminar","Intimação de liminar","MANDADO DE INTIMAÇÃO DE LIMINAR","",{campos:SF_F.liminar,
  ordem:"determinou sua **INTIMAÇÃO** para que tome conhecimento de medida **LIMINAR** concedida no processo.",
  itens:["Este mandado serve para cumprir uma ordem da Justiça.",SF_LIM,SF_T.advOri,SF_T.acordoV,SF_T.hcInt,SF_T.horario]}),
sfDef("C","int-testemunha","Intimação de testemunha","MANDADO DE INTIMAÇÃO DE TESTEMUNHA","",{aud:1,dest:"outro",
  ordem:"determinou sua **INTIMAÇÃO** para comparecer a uma audiência como **TESTEMUNHA**.",
  itens:["Esta intimação chama você como testemunha para comparecer a uma audiência de instrução e julgamento.",
    "Seu nome foi indicado para contar à Justiça o que sabe sobre os fatos do processo.",SF_AUDMARC,
    "Sua presença é obrigatória. Se faltar sem motivo justificado, a Justiça pode determinar sua condução coercitiva, com apoio policial, e você pode responder pelas despesas do adiamento da audiência.",
    SF_TRAB,SF_T.policia,SF_T.horario]}),
sfDef("C","ms-intimacao","Intimação e notificação · mandado de segurança","MANDADO DE INTIMAÇÃO E NOTIFICAÇÃO","MANDADO DE SEGURANÇA",{campos:SF_F.liminar,semValor:1,
  ordem:"determinou sua **INTIMAÇÃO** sobre a liminar concedida e sua **NOTIFICAÇÃO** para prestar informações.",
  itens:["Esta intimação informa a medida liminar concedida em mandado de segurança, e esta notificação pede que você preste informações.",
    SF_LIM,"Você tem o prazo de 10 (dez) dias para prestar informações.",SF_T.horario]}),
sfDef("C","int-pagamento","Intimação para pagamento · cumprimento de sentença","MANDADO DE INTIMAÇÃO PARA PAGAMENTO","CUMPRIMENTO DE SENTENÇA",{
  ordem:"determinou sua **INTIMAÇÃO** para que pague a dívida ou se manifeste.",
  itens:[SF_CS.intro,SF_CS.venc,`Você tem o prazo de 15 (quinze) dias úteis, ${SF_T.juntada}, para pagar a dívida.`,
    "Se não pagar nesse prazo, a dívida aumenta em 10% (dez por cento) de multa e mais 10% (dez por cento) de honorários do advogado da outra parte, e seus bens podem ser penhorados. Depois disso, começa novo prazo de 15 (quinze) dias úteis para você apresentar defesa (impugnação).",
    SF_T.advMan,SF_T.acordoV,SF_T.hcInt,SF_T.horario]}),
sfDef("C","intimacao","Intimação","MANDADO DE INTIMAÇÃO","",{campos:SF_F.prov,
  ordem:"determinou sua **INTIMAÇÃO** para que cumpra o que está determinado abaixo.",
  itens:[SF_PROV,SF_T.horario]}),
sfDef("C","ms-notificacao","Notificação · mandado de segurança","MANDADO DE NOTIFICAÇÃO","MANDADO DE SEGURANÇA",{semValor:1,
  ordem:"determinou sua **NOTIFICAÇÃO** para que preste informações.",
  itens:["Esta notificação informa a impetração de mandado de segurança e pede que você preste informações.",
    "Você tem o prazo de 10 (dez) dias para prestar informações.",SF_T.horario]}),
sfDef("C","penhora-bem","Penhora, avaliação e intimação · bem específico","MANDADO DE PENHORA, AVALIAÇÃO E INTIMAÇÃO","BEM ESPECÍFICO",{
  campos:[SF_F.bem("Bem a penhorar e avaliar"),SF_F.reais("valorDiv","Valor atualizado da dívida (R$)")],
  ordem:"determinou a **PENHORA** e a **AVALIAÇÃO** de seus bens e sua **INTIMAÇÃO** para manifestação.",
  itens:["Este mandado é uma ordem da Justiça para penhorar e avaliar o seguinte bem de sua propriedade: {bem}.",
    d=>"A medida serve para pagar a dívida cobrada no processo"+(d.valorDiv?", no valor atualizado de {valor:valorDiv}":"")+".",
    `Você tem o prazo de 15 (quinze) dias úteis para se manifestar, ${SF_T.juntada}.`,SF_T.advMan,SF_T.acordoV,SF_T.hcInt,SF_T.forca,SF_T.horario]}),
sfDef("C","penhora","Penhora, avaliação e intimação","MANDADO DE PENHORA, AVALIAÇÃO E INTIMAÇÃO","",{
  campos:[SF_F.reais("valorDiv","Valor atualizado da dívida (R$)")],
  ordem:"determinou a **PENHORA** e a **AVALIAÇÃO** de seus bens e sua **INTIMAÇÃO** para manifestação.",
  itens:["Este mandado é uma ordem da Justiça para penhorar e avaliar bens de sua propriedade, em valor suficiente para pagar a dívida.",
    d=>"A medida serve para pagar a dívida cobrada no processo"+(d.valorDiv?", no valor atualizado de {valor:valorDiv}":"")+".",
    `Você tem o prazo de 15 (quinze) dias úteis para se manifestar, ${SF_T.juntada}.`,SF_T.advMan,SF_T.acordoV,SF_T.hcInt,SF_T.forca,SF_T.horario]}),
sfDef("C","reintegracao","Reintegração de posse","MANDADO DE REINTEGRAÇÃO DE POSSE","",{campos:[SF_F.imovel],
  ordem:"determinou a **REINTEGRAÇÃO DE POSSE** do imóvel indicado em favor da parte autora.",
  itens:["Você recebe este mandado de reintegração de posse porque a Justiça determinou que o seguinte imóvel seja entregue à parte autora do processo: {imovel}.",
    "A decisão resulta de processo em que a parte autora comprovou ter direito à posse do imóvel. Por isso, a Justiça autorizou a desocupação.",
    "Para garantir a entrada e a entrega do imóvel, o cumprimento pode incluir arrombamento e apoio policial, se necessário, com registro por escrito do que aconteceu.",
    SF_ENTRA("a reintegração de posse")]}),

/* ===================== FAMÍLIA ===================== */
sfDef("F","busca-incapaz","Busca e apreensão de incapaz e citação","MANDADO DE BUSCA E APREENSÃO DE INCAPAZ E CITAÇÃO","",{
  campos:[{k:"pessoa",r:"Pessoa a ser buscada",t:"in",req:1,meia:1,ph:"nome completo"},{k:"entregar",r:"A quem entregá-la",t:"in",req:1,meia:1,ph:"nome de quem recebe a pessoa"}],
  ordem:"determinou a **BUSCA E APREENSÃO** de pessoa incapaz e sua **CITAÇÃO** para que saiba que existe um processo judicial em aberto contra você e, caso queira, apresente defesa.",
  itens:["Este mandado é uma ordem da Justiça para buscar {pessoa}, pessoa incapaz, e entregá-la a {entregar}.",
    SF_P15,SF_T.revel,SF_T.advDef,SF_T.hcCit,SF_T.forca,SF_T.horario]}),
sfDef("F","cit-alimentos","Citação · ação de alimentos","MANDADO DE CITAÇÃO","AÇÃO DE ALIMENTOS",{ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a uma ação de alimentos.",
    "Nesse tipo de processo, alguém pede à Justiça que outra pessoa pague ajuda financeira (pensão) para necessidades básicas, como alimentação, moradia, saúde e educação.",
    SF_P15,SF_T.advDef,SF_T.revel,SF_T.acordoV,SF_T.hcCit,SF_T.horario]}),
sfDef("F","prisao-civil","Intimação · prisão civil (art. 528 do CPC)","MANDADO DE INTIMAÇÃO","ART. 528 DO CPC",{
  ordem:"determinou sua **INTIMAÇÃO** para que pague a dívida de pensão alimentícia, prove que pagou ou justifique por que não pode pagar.",
  itens:["Esta intimação informa que foi iniciado contra você o cumprimento de decisão que fixou pensão alimentícia, para cobrar parcelas não pagas.",
    `Você tem o prazo de 3 (três) dias úteis, ${SF_T.juntada}, para pagar a dívida, provar que já pagou ou explicar por que não pode pagar.`,
    "Se não pagar ou se a justificativa não for aceita, a Justiça pode decretar sua prisão por 1 (um) a 3 (três) meses, em regime fechado, além de mandar protestar a decisão.",
    "A prisão não dispensa o pagamento das parcelas vencidas nem das que vencerem.",
    SF_T.advMan,SF_T.acordoV,SF_T.hcInt,SF_T.horario]}),

/* ===================== JUIZADO ESPECIAL CÍVEL ===================== */
sfDef("J","avaliacao-int","Avaliação e intimação","MANDADO DE AVALIAÇÃO E INTIMAÇÃO","",{
  campos:[SF_F.bem("Bem a avaliar"),{k:"prazoMan",r:"Prazo para se manifestar sobre a avaliação",t:"in",req:1,meia:1,ph:"ex.: 5 dias úteis"}],
  ordem:"determinou a **AVALIAÇÃO** do bem indicado e sua **INTIMAÇÃO** para manifestação.",
  itens:["Este mandado é uma ordem da Justiça para avaliar o seguinte bem: {bem}.",
    "A avaliação serve para saber o valor justo do bem, necessário para o andamento do processo.",
    `Você tem o prazo de {prazo:prazoMan} para se manifestar sobre a avaliação, ${SF_T.receb}.`,SF_T.duvJ,SF_T.forca,SF_T.horario]}),
sfDef("J","avaliacao","Avaliação","MANDADO DE AVALIAÇÃO","",{campos:[SF_F.bem("Bem a avaliar")],
  ordem:"determinou a **AVALIAÇÃO** do bem indicado.",
  itens:["Este mandado é uma ordem da Justiça para avaliar o seguinte bem: {bem}.",
    "A avaliação serve para saber o valor justo do bem, necessário para o andamento do processo.",SF_T.duvJ,SF_T.forca,SF_T.horario]}),
sfDef("J","cit-execucao","Citação · execução","MANDADO DE CITAÇÃO","AÇÃO DE EXECUÇÃO",{
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo de execução contra você.",
  itens:[SF_EXEC.intro,`Você tem o prazo de 3 (três) dias úteis, ${SF_T.receb}, para pagar o valor cobrado. Se não pagar, seus bens podem ser penhorados.`,
    SF_EXEC.parc.replace("Em vez da defesa, você","Você"),"Se as parcelas não forem pagas corretamente, podem ser aplicadas multas e outras penalidades previstas em lei.",
    SF_T.jecAdv(),SF_T.acordoJ,SF_T.hcCit,SF_T.horario]}),
sfDef("J","cit-int-conciliacao","Citação e intimação · audiência de conciliação","MANDADO DE CITAÇÃO E INTIMAÇÃO","AUDIÊNCIA DE CONCILIAÇÃO · LEI N. 9.099/1995",{aud:1,
  campos:[{k:"prazoDef",r:"Prazo da defesa",t:"sel",op:["15 dias úteis, contados da audiência de conciliação, se não houver acordo","15 dias úteis, contados do dia útil seguinte ao recebimento do mandado","Até a audiência de instrução e julgamento"]}],
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo judicial em aberto contra você e sua **INTIMAÇÃO** para comparecer à **AUDIÊNCIA** marcada.",
  itens:["Você recebe esta citação para comparecer a uma audiência de conciliação em um processo movido contra você.",SF_AUDMARC,SF_PRES_OBR,SF_JEC_REV,
    d=>/^até/i.test(d.prazoDef||"")?"Se não houver acordo, sua defesa poderá ser apresentada até a audiência de instrução e julgamento."
      :/recebimento/.test(d.prazoDef||"")?SF_P15J:"Se não houver acordo, você terá o prazo de 15 (quinze) dias úteis para apresentar defesa, contado da audiência de conciliação.",
    SF_T.jecAdv(),SF_T.hcCit,SF_T.horario]}),
sfDef("J","cit-int-liminar","Citação e intimação · liminar","MANDADO DE CITAÇÃO E INTIMAÇÃO","LIMINAR",{campos:SF_F.liminar,
  ordem:"determinou sua **CITAÇÃO** e **INTIMAÇÃO** para que saiba que existe um processo judicial em aberto contra você e, caso queira, faça sua defesa.",
  itens:["Você recebe esta citação para responder a um processo movido contra você e, assim, tem a oportunidade de se defender.",
    SF_T.jecAdv(),SF_LIM,SF_P15J,SF_T.revel,SF_T.acordoJ,SF_T.hcCit,SF_T.horario]}),
sfDef("J","cit-penhora","Citação, penhora e avaliação · execução","MANDADO DE CITAÇÃO, PENHORA E AVALIAÇÃO","AÇÃO DE EXECUÇÃO",{
  ordem:"determinou sua **CITAÇÃO** para que saiba que existe um processo de execução contra você e, se não houver pagamento, a **PENHORA** e a **AVALIAÇÃO** de bens para garantir a dívida.",
  itens:[SF_EXEC.intro,
    "Se o pagamento não for feito no prazo, este mandado autoriza a penhora de bens, como veículos e imóveis, e a avaliação deles, para que possam ser vendidos e o valor usado no pagamento da dívida.",
    `Você tem o prazo de 3 (três) dias úteis, ${SF_T.receb}, para pagar o valor cobrado ou indicar bens à penhora, e o prazo de 15 (quinze) dias úteis para apresentar defesa, se entender que a cobrança é indevida.`,
    SF_EXEC.parc,"Se a defesa for rejeitada ou se as parcelas não forem pagas corretamente, podem ser aplicadas multas e outras penalidades previstas em lei.",
    SF_T.jecAdv(),SF_T.revel,SF_T.acordoJ,SF_T.hcCit,SF_T.forca,SF_T.horario]}),
sfDef("J","citacao","Citação","MANDADO DE CITAÇÃO","",{ordem:SF_CIT,
  itens:["Você recebe esta citação para responder a um processo.",SF_T.jecAdv(),SF_P15J,SF_T.revel,SF_T.acordoJ,SF_T.hcCit,SF_T.horario]}),
sfDef("J","precatoria","Cumprimento de carta precatória","MANDADO DE CUMPRIMENTO DE CARTA PRECATÓRIA","",{
  campos:[{k:"deprecante",r:"Juízo que enviou a carta (deprecante)",t:"in",ph:"ex.: Juizado Especial Cível da Comarca de Goiânia"},SF_F.dilig("O que deve ser cumprido","ex.: citação da parte ré, intimação de testemunha, penhora de bem")],
  ordem:"determinou o **CUMPRIMENTO** de uma **CARTA PRECATÓRIA**.",
  itens:[d=>"Este mandado serve para cumprir um pedido de outro juízo"+(String(d.deprecante||"").trim()?" ("+sfSemPonto(d.deprecante)+")":"")+", enviado por carta precatória.",
    "Deve ser cumprido o seguinte: {dilig}.",SF_T.duvJ,SF_T.horario]}),
sfDef("J","diligencia","Diligência","MANDADO DE DILIGÊNCIA","",{campos:[SF_F.dilig()],
  ordem:"determinou uma **DILIGÊNCIA** para o andamento do processo.",
  itens:["Este mandado é uma ordem da Justiça para realizar a seguinte tarefa, necessária ao andamento do processo: {dilig}.",SF_T.duvJ,SF_T.horario]}),
sfDef("J","entrega-oficio","Entrega de ofício","MANDADO DE ENTREGA DE OFÍCIO","",{campos:[{k:"oficio",r:"Ofício n.",t:"in",meia:1,d:"opcional"}],semValor:1,
  ordem:"determinou a **ENTREGA DE OFÍCIO** para o andamento do processo.",
  itens:[d=>"Este mandado é uma ordem da Justiça para entregar um documento do processo (ofício"+(String(d.oficio||"").trim()?" n. "+sfSemPonto(d.oficio):"")+") a quem consta como destinatário.",
    "Se tiver dúvidas, procure o Juizado."]}),
sfDef("J","imissao","Imissão na posse","MANDADO DE IMISSÃO NA POSSE","",{campos:[SF_F.imovel],
  ordem:"determinou a **IMISSÃO NA POSSE** do imóvel indicado em favor da outra parte.",
  itens:["Você recebe este mandado de imissão na posse porque a Justiça determinou que o seguinte imóvel seja entregue à outra parte do processo: {imovel}.",
    "A decisão resulta de processo em que a outra parte comprovou ter direito à posse do imóvel. Por isso, a Justiça autorizou a desocupação.",
    "Para garantir a entrada e a entrega do imóvel, o cumprimento pode incluir arrombamento e apoio policial, se necessário, com registro por escrito do que aconteceu.",
    SF_ENTRA("a imissão na posse")]}),
sfDef("J","int-conc-autor","Intimação da parte autora · audiência de conciliação","MANDADO DE INTIMAÇÃO DA PARTE AUTORA","AUDIÊNCIA DE CONCILIAÇÃO",{aud:1,dest:"ativo",
  ordem:"determinou sua **INTIMAÇÃO** para comparecer à **AUDIÊNCIA** marcada.",
  itens:["Esta intimação chama você para comparecer a uma audiência de conciliação.",
    "Na audiência, as partes tentam chegar a um acordo, com a ajuda de conciliador.",SF_AUDMARC,SF_JEC_AUT,SF_T.horario]}),
sfDef("J","int-conc-requerido","Intimação da parte ré · audiência de conciliação","MANDADO DE INTIMAÇÃO","AUDIÊNCIA DE CONCILIAÇÃO · LEI N. 9.099/1995",{aud:1,
  ordem:"determinou sua **INTIMAÇÃO** para comparecer à **AUDIÊNCIA** marcada.",
  itens:["Esta intimação chama você para comparecer a uma audiência de conciliação em um processo movido contra você.",SF_AUDMARC,SF_PRES_OBR,SF_JEC_REV,SF_T.hcInt,SF_T.horario]}),
sfDef("J","int-aij-autor","Intimação da parte autora · audiência de instrução e julgamento","MANDADO DE INTIMAÇÃO DA PARTE AUTORA","AUDIÊNCIA DE INSTRUÇÃO E JULGAMENTO",{aud:1,dest:"ativo",
  ordem:"determinou sua **INTIMAÇÃO** para comparecer à **AUDIÊNCIA** marcada.",
  itens:["Esta intimação chama você para comparecer a uma audiência de instrução e julgamento.",
    "Na audiência, a Justiça ouve as partes e as testemunhas e examina as provas para julgar o processo.",SF_AUDMARC,SF_JEC_AUT,
    "Leve suas testemunhas, até o máximo de 3 (três), e os documentos que quiser apresentar.",SF_T.horario]}),
sfDef("J","int-aij-requerido","Intimação da parte ré · audiência de instrução e julgamento","MANDADO DE INTIMAÇÃO DA PARTE RÉ","AUDIÊNCIA DE INSTRUÇÃO E JULGAMENTO",{aud:1,
  ordem:"determinou sua **INTIMAÇÃO** para comparecer à **AUDIÊNCIA** marcada.",
  itens:["Esta intimação chama você para comparecer a uma audiência de instrução e julgamento em um processo movido contra você.",
    "Na audiência, a Justiça ouve as partes e as testemunhas e examina as provas para julgar o processo.",SF_AUDMARC,SF_PRES_OBR,SF_JEC_REV,
    "Se ainda não apresentou defesa, você pode apresentá-la na audiência. Leve suas testemunhas, até o máximo de 3 (três), e os documentos que quiser apresentar.",
    SF_T.jecAdv(),SF_T.hcInt,SF_T.horario]}),
sfDef("J","int-aij-testemunha","Intimação de testemunha · audiência de instrução e julgamento","MANDADO DE INTIMAÇÃO DE TESTEMUNHA","AUDIÊNCIA DE INSTRUÇÃO E JULGAMENTO",{aud:1,dest:"outro",
  ordem:"determinou sua **INTIMAÇÃO** para comparecer à **AUDIÊNCIA** marcada, como **TESTEMUNHA**.",
  itens:["Esta intimação chama você como testemunha para comparecer a uma audiência de instrução e julgamento.",
    "Seu nome foi indicado para contar à Justiça o que sabe sobre os fatos do processo.",SF_AUDMARC,
    "Sua presença é obrigatória. Se faltar sem motivo justificado, a Justiça pode determinar sua condução coercitiva, com apoio policial, se necessário.",
    SF_TRAB,SF_T.policia,SF_T.horario]}),
sfDef("J","int-indisponibilidade","Intimação · indisponibilidade de valores","MANDADO DE INTIMAÇÃO","INDISPONIBILIDADE DE VALORES",{campos:[SF_F.reais("valorBl","Valor bloqueado (R$)",1)],
  ordem:"determinou sua **INTIMAÇÃO** para que saiba do bloqueio de valores em sua conta bancária e, caso queira, se manifeste.",
  itens:["Esta intimação informa que foi bloqueado o valor de {valor:valorBl} em sua conta bancária, e você pode se manifestar.",
    SF_T.jecAdv("se manifestar"),`Você tem o prazo de 5 (cinco) dias úteis para se manifestar, ${SF_T.receb}.`,
    "Nesse prazo, você pode comprovar que o valor é impenhorável, como salário ou poupança até o limite legal, ou que o bloqueio passou do necessário.",
    "Se não se manifestar no prazo, o bloqueio pode ser convertido em penhora, e o valor será usado para pagar total ou parcialmente a dívida cobrada.",
    SF_T.acordoJ,SF_T.hcInt,SF_T.horario]}),
sfDef("J","int-penhora-conc","Intimação · penhora e audiência de conciliação","MANDADO DE INTIMAÇÃO","PENHORA E AUDIÊNCIA DE CONCILIAÇÃO",{aud:1,campos:[SF_F.bem("Bem penhorado")],
  ordem:"determinou sua **INTIMAÇÃO** sobre a **PENHORA** do bem descrito abaixo, para que apresente defesa e compareça à **AUDIÊNCIA DE CONCILIAÇÃO**.",
  itens:["Esta intimação informa a penhora de bem no processo e chama você para a audiência de conciliação.",SF_AUDMARC,SF_PRES_OBR,
    "A penhora recaiu sobre o seguinte bem: {bem}.",SF_T.jecAdv(),"Sua defesa (embargos) pode ser apresentada até a audiência.",
    "Se não apresentar defesa, você pode perder o bem penhorado, que será usado para pagar total ou parcialmente a dívida cobrada.",SF_T.hcInt,SF_T.horario]}),
sfDef("J","int-penhora-online-conc","Intimação · penhora on-line e audiência de conciliação","MANDADO DE INTIMAÇÃO","PENHORA ON-LINE E AUDIÊNCIA DE CONCILIAÇÃO",{aud:1,campos:[SF_F.reais("valorPen","Valor penhorado (R$)",1)],
  ordem:"determinou sua **INTIMAÇÃO** sobre a **PENHORA** de valores em sua conta bancária, para que apresente defesa e compareça à **AUDIÊNCIA DE CONCILIAÇÃO**.",
  itens:["Esta intimação informa que foi penhorado o valor de {valor:valorPen} em sua conta bancária e chama você para a audiência de conciliação.",SF_AUDMARC,SF_PRES_OBR,
    SF_T.jecAdv(),"Sua defesa (embargos) pode ser apresentada até a audiência.",
    "Se não apresentar defesa, você pode perder o valor penhorado, que será usado para pagar total ou parcialmente a dívida cobrada.",SF_T.hcInt,SF_T.horario]}),
sfDef("J","int-penhora-online","Intimação · penhora on-line","MANDADO DE INTIMAÇÃO","PENHORA ON-LINE",{campos:[SF_F.reais("valorPen","Valor penhorado (R$)")],
  ordem:"determinou sua **INTIMAÇÃO** para que saiba da penhora de valores em sua conta bancária e, caso queira, faça sua defesa.",
  itens:[d=>d.valorPen?"Esta intimação informa que foi penhorado o valor de {valor:valorPen} em sua conta bancária, e você pode se manifestar.":"Esta intimação informa a penhora de valores em sua conta bancária, e você pode se manifestar.",
    SF_T.jecAdv("se manifestar"),SF_P15J,SF_PERDE("o valor penhorado"),SF_T.acordoJ,SF_T.hcInt,SF_T.horario]}),
sfDef("J","int-penhora","Intimação · penhora","MANDADO DE INTIMAÇÃO","PENHORA",{campos:[SF_F.bem("Bem penhorado")],
  ordem:"determinou sua **INTIMAÇÃO** para que saiba que foi **PENHORADO** o bem descrito abaixo e, caso queira, faça sua defesa.",
  itens:["Esta intimação informa a penhora do seguinte bem, e você pode se manifestar: {bem}.",
    SF_T.jecAdv("se manifestar"),SF_P15J,SF_PERDE("o bem penhorado"),SF_T.acordoJ,SF_T.hcInt,SF_T.horario]}),
sfDef("J","int-pagamento","Intimação para pagamento · cumprimento de sentença","MANDADO DE INTIMAÇÃO PARA PAGAMENTO","CUMPRIMENTO DE SENTENÇA",{
  ordem:"determinou sua **INTIMAÇÃO** para que pague a dívida ou se manifeste.",
  itens:[SF_CS.intro,SF_CS.venc,`Você tem o prazo de 15 (quinze) dias úteis, ${SF_T.receb}, para pagar a dívida.`,
    "Se não pagar nesse prazo, a dívida aumenta em 10% (dez por cento) de multa, e seus bens podem ser penhorados. Depois disso, começa novo prazo de 15 (quinze) dias úteis para você apresentar defesa (impugnação).",
    SF_T.jecAdv("se manifestar"),SF_T.acordoJ,SF_T.hcInt,SF_T.horario]}),
sfDef("J","intimacao","Intimação","MANDADO DE INTIMAÇÃO","",{campos:SF_F.prov,
  ordem:"determinou sua **INTIMAÇÃO** para que cumpra o que está determinado abaixo.",
  itens:[SF_PROV,SF_T.horario]}),
sfDef("J","penhora-int-bem","Penhora, avaliação e intimação · bem específico","MANDADO DE PENHORA, AVALIAÇÃO E INTIMAÇÃO","BEM ESPECÍFICO",{campos:[SF_F.bem("Bem a penhorar e avaliar")],
  ordem:"determinou a **PENHORA** e a **AVALIAÇÃO** de seus bens e sua **INTIMAÇÃO** para manifestação.",
  itens:["Este mandado é uma ordem da Justiça para penhorar e avaliar o seguinte bem de sua propriedade: {bem}.",
    "A medida serve para pagar a dívida cobrada no processo.",`Você tem o prazo de 15 (quinze) dias úteis para se manifestar, ${SF_T.receb}.`,
    SF_T.jecAdv("se manifestar"),SF_T.acordoJ,SF_T.hcInt,SF_T.forca,SF_T.horario]}),
sfDef("J","penhora-int","Penhora, avaliação e intimação","MANDADO DE PENHORA, AVALIAÇÃO E INTIMAÇÃO","",{campos:[SF_F.reais("valorDiv","Valor da dívida (R$)")],
  ordem:"determinou a **PENHORA** e a **AVALIAÇÃO** de seus bens e sua **INTIMAÇÃO** para manifestação.",
  itens:["Este mandado é uma ordem da Justiça para penhorar e avaliar bens de sua propriedade, em valor suficiente para pagar a dívida.",
    d=>"A medida serve para pagar a dívida cobrada no processo"+(d.valorDiv?", no valor de {valor:valorDiv}":"")+".",
    `Você tem o prazo de 15 (quinze) dias úteis para se manifestar, ${SF_T.receb}.`,SF_T.jecAdv("se manifestar"),SF_T.acordoJ,SF_T.hcInt,SF_T.forca,SF_T.horario]}),
sfDef("J","penhora-bem","Penhora e avaliação · bem específico","MANDADO DE PENHORA E AVALIAÇÃO","BEM ESPECÍFICO",{campos:[SF_F.bem("Bem a penhorar e avaliar")],
  ordem:"determinou a **PENHORA** e a **AVALIAÇÃO** de seus bens.",
  itens:["Este mandado é uma ordem da Justiça para penhorar e avaliar o seguinte bem de sua propriedade: {bem}.",
    "A medida serve para pagar a dívida cobrada no processo.",SF_T.acordoJ,SF_T.forca,SF_T.horario]}),
sfDef("J","penhora","Penhora e avaliação","MANDADO DE PENHORA E AVALIAÇÃO","",{campos:[SF_F.reais("valorDiv","Valor da dívida (R$)")],
  ordem:"determinou a **PENHORA** e a **AVALIAÇÃO** de seus bens.",
  itens:["Este mandado é uma ordem da Justiça para penhorar e avaliar bens de sua propriedade, em valor suficiente para pagar a dívida.",
    d=>"A medida serve para pagar a dívida cobrada no processo"+(d.valorDiv?", no valor de {valor:valorDiv}":"")+".",SF_T.acordoJ,SF_T.forca,SF_T.horario]}),
sfDef("J","remocao","Remoção","MANDADO DE REMOÇÃO","",{
  campos:[SF_F.bem("Bem a remover"),{k:"destino",r:"Para onde o bem será levado",t:"in",ph:"ex.: depósito público, ou guarda do depositário Fulano de Tal",d:"opcional"}],
  ordem:"determinou a **REMOÇÃO** de um bem.",
  itens:[d=>"Este mandado é uma ordem da Justiça para remover o seguinte bem: {bem}"+(String(d.destino||"").trim()?". O bem será levado para "+sfSemPonto(d.destino):"")+".",
    "A medida foi determinada porque é necessária para o andamento do processo.",SF_T.duvJ,SF_T.horario]}),

/* ===================== INFÂNCIA E JUVENTUDE ===================== */
sfDef("I","depoimento-especial","Intimação · depoimento especial presencial","MANDADO DE INTIMAÇÃO","DEPOIMENTO ESPECIAL · AUDIÊNCIA PRESENCIAL",{aud:1,presencial:1,semOrient:1,dest:"outro",semValor:1,
  polos:["Parte autora","Parte representada"],audRot:"Depoimento",
  ordem:"determinou sua **INTIMAÇÃO** para prestar **DEPOIMENTO ESPECIAL**, de forma presencial, em sala do Fórum.",
  itens:["Esta intimação chama você para prestar depoimento à Justiça.",
    "A medida foi determinada para você contar o que sabe sobre os fatos do processo.",
    "O depoimento foi marcado para {aud}, e será presencial, conforme as orientações abaixo.",SF_T.horario],
  secoes:[d=>({tit:"Orientações para o depoimento especial:",itens:[
    String(d.audLocal||"").trim()?"O depoimento será colhido em sala do Fórum: {audLocal}.":"O depoimento será colhido em sala do Fórum mais perto da sua casa.",
    "Chegue com 30 (trinta) minutos de antecedência.","Vá com uma pessoa responsável por você.",
    "O depoimento será feito em sala separada da sala de audiência.",
    "A escuta será feita por profissional com capacitação no Protocolo Brasileiro de Entrevista Forense.",
    "Se você mudou de endereço, informe no momento em que receber esta intimação.",
    ...expParas(d.audObs).map(expPonto)]}),
    {ic:"exc",tit:"Direitos da vítima ou testemunha no depoimento especial:",itens:[
    "**Falta justificada ao trabalho:** se precisar comparecer como vítima ou testemunha, sua falta ao trabalho pode ser justificada. Peça a declaração de comparecimento à equipe do Fórum no dia da audiência.",
    "**Proteção e bem-estar:** "+SF_VIT[1].charAt(0).toLowerCase()+SF_VIT[1].slice(1),
    "**Sigilo e privacidade:** "+SF_VIT[2].charAt(0).toLowerCase()+SF_VIT[2].slice(1),
    "**Respeito à sua dignidade:** "+SF_VIT[3].charAt(0).toLowerCase()+SF_VIT[3].slice(1,-1)+". O depoimento trata apenas do fato apurado.",
    "**Direito ao silêncio:** "+SF_VIT[4].charAt(0).toLowerCase()+SF_VIT[4].slice(1)]}]}),
sfDef("I","medida-protetiva","Intimação da vítima · medida protetiva","MANDADO DE INTIMAÇÃO DA VÍTIMA","MEDIDA PROTETIVA",{dest:"outro",semValor:1,
  polos:["Parte autora","Parte representada"],
  campos:[{k:"medidas",r:"Medidas protetivas concedidas",t:"ta",lin:90,req:1,ph:"uma medida por linha, como na decisão. ex.: proibição de aproximação da vítima, a menos de 300 metros"}],
  ordem:"determinou sua **INTIMAÇÃO** para conhecimento de **MEDIDA PROTETIVA**.",
  itens:["Esta intimação informa que a Justiça concedeu medidas para sua proteção, descritas abaixo.",SF_T.horario],
  secoes:[d=>({tit:"Medidas protetivas concedidas:",itens:String(d.medidas||"").split(/\n+/).map(x=>x.trim().replace(/^[-•*\d.)\s]+/,"")).filter(Boolean).map(expPonto)}),
    {ic:"exc",tit:"Direitos da vítima:",itens:SF_VIT}]}),
sfDef("I","vitima-aij","Intimação da vítima · audiência de instrução e julgamento presencial","MANDADO DE INTIMAÇÃO DA VÍTIMA","AUDIÊNCIA DE INSTRUÇÃO E JULGAMENTO PRESENCIAL",{aud:1,presencial:1,dest:"outro",semValor:1,
  polos:["Parte autora","Parte representada"],
  ordem:"determinou sua **INTIMAÇÃO** para comparecer a uma **AUDIÊNCIA PRESENCIAL**.",
  itens:["Esta intimação chama você para comparecer a uma audiência e prestar depoimento à Justiça.",
    "A medida foi determinada para que você responda a perguntas sobre o fato de que foi vítima.",
    "A audiência foi marcada para {aud}, e será presencial, conforme as orientações abaixo.",SF_T.policia,SF_T.horario],
  secoes:[{ic:"exc",tit:"Direitos da vítima:",itens:SF_VIT}]})
];

/* ---------- um item só no menu: "Mandado" ----------
   A área (Cível, Família, Juizado Especial Cível, Infância) sai da classe lida na decisão, com troca à mão.
   Os 84 modelos ficam como variantes: cada item da lista escolhe a variante pela área e, quando há,
   pelo tipo de ação ou pelo campo opcional (bem específico, prazo de manifestação). */
const SF_DOC={};SF_DOCS.forEach(x=>{SF_DOC[x.id]=x});
const SF_AREAS=[["C","Cível"],["F","Família"],["J","Juizado Especial Cível"],["I","Infância e Juventude"]];
const c_=k=>"mand-civ-"+k,j_=k=>"mand-jec-"+k,f_=k=>"mand-fam-"+k,i_=k=>"mand-inf-"+k;
const temBem=d=>!!String(d.bem||"").trim();
// v: variante por área (texto = id; função (d) => id). sel: escolha explícita (op por área: [rótulo, id]).
const SF_ITENS=[
 // Citação
 {k:"citacao",g:"Citação",n:"Citação",sin:"citar defesa contestação usucapião monitória alimentos consignação execução prestação de contas demarcação divisão cautelar arbitral apelação contrarrazões busca e apreensão",
  sel:{r:"Tipo de ação",op:{
   C:[["Comum (sem explicação própria)",c_("citacao")],["Busca e apreensão (financiamento)",c_("cit-busca")],["Consignação em pagamento",c_("cit-consignacao")],["Consignação em pagamento de aluguel",c_("cit-consig-locacao")],
      ["Cumprimento de sentença arbitral",c_("cit-arbitral")],["Demarcação ou divisão",c_("cit-demarcacao")],["Execução (sem penhora no mandado)",c_("cit-execucao")],["Monitória · pagamento em dinheiro",c_("monitoria-quantia")],
      ["Monitória · entrega de coisa",c_("monitoria-coisa")],["Possessória",c_("cit-possessoria")],["Prestação de contas",c_("cit-contas")],["Resposta à apelação (arts. 331 e 332 do CPC)",c_("cit-apelacao")],
      ["Tutela cautelar antecedente",c_("cit-cautelar")],["Usucapião",c_("cit-usucapiao")]],
   F:[["Ação de alimentos",f_("cit-alimentos")],["Comum (sem explicação própria)",c_("citacao")]],
   J:[["Comum (sem explicação própria)",j_("citacao")],["Execução (sem penhora no mandado)",j_("cit-execucao")]]},
   auto:(P,a)=>{const c=expNorm(P.classe);if(a==="F")return/aliment/.test(c)?0:1;
     const R=a==="J"?[[/execu/,1]]:[[/busca e apreens/,1],[/consigna.*alug|locac/,3],[/consigna/,2],[/arbitra/,4],[/demarca|divis/,5],[/execucao de titulo|^execucao/,6],[/monitori/,7],[/possess|reintegra|manutencao de posse|interdito/,9],[/exigir contas|prestacao de contas/,10],[/cautelar/,12],[/usucapi/,13]];
     const m=R.find(r=>r[0].test(c));return m?m[1]:0}}},
 {k:"cit-hora-certa",g:"Citação",n:"Citação por hora certa",sin:"ocultação esconde",v:{C:c_("cit-hora-certa")}},
 {k:"cit-conciliacao",g:"Citação",n:"Citação e intimação para audiência de conciliação",sin:"cejusc conciliação audiência mediação",v:{C:c_("cit-int-conciliacao"),J:j_("cit-int-conciliacao")}},
 {k:"cit-liminar",g:"Citação",n:"Citação e intimação de liminar",sin:"tutela de urgência antecipada liminar despejo desocupação possessória",
  sel:{r:"Tipo de ação",op:{C:[["Comum",c_("cit-int-liminar")],["Possessória",c_("cit-int-possessoria")],["Despejo (desocupação em 15 dias)",c_("cit-despejo")]],J:[["Comum",j_("cit-int-liminar")]]},
   auto:(P,a)=>{const c=expNorm(P.classe);return a!=="J"&&/despejo/.test(c)?2:a!=="J"&&/possess|reintegra|manutencao de posse|interdito/.test(c)?1:0}}},
 {k:"cit-justificacao",g:"Citação",n:"Citação para audiência de justificação (possessória)",sin:"justificação prévia posse",v:{C:c_("cit-justificacao")}},
 {k:"cit-penhora",g:"Citação",n:"Citação, penhora e avaliação (execução)",sin:"execução pagar penhorar",v:{C:c_("cit-penhora"),J:j_("cit-penhora")}},
 {k:"arresto",g:"Citação",n:"Arresto e citação (execução)",sin:"arrestar",v:{C:c_("arresto")}},
 {k:"dl911",g:"Citação",n:"Busca, apreensão, depósito e citação (DL 911/1969)",sin:"alienação fiduciária veículo financiamento decreto-lei 911",v:{C:c_("dl911")}},
 {k:"busca-incapaz",g:"Citação",n:"Busca e apreensão de incapaz e citação",sin:"criança menor guarda",v:{F:f_("busca-incapaz")}},
 // Intimação
 {k:"intimacao",g:"Intimação",n:"Intimação para cumprir providência",sin:"intimar prazo providência texto livre",v:{C:c_("intimacao"),J:j_("intimacao")}},
 {k:"int-hora-certa",g:"Intimação",n:"Intimação por hora certa",sin:"ocultação esconde",v:{C:c_("int-hora-certa")}},
 {k:"int-liminar",g:"Intimação",n:"Intimação de liminar",sin:"tutela de urgência",v:{C:c_("int-liminar")}},
 {k:"int-andamento",g:"Intimação",n:"Intimação para dar andamento ao processo (art. 485, § 1º)",sin:"abandono extinção prosseguimento inércia",v:{C:c_("int-extincao")}},
 {k:"int-pagamento",g:"Intimação",n:"Intimação para pagamento (cumprimento de sentença)",sin:"art. 523 pagar multa",v:{C:c_("int-pagamento"),J:j_("int-pagamento")}},
 {k:"prisao-civil",g:"Intimação",n:"Intimação para pagar pensão (art. 528 do CPC)",sin:"prisão civil alimentos",v:{F:f_("prisao-civil")}},
 {k:"int-penhora",g:"Intimação",n:"Intimação da penhora",sin:"penhora on-line sisbajud bem penhorado",
  sel:{r:"O que foi penhorado",op:{C:[["Bem",c_("int-penhora")],["Valores em conta (penhora on-line)",c_("int-penhora-online")]],J:[["Bem",j_("int-penhora")],["Valores em conta (penhora on-line)",j_("int-penhora-online")]]}}},
 {k:"int-bloqueio",g:"Intimação",n:"Intimação do bloqueio de valores",sin:"indisponibilidade sisbajud art. 854",v:{C:c_("int-indisponibilidade"),J:j_("int-indisponibilidade")}},
 {k:"int-penhora-conc",g:"Intimação",n:"Intimação da penhora e para audiência de conciliação",sin:"embargos execução",
  sel:{r:"O que foi penhorado",op:{J:[["Bem",j_("int-penhora-conc")],["Valores em conta (penhora on-line)",j_("int-penhora-online-conc")]]}}},
 {k:"ms",g:"Intimação",n:"Notificação em mandado de segurança",sin:"autoridade coatora informações",
  sel:{r:"Há liminar a cumprir?",op:{C:[["Não: só pedir informações",c_("ms-notificacao")],["Sim: intimar da liminar e pedir informações",c_("ms-intimacao")]]}}},
 // Audiências e depoimentos
 {k:"testemunha",g:"Audiências e depoimentos",n:"Intimação de testemunha",sin:"audiência de instrução rol",v:{C:c_("int-testemunha"),J:j_("int-aij-testemunha")}},
 {k:"depoimento",g:"Audiências e depoimentos",n:"Intimação para depoimento pessoal",sin:"pena de confesso",v:{C:c_("int-depoimento")}},
 {k:"aud-conc",g:"Audiências e depoimentos",n:"Intimação da parte para audiência de conciliação",sin:"autor réu requerido",
  sel:{r:"Quem é intimado",op:{J:[["Parte ré",j_("int-conc-requerido")],["Parte autora",j_("int-conc-autor")]]}}},
 {k:"aud-aij",g:"Audiências e depoimentos",n:"Intimação da parte para audiência de instrução e julgamento",sin:"autor réu requerido",
  sel:{r:"Quem é intimado",op:{J:[["Parte ré",j_("int-aij-requerido")],["Parte autora",j_("int-aij-autor")]]}}},
 {k:"conducao",g:"Audiências e depoimentos",n:"Condução coercitiva",sin:"testemunha faltosa",v:{C:c_("conducao")}},
 {k:"vitima-aij",g:"Audiências e depoimentos",n:"Intimação da vítima para audiência",sin:"ato infracional",v:{I:i_("vitima-aij")}},
 {k:"depo-especial",g:"Audiências e depoimentos",n:"Intimação para depoimento especial",sin:"escuta especializada criança",v:{I:i_("depoimento-especial")}},
 {k:"protetiva",g:"Audiências e depoimentos",n:"Intimação da vítima: medida protetiva",sin:"proteção",v:{I:i_("medida-protetiva")}},
 // Penhora e avaliação
 {k:"penhora",g:"Penhora e avaliação",n:"Penhora, avaliação e intimação",sin:"penhorar bens",dica:"preencha o bem só se a decisão indicar um bem específico",
  v:{C:d=>temBem(d)?c_("penhora-bem"):c_("penhora"),J:d=>temBem(d)?j_("penhora-int-bem"):j_("penhora-int")},cand:{C:[c_("penhora-bem"),c_("penhora")],J:[j_("penhora-int-bem"),j_("penhora-int")]}},
 {k:"penhora-sem-int",g:"Penhora e avaliação",n:"Penhora e avaliação, sem intimação",sin:"penhorar bens",
  v:{J:d=>temBem(d)?j_("penhora-bem"):j_("penhora")},cand:{J:[j_("penhora-bem"),j_("penhora")]}},
 {k:"avaliacao",g:"Penhora e avaliação",n:"Avaliação",sin:"avaliar bem",
  v:{C:c_("avaliacao"),J:d=>String(d.prazoMan||"").trim()?j_("avaliacao-int"):j_("avaliacao")},cand:{J:[j_("avaliacao-int"),j_("avaliacao")]}},
 {k:"remocao",g:"Penhora e avaliação",n:"Remoção de bem",sin:"depósito depositário",v:{J:j_("remocao")}},
 // Posse e entrega de bens
 {k:"busca",g:"Posse e entrega de bens",n:"Busca e apreensão de bem",sin:"apreender",v:{C:c_("busca")}},
 {k:"entrega-bem",g:"Posse e entrega de bens",n:"Entrega de bem móvel",sin:"devolução",v:{C:c_("entrega-bem")}},
 {k:"imissao",g:"Posse e entrega de bens",n:"Imissão na posse",sin:"imóvel arrematação",v:{C:c_("imissao"),J:j_("imissao")}},
 {k:"reintegracao",g:"Posse e entrega de bens",n:"Reintegração de posse",sin:"possessória desocupação",v:{C:c_("reintegracao")}},
 {k:"despejo",g:"Posse e entrega de bens",n:"Despejo",sin:"desocupação locação aluguel",v:{C:c_("despejo")}},
 // Outras diligências
 {k:"diligencia",g:"Outras diligências",n:"Diligência",sin:"tarefa cumprir",v:{C:c_("diligencia"),J:j_("diligencia")}},
 {k:"constatacao",g:"Outras diligências",n:"Constatação ou averiguação",sin:"verificar situação",
  sel:{r:"Qual",op:{C:[["Constatação",c_("constatacao")],["Averiguação",c_("averiguacao")]]}}},
 {k:"precatoria",g:"Outras diligências",n:"Cumprimento de carta precatória",sin:"deprecante deprecado",v:{C:c_("precatoria"),J:j_("precatoria")}},
 {k:"entrega-oficio",g:"Outras diligências",n:"Entrega de ofício",sin:"ofício",v:{C:c_("entrega-oficio"),J:j_("entrega-oficio")}}];
const SF_GRUPOS=["Citação","Intimação","Audiências e depoimentos","Penhora e avaliação","Posse e entrega de bens","Outras diligências"];

// área pela classe (TPU)
function sfAreaClasse(classe){const c=expNorm(classe);if(!c)return"C";
  if(/juizado especial|lei 9\.?099/.test(c))return"J";
  if(/infracional|medida(s)? de protecao|medida(s)? protetiva|crianca|adolescente|infancia|juventude|acolhimento|apuracao de irregularidade|destituicao do poder familiar/.test(c))return"I";
  if(/alimento|divorcio|guarda|uniao estavel|investigacao de paternidade|negatoria de paternidade|regulamentacao de visitas|curatela|interdicao|tutela e curatela|familia|inventario|arrolamento|alvara judicial|separacao/.test(c))return"F";
  return"C"}
// a área usa a própria variante; Família e Infância usam a do Cível quando não têm modelo próprio. O JEC só tem os seus.
function sfOpcoes(it,a){if(!it.sel)return null;const o=it.sel.op;return o[a]||(a!=="J"&&o.C)||null}
function sfDisponivel(it,a){if(it.sel)return!!sfOpcoes(it,a);return!!(it.v[a]||(a!=="J"&&it.v.C))}
function sfVariante(it,a,d){if(!it)return null;
  if(it.sel){const op=sfOpcoes(it,a);if(!op)return null;const r=op.find(x=>x[0]===d.mTipo)||op[0];return SF_DOC[r[1]]||null}
  const v=it.v[a]||(a!=="J"?it.v.C:null);if(!v)return null;return SF_DOC[typeof v==="function"?v(d):v]||null}
// pistas na decisão: o mandado provável aparece em "Sugeridos pela decisão"
const SF_PISTAS=[[/depoimento especial|escuta especializada/,"depo-especial"],[/medidas? protetivas?/,"protetiva"],[/\bart\.?\s*528\b|prisao civil/,"prisao-civil"],
  [/decreto-lei n?\.?\s*911|alienacao fiduciaria/,"dl911"],[/\barrest/,"arresto"],[/hora certa/,"cit-hora-certa"],[/justificacao previa|audiencia de justificacao/,"cit-justificacao"],
  [/reintegr\w* .{0,40}posse/,"reintegracao"],[/imiss\w* na posse/,"imissao"],[/despejo|desocupacao/,"despejo"],[/busca e apreens/,"busca"],
  [/(cite|citem|citacao).{0,160}(penhor|avali)/,"cit-penhora"],[/(cite|citem|citacao).{0,200}audiencia de conciliacao|audiencia de conciliacao.{0,200}(cite|citem|citacao)/,"cit-conciliacao"],
  [/(cite|citem|citacao).{0,160}(liminar|tutela)|(liminar|tutela de urgencia).{0,160}(cite|citem)/,"cit-liminar"],[/\bcite-se\b|\bcitem-se\b|\bcite a\b|\bcitacao d[ao]s? (parte )?re/,"citacao"],
  [/testemunha/,"testemunha"],[/depoimento pessoal/,"depoimento"],[/bloqueio|indisponibilidade/,"int-bloqueio"],[/intime-se .{0,80}penhora|intimacao da penhora/,"int-penhora"],
  [/penhore-se|penhora e avaliacao|penhorem-se/,"penhora"],[/avalie-se|mandado de avaliacao/,"avaliacao"],[/constata/,"constatacao"],[/conducao coercitiva/,"conducao"],
  [/\bart\.?\s*523\b|cumprimento de sentenca.{0,120}pagamento/,"int-pagamento"],[/\bart\.?\s*485.{0,20}§\s*1|dar andamento|sob pena de extincao/,"int-andamento"]];
function sfSugere(txt,a){const t=expNorm(txt);if(!t)return[];const o=[];
  SF_PISTAS.forEach(([re,k])=>{if(o.length<4&&re.test(t)&&!o.includes(k)){const it=SF_ITENS.find(x=>x.k===k);if(it&&sfDisponivel(it,a))o.push(k)}});return o}

let SF_CUR={d:{},P:{}};
function sfArea(d,P){return d.mArea&&d._areaManual?d.mArea:sfAreaClasse(P.classe)}
function sfAtual(d,P){const a=sfArea(d,P),it=SF_ITENS.find(x=>x.k===d.mItem);return{a,it:it&&sfDisponivel(it,a)?it:null,def:it&&sfDisponivel(it,a)?sfVariante(it,a,d):null}}
function sfListaHtml(d,P,q){const a=sfArea(d,P),n=expNorm(q||""),esc=ofiHesc;
  const vis=SF_ITENS.filter(it=>sfDisponivel(it,a)&&(!n||expNorm(it.n+" "+it.g+" "+(it.sin||"")).includes(n)));
  if(!vis.length)return `<p class="small">Nenhum mandado com esse nome nesta área. Tente outra palavra ou troque a área.</p>`;
  const item=it=>`<div class="ex-sv"><label><input type="radio" name="ex_mitem" data-mitem="${it.k}"${d.mItem===it.k?" checked":""}><span>${esc(it.n)}</span></label></div>`;
  let h="";const sug=n?[]:sfSugere(P.txt,a);
  if(sug.length)h+=`<p class="ex-aog">Sugeridos pela decisão</p>`+sug.map(k=>item(SF_ITENS.find(x=>x.k===k))).join("");
  SF_GRUPOS.forEach(g=>{const L=vis.filter(x=>x.g===g);if(L.length)h+=`<p class="ex-aog">${esc(g)}</p>`+L.map(item).join("")});return h}
function sfPickerHtml(d,P){const esc=ofiHesc,a=sfArea(d,P),{it}=sfAtual(d,P),q=d._mBusca||"";
  const area=`<div class="ex-pr"><div><label class="fl" for="ex_marea">Área <span class="ex-src">${d._areaManual?"escolhida à mão":"pela classe do processo"}</span></label>`+
    `<select class="in" id="ex_marea">${SF_AREAS.map(([k,n])=>`<option value="${k}"${k===a?" selected":""}>${esc(n)}</option>`).join("")}</select></div><div></div></div>`;
  if(it&&!d._mLista)return area+`<label class="fl">Mandado</label><div class="ex-serv"><div class="ex-sv"><label><input type="radio" checked disabled><span><strong>${esc(it.n)}</strong></span></label>`+
    `<button type="button" class="btn ghost" data-mtroca="1" style="margin-left:auto">Trocar</button></div></div>`;
  return area+`<label class="fl" for="ex_mbusca">Mandado<span class="ex-req">obrigatório</span></label>`+
    `<input class="in ex-aobusca" id="ex_mbusca" placeholder="Buscar: citação, testemunha, penhora, despejo, liminar..." autocomplete="off" value="${esc(q)}">`+
    `<div class="ex-serv" id="ex_mlista">${sfListaHtml(d,P,q)}</div>`}
// campos: os da variante; nos itens que escolhem pela presença de um campo (bem, prazo), a união das variantes,
// obrigatório só o que todas pedem
// diligências em que convém conferir se o juiz autorizou a assinatura por ordem
const SF_GRAVE=["conducao","busca","dl911","busca-incapaz","reintegracao","imissao","despejo"];
function sfCampos(d,P){const {a,it,def}=sfAtual(d,P),pick={k:"_mand",t:"mand",r:"Mandado"};if(!def)return[pick];
  let cs=def.campos;const cand=it.cand&&(it.cand[a]||(a!=="J"&&it.cand.C));
  if(cand){const defs=cand.map(id=>SF_DOC[id]),ks=[];cs=[];defs.forEach(x=>x.campos.forEach(f=>{if(ks.includes(f.k))return;ks.push(f.k);
      const todos=defs.every(y=>y.campos.some(g=>g.k===f.k&&g.req));cs.push(Object.assign({},f,{req:todos?1:0},!todos&&f.req?{d:it.dica||"opcional"}:{}))}));
    const ob=cs.findIndex(f=>f.k==="obs");if(ob>=0)cs.push(cs.splice(ob,1)[0])}
  const sel=it.sel?[{k:"mTipo",r:it.sel.r,t:"sel",op:sfOpcoes(it,a).map(x=>x[0])}]:[];
  return [pick,...sel,...cs,assCampo(SF_GRAVE.includes(it.k)?"Esta diligência é mais grave. Confira se o juiz autorizou a assinatura por ordem neste caso.":"")]}
const SF_MANDADO={id:"mandado",grupo:"Mandados",nome:"Mandado · escolher na lista",titulo:"Mandado",quem:"mandado",sfLista:1,quemD:assQuem,
  get campos(){return sfCampos(SF_CUR.d,SF_CUR.P)},
  blocos(){return[]},
  resolve(d,P){return sfAtual(d,P).def},
  arqf(d){const x=sfAtual(d,SF_CUR.P).def;return x?x.arq:"Mandado"},
  desc(d){const x=sfAtual(d,SF_CUR.P).def;return x?x.desc(d):""},
  pre(d,P){SF_CUR={d,P};const {a,it}=sfAtual(d,P);
    if(it&&it.sel){const op=sfOpcoes(it,a).map(x=>x[0]),au=op[it.sel.auto?it.sel.auto(P,a)||0:0]||op[0];
      if(!op.includes(d.mTipo)||d.mTipo===d._tipoAuto||!d.mTipo){d.mTipo=au;d._tipoAuto=au}}
    const def=sfAtual(d,P).def;if(def)def.pre(d,P)},
  liga(k,d,P,set){const def=sfAtual(d,P).def;if(def)def.liga(k,d,P,set)},
  redesenha(k){return k==="mTipo"},
  picker(d,P){return sfPickerHtml(d,P)},
  lista(d,P,q){return sfListaHtml(d,P,q)},
  faltam(d){return sfAtual(d,SF_CUR.P).def?[...sfMaisFaltam(d),...assFalta(d)]:["o mandado (escolha na lista)"]}};
EXP_DOCS.push(SF_MANDADO);

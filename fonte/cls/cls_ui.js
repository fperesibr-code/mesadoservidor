(()=>{
const C=/*CLSDATA*/[];
const N=s=>(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const BY={};C.forEach(c=>{c.leaf=c.path[c.path.length-1];c.n=N(c.leaf);BY[c.id]=c;
  const r=c.path[0],p=c.path.join(' ');
  c.area=/INFANCIA|INFÂNCIA/.test(r)?(/Infracional/.test(p)?'Infância e Juventude (infracional)':/Administrativa/.test(p)?'Infância e Juventude (administrativo)':'Infância e Juventude (cível)'):/CRIMINAL/.test(r)?'Criminal':/EXECUÇÃO PENAL/.test(r)?'Execução penal':/ADMINISTRATIVOS/.test(r)?'Administrativo':/PRÉ-PROCESSUAIS/.test(r)?'Pré-processual':/Juizado Especial/.test(p)?'Juizado Especial Cível':/Cumprimento de Sentença|Execução|Liquidação/.test(p)?'Cível (execução e cumprimento)':'Cível'});
// regras: [expressão no texto normalizado, {id:peso}, motivo]
const R=[
['cumprimento (definitivo )?de sentenca|cumprimento da sentenca|art\\.? ?523',{112:5},'pede o cumprimento de sentença'],
['cumprimento provisorio de sentenca|cumprimento provisorio',{113:6,112:-2},'cumprimento provisório'],
['cumprimento provisorio de decisao',{551:6},'cumprimento provisório de decisão'],
['(cumprimento|execucao).{0,60}(fazenda publica|municipio de|estado de goias|art\\.? ?534|art\\.? ?535)',{1283:6,112:-4},'cumprimento contra a Fazenda Pública'],
['art\\.? ?528|prisao civil|sob pena de prisao|rito da prisao|tres ultimas (prestacoes|parcelas)',{1390:6,1391:3,112:-4},'execução de alimentos (rito da prisão)'],
['(cumprimento|execucao).{0,80}alimento|alimento.{0,80}(cumprimento|execucao|debito alimentar|inadimpl)',{1390:5,1391:2,112:-4},'cobrança de alimentos já fixados'],
['(alimentos|pensao).{0,120}(escritura publica|acordo extrajudicial|titulo (executivo )?extrajudicial|referendado)|(escritura publica|titulo extrajudicial).{0,120}alimento',{1391:6},'alimentos em título extrajudicial'],
['execucao de titulo extrajudicial|titulo executivo extrajudicial|art\\.? ?784|nota promissoria|cedula de credito|confissao de divida|cheque|duplicata',{114:5},'título executivo extrajudicial'],
['execucao fiscal|certidao de divida ativa|\\bcda\\b|lei 6\\.?830',{184:7},'execução fiscal'],
['embargos a execucao|embargos do devedor',{182:7},'embargos à execução'],
['embargos de terceiro',{105:7},'embargos de terceiro'],
['embargos de declaracao',{169:4},'embargos de declaração'],
['acao monitoria|monitoria|prova escrita sem eficacia de titulo',{199:7},'ação monitória'],
['divorcio',{1416:3,1400:2},'divórcio'],
['lei 5\\.?478',{178:2}],
['divorcio consensual|divorcio (amigavel|de comum acordo)|consensual.{0,40}divorcio|ambos os conjuges requerem|comum acordo.{0,60}divorcio',{1400:6,1416:-3},'divórcio consensual'],
['divorcio litigioso',{1416:4},'divórcio litigioso'],
['uniao estavel',{1444:4,1443:2},'união estável'],
['reconhecimento e (dissolucao|extincao) de uniao estavel',{1444:4}],
['(dissolucao|extincao) consensual de uniao estavel|uniao estavel.{0,80}(consensual|comum acordo)',{1443:6,1444:-2},'extinção consensual de união estável'],
['separacao consensual',{177:6}],['separacao (judicial )?litigiosa|separacao contenciosa',{1445:6}],
['conversao de separacao',{179:7}],
['acao de alimentos|fixacao de alimentos|alimentos provisorios|lei 5\\.?478|pensao alimenticia|prestar alimentos|pedido de alimentos',{178:6},'pedido de alimentos (Lei 5.478/1968)'],
['revisional de alimentos|revisao de alimentos|majoracao de alimentos|reducao de alimentos|exoneracao de alimentos|oferta de alimentos',{178:4,188:2},'revisão, exoneração ou oferta de alimentos'],
['guarda (unilateral|compartilhada|definitiva|provisoria)|pedido de guarda|acao de guarda|guarda (do|da|dos|das) (filh|menor|crianca|adolescente|net)|(filh|menor|crianca|net).{0,40}sob (a )?guarda',{1502:7},'pedido de guarda'],
['(situacao de risco|art\\.? ?98 do (eca|estatuto)|conselho tutelar|acolhimento|abandono|maus.tratos|negligencia)',{335:3,1275:2,1519:1},'criança ou adolescente em situação de risco'],
['guarda.{0,60}destituicao|destituicao.{0,60}guarda',{1385:6}],
['regulamentacao de (visitas|convivencia)|direito de (visita|convivencia)|convivencia familiar|regime de visitas',{280:6},'regulamentação de convivência'],
['habilitacao (para|a|à) adocao|habilitacao de pretendentes',{373:8},'habilitação para adoção'],
['adocao',{1520:2,1521:2},'adoção'],
['adocao (unilateral|intuitu personae|fora do cadastro)|adocao.{0,60}(padrasto|madrasta|unilateral)',{1521:5,1520:-2},'adoção fora do cadastro'],
['adocao.{0,80}destituicao|destituicao.{0,80}adocao',{1522:6}],
['destituicao do poder familiar',{1519:6},'destituição do poder familiar'],
['suspensao do poder familiar',{1523:7}],['restabelecimento do poder familiar',{1281:7}],
['medida de protecao|medidas de protecao|art\\.? ?101 do eca|acolhimento institucional|acolhimento familiar',{1275:5},'medida de proteção (ECA)'],
['henry borel|14\\.?344',{1516:7},'Lei Henry Borel'],
['13\\.?431|escuta especializada|depoimento especial',{1517:4}],
['maria da penha|11\\.?340',{1531:4},'Lei Maria da Penha'],
['ato infracional|representacao.{0,80}adolescente|adolescente.{0,80}representad|art\\.? ?182 do eca',{350:6},'apuração de ato infracional'],
['internacao provisoria|art\\.? ?108 do eca',{1278:6}],
['execucao de medida socioeducativa|guia de execucao|medida socioeducativa|liberdade assistida|prestacao de servicos a comunidade.{0,40}adolescente|semiliberdade',{1317:5},'execução de medida socioeducativa'],
['auto de apreensao em flagrante',{347:7}],['boletim de ocorrencia circunstanciad',{349:7}],
['desinternacao|reavaliacao da medida|substituicao da medida',{1279:6}],
['interdicao|curatela|curador provisorio|incapacidade civil',{212:6},'interdição e curatela'],
['tomada de decisao apoiada',{1398:8}],
['tutela.{0,60}(menor|crianca|orfa|orfao|adolescente)|(menor|crianca|adolescente).{0,60}tutor',{328:4,1388:3},'tutela de menor'],
['inventario|partilha dos bens deixados|espolio|de cujus',{198:5},'sucessão'],
['inventario judicial|abertura de inventario',{198:4}],
['arrolamento sumario|partilha amigavel',{193:6}],['arrolamento comum|arrolamento',{192:3}],
['sobrepartilha',{203:7}],['sonegados',{255:7}],
['alvara judicial|lei 6\\.?858|6858|alvara.{0,100}(fgts|pis|pasep|falecid|de cujus|saldo)|(fgts|pis|pasep).{0,100}(falecid|de cujus)',{107:6},'alvará judicial (Lei 6.858/1980)'],
['testamento',{205:3,208:2}],['herança jacente|heranca jacente',{211:7}],['declaracao de ausencia',{209:6}],
['usucapiao',{204:7},'usucapião'],
['reintegracao de posse|manutencao de posse|esbulho|turbacao',{172:6},'proteção possessória'],
['interdito proibitorio|ameaca de esbulho',{173:7}],
['(reintegracao|manutencao|imissao).{0,40}posse.{0,160}(c/c|cumulad[ao]).{0,80}(cobranca|indenizacao|danos|rescisao|resolucao)|(cobranca|rescisao|resolucao) (do|dos|de) contratos?.{0,200}reintegracao de posse|reintegracao de posse.{0,300}(alugueis vencidos|rescisao dos contratos|declaracao de rescisao)',{188:8,172:-3,1373:-6},'possessória cumulada com cobrança ou rescisão de contrato: pedidos cumulados seguem o procedimento comum (art. 327, § 2º, do CPC)'],['imissao na posse',{239:6}],
['despejo',{108:5},'despejo'],['despejo.{0,60}falta de pagamento|falta de pagamento.{0,60}despejo',{109:5,108:-2}],
['despejo.{0,120}cobranca|cobranca.{0,120}despejo',{110:9,109:-3}],
['busca e apreensao',{224:2,342:1},'busca e apreensão'],
['alienacao fiduciaria|decreto.lei (n.? ?)?911|911/69|911/1969',{224:6},'alienação fiduciária (Decreto-Lei 911/1969)'],
['busca e apreensao.{0,80}(crianca|menor|filh)|(crianca|menor|filh).{0,80}busca e apreensao',{342:5,224:-3},'busca e apreensão de criança'],
['consignacao em pagamento',{194:6}],['consignatoria de aluguel|consignacao de aluguel',{228:7}],['revisional de aluguel',{253:7}],['renovatoria',{251:7}],
['exigir contas|prestacao de contas',{202:5}],
['retificacao de (registro civil|assento|certidao de nascimento|nome)|registro tardio|restauracao de registro|suprimento de registro',{185:6},'registro civil'],
['retificacao de (registro de imovel|matricula|area)',{360:7}],
['producao antecipada de prova',{1540:7}],
['tutela antecipada antecedente|tutela antecipada em carater antecedente|art\\.? ?303',{1370:6}],
['tutela cautelar antecedente|cautelar em carater antecedente|art\\.? ?305',{1369:6}],
['juizo deprecante|juizo deprecado|deprecante|carta precatoria (oriunda|recebida|expedida pel[oa] juizo)|cumpra-se a (presente )?(carta )?precatoria|devolva-se (a precatoria )?ao juizo deprecante',{123:5},'carta precatória recebida para cumprimento'],
['(deprecante|precatoria recebida).{0,200}(reu preso|acusado|denuncia|criminal|penal)',{157:5}],
['(deprecante|precatoria recebida).{0,200}(ato infracional|adolescente infrator)',{1260:5}],
['(deprecante|precatoria recebida).{0,200}(\\beca\\b|crianca|infancia)',{1261:3}],
['juizado especial|lei 9\\.?099|9099|\\bjec\\b',{162:7,188:-2},'Juizado Especial Cível (Lei 9.099/1995)'],
['mandado de seguranca',{926:6}],['acao civil publica',{217:5,361:2}],['acao popular',{218:7}],['improbidade',{216:7}],
['desconsideracao da personalidade juridica',{1306:7},'desconsideração da personalidade jurídica'],
['exibicao de documento',{120:6}],['restauracao de autos',{106:6}],
['superendividamento|repactuacao de dividas',{1527:8}],
['homologacao de (acordo|transacao) extrajudicial|homologar (o )?acordo extrajudicial',{1402:6},'homologação de acordo extrajudicial'],
['reclamacao pre.processual',{1272:6}],
['suprimento de (idade|consentimento)|autorizacao para (casar|casamento)',{256:5,332:3}],
['emancipacao',{333:6}],['autorizacao (de|para) viagem|viajar ao exterior',{363:6}],
['averiguacao (oficiosa )?de paternidade|lei 8\\.?560',{243:6}],
['investigacao de paternidade|reconhecimento de paternidade|negatoria de paternidade|exame de dna',{188:4},'filiação (procedimento comum)'],
['indenizacao|danos morais|danos materiais|obrigacao de fazer|acao de cobranca|declaratoria|anulatoria|revisional de contrato|repeticao de indebito|inexistencia de debito',{188:5,162:1},'ação de conhecimento (procedimento comum)'],
['procedimento comum',{188:3}],
['liquidacao de sentenca|liquidacao pelo procedimento comum',{258:5}],['liquidacao por arbitramento',{257:6}],
['insolvencia',{263:3,264:3}],
['habeas corpus',{1235:6}],['inquerito policial',{129:6}],['termo circunstanciado',{128:6}],['auto de prisao em flagrante',{130:7}],
['execucao (da|de) pena',{305:6}],['acordo de nao persecucao penal',{1505:7}],['restituicao de coisas apreendidas',{154:5,1270:2}],
['pedido de providencias',{1251:5}],['cooperacao judiciaria',{1392:6}],
];
const RX=R.map(([p,t,m])=>[new RegExp(p),t,m||'']);
// nomes de classe com duas ou mais palavras significativas também contam se aparecerem no texto
const STOP=new Set(['de','da','do','das','dos','e','em','a','o','ou','com','para','por','c/c','-','na','no','lei','civel','criminal','infancia','juventude']);
C.forEach(c=>{const w=c.n.replace(/[()\/.,-]/g,' ').split(/\s+/).filter(x=>x.length>2&&!STOP.has(x));c.kw=w;c.phr=w.length>=2?c.n.replace(/[()]/g,''):''});
function cadastrada(t){const m=(t||'').match(/^\s*A[çc][ãa]o:\s*(.+?)\s*$/mi);if(!m)return null;const leaf=m[1].split('->').pop().trim();return C.find(c=>N(c.leaf)===N(leaf))||{leaf,area:'',cnj:'',id:0}}
function analisa(t){
  t=(t||'').replace(/^\s*A[çc][ãa]o:.*$/gmi,' ');
  const x=' '+N(t).replace(/\s+/g,' ')+' ';const S={},W={};
  const add=(id,v,why)=>{if(!BY[id])return;S[id]=(S[id]||0)+v;if(why&&v>0)(W[id]=W[id]||new Set).add(why)};
  RX.forEach(([re,tg,m])=>{if(re.test(x))for(const id in tg)add(+id,tg[id],m)});
  C.forEach(c=>{if(c.phr&&c.phr.length>8&&x.includes(c.phr))add(c.id,5,'o nome da classe aparece no texto')});
  const inf=/crianca|adolescente|\beca\b|estatuto da crianca/.test(x),risco=/situacao de risco|art\.? ?98 do (eca|estatuto)|conselho tutelar|acolhimento|abandono|maus.tratos/.test(x);
  if(inf&&risco)C.forEach(c=>{if(/Infância/.test(c.area)&&S[c.id]>0)add(c.id,1.5,'criança ou adolescente em situação de risco')});
  if(/juizado especial|lei 9\.?099|9099/.test(x)&&S[112])add(162,0,'');
  return Object.keys(S).map(id=>({c:BY[id],s:S[id],w:[...(W[id]||[])]})).filter(r=>r.s>=3).sort((a,b)=>b.s-a.s);
}
const NOTAS={
 1502:'Guarda de Família é a regra entre familiares. Se a criança ou o adolescente estiver em situação de risco (art. 98 do ECA), a classe tende a ser Guarda de Infância e Juventude.',
 335:'Guarda de Infância e Juventude pressupõe situação de risco (art. 98 do ECA). Sem risco, entre familiares, a classe tende a ser Guarda de Família.',
 1390:'Cobrança de alimentos fixados em sentença ou decisão. Se o título for extrajudicial (escritura ou acordo extrajudicial), a classe é Execução Extrajudicial de Alimentos.',
 1391:'Para alimentos fixados em título extrajudicial. Se vierem de sentença ou decisão, a classe é Cumprimento de Sentença de Obrigação de Prestar Alimentos.',
 112:'Se a obrigação for de alimentos, ou se o executado for a Fazenda Pública, há classes próprias de cumprimento de sentença.',
 162:'No Juizado, a classe do processo de conhecimento é Procedimento do Juizado Especial Cível.',
 188:'Procedimento Comum Cível é a classe residual: use quando não houver classe específica para o pedido.'
};
const q=document.getElementById('cl_q'),out=document.getElementById('cl_out'),ex=document.getElementById('cl_ex');
['alimentos pelo rito da prisão (art. 528)','divórcio consensual com partilha','execução de nota promissória','reintegração de posse c/c cobrança de aluguéis','adolescente representado por ato infracional'].forEach(t=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=t;b.onclick=()=>{q.value=t;draw();q.focus()};ex.appendChild(b)});
function card(r,main,conf){const c=r.c;const nota=NOTAS[c.id];
  if(main)return `<article class="best"><span class="tag">${conf}</span><h3>${E(c.leaf)}</h3><div class="meta"><span>Área <b>${E(c.area)}</b></span><span>Código CNJ <b>${c.cnj}</b></span><span>Código no Projudi <b>${c.cod}</b></span></div><p class="path">${E(c.path.slice(0,-1).join(' › '))}</p>${r.w.length?`<p class="tip"><b>Por quê:</b> ${E(r.w.join('; '))}.</p>`:''}${nota?`<p class="tip">${E(nota)}</p>`:''}<p class="path">Confira a classe cadastrada no Projudi. Se estiver diferente, corrija no cadastro do processo.</p></article>`;
  return `<li><b>${E(c.leaf)}</b><span>${E(c.area)} · CNJ ${c.cnj}${r.w.length?' · '+E(r.w.join('; ')):''}</span>${nota?`<span>${E(nota)}</span>`:''}</li>`}
function draw(){const t=q.value.trim();if(t.length<4){out.innerHTML='';return}
  const L=analisa(t);
  if(!L.length){out.innerHTML='<div class="empty">Não encontrei sinais suficientes para indicar a classe. Cole o pedido da inicial ou escreva o tipo de ação (por exemplo, "ação de alimentos", "cumprimento de sentença", "usucapião").</div>';return}
  const top=L[0].s,gap=top-(L[1]?L[1].s:0);
  const conf=top>=8&&gap>=3?'Classe indicada':top>=5?'Classe mais provável, confira as alternativas':'Indicação incerta, confira as alternativas';
  const cad=cadastrada(t);let cadh='';
  if(cad){const ok=cad.id&&cad.id===L[0].c.id;cadh=`<p class="cad ${ok?'ok':'no'}">Classe cadastrada hoje no Projudi: <b>${E(cad.leaf)}</b>. ${ok?'Coincide com a indicada.':'Diverge da indicada: confira os pedidos antes de corrigir.'}</p>`}
  out.innerHTML=cadh+card(L[0],1,conf)+(L.length>1?`<div class="clalt"><h4>Outras possíveis</h4><ul>${L.slice(1,5).map(r=>card(r,0)).join('')}</ul></div>`:'');
}
let tm;q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(draw,250)});draw();
window.CLS={analisa};
})();

// Catálogo dos expedientes da Secretaria: cada tipo declara os campos do formulário
// e monta os blocos do documento. O mesmo documento sai em PDF (docPdfAjustado) e em
// HTML para o editor do Projudi (docHtml).

// classes do Projudi (TPU do CNJ), as mesmas da ferramenta "Qual é a classe correta"
const EXP_CLS=/*OFICLS*/[];
function expNorm(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim()}
// devolve a grafia da TPU quando o texto bate com uma classe; "" quando não bate
function expClasse(v){const n=expNorm(v);if(!n)return"";return EXP_CLS.find(c=>expNorm(c)===n)||""}
function expParas(s){return String(s||"").replace(/\r/g,"").split(/\n\s*\n/).map(x=>x.replace(/\s*\n\s*/g," ").trim()).filter(Boolean)}
function expMov(v){return String(v||"").trim().replace(/^(movs?\.?|mov)\s*/i,"")}
function expRef(mov,arq){const m=expMov(mov),a=String(arq||"").trim();
  return m?"mov. "+m+(a?", arq. "+a:""):""}
// campo com mais de um valor (f.mais): o primeiro em d[k], os outros em d[k+"Mais"]
function expTodos(d,k){return [d[k],...(d[k+"Mais"]||[])].map(x=>String(x||"").trim()).filter(Boolean)}
// o último parágrafo não se separa da data e da assinatura: ninguém assina numa página em branco
function expFecho(B,ass){const u=B[B.length-1];if(u&&u.t==="par")B.splice(B.length-1,0,{t:"junto",mm:Math.ceil(String(u.texto).length/95)*5+(ass||21),mk:14});return B}
function expPonto(s){return String(s||"").trim().replace(/\s*\.?$/,".")}
function expData(c,d){return [c.cidade,ofiDataExtenso(d)].filter(Boolean).join(", ")+"."}
function expQuadro(P,cpf){
  const nm=(v,q)=>ofiLista(v).map(x=>x.trim()).filter(Boolean);
  return [["Autos n.",P.autos,1],["Serventia",P.serventia],["Procedimento",P.classe],
    ["Polo ativo",nm(P.ativo)],["Polo passivo",nm(P.passivo)]]}
function expAssin(quem,c,P){
  if(quem==="juiz")return {t:"assin",pessoas:[{nome:P.magNome,cargo:P.magCargo||"Juiz de Direito",obs:"Assinado eletronicamente"}]};
  return {t:"assin",pessoas:[{nome:c.nome,cargo:c.cargo,obs:quem==="ordem"?"Assinado eletronicamente, por ordem da autoridade judicial":"Assinado eletronicamente"}]}}
// mandados: quem assina é escolha obrigatória, a cada mandado (d.quemAss). Por ordem, o mandado ao cartório traz
// o servidor e o nome do juiz; o do oficial, só a declaração na linha final (na citação, art. 250, VI, do CPC). cuida: aviso quando é por ordem.
const ASS_OP=["Selecione","O juiz","Servidor da Secretaria, por ordem do juiz"];
const assQuem=d=>d.quemAss===ASS_OP[1]?"juiz":d.quemAss===ASS_OP[2]?"ordem":"";
const assCampo=cuida=>({k:"quemAss",r:"Quem assina este mandado",t:"sel",op:ASS_OP,req:1,av:d=>assQuem(d)==="ordem"?cuida||"":""});
const assFalta=d=>assQuem(d)?[]:["quem assina o mandado (o juiz ou o servidor, por ordem)"];
function assPessoa(d,c,P){const q=assQuem(d),j=P.magCargo||"Juiz de Direito";
  return q==="juiz"?{nome:P.magNome,cargo:j,obs:"Assinado eletronicamente"}:q==="ordem"?{nome:c.nome,cargo:c.cargo,obs:`Assinado eletronicamente, por ordem de ${P.magNome}, ${j}`}:null}
// descrição da movimentação em até 80 caracteres, cortada em palavra; n destinatários: "... e mais 1" no fim
function expDesc80(t,n){const f=n>1?" e mais "+(n-1):"",m=80-f.length;
  return (t.length<=m?t:t.slice(0,m+1).replace(/\s+\S*$/,""))+f}
function expPorOrdem(P){return P.magNome?"Por ordem de "+P.magNome+", "+(P.magCargo||"Juiz de Direito")+", ":""}

// tipos de sociedade do termo de penhora de quotas ou ações (art. 861 do CPC)
const EXP_SOC=["Sociedade limitada","Sociedade simples","Sociedade anônima de capital fechado","Sociedade anônima de capital aberto"];
function expSocAcoes(d){return /anônima/.test(d.socTipo||"")}

let CT_CUR={d:{},P:{}}; // certidão aberta: o que foi preenchido e o processo
const TR_COMO=["O prazo terminou sem recurso","As partes abriram mão do prazo","O processo voltou do Tribunal ou da Turma Recursal"],TR_REN=["Renunciaram ao prazo recursal","Aceitaram a dispensa do prazo (art. 1.000 do CPC)"];
const trComo=d=>({[TR_COMO[1]]:"ren",[TR_COMO[2]]:"trib"}[d.trComo]||"prazo");
// UHD é palavra feminina: uma, duas, vinte e uma
function uhdExt(n){return ofiExtenso(n).replace(/\bum$/,"uma").replace(/\bdois$/,"duas").replace(/centos\b/g,"centas")}
// lê, da decisão colada, o parágrafo que fixou os UHD: quantidade, nome, OAB e o próprio trecho.
// Com mais de um parágrafo (dois nomeados), não adivinha: fica tudo em branco.
function uhdLe(txt){const L=String(txt||"").split(/\n+/).map(x=>x.replace(/\s+/g," ").trim()).filter(x=>/\bUHDs?\b|unidades? de honor[áa]rios dativos/i.test(x)&&/arbitr|fix|\d/i.test(x));
  if(L.length!==1)return{};const p=L[0],o={trecho:p.replace(/\s*Expe[çc]a-se[^.]*\.?\s*$/i,"")};
  const q=p.match(/(\d{1,3}(?:,\d+)?)\s*(?:\([^)]*\)\s*)?(?:UHDs?\b|unidades? de honor)/i);if(q)o.uhd=String(q[1]).replace(/^0+(?=\d)/,"");
  const n=[...p.matchAll(/\bDr(?:a|\.ª|ª)?\.?\s+((?:[A-ZÀ-Ý][\wÀ-ÿ'-]*)(?:\s+(?:d[aeo]s?\s+|e\s+)?[A-ZÀ-Ý][\wÀ-ÿ'-]*)+)/g)];if(n.length===1)o.advNome=n[0][1];
  const b=p.match(/\bOAB\s*[\/-]?\s*([A-Z]{2})?[^\d]{0,12}(\d[\d.]*\d)/);if(b)o.advOab="OAB/"+(b[1]||"GO")+" "+b[2];
  return o}

/* ---------- o catálogo ---------- */
// campos: k chave, r rótulo, t tipo (in|ta|num|sel|data), ph exemplo, d dica, req obrigatório,
//         op opções do select, lin linhas do textarea, meia meia largura,
//         calc:{m:"transito"|"fim"|"susp",dias,meio,quem,br} abre a contagem de prazo no próprio campo (br: grava dd/mm/aaaa);
//         prev:"proj"|"edital" mostra, sob o campo, quando o prazo terminaria; ins:1 calcula e insere a frase no texto
//         mais:"rótulo" permite acrescentar outros valores (expTodos); t "chk" guarda "1" ou ""; off(d) desliga o campo
const EXP_DOCS=[
{id:"edital-incertos",arq:"Edital de citacao - interessados incertos",grupo:"Editais",d100:1,nome:"Edital de citação · interessados incertos",
 titulo:"Edital de citação",sub:"Réus e interessados incertos ou desconhecidos",quem:"juiz",
 campos:[
  {k:"mov",r:"Mov. da decisão que determinou o edital",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"prazo",r:"Prazo do edital, em dias",t:"num",ph:"ex.: 30",d:"de 20 a 60 (art. 257, III, do CPC)",req:1,meia:1,prev:"edital"},
  {k:"objeto",r:"Bem ou direito em discussão",t:"ta",lin:90,req:1,
   ph:"Descrição do imóvel, com matrícula e confrontações, ou do bem ou direito em discussão",
   d:"sai no quadro OBJETO DA AÇÃO"},
  {k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional: o que mais o edital precisa dizer"}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}];
  B.push({t:"par",texto:`Conforme a decisão de ${expRef(d.mov)}, ficam citados os réus e interessados incertos ou desconhecidos, para, querendo, contestar a ação, nos termos dos arts. 256, I, e 259 do Código de Processo Civil (CPC). A ação tem por objeto o bem ou direito descrito abaixo.`});
  B.push({t:"secao",texto:"Objeto da ação"},{t:"quadro",linhas:[["Descrição",d.objeto]]});
  if(d.obs)B.push({t:"par",texto:expPonto(d.obs)});
  B.push({t:"secao",texto:"Prazos"});
  B.push({t:"par",texto:`O prazo deste edital é de ${d.prazo||"[X]"} dias, contados da publicação (art. 257, III, do CPC). Encerrado esse prazo, o prazo de 15 (quinze) dias para contestar começa a correr no dia útil seguinte (arts. 231, IV, e 335, III, do CPC).`});
  B.push({t:"secao",texto:"Advertência"});
  B.push({t:"par",texto:"Não havendo contestação, será decretada a revelia e nomeado curador especial (arts. 72, II, e 257, IV, do CPC). A petição inicial e os documentos podem ser consultados na Secretaria ou pelo Balcão Virtual indicado no cabeçalho."});
  B.push({t:"secao",texto:"Publicação"});
  B.push({t:"par",texto:"Este edital será publicado no Diário de Justiça Eletrônico Nacional (DJEN), com certidão nos autos (art. 257, II, do CPC)."});
  return B},
 desc(d){return expDesc80("Edital de citação de interessados incertos"+(d.prazo?", prazo de "+d.prazo+" dias":"")+(expMov(d.mov)?` (mov. ${expMov(d.mov)})`:""),1)}},

{id:"edital-incerto",arq:"Edital de citacao - local incerto",grupo:"Editais",d100:1,nome:"Edital de citação · pessoa em local incerto",
 titulo:"Edital de citação",sub:"Pessoa em local incerto ou não sabido",quem:"juiz",
 campos:[
  {k:"mov",r:"Mov. da decisão que determinou o edital",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"prazo",r:"Prazo do edital, em dias",t:"num",ph:"ex.: 30",d:"de 20 a 60 (art. 257, III, do CPC)",req:1,meia:1,prev:"edital"},
  {k:"nome",r:"Nome de quem é citado",t:"in",req:1,meia:1},
  {k:"cpf",r:"CPF ou CNPJ",t:"in",meia:1},
  {k:"diligencias",r:"Diligências já tentadas",t:"ta",lin:64,
   ph:"ex.: cartas devolvidas (movs. 20 e 34), mandado negativo (mov. 41) e consultas pelo Sisbajud e Infojud (mov. 48)",
   d:"o edital só cabe esgotadas as tentativas; descrevê-las blinda a citação"},
  {k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional"}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}];
  B.push({t:"secao",texto:"Pessoa citada"},{t:"quadro",linhas:[["Nome",d.nome,1],["CPF/CNPJ n.",d.cpf]]});
  B.push({t:"par",texto:`Conforme a decisão de ${expRef(d.mov)}, fica citada a pessoa indicada acima, que se encontra em local incerto ou não sabido, para contestar a ação, nos termos do art. 256, II, do Código de Processo Civil (CPC).`});
  if(d.diligencias)B.push({t:"par",texto:"A citação por edital se dá depois de esgotadas as tentativas de localização: "+expPonto(d.diligencias)});
  if(d.obs)B.push({t:"par",texto:expPonto(d.obs)});
  B.push({t:"secao",texto:"Prazos"});
  B.push({t:"par",texto:`O prazo deste edital é de ${d.prazo||"[X]"} dias, contados da publicação (art. 257, III, do CPC). Encerrado esse prazo, o prazo de 15 (quinze) dias para contestar começa a correr no dia útil seguinte (arts. 231, IV, e 335, III, do CPC).`});
  B.push({t:"secao",texto:"Advertência"});
  B.push({t:"par",texto:"Não havendo contestação, será decretada a revelia e nomeado curador especial (arts. 72, II, e 257, IV, do CPC). A petição inicial e os documentos podem ser consultados na Secretaria ou pelo Balcão Virtual indicado no cabeçalho."});
  B.push({t:"secao",texto:"Publicação"});
  B.push({t:"par",texto:"Este edital será publicado no Diário de Justiça Eletrônico Nacional (DJEN), com certidão nos autos (art. 257, II, do CPC)."});
  return B},
 desc(d){return expDesc80("Edital de citação"+(String(d.nome||"").trim()?" de "+String(d.nome).trim():"")+(expMov(d.mov)?` (mov. ${expMov(d.mov)})`:"")+(d.prazo?", "+d.prazo+" dias":""),1)}},

// publicação da sentença de interdição (art. 755, § 3º, do CPC): nomes, causa, limites e o que a pessoa pratica sozinha.
// Sem CPF nem endereço: a lei não pede, e o edital fica na internet.
{id:"edital-interdicao",arq:"Edital da sentenca de interdicao",grupo:"Editais",d100:1,nome:"Edital · sentença de interdição",
 titulo:"Edital",sub:"Publicação da sentença de interdição",quem:"juiz",obsFim:1,
 campos:[
  {k:"mov",r:"Mov. da sentença",t:"in",ph:"ex.: 60",req:1,meia:1},{k:"dtSent",r:"Data da sentença",t:"data",req:1,meia:1},
  {k:"curNome",r:"Pessoa curatelada",t:"in",lista:1,req:1,meia:1},{k:"cdNome",r:"Pessoa curadora",t:"in",lista:1,req:1,meia:1},
  {k:"causa",r:"Causa da interdição",t:"in",ph:"como está na sentença",req:1},
  {k:"limites",r:"Limites da curatela",t:"ta",lin:90,req:1,ph:"copie da sentença os limites que o juiz fixou"},
  {k:"sozinha",r:"O que a pessoa curatelada pode fazer sozinha",t:"ta",lin:60,ph:"se a sentença disser, copie aqui",d:"em branco, saem os atos pessoais do art. 85 da Lei n. 13.146/2015"},
  {k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional"}],
 aviso:"São três publicações no DJEN, com 10 dias entre uma e outra. O mesmo edital serve para as três.",
 pre(d,P){const um=v=>{const L=ofiLista(v).filter(Boolean);return L.length===1&&!/minist[ée]rio p[úu]blico/i.test(L[0])?L[0]:""};
  if(d.curNome==null&&um(P.passivo))d.curNome=um(P.passivo);if(d.cdNome==null&&um(P.ativo))d.cdNome=um(P.ativo)},
 blocos(d,c,P){const v=k=>String(d[k]||"").trim(),B=[{t:"quadro",linhas:expQuadro(P)}];
  B.push({t:"par",texto:`Conforme a sentença de ${expRef(d.mov)}, de ${MC_DT(d.dtSent)||"[data]"}, este edital torna pública a interdição da pessoa indicada abaixo, nos termos do art. 755, § 3º, do Código de Processo Civil (CPC).`});
  B.push({t:"secao",texto:"Interdição"},{t:"quadro",linhas:[["Pessoa curatelada",v("curNome"),1],["Pessoa curadora",v("cdNome"),1],["Causa",v("causa")]]});
  B.push({t:"secao",texto:"Limites da curatela"});expParas(d.limites||"[limites fixados na sentença]").forEach(x=>B.push({t:"par",texto:expPonto(x)}));
  B.push({t:"secao",texto:"O que a pessoa curatelada pode fazer sozinha"});
  if(v("sozinha"))expParas(d.sozinha).forEach(x=>B.push({t:"par",texto:expPonto(x)}));
  else B.push({t:"par",texto:"Os atos pessoais, entre eles os relativos ao próprio corpo, à sexualidade, ao matrimônio, à privacidade, à educação, à saúde, ao trabalho e ao voto, que a curatela não alcança (art. 85, § 1º, da Lei n. 13.146/2015)."});
  B.push({t:"secao",texto:"Publicação"});
  // prática da vara (Franco, 17/12/2026): só o diário. O DJEN é também a Plataforma de Editais do CNJ (página do CNJ, Res. 455/2022)
  B.push({t:"par",texto:"Este edital será publicado no Diário de Justiça Eletrônico Nacional (DJEN), por 3 (três) vezes, com intervalo de 10 (dez) dias (art. 755, § 3º, do CPC)."});
  return expFecho(B)},
 desc(d){return expDesc80("Edital da sentença de interdição"+(String(d.curNome||"").trim()?" de "+String(d.curNome).trim():"")+(expMov(d.mov)?` (mov. ${expMov(d.mov)})`:""),1)}},

{id:"penhora-imovel",arq:"Termo de penhora - imovel",grupo:"Penhora",nome:"Termo de penhora · imóvel",
 titulo:"Termo de penhora",sub:"Imóvel, por termo nos autos",quem:"juiz",
 campos:[
  {k:"mov",r:"Mov. da decisão que determinou a penhora",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"movDoc",r:"Mov. da certidão da matrícula",t:"in",ph:"ex.: 34",req:1,meia:1},
  {k:"descricao",r:"Descrição do imóvel, conforme a matrícula",t:"ta",lin:90,req:1,
   ph:"Descrição do imóvel ou da fração ideal penhorada, como está na matrícula"},
  {k:"matricula",r:"Matrícula n.",t:"in",req:1,meia:1},
  {k:"cartorio",r:"Registro de Imóveis de",t:"in",ph:"ex.: Hidrolândia/GO",req:1,meia:1},
  {k:"fracao",r:"Fração penhorada",t:"in",ph:"ex.: 50% do imóvel, ou a integralidade",meia:1},
  {k:"avaliacao",r:"Avaliação",t:"in",ph:"ex.: R$ 180.000,00 (mov. 34)",meia:1,d:"opcional"},
  {k:"onus",r:"Ônus e gravames na matrícula",t:"in",ph:"ex.: hipoteca em favor do Banco X (R.5)",d:"opcional"},
  {k:"depNome",r:"Depositário",t:"in",req:1,meia:1},
  {k:"depCpf",r:"CPF do depositário",t:"in",meia:1}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}];
  B.push({t:"par",texto:`Em cumprimento à decisão de ${expRef(d.mov)}, fica lavrado o presente termo de penhora nos autos, com fundamento no art. 845, § 1º, do Código de Processo Civil (CPC), à vista da certidão de matrícula de ${expRef(d.movDoc)}. Assim, fica penhorado, para garantia da execução, o imóvel descrito abaixo.`});
  B.push({t:"secao",texto:"Bem penhorado"});
  B.push({t:"quadro",linhas:[["Descrição",d.descricao],["Matrícula n.",d.matricula,1],
    ["Cartório",d.cartorio?"Registro de Imóveis de "+d.cartorio:""],["Fração penhorada",d.fracao],
    ["Avaliação",d.avaliacao],["Ônus",d.onus]]});
  B.push({t:"secao",texto:"Depositário"});
  B.push({t:"quadro",linhas:[["Nome",d.depNome,1],["CPF n.",d.depCpf]]});
  B.push({t:"par",texto:"Conforme a decisão, o imóvel fica sob a guarda da pessoa depositária indicada acima, que responde pela sua conservação. Se infiel, responde civilmente pelos prejuízos causados, sem prejuízo da responsabilidade penal e da sanção por ato atentatório à dignidade da justiça (art. 161, parágrafo único, do CPC)."});
  B.push({t:"secao",texto:"Intimações"});
  B.push({t:"par",texto:"Fica a parte executada intimada da penhora (art. 841 do CPC). Da mesma forma, fica a parte exequente intimada para providenciar a averbação da penhora na matrícula, mediante apresentação de cópia deste termo, independentemente de mandado judicial (art. 844 do CPC)."});
  return B}},

{id:"penhora-veiculo",arq:"Termo de penhora - veiculo",grupo:"Penhora",nome:"Termo de penhora · veículo",
 titulo:"Termo de penhora",sub:"Veículo automotor, por termo nos autos",quem:"juiz",
 campos:[
  {k:"mov",r:"Mov. da decisão que determinou a penhora",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"movDoc",r:"Mov. do documento do veículo",t:"in",ph:"ex.: 34",req:1,meia:1},
  {k:"marca",r:"Marca e modelo",t:"in",req:1,meia:1},
  {k:"ano",r:"Ano fab./mod.",t:"in",ph:"ex.: 2018/2019",meia:1},
  {k:"cor",r:"Cor",t:"in",meia:1},
  {k:"placa",r:"Placa",t:"in",req:1,meia:1},
  {k:"renavam",r:"Renavam",t:"in",meia:1},
  {k:"chassi",r:"Chassi",t:"in",meia:1},
  {k:"local",r:"Onde o veículo se encontra",t:"in",ph:"ex.: na residência da parte executada",d:"opcional",meia:1},
  {k:"avaliacao",r:"Avaliação",t:"in",ph:"ex.: R$ 42.000,00 (mov. 34)",d:"opcional",meia:1},
  {k:"gravames",r:"Restrições e gravames",t:"in",ph:"ex.: alienação fiduciária em favor do Banco X",d:"opcional"},
  {k:"depNome",r:"Depositário",t:"in",req:1,meia:1},
  {k:"depCpf",r:"CPF do depositário",t:"in",meia:1}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}];
  B.push({t:"par",texto:`Em cumprimento à decisão de ${expRef(d.mov)}, fica lavrado o presente termo de penhora nos autos, com fundamento no art. 845, § 1º, do Código de Processo Civil (CPC), à vista do documento de ${expRef(d.movDoc)}, que atesta a existência do veículo. Assim, fica penhorado, para garantia da execução, o veículo descrito abaixo.`});
  B.push({t:"secao",texto:"Bem penhorado"});
  B.push({t:"quadro",linhas:[["Marca/modelo",d.marca,1],["Ano fab./mod.",d.ano],["Cor",d.cor],
    ["Placa",d.placa,1],["Renavam",d.renavam],["Chassi",d.chassi],["Localização",d.local],
    ["Avaliação",d.avaliacao],["Gravames",d.gravames]]});
  B.push({t:"secao",texto:"Depositário"});
  B.push({t:"quadro",linhas:[["Nome",d.depNome,1],["CPF n.",d.depCpf]]});
  B.push({t:"par",texto:"Conforme a decisão, o veículo fica sob a guarda da pessoa depositária indicada acima, que responde pela sua conservação. Se infiel, responde civilmente pelos prejuízos causados, sem prejuízo da responsabilidade penal e da sanção por ato atentatório à dignidade da justiça (art. 161, parágrafo único, do CPC)."});
  B.push({t:"secao",texto:"Intimações"});
  B.push({t:"par",texto:"Fica a parte executada intimada da penhora (art. 841 do CPC). A restrição no Renajud, se determinada, é lançada pela Secretaria nos próprios autos."});
  return B}},

{id:"penhora-diversos",arq:"Termo de penhora - bens diversos",grupo:"Penhora",nome:"Termo de penhora · bens e direitos diversos",
 titulo:"Termo de penhora",sub:"Bens e direitos diversos, por termo nos autos",quem:"juiz",
 campos:[
  {k:"mov",r:"Mov. da decisão que determinou a penhora",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"movDoc",r:"Mov. do documento que comprova o bem",t:"in",ph:"ex.: 34",meia:1},
  {k:"descricao",r:"Descrição do bem ou direito",t:"ta",lin:90,req:1,
   ph:"Características do bem ou direito penhorado e o documento que o comprova"},
  {k:"local",r:"Onde o bem se encontra",t:"in",d:"opcional",meia:1},
  {k:"avaliacao",r:"Avaliação",t:"in",ph:"ex.: R$ 12.000,00 (mov. 34)",d:"opcional",meia:1},
  {k:"depNome",r:"Depositário",t:"in",req:1,meia:1},
  {k:"depCpf",r:"CPF do depositário",t:"in",meia:1}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}];
  B.push({t:"par",texto:`Em cumprimento à decisão de ${expRef(d.mov)}, fica lavrado o presente termo de penhora nos autos, nos termos do art. 838 do Código de Processo Civil (CPC)${d.movDoc?", à vista do documento de "+expRef(d.movDoc):""}. Assim, fica penhorado, para garantia da execução, o bem ou direito descrito abaixo.`});
  B.push({t:"secao",texto:"Bem penhorado"});
  B.push({t:"quadro",linhas:[["Descrição",d.descricao],["Localização",d.local],["Avaliação",d.avaliacao]]});
  B.push({t:"secao",texto:"Depositário"});
  B.push({t:"quadro",linhas:[["Nome",d.depNome,1],["CPF n.",d.depCpf]]});
  B.push({t:"par",texto:"Conforme a decisão, o bem fica sob a guarda da pessoa depositária indicada acima, que responde pela sua conservação. Se infiel, responde civilmente pelos prejuízos causados, sem prejuízo da responsabilidade penal e da sanção por ato atentatório à dignidade da justiça (art. 161, parágrafo único, do CPC)."});
  B.push({t:"secao",texto:"Intimação"});
  B.push({t:"par",texto:"Fica a parte executada intimada da penhora (art. 841 do CPC)."});
  return B}},

{id:"penhora-quotas",arq:"Termo de penhora - quotas ou acoes",grupo:"Penhora",nome:"Termo de penhora · quotas ou ações de sociedade",
 titulo:"Termo de penhora",sub:"Quotas ou ações de sociedade, por termo nos autos",quem:"juiz",
 subf(d){return expSocAcoes(d)?"Ações de sociedade anônima, por termo nos autos":"Quotas de sociedade, por termo nos autos"},
 arqf(d){return expSocAcoes(d)?"Termo de penhora - acoes":"Termo de penhora - quotas sociais"},
 campos:[
  {k:"mov",r:"Mov. da decisão que determinou a penhora",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"movDoc",r:"Mov. do contrato social ou da ficha da Junta",t:"in",ph:"ex.: 34",meia:1,d:"opcional; o documento que comprova a participação"},
  {k:"socNome",r:"Sociedade (nome empresarial)",t:"in",req:1,meia:1},
  {k:"socCnpj",r:"CNPJ da sociedade",t:"in",meia:1},
  {k:"socTipo",r:"Tipo de sociedade",t:"sel",op:EXP_SOC,req:1,meia:1},
  {k:"socReg",r:"Registro",t:"in",ph:"ex.: Junta Comercial do Estado de Goiás, NIRE 52200000000",d:"opcional",meia:1},
  {k:"socio",r:"Sócio executado, titular das quotas ou ações",t:"in",req:1,meia:1},
  {k:"socioCpf",r:"CPF ou CNPJ do sócio",t:"in",meia:1},
  {k:"qtd",r:"Quotas ou ações penhoradas",t:"in",d:"em branco, sai a totalidade das que o sócio executado detiver",
   ph:"ex.: 5.000 quotas, de R$ 1,00 cada"},
  {k:"part",r:"Participação no capital social",t:"in",ph:"ex.: 50% do capital social de R$ 10.000,00",d:"opcional",meia:1},
  {k:"avaliacao",r:"Avaliação",t:"in",ph:"ex.: R$ 25.000,00 (mov. 34)",d:"opcional",meia:1},
  {k:"prazo",r:"Prazo fixado para a sociedade (art. 861)",t:"in",ph:"ex.: 3 (três) meses",meia:1,
   d:"como está na decisão; em branco, fica de fora. Não se aplica à S.A. aberta"},
  {k:"depNome",r:"Depositário",t:"in",meia:1,d:"conforme a decisão (art. 838, IV); em branco, a seção sai do termo"},
  {k:"depCpf",r:"CPF ou CNPJ do depositário",t:"in",meia:1}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}],ac=expSocAcoes(d),ab=/aberto/.test(d.socTipo||""),
   bem=ac?"as ações":"as quotas",Bem=ac?"Ações":"Quotas";
  B.push({t:"par",texto:`Em cumprimento à decisão de ${expRef(d.mov)}, fica lavrado o presente termo de penhora nos autos, nos termos do art. 838 do Código de Processo Civil (CPC)${d.movDoc?", à vista do documento de "+expRef(d.movDoc)+", que comprova a participação societária":""}. Assim, ficam penhoradas, para garantia da execução, ${bem} descritas abaixo.`});
  B.push({t:"secao",texto:"Sociedade"});
  B.push({t:"quadro",linhas:[["Nome empresarial",d.socNome,1],["CNPJ n.",d.socCnpj],["Tipo",d.socTipo],["Registro",d.socReg]]});
  B.push({t:"secao",texto:Bem+" penhoradas"});
  B.push({t:"quadro",linhas:[["Titular",[d.socio,d.socioCpf?"CPF/CNPJ n. "+d.socioCpf:""].filter(Boolean).join(", "),1],
    ["Quantidade",String(d.qtd||"").trim()||"a totalidade "+(ac?"das ações":"das quotas")+" de titularidade do sócio executado",1],["Participação",d.part],["Avaliação",d.avaliacao]]});
  if(String(d.depNome||"").trim()){B.push({t:"secao",texto:"Depositário"});
  B.push({t:"quadro",linhas:[["Nome",d.depNome,1],["CPF/CNPJ n.",d.depCpf]]});
  B.push({t:"par",texto:`Conforme a decisão, ${bem} ficam sob a guarda da pessoa depositária indicada acima. Se infiel, ela responde civilmente pelos prejuízos causados, sem prejuízo da responsabilidade penal e da sanção por ato atentatório à dignidade da justiça (art. 161, parágrafo único, do CPC).`})}
  B.push({t:"secao",texto:"Intimações"});
  B.push({t:"par",texto:"Fica a parte executada intimada da penhora (art. 841 do CPC)."});
  if(ab)B.push({t:"par",texto:"Por se tratar de sociedade anônima de capital aberto, não se aplicam o caput e o § 1º do art. 861 do CPC: as ações serão adjudicadas à parte exequente ou alienadas em bolsa de valores, conforme o caso (art. 861, § 2º, do CPC)."});
  else{
   B.push({t:"par",texto:`A sociedade será intimada da penhora, na pessoa de seu representante legal, e fica responsável por informá-la aos demais sócios, aos quais se assegura a preferência (arts. 799, VII, e 876, § 7º, do CPC).`});
   if(String(d.prazo||"").trim())B.push({t:"par",texto:`Conforme a decisão, a sociedade tem o prazo de ${String(d.prazo).trim()} para apresentar balanço especial, na forma da lei; oferecer ${bem} aos demais sócios, observado o direito de preferência legal ou contratual; e, não havendo interesse dos sócios na aquisição, proceder à liquidação ${ac?"das ações":"das quotas"}, depositando em juízo o valor apurado, em dinheiro (art. 861, I a III, do CPC). Para evitar a liquidação, a própria sociedade pode adquiri-las sem redução do capital social e com utilização de reservas, para manutenção em tesouraria (art. 861, § 1º, do CPC).`})}
  return B}},

// penhora no rosto dos autos (art. 860 do CPC): o executado discute um direito em outro processo; o termo é assinado
// aqui e encaminhado ao juízo destinatário, para averbação com destaque
{id:"penhora-rosto",arq:"Termo de penhora - rosto dos autos",grupo:"Penhora",nome:"Termo de penhora · no rosto dos autos",
 titulo:"Termo de penhora",sub:"No rosto dos autos",quem:"juiz",
 aviso:"Use quando a parte executada tem algo a receber em outro processo. Depois de assinado pelo juiz, encaminhe o termo ao juízo destinatário.",
 campos:[
  {k:"mov",r:"Mov. da decisão que determinou a penhora",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"rsAutos",r:"Número do outro processo",t:"in",ph:"o processo em que a penhora será anotada",req:1,meia:1},
  {k:"rsJuizo",r:"Juízo destinatário",t:"in",ph:"ex.: 2ª Vara Cível da Comarca de Goiânia/GO",req:1},
  {k:"rsPartes",r:"Partes do outro processo",t:"in",ph:"ex.: Fulano de Tal x Empresa Exemplo Ltda.",d:"opcional; ajuda o outro juízo a conferir"},
  {k:"rsExec",r:"Executado, titular do direito penhorado",t:"in",lista:1,req:1,meia:1},{k:"rsExecCpf",r:"CPF ou CNPJ do executado",t:"in",meia:1},
  {k:"rsExeq",r:"Exequente",t:"in",lista:1,req:1,meia:1},{k:"rsExeqCpf",r:"CPF ou CNPJ do exequente",t:"in",meia:1},
  {k:"rsValor",r:"Valor da penhora",t:"in",ph:"ex.: R$ 25.000,00",d:"o limite que a decisão fixou",req:1,meia:1},
  {k:"rsCalc",r:"Cálculo do valor",t:"in",ph:"ex.: atualizado até 30/11/2026, mov. 34",d:"opcional",meia:1},
  {k:"rsDir",r:"Direito penhorado",t:"ta",lin:70,d:"em branco, saem os créditos, bens e direitos que couberem ao executado no outro processo",
   ph:"ex.: o quinhão que couber ao executado na partilha; o crédito do cumprimento de sentença"},
  {k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional: o que mais a decisão mandou"}],
 pre(d,P){const E=P.ends||{},pe=(k,kc,v)=>{const n=(v||[]).map(x=>String(x||"").trim()).filter(Boolean)[0];if(d[k]==null&&n){d[k]=n;if(d[kc]==null&&(E[n]||{}).cpf)d[kc]=E[n].cpf}};
  pe("rsExec","rsExecCpf",P.passivo);pe("rsExeq","rsExeqCpf",P.ativo);d._autos=P.autos||""},
 faltam(d){const n=x=>String(x||"").replace(/\D/g,"");return n(d.rsAutos)&&n(d.rsAutos)===n(d._autos)?["o número do outro processo (o informado é o deste mesmo processo)"]:[]},
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}],v=k=>String(d[k]||"").trim();
  B.push({t:"par",texto:`Em cumprimento à decisão de ${expRef(d.mov)}, fica lavrado o presente termo de penhora nos autos, nos termos dos arts. 838 e 860 do Código de Processo Civil (CPC). Assim, fica penhorado, para garantia da execução e até o limite indicado, o direito que a parte executada discute no processo descrito abaixo.`});
  B.push({t:"secao",texto:"Penhora"});
  B.push({t:"quadro",linhas:[["Juízo destinatário",v("rsJuizo"),1],["Autos de destino",v("rsAutos"),1],["Partes",v("rsPartes")],
   ["Executado",[v("rsExec"),v("rsExecCpf")?"CPF/CNPJ n. "+v("rsExecCpf"):""].filter(Boolean).join(", "),1],
   ["Exequente",[v("rsExeq"),v("rsExeqCpf")?"CPF/CNPJ n. "+v("rsExeqCpf"):""].filter(Boolean).join(", ")],
   ["Direito penhorado",v("rsDir").replace(/\s*\n\s*/g," ")||"Créditos, bens e direitos que forem adjudicados ou que couberem ao executado nesse processo"],
   ["Limite",v("rsValor"),1],["Cálculo",v("rsCalc")]].filter(x=>x[1])});
  B.push({t:"par",texto:"Fica a parte executada intimada da penhora (art. 841 do CPC)."});
  B.push({t:"secao",texto:"Ao juízo destinatário"});
  B.push({t:"par",texto:`Este juízo solicita a averbação da penhora, com destaque, nos autos indicados acima, para que ela se efetive nos bens que forem adjudicados ou que vierem a caber ao executado, até o limite da penhora (art. 860 do CPC). A confirmação da averbação e a notícia de crédito ou bem disponível devem ser enviadas${c.email?" pelo e-mail "+c.email+" ou":""} por Malote Digital, com o número destes autos.`});
  if(v("obs")){B.push({t:"secao",texto:"Observação"});expParas(d.obs).forEach(x=>B.push({t:"par",texto:expPonto(x)}))}
  return expFecho(B)},
 desc(d){const a=ofiAutosCurto(String(d.rsAutos||"").trim());return expDesc80("Termo de penhora no rosto dos autos"+(a?" "+a:"")+(expMov(d.mov)?` (decisão de mov. ${expMov(d.mov)})`:""),1)}},

// termos de curatela, provisória e definitiva: conteúdo dos modelos do Projudi da vara, no padrão do gerador.
// Assinam o juiz (eletrônica) e a pessoa curadora (à mão ou eletrônica), lado a lado.
...[["prov","provisória","decisão"],["def","definitiva","sentença"]].map(([k,tipo,ato])=>({id:"curatela-"+k,arq:"Termo de curatela "+(k==="prov"?"provisoria":"definitiva"),grupo:"Curatela",
 nome:"Termo de curatela · "+tipo,titulo:"Termo de curatela "+tipo,sub:"",quem:"juiz",obsFim:1,
 ...(k==="def"?{aviso:"Primeiro a sentença é registrada no Registro Civil; só depois a pessoa curadora assina o termo (art. 93, parágrafo único, da Lei n. 6.015/1973). O mandado de registro está em Mandado, Cartório."}:{}),
 campos:[
  {k:"mov",r:`Mov. da ${ato} que nomeou`,t:"in",ph:k==="prov"?"ex.: 6":"ex.: 60",req:1,meia:1},
  k==="prov"?{k:"arq",r:"Arq. da decisão",t:"in",ph:"opcional; ex.: 2",meia:1}:{k:"movReg",r:"Mov. do registro da sentença",t:"in",ph:"ex.: 72",d:"em branco, o termo não fala do registro",meia:1},
  {k:"cdNome",r:"Pessoa curadora",t:"in",lista:1,req:1,meia:1},{k:"cdCpf",r:"CPF da pessoa curadora",t:"in",req:1,meia:1},
  {k:"curNome",r:"Pessoa curatelada",t:"in",lista:1,req:1,meia:1},{k:"curCpf",r:"CPF da pessoa curatelada",t:"in",req:1,meia:1},
  {k:"limites",r:`Limites fixados na ${ato}`,t:"ta",lin:80,ph:"opcional: copie os limites que o juiz fixou",d:`em branco, o termo remete à ${ato}`},
  {k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional"}],
 // o Ministério Público pode ser o autor, mas não é quem assume a curatela
 pre(d,P){const E=P.ends||{},um=v=>{const L=ofiLista(v).filter(Boolean);return L.length===1&&!/minist[ée]rio p[úu]blico/i.test(L[0])?L[0]:""},
   pe=(n,c,v)=>{const x=um(v);if(d[n]==null&&x){d[n]=x;if(d[c]==null&&(E[x]||{}).cpf)d[c]=E[x].cpf}};pe("cdNome","cdCpf",P.ativo);pe("curNome","curCpf",P.passivo)},
 blocos(d,c,P){const v=x=>String(d[x]||"").trim(),B=[{t:"quadro",linhas:expQuadro(P)}],pr=k==="prov";
  B.push({t:"quadro",linhas:[["Pessoa curadora",v("cdNome")+", CPF n. "+v("cdCpf"),1],["Pessoa curatelada",v("curNome")+", CPF n. "+v("curCpf"),1],
   ["Nomeação",(pr?"Decisão":"Sentença")+" de "+expRef(d.mov,pr?d.arq:"")],...(v("movReg")?[["Registro da sentença",expRef(d.movReg)]]:[])]});
  B.push({t:"par",texto:`Por este termo, a pessoa curadora presta o compromisso de bem e fielmente desempenhar o encargo${pr?"":" e assume a administração dos bens da pessoa curatelada"}, nos termos do art. 759${pr?"":", § 2º,"} do Código de Processo Civil (CPC).`});
  B.push({t:"secao",texto:"Limites"});
  expParas(d.limites).forEach(x=>B.push({t:"par",texto:expPonto(x)}));
  B.push({t:"par",texto:`${v("limites")?`Esses são os limites fixados na ${ato} (art. ${pr?"749, parágrafo único":"755, I"}, do CPC).`:`A curatela observa os limites fixados na ${ato} (art. ${pr?"749, parágrafo único":"755, I"}, do CPC). Por isso, este termo deve ser apresentado com a cópia dela.`} A curatela alcança apenas atos patrimoniais e negociais, e não o direito ao próprio corpo, à sexualidade, ao matrimônio, à privacidade, à educação, à saúde, ao trabalho e ao voto (art. 85, caput e § 1º, da Lei n. 13.146/2015).`});
  B.push({t:"secao",texto:"Deveres e duração"});
  B.push({t:"par",texto:`A pessoa curadora deve zelar pelos interesses da pessoa curatelada e prestar contas ${pr?"de sua administração sempre que o juízo determinar":"todos os anos, com o balanço do período (art. 84, § 4º, da Lei n. 13.146/2015), ressalvado o art. 1.783 do Código Civil (CC)"}. Dependem de autorização judicial prévia, entre outros atos, a venda de bens, a transação e a aceitação de herança (arts. 1.748, 1.750 e 1.781 do ${pr?"Código Civil":"CC"}).`});
  B.push({t:"par",texto:pr?"A curatela provisória vigora até a sentença ou nova decisão. A pessoa curadora pode ser removida nas hipóteses legais (art. 761 do CPC)."
   :"A curatela pode ser levantada quando cessar a causa que a determinou, e a pessoa curadora pode ser removida nas hipóteses legais (arts. 756 e 761 do CPC)."});
  B.push({t:"par",negrito:true,texto:"Depois da assinatura do juiz, a pessoa curadora deve assinar este termo, à mão ou eletronicamente, e juntá-lo aos autos em 5 (cinco) dias (art. 759 do CPC)."});
  return expFecho(B,32)},
 assin:(d,c,P)=>[{t:"assin",pessoas:[{nome:d.cdNome||"",cargo:"Pessoa curadora",manuscrita:true,obs:"Assinatura manuscrita ou eletrônica"},{nome:P.magNome,cargo:P.magCargo||"Juiz de Direito",obs:"Assinado eletronicamente"}]}],
 desc(d){return expDesc80(`Termo de curatela ${tipo}`+(String(d.cdNome||"").trim()?" de "+String(d.cdNome).trim():"")+(expMov(d.mov)?` (${ato} de mov. ${expMov(d.mov)})`:""),1)}})),

{id:"adjudicacao",arq:"Auto de adjudicacao",grupo:"Expropriação",nome:"Auto de adjudicação",
 titulo:"Auto de adjudicação",sub:"Art. 877 do Código de Processo Civil",quem:"adj",
 campos:[
  {k:"mov",r:"Mov. da decisão que deferiu a adjudicação",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"adjNome",r:"Pessoa adjudicatária",t:"in",req:1,meia:1},
  {k:"adjCpf",r:"CPF ou CNPJ",t:"in",meia:1},
  {k:"adjQual",r:"Qualificação",t:"in",d:"opcional; sai junto do nome no quadro",
   ph:"ex.: brasileiro, casado, inscrito na OAB/GO 00000"},
  {k:"descricao",r:"Bem adjudicado",t:"ta",lin:90,req:1,
   ph:"Descrição do bem, com matrícula e cartório, se imóvel"},
  {k:"avaliacao",r:"Avaliação",t:"in",ph:"ex.: R$ 180.000,00 (mov. 34)",req:1,meia:1},
  {k:"valor",r:"Valor da adjudicação",t:"in",ph:"ex.: R$ 180.000,00",req:1,meia:1},
  {k:"deposito",r:"Diferença depositada",t:"in",d:"opcional; quando o valor supera o crédito (art. 876, § 4º, I)",
   ph:"ex.: R$ 20.000,00 depositados em mov. 40"},
  {k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional"}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}];
  B.push({t:"par",texto:`Em cumprimento à decisão de ${expRef(d.mov)}, que deferiu a adjudicação, fica lavrado o presente auto, nos termos do art. 877 do Código de Processo Civil (CPC). Assim, o bem descrito abaixo, penhorado e avaliado nestes autos, fica adjudicado à pessoa adjudicatária, pelo valor indicado.`});
  B.push({t:"secao",texto:"Pessoa adjudicatária"});
  B.push({t:"quadro",linhas:[["Nome",[d.adjNome,d.adjQual].filter(Boolean).join(", "),1],["CPF/CNPJ n.",d.adjCpf]]});
  B.push({t:"secao",texto:"Bem adjudicado"});
  B.push({t:"quadro",linhas:[["Descrição",d.descricao],["Avaliação",d.avaliacao],["Valor",d.valor,1],["Depósito",d.deposito]]});
  if(d.obs)B.push({t:"par",texto:expPonto(d.obs)});
  B.push({t:"secao",texto:"Providências"});
  B.push({t:"par",texto:"A adjudicação se considera perfeita e acabada com a assinatura deste auto pelo juiz, pela pessoa adjudicatária e pelo servidor da escrivania (art. 877, § 1º, do CPC). Em seguida, serão expedidos a carta de adjudicação e o mandado de imissão na posse, se o bem for imóvel, ou a ordem de entrega, se o bem for móvel (art. 877, § 1º, I e II, do CPC)."});
  B.push({t:"par",negrito:true,texto:"Este auto, assinado eletronicamente pelo juiz e pelo servidor, deve ser assinado pela pessoa adjudicatária, de forma manuscrita ou eletrônica, e juntado aos autos em 5 (cinco) dias, ficando ela intimada para tanto."});
  return B},
 assin(d,c,P){return [{t:"assin",pessoas:[{nome:d.adjNome||"",cargo:"Pessoa adjudicatária",manuscrita:true,obs:"Assinatura manuscrita ou eletrônica"},
    {nome:c.nome,cargo:c.cargo,obs:"Assinado eletronicamente"}]},
   {t:"assin",pessoas:[{nome:P.magNome,cargo:P.magCargo||"Juiz de Direito",obs:"Assinado eletronicamente"}]}]}},

{id:"alvara-hibrido",arq:"Alvara hibrido",grupo:"Alvará",nome:"Alvará híbrido",
 titulo:"Alvará híbrido",sub:"Ofício de transferência bancária, com validade de 90 dias",quem:"juiz",
 campos:[
  {k:"mov",r:"Mov. da decisão que autorizou",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"arq",r:"Arq. da decisão",t:"in",ph:"ex.: 2",meia:1},
  {k:"benNome",r:"Pessoa beneficiária",t:"in",req:1,meia:1},
  {k:"benCpf",r:"CPF ou CNPJ",t:"in",meia:1},
  {k:"advNome",r:"Advocacia autorizada",t:"in",ph:'nome e OAB/UF, ou deixe em branco se não se aplica',meia:1},
  {k:"advProc",r:"Procuração",t:"in",ph:"ex.: mov. 1, arq. 5",meia:1},
  {k:"oBanco",r:"Banco da conta judicial",t:"in",req:1,meia:1},
  {k:"oAg",r:"Agência",t:"in",meia:1},
  {k:"oConta",r:"Conta judicial",t:"in",ph:"operação/conta-DV",req:1,meia:1},
  {k:"dBanco",r:"Banco de destino",t:"in",req:1,meia:1},
  {k:"dAg",r:"Agência de destino",t:"in",meia:1},
  {k:"dConta",r:"Conta de destino",t:"in",ph:"número-DV",req:1,meia:1},
  {k:"dTipo",r:"Tipo da conta",t:"sel",op:["corrente","poupança","pagamento"],meia:1},
  {k:"dTitular",r:"Titular da conta de destino",t:"in",req:1},
  {k:"dTitCpf",r:"CPF ou CNPJ do titular",t:"in",meia:1},
  {k:"quanto",r:"Valor a transferir",t:"sel",op:["Total da conta, com os acréscimos legais","Parcial"],req:1,meia:1},
  {k:"valor",r:"Valor, se parcial",t:"in",ph:"ex.: R$ 12.345,67",meia:1},
  {k:"ate",r:"Atualizado até",t:"in",ph:"ex.: 30/11/2026",meia:1}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}];
  B.push({t:"par",texto:`Em cumprimento ao Provimento n. 35/2020 da Corregedoria-Geral da Justiça do Estado de Goiás e à decisão de ${expRef(d.mov,d.arq)}, este alvará, assinado eletronicamente por ${P.magNome||"[magistrado]"}, autoriza a instituição bancária indicada abaixo a transferir o valor depositado na conta judicial vinculada a este juízo para a conta de destino, conforme os dados a seguir.`});
  B.push({t:"secao",texto:"Pessoa beneficiária"});
  B.push({t:"quadro",linhas:[["Nome",d.benNome,1],["CPF/CNPJ n.",d.benCpf]]});
  B.push({t:"secao",texto:"Advocacia autorizada"});
  B.push({t:"quadro",linhas:[["Nome",d.advNome||"não se aplica",1],
    ["Procuração",d.advNome?(expRef(d.advProc)||"")+(d.advProc?", ":"")+"com poderes para receber e dar quitação (art. 105 do Código de Processo Civil)":""]]});
  B.push({t:"secao",texto:"Conta de origem (depósito judicial)"});
  B.push({t:"quadro",linhas:[["Banco",d.oBanco],["Agência",d.oAg],["Conta judicial",d.oConta,1]]});
  B.push({t:"secao",texto:"Conta de destino"});
  B.push({t:"quadro",linhas:[["Banco",d.dBanco],["Agência",d.dAg],
    ["Conta",d.dConta?d.dConta+(d.dTipo?" ("+d.dTipo+")":""):"",1],
    ["Titular",[d.dTitular,d.dTitCpf?"CPF/CNPJ n. "+d.dTitCpf:""].filter(Boolean).join(", ")]]});
  B.push({t:"secao",texto:"Valor a transferir"});
  B.push({t:"par",negrito:true,texto:/^Parcial/.test(d.quanto||"")
    ?`Parcial, no valor exato de ${d.valor||"[X]"}${d.ate?", atualizado até "+d.ate:""}.`
    :"Total da conta, com os acréscimos legais."});
  if(!d.ate&&!/^Parcial/.test(d.quanto||""))B.push({t:"par",texto:"O valor será atualizado desde o primeiro depósito até a data da transferência."});
  B.push({t:"secao",texto:"Observação"});
  B.push({t:"par",texto:"A instituição bancária deve reter os tributos incidentes sobre os valores levantados a título de honorários advocatícios de qualquer natureza, nos termos do Ofício Circular n. 377/2020 da Corregedoria-Geral da Justiça do Estado de Goiás."});
  B.push({t:"par",texto:"Este alvará tem validade de 90 (noventa) dias, contados da assinatura."});
  return B}},

// alvará judicial de autorização: não há conta judicial; o valor ou o ato está num órgão
// ou numa instituição (resíduo de benefício do INSS, saldo do falecido, FGTS/PIS etc.)
{id:"alvara-autorizacao",arq:"Alvara judicial",grupo:"Alvará",nome:"Alvará judicial · autorização, sem conta judicial",
 titulo:"Alvará judicial",sub:"Autorização perante órgão ou instituição",quem:"juiz",
 campos:[
  {k:"mov",r:"Mov. da decisão que autorizou",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"arq",r:"Arq. da decisão",t:"in",ph:"ex.: 2",meia:1},
  {k:"benNome",r:"Pessoa autorizada",t:"in",req:1,meia:1},
  {k:"benCpf",r:"CPF ou CNPJ",t:"in",meia:1},
  {k:"repr",r:"Também em nome de",t:"in",ph:"opcional: pessoa representada, com CPF (ex.: filha menor Fulana, CPF ...)",
   d:"quem a pessoa autorizada representa, se houver"},
  {k:"advNome",r:"Advocacia autorizada",t:"in",ph:"opcional: nome e OAB/UF",meia:1},
  {k:"advProc",r:"Procuração",t:"in",ph:"ex.: mov. 1, arq. 5",meia:1},
  {k:"destino",r:"Destinatário",t:"in",req:1,mais:"destinatário",
   ph:"ex.: Banco do Brasil S.A., Agência 1610, ou onde o valor estiver disponível"},
  {k:"objeto",r:"O que fica autorizado",t:"ta",lin:100,req:1,
   ph:"ex.: levantar os valores residuais não recebidos em vida por Fulano, CPF ..., referentes ao benefício NB ..., espécie ..., protocolo ...",
   d:"comece pelo verbo: levantar, sacar, receber, transferir..."},
  {k:"quanto",r:"Extensão",t:"sel",op:["Integralidade (100%)","Percentual","Valor determinado","Não se aplica"],req:1,meia:1},
  {k:"valor",r:"Percentual ou valor, se for o caso",t:"in",ph:"ex.: 50% ou R$ 1.234,56",meia:1},
  {k:"validade",r:"Validade, em dias",t:"num",ph:"ex.: 30",req:1,meia:1,d:"a que a decisão fixou"},
  {k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional: condição ou ressalva da decisão"}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}];
  const obj=String(d.objeto||"").trim().replace(/\s*\.$/,""),D=expTodos(d,"destino"),pl=D.length>1;
  B.push({t:"par",texto:`Em cumprimento à decisão de ${expRef(d.mov,d.arq)}, este alvará, assinado eletronicamente por ${P.magNome||"[magistrado]"}, autoriza a pessoa indicada abaixo a praticar, perante ${pl?"os destinatários":"o destinatário"}, o ato descrito na seção Autorização.`});
  B.push({t:"secao",texto:"Pessoa autorizada"});
  const L=[["Nome",d.benNome,1],["CPF/CNPJ n.",d.benCpf]];
  if(d.repr)L.push(["Também em nome de",d.repr]);
  B.push({t:"quadro",linhas:L});
  if(d.advNome){B.push({t:"secao",texto:"Advocacia autorizada"});
   B.push({t:"quadro",linhas:[["Nome",d.advNome,1],
    ["Procuração",(expRef(d.advProc)||"")+(d.advProc?", ":"")+"com poderes para receber e dar quitação (art. 105 do Código de Processo Civil)"]]})}
  B.push({t:"secao",texto:pl?"Destinatários":"Destinatário"});
  B.push({t:"quadro",linhas:[[pl?"Instituições":"Órgão ou instituição",D,1]]});
  B.push({t:"secao",texto:"Autorização"});
  B.push({t:"par",texto:obj?expPonto(obj.charAt(0).toUpperCase()+obj.slice(1)):"[descreva o que fica autorizado]."});
  const q=d.quanto||"";
  if(/^Integral/.test(q))B.push({t:"par",negrito:true,texto:"A autorização alcança a integralidade (100%) dos valores, com os acréscimos legais."});
  else if(/^Percentual/.test(q))B.push({t:"par",negrito:true,texto:`A autorização alcança ${d.valor||"[X%]"} dos valores, com os acréscimos legais.`});
  else if(/^Valor/.test(q))B.push({t:"par",negrito:true,texto:`A autorização alcança o valor de ${d.valor||"[R$ X]"}.`});
  expParas(d.obs).forEach(x=>B.push({t:"par",texto:expPonto(x)}));
  B.push({t:"secao",texto:"Validade"});
  const v=parseInt(d.validade,10);
  B.push({t:"par",texto:`Este alvará tem validade de ${v>0?v+" ("+ofiExtenso(v)+")":"[X]"} dias, contados da assinatura.`});
  return B},
 desc(d){const D=expTodos(d,"destino"),ds=(D[0]||"").replace(/,.*$/,"").trim();
  return expDesc80("Alvará judicial de autorização"+(ds?" perante "+ds:""),D.length)}},

{id:"cert-generica",arq:"Certidao",grupo:"Certidões",nome:"Certidão genérica",
 titulo:"Certidão",sub:"",quem:"servidor",livre:1,
 campos:[{k:"sub",r:"Assunto",t:"in",ph:"ex.: Decurso de prazo para contestar",d:"sai abaixo do título e no nome do arquivo"},
  {k:"texto",r:"Texto da certidão",t:"ta",ins:1,lin:140,req:1,
   ph:"Escreva a certidão inteira, começando por \"Certifico que\". Linha em branco começa outro parágrafo."}],
 blocos(d,c,P){const ps=expParas(d.texto); // sai como o servidor escreveu, com o "Certifico que" dele (pedido do Franco, 17/12/2026)
  return [{t:"quadro",linhas:expQuadro(P)},...ps.map(s=>({t:"par",texto:expPonto(s)}))]}},

{id:"ato-generico",arq:"Ato ordinatorio",grupo:"Atos ordinatórios",nome:"Ato ordinatório · texto livre",
 titulo:"Ato ordinatório",sub:"",quem:"servidor",livre:1,
 campos:[{k:"sub",r:"Assunto",t:"in",ph:"ex.: Manifestação sobre a resposta do ofício",d:"sai abaixo do título e no nome do arquivo"},
  {k:"texto",r:"Texto do ato",t:"ta",ins:1,lin:140,req:1,
   ph:"ex.: Nos termos do art. 203, § 4º, do CPC, fica a parte autora intimada para... Linha em branco começa outro parágrafo."},
  {k:"prazo",r:"Prazo em destaque, em dias",t:"num",ph:"opcional",meia:1,d:"aparece na faixa de prazo",prev:"proj"},
  {k:"prazoRot",r:"Rótulo da faixa",t:"in",ph:"ex.: PRAZO PARA MANIFESTAÇÃO",meia:1}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)},...expParas(d.texto).map(s=>({t:"par",texto:expPonto(s)}))];
  const pz=parseInt(d.prazo,10);
  if(pz>0)B.push({t:"prazo",rotulo:String(d.prazoRot||"Prazo").toUpperCase(),texto:`${pz} (${ofiExtenso(pz)}) dias`});
  return B}},

// trânsito em julgado: a contagem é a da calculadora de prazos (calc auto: a data e a lista dos intimados vêm do cálculo)
// d.trL: [{n,mov,p,m}] intimados; d.trD: a data que o cálculo deu; d.trPul: dias sem prazo; só valem se a data não foi mudada à mão
{id:"cert-transito",arq:"Certidao de transito em julgado",grupo:"Certidões",nome:"Certidão de trânsito em julgado",
 titulo:"Certidão de trânsito em julgado",sub:"",quem:"servidor",obsFim:1,
 get campos(){const c=trComo(CT_CUR.d||{}),L=[
   {k:"mov",r:"Mov. da sentença ou da decisão",t:"in",ph:"ex.: 60",req:1,meia:1},{k:"trAto",r:"O que transitou",t:"sel",op:["Sentença","Decisão","Acórdão"],meia:1},
   {k:"trComo",r:"Por que transitou",t:"sel",op:TR_COMO}];
  if(c==="ren")L.push({k:"trRen",r:"O que as partes fizeram",t:"sel",op:TR_REN},{k:"movRen",r:"Mov. em que consta",t:"in",ph:"ex.: 63 e 64",req:1,meia:1});
  if(c==="trib")L.push({k:"movRen",r:"Mov. da certidão do Tribunal",t:"in",ph:"ex.: 88",req:1,meia:1});
  L.push(c==="prazo"?{k:"dtTrans",r:"Data do trânsito em julgado",t:"data",d:"sai do cálculo abaixo",req:1,calc:{m:"transito",auto:1}}:{k:"dtTrans",r:"Data do trânsito em julgado",t:"data",req:1,meia:1});
  if(c==="prazo")L.push({k:"semRec",r:"Conferi nos autos: não houve recurso, embargos de declaração nem pedido pendente",t:"chk"});
  return L.concat({k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional"})},
 faltam(d){const h=new Date(),z=n=>String(n).padStart(2,"0"),hj=h.getFullYear()+"-"+z(h.getMonth()+1)+"-"+z(h.getDate());
  return[...(d.trCorre&&!d.dtTrans?["outra data, porque ainda há prazo correndo"]:[]),...(d.dtTrans&&d.dtTrans>hj?["uma data que já tenha chegado"]:[]),...(trComo(d)==="prazo"&&!d.semRec?["a conferência de que não houve recurso (marque a caixa)"]:[])]},
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}],k=trComo(d),at=d.trAto||"Sentença",dt=MC_DT(d.dtTrans)||"[data]",L=k==="prazo"&&d.trL&&d.trD===d.dtTrans?d.trL:null;
  const o=(at==="Acórdão"?"o acórdão":"a "+at.toLowerCase())+" de "+expRef(d.mov),r=expRef(d.movRen);
  B.push({t:"par",texto:`Certifico que ${o} transitou em julgado em ${dt}, `+(k==="ren"?(/^Renun/.test(d.trRen||TR_REN[0])?`diante da renúncia das partes ao prazo recursal (${r}).`:`diante da aceitação das partes, sem reserva (${r}; art. 1.000 do Código de Processo Civil).`)
    :k==="trib"?`conforme certidão juntada em ${r}, depois do julgamento do recurso.`:`${L?"dia seguinte ao fim do último prazo, ":""}sem interposição de recurso.`)});
  if(L){B.push({t:"secao",texto:"Prazos considerados"});
   B.push({t:"quadro",linhas:[...L.map(x=>[x.n,[x.p,x.m+(expMov(x.mov)?" (mov. "+expMov(x.mov)+")":"")]]),["Trânsito em julgado",dt,1]]});
   B.push({t:"par",texto:`Os prazos foram contados em ${d.trReg==="eca"?"dias corridos (art. 152, § 2º, do Estatuto da Criança e do Adolescente)":"dias úteis (art. 219 do Código de Processo Civil)"}, com o calendário de feriados da Comarca de ${d.trCom||c.cidade}.${d.trPul?" Não foram computados"+(d.trReg==="eca"?"":", além de sábados e domingos")+": "+d.trPul+".":""}`})}
  return B}},

// honorários de advogado dativo, pagos pelo Estado em UHD (Lei estadual n. 9.785/1985, arts. 4º e 10): o requerimento
// é instruído com a certidão do ato que fixou os honorários. Nome, quantidade e trecho são lidos da decisão colada (uhdLe).
{id:"cert-uhd",arq:"Certidao de honorarios dativos - UHD",grupo:"Certidões",nome:"Certidão de honorários dativos (UHD)",
 titulo:"Certidão de honorários",sub:"Advocacia dativa",quem:"servidor",
 campos:[
  {k:"advNome",r:"Quem atuou (nome completo)",t:"in",ph:"sem Dr. ou Dra.",req:1,meia:1},
  {k:"advOab",r:"OAB",t:"in",ph:"ex.: OAB/GO 00.000",req:1,meia:1},
  {k:"atu",r:"Atuou como",t:"sel",op:["Selecione","Defesa dativa da parte autora","Defesa dativa da parte ré","Curadoria especial","Ato isolado (audiência ou diligência)"],req:1,meia:1},
  {k:"assist",r:"Parte assistida",t:"in",lista:1,req:1,meia:1},
  {k:"movNom",r:"Mov. da nomeação",t:"in",ph:"ex.: 6",req:1,meia:1},
  {k:"fases",r:"Atos que praticou",t:"in",ph:"ex.: contestação (mov. 37) e acompanhamento até o fim",req:1,meia:1},
  {k:"uhd",r:"Quantidade de UHD",t:"in",ph:"ex.: 4",req:1,meia:1},
  {k:"movArb",r:"Mov. em que foram fixados",t:"in",ph:"ex.: 60",req:1,meia:1},
  {k:"dtTrans",r:"Data do trânsito em julgado",t:"data",calc:{m:"transito"}},
  {k:"semTrans",r:"O processo ainda não transitou em julgado",t:"chk"},
  {k:"trecho",r:"Trecho que fixou os honorários",t:"ta",lin:90,req:1,ph:"copie da sentença ou da decisão",av:d=>d.semTrans?"A Lei estadual n. 9.785/1985 prevê que os honorários são fixados depois do trânsito em julgado. O pagamento pode ser recusado.":""}],
 // a parte assistida vem do polo, quando há uma pessoa só nele
 pre(d,P){const u=uhdLe(P.txt);Object.keys(u).forEach(k=>{if(d[k]==null&&u[k])d[k]=u[k]});
  const a=d.atu||"",N=(/autora/.test(a)?P.ativo:/ré$|especial/.test(a)?P.passivo:[])||[],L=ofiLista(N).filter(Boolean);
  if(L.length===1&&(!String(d.assist||"").trim()||d.assist===d._assist)){d.assist=L[0];d._assist=L[0]}},
 faltam:d=>[...(/^Selec/.test(d.atu||"Selec")?["como atuou"]:[]),...(!d.semTrans&&!String(d.dtTrans||"").trim()?["data do trânsito em julgado"]:[]),
   ...(String(d.uhd||"").trim()&&!/^\d{1,3}(,\d+)?$/.test(String(d.uhd).trim())?["quantidade de UHD só com número"]:[])],
 blocos(d,c,P){const v=k=>String(d[k]||"").trim(),B=[{t:"quadro",linhas:expQuadro(P)}],n=v("uhd"),at=/^Selec/.test(v("atu"))?"":v("atu");
  B.push({t:"par",texto:"Certifico, para o pagamento pelo Estado de Goiás (arts. 4º e 10 da Lei estadual n. 9.785/1985), que constam destes autos a atuação e os honorários abaixo."});
  B.push({t:"secao",texto:"Honorários dativos"});
  B.push({t:"quadro",linhas:[["Nome",[v("advNome"),v("advOab")].filter(Boolean).join(", "),1],["Atuação",[at,"nomeação em "+expRef(d.movNom)].filter(Boolean).join(", ")],["Parte assistida",v("assist")],["Atos praticados",v("fases")],
   ["Honorários",n+(/^\d+$/.test(n)?" ("+uhdExt(+n)+")":"")+" UHD, fixadas em "+expRef(d.movArb),1],
   ["Trânsito em julgado",d.semTrans?"Ainda não ocorreu":MC_DT(d.dtTrans)]]});
  B.push({t:"destaque",rotulo:"Trecho que fixou os honorários",texto:"\""+v("trecho").replace(/\s*\n\s*/g," ").replace(/^["“]|["”]$/g,"")+"\""});
  return B}},
{id:"cert-narrativa",arq:"Certidao narrativa",grupo:"Certidões",nome:"Certidão narrativa",
 titulo:"Certidão narrativa",sub:"",quem:"servidor",
 campos:[
  {k:"acao",r:"Ação",t:"in",ph:"ex.: Usucapião extraordinária",meia:1},
  {k:"distribuicao",r:"Distribuição",t:"in",ph:"ex.: 14/03/2020",meia:1},
  {k:"valorCausa",r:"Valor da causa",t:"in",ph:"ex.: R$ 50.000,00",meia:1},
  {k:"historico",r:"Histórico processual",t:"ta",lin:140,req:1,
   ph:"Um ato por linha, em ordem cronológica",d:"cada linha vira um parágrafo"},
  {k:"situacao",r:"Situação atual",t:"in",req:1,ph:"ex.: aguarda o cumprimento da carta precatória de mov. 88"}],
 blocos(d,c,P){const L=expQuadro(P);
  L.splice(2,0,["Ação",d.acao],["Distribuição",d.distribuicao],["Valor da causa",d.valorCausa],["Magistrado",P.magNome]);
  const B=[{t:"quadro",linhas:L},{t:"par",texto:"Certifico, a requerimento da parte interessada, que dos autos consta o seguinte:"}];
  ofiLista(d.historico).forEach(x=>B.push({t:"par",texto:expPonto(x)}));
  B.push({t:"rotulo",k:"Situação atual:",v:expPonto(d.situacao)});
  return B}},

{id:"cert-credito",arq:"Certidao de credito",grupo:"Certidões",nome:"Certidão de crédito",
 titulo:"Certidão de crédito",sub:"",quem:"servidor",
 campos:[
  {k:"valor",r:"Valor do crédito",t:"in",ph:"ex.: R$ 12.345,67",req:1,meia:1},
  {k:"movCalc",r:"Mov. do cálculo",t:"in",ph:"ex.: 72",req:1,meia:1},
  {k:"ate",r:"Atualizado até",t:"in",ph:"ex.: 30/11/2026",meia:1},
  {k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional"}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)}];
  B.push({t:"par",texto:"Certifico que nestes autos há crédito em favor da parte exequente que ainda não foi satisfeito. Assim, para garantia do direito da parte credora, expeço a presente certidão, com os dados abaixo."});
  B.push({t:"secao",texto:"Dados do crédito"});
  B.push({t:"quadro",linhas:[["Valor",d.valor,1],["Cálculo",expRef(d.movCalc)],["Atualizado até",d.ate]]});
  B.push({t:"par",texto:"O valor indicado corresponde ao último cálculo juntado aos autos e deve ser atualizado até a data do pagamento. Por isso, esta certidão deve ser apresentada acompanhada do cálculo indicado."});
  if(d.obs)B.push({t:"par",texto:expPonto(d.obs)});
  return B}},

{id:"cert-828",arq:"Certidao de admissao da execucao",grupo:"Certidões",nome:"Certidão de admissão da execução · art. 828",
 titulo:"Certidão",sub:"Admissão da execução, para averbação",quem:"servidor",
 campos:[
  {k:"mov",r:"Mov. da decisão que admitiu a execução",t:"in",ph:"ex.: 4",req:1,meia:1},
  {k:"valor",r:"Valor da causa ou da execução",t:"in",ph:"ex.: R$ 50.000,00",req:1,meia:1},
  {k:"cpfAtivo",r:"CPF ou CNPJ do polo ativo",t:"in",meia:1},
  {k:"cpfPassivo",r:"CPF ou CNPJ do polo passivo",t:"in",meia:1}],
 blocos(d,c,P){const L=expQuadro(P);
  if(d.cpfAtivo)L[2][1]=ofiLista(P.ativo).map((x,i)=>i?x:x+", CPF/CNPJ n. "+d.cpfAtivo);
  if(d.cpfPassivo)L[3][1]=ofiLista(P.passivo).map((x,i)=>i?x:x+", CPF/CNPJ n. "+d.cpfPassivo);
  const B=[{t:"quadro",linhas:L}];
  B.push({t:"par",texto:`Nos termos do art. 828 do Código de Processo Civil (CPC), certifico que a execução foi admitida pelo juízo, conforme a decisão de ${expRef(d.mov)}, e que o valor da causa é de ${d.valor||"[X]"}. A certidão se destina à averbação no registro de imóveis, de veículos ou de outros bens sujeitos a penhora, arresto ou indisponibilidade.`});
  B.push({t:"par",texto:"Fica a parte exequente ciente de que deve comunicar ao juízo as averbações efetivadas no prazo de 10 (dez) dias de sua concretização (art. 828, § 1º, do CPC)."});
  return B}},

{id:"cert-517",arq:"Certidao para protesto",grupo:"Certidões",nome:"Certidão do teor da decisão, para protesto · art. 517",
 titulo:"Certidão",sub:"Teor da decisão, para protesto",quem:"servidor",
 campos:[
  {k:"exeqNome",r:"Exequente",t:"in",req:1,meia:1},
  {k:"exeqCpf",r:"CPF ou CNPJ do exequente",t:"in",req:1,meia:1},
  {k:"execNome",r:"Executado",t:"in",req:1,meia:1},
  {k:"execCpf",r:"CPF ou CNPJ do executado",t:"in",req:1,meia:1},
  {k:"mov",r:"Mov. da decisão",t:"in",ph:"ex.: 60",req:1,meia:1},
  {k:"arq",r:"Arq. da decisão",t:"in",ph:"ex.: 2",meia:1},
  {k:"transito",r:"Trânsito em julgado",t:"in",ph:'data, ou "não se aplica" em alimentos (art. 528, § 1º)',req:1,meia:1,calc:{m:"transito",br:1}},
  {k:"valor",r:"Valor da dívida",t:"in",ph:"ex.: R$ 12.345,67",req:1,meia:1},
  {k:"movCalc",r:"Mov. do cálculo",t:"in",ph:"ex.: 72",meia:1},
  {k:"ate",r:"Atualizado até",t:"in",ph:"ex.: 30/11/2026",meia:1},
  {k:"decurso",r:"Fim do prazo para pagamento voluntário",t:"in",ph:"ex.: 28/11/2026",req:1,meia:1,calc:{m:"fim",dias:15,br:1,quem:"Parte executada"}}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:[["Autos n.",P.autos,1],["Serventia",P.serventia],["Procedimento",P.classe]]}];
  B.push({t:"par",texto:"Nos termos do art. 517, § 2º, do Código de Processo Civil (CPC), certifico o teor da decisão proferida nestes autos, para fins de protesto, com os dados abaixo."});
  B.push({t:"secao",texto:"Dados do título"});
  B.push({t:"quadro",linhas:[
    ["Exequente",[d.exeqNome,d.exeqCpf?"CPF/CNPJ n. "+d.exeqCpf:""].filter(Boolean).join(", ")],
    ["Executado",[d.execNome,d.execCpf?"CPF/CNPJ n. "+d.execCpf:""].filter(Boolean).join(", "),1],
    ["Decisão",expRef(d.mov,d.arq)],["Trânsito em julgado",d.transito],
    ["Valor da dívida",[d.valor,d.movCalc?"conforme cálculo de "+expRef(d.movCalc):"",d.ate?"atualizado até "+d.ate:""].filter(Boolean).join(", "),1],
    ["Decurso do prazo",d.decurso?d.decurso+" (fim do prazo para pagamento voluntário)":""]]});
  [d.transitoCt,d.decursoCt].filter(Boolean).forEach(x=>B.push({t:"par",texto:x}));
  B.push({t:"par",texto:"Esta certidão deve ser apresentada ao tabelionato de protesto acompanhada da decisão indicada acima."});
  return B}},

{id:"ofi-junta",arq:"Oficio - Junta Medica",grupo:"Ofícios",d100:1,nome:"Ofício · Junta Médica, ação acidentária",
 titulo:"Ofício",sub:"",quem:"ordem",numera:true,
 campos:[
  {k:"numero",r:"Número do ofício",t:"in",ph:"ex.: 123/2026",req:1,meia:1,livro:1},
  {k:"mov",r:"Mov. da decisão que determinou a perícia",t:"in",ph:"ex.: 36",req:1,meia:1},
  {k:"codigo",r:"Código de acesso aos autos",t:"in",ph:"ex.: 1A2B3C",meia:1},
  {k:"quesitos",r:"Quesitos além dos do Anexo II",t:"ta",lin:64,ph:"opcional"}],
 blocos(d,c,P){const B=[{t:"quadro",linhas:expQuadro(P)},
   {t:"quadro",linhas:[["Destinatário","Junta Médica Oficial do Tribunal de Justiça do Estado de Goiás",1]]}];
  B.push({t:"par",texto:`${expPorOrdem(P)}encaminho a essa Junta Médica cópia da decisão de ${expRef(d.mov)}, que determinou a realização de perícia médica oficial nos autos indicados acima. A perícia tem por objeto verificar eventual incapacidade ou redução da capacidade laborativa da parte autora decorrente de acidente de trabalho ou doença ocupacional.`.replace(/^encaminho/,"Encaminho")});
  B.push({t:"par",texto:"O laudo deve responder aos quesitos do Anexo II da Portaria Conjunta TJGO/PFGO n. 15/2024, sem prejuízo de outros quesitos indicados na decisão anexa."});
  if(d.quesitos)B.push({t:"par",texto:"Acrescentam-se os seguintes quesitos: "+expPonto(d.quesitos)});
  B.push({t:"par",texto:"Solicito que a data, o horário e o local da perícia sejam informados a este juízo com antecedência, para a intimação das partes (art. 474 do Código de Processo Civil). Concluído o exame, o laudo deve ser encaminhado a este juízo com referência ao número dos autos e deste ofício."});
  if(d.codigo)B.push({t:"par",texto:"Os autos podem ser consultados no Projudi por meio do código de acesso "+d.codigo+"."});
  return B}}
];

/* ---------- ato ordinatório de custas de serviço (Resolução TJGO n. 81/2017) ---------- */
// u: unidade cobrada, quando a tabela cobra por unidade (o servidor informa a quantidade)
const EXP_SERV=[
 {k:"i",ref:"Tabela IX, item 16, I",n:"certidão de decisão",c:"certidão"},
 {k:"ii",ref:"Tabela IX, item 16, II",n:"traslado ou outra certidão",c:"traslado ou certidão"},
 {k:"des",ref:"Tabela IX, item 16, II",n:"desarquivamento dos autos",c:"desarquivamento"},
 {k:"iii",ref:"Tabela IX, item 16, III",n:"restauração de autos",c:"restauração"},
 {k:"iv",ref:"Tabela IX, item 16, IV",n:"publicação no Diário da Justiça",c:"publicação no DJ"},
 {k:"v",ref:"Tabela IX, item 16, V",n:"porte e remessa de autos físicos",c:"porte e remessa"},
 {k:"loc",ref:"Tabelas de Locomoção do CNPFJ",n:"locomoção do oficial de justiça",c:"locomoção",u:["locomoção","locomoções"],d:"veja Locomoções do mandado"},
 {k:"vi",ref:"Tabela IX, item 16, VI",n:"despesas postais",c:"postais",u:["postagem","postagens"],d:"uma por carta com AR"},
 {k:"vii",ref:"Tabela IX, item 16, VII",n:"emissão de ato de comunicação (citação, intimação ou notificação)",c:"comunicação",u:["ato","atos"],d:"um por mandado ou carta"},
 {k:"viii",ref:"Tabela IX, item 16, VIII",n:"emissão de ato de constrição",c:"constrição",u:["ato","atos"],d:"cada sistema é 1 ato (Sisbajud, Renajud...)"},
 {k:"ix",ref:"Tabela IX, item 16, IX",n:"formal de partilha ou carta de sentença, de adjudicação, de arrematação ou de remição",c:"formal ou carta"},
 {k:"x",ref:"Tabela IX, item 16, X",n:"cumprimento de carta precatória, rogatória ou de ordem",c:"cumprimento de precatória"},
 {k:"xi",ref:"Tabela IX, item 16, XI",n:"citação, intimação ou notificação por meio eletrônico",c:"comunicação eletrônica",u:["pessoa","pessoas"],d:"uma por pessoa"},
 {k:"c131",ref:"Tabela VII, item 13.1",n:"atualização de cálculo, apuração de custas finais ou atualização ou reemissão de guia, pela Contadoria",c:"contadoria"},
 {k:"c132",ref:"Tabela VII, item 13.2",n:"cálculo de liquidação de sentença, pela Contadoria",c:"liquidação"},
 {k:"aval",ref:"Tabela IV, item 10",n:"auto de avaliação de bens",c:"avaliação"}];
function expServMarcados(d){const S=d.servicos||{};
  return EXP_SERV.filter(s=>S[s.k]&&S[s.k].on).map(s=>{const q=parseInt(S[s.k].qtd,10);return {...s,q:q>0?q:0}})}
function expServLinha(s){const q=s.u&&s.q?", "+s.q+" "+(s.q===1?s.u[0]:s.u[1]):"";
  return s.n.charAt(0).toUpperCase()+s.n.slice(1)+q+" ("+s.ref+")."}
const EXP_PARTES=["parte interessada","parte autora","parte ré","parte exequente","parte executada","parte requerente","parte requerida"];
EXP_DOCS.push({id:"ato-custas",arq:"Ato ordinatorio - Custas de servico",grupo:"Atos ordinatórios",nome:"Ato ordinatório · custas de serviço",
 titulo:"Ato ordinatório",sub:"Custas de serviço",quem:"servidor",semPartes:1,
 aviso:"Não use em processo do Juizado Especial: lá, as custas só são devidas nos casos da Tabela XI da Resolução TJGO n. 81/2017.",
 campos:[
  {k:"parte",r:"Quem é intimado",t:"sel",op:EXP_PARTES,meia:1,d:"quem requereu o ato"},
  {k:"prazo",r:"Prazo, em dias",t:"num",ph:"5",def:"5",meia:1,d:"5 dias, salvo se a decisão fixou outro",prev:"proj"},
  {k:"servicos",r:"Serviços",t:"serv",req:1,d:"marque um ou mais; a quantidade é por serviço"}],
 blocos(d,c,P){
  const S=expServMarcados(d),um=S.length===1,pz=parseInt(d.prazo,10)||5,parte=d.parte||EXP_PARTES[0];
  const B=[{t:"quadro",linhas:[["Autos n.",P.autos,1],["Serventia",P.serventia],["Procedimento",P.classe]]}];
  B.push({t:"par",texto:`Com fundamento no art. 203, § 4º, do Código de Processo Civil (CPC), fica a ${parte} intimada para, em ${pz} (${ofiExtenso(pz)}) dias, recolher as custas ${um?"do serviço indicado":"dos serviços indicados"} abaixo e juntar o comprovante aos autos. O pagamento antecipado cabe a quem requereu o ato (art. 82 do CPC e art. 3º, § 8º, da Resolução TJGO n. 81/2017).`});
  B.push({t:"secao",texto:um?"Serviço":"Serviços"});
  S.forEach(s=>B.push({t:"par",texto:expServLinha(s)}));
  // a parte precisa ver o prazo de relance
  B.push({t:"prazo",rotulo:"PRAZO PARA RECOLHER E COMPROVAR",texto:`${pz} (${ofiExtenso(pz)}) dias`});
  B.push({t:"secao",texto:"Como emitir a guia"});
  B.push({t:"par",texto:"A guia pode ser emitida no Projudi (https://projudi.tjgo.jus.br), pelo ícone \"$\" no alto da página, ou no site do TJGO, no menu Processos > Emissão de Guias (https://www.tjgo.jus.br/index.php/processos/emissao-de-guias)."+
    (S.some(s=>s.k==="des")?" Para desarquivamento, a opção é \"GRS de Desarquivamento\", e o valor é calculado pelo próprio sistema na emissão da guia.":"")});
  B.push({t:"par",texto:`Após o pagamento, o comprovante deve ser juntado aos autos por petição. Em caso de dúvida, a Secretaria atende pelo Balcão Virtual indicado no cabeçalho. Juntado o comprovante, ${um?"o serviço será realizado":"os serviços serão realizados"}. Sem pagamento, os autos irão à conclusão.`});
  return B},
 // descrição da movimentação no Projudi (até 80 caracteres)
 desc(d){const S=expServMarcados(d),p=d.parte||"parte interessada",
    quem=p==="parte interessada"?"Parte interessada":p.replace(/^parte /,"").replace(/^./,x=>x.toUpperCase());
  const it=S.map(s=>s.c+(s.u&&s.q?" ("+s.q+")":""));
  let t=quem+" intimada a recolher custas de "+(it.length>1?it.slice(0,-1).join(", ")+" e "+it[it.length-1]:it[0]||"serviço");
  if(t.length>80)t=quem+" intimada a recolher custas de "+it.length+" serviços";
  return t.slice(0,80)}});


/* ---------- atos ordinatórios (Código de Normas e Procedimentos do Foro Judicial) ---------- */
// Cada ato: texto do modelo da Secretaria, quem é intimado (escolha), prazo (com o do modelo já preenchido),
// faixa de prazo e descrição da movimentação. Texto base: o que estava salvo no Projudi em 09/12/2026.
const CNPFJ="do Código de Normas e Procedimentos do Foro Judicial (CNPFJ)";
function aoIntim(p){if(p&&p.intim)return p.intim;return p==="partes"?"ficam as partes intimadas":"fica a "+p+" intimada"}
function aoQuem(p){if(p&&p.desc)return p.desc;return p==="partes"?"Partes intimadas":(p==="parte interessada"||p==="parte contrária")?p.replace(/^./,x=>x.toUpperCase())+" intimada":p.replace(/^parte /,"").replace(/^./,x=>x.toUpperCase())+" intimada"}
function aoDataBR(v){const m=String(v||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+"/"+m[2]+"/"+m[1]:String(v||"").trim()}
function aoPz(d,pd){const n=parseInt(d.prazo,10)||pd;return n+" ("+ofiExtenso(n)+") dias"}
const AO_PARTES=["parte autora","parte ré","parte exequente","parte executada","parte interessada","parte contrária","parte requerente","parte requerida","partes"];
function aoPartes(def,plural){return [def,...AO_PARTES.filter(x=>x!==def&&(plural||x!=="partes"))]}
/* Quem é intimado, pelo nome: partes do processo (v.nom) e outras pessoas (v.outros=[{nome,qual}]).
   Vale para todos os atos com intimação. AO_P é o processo aberto (a tela e o documento o informam). */
const AO_NOME="pelo nome ou outra pessoa";let AO_P={};
const aoT=x=>String(x==null?"":x).trim().replace(/\s+/g," ");
const aoE=L=>L.length<2?L.join(""):L.slice(0,-1).join(", ")+" e "+L[L.length-1];
// como chamar cada polo, pela classe
function aoRot(k){const ex=/[SE]/.test(ctFaseClasse(AO_P.classe)),at=k==="ativo";return ex?(at?"parte exequente":"parte executada"):(at?"parte autora":"parte ré")}
function aoPessoas(){const V=new Set();return ["ativo","passivo"].flatMap(k=>ofiLista(AO_P[k]||[]).map(aoT).filter(n=>n&&!V.has(n)&&V.add(n)).map(n=>({n,l:aoRot(k),k})))}
function aoNomes(v){const M=v.nom||{};return aoPessoas().filter(x=>M[x.n])}
function aoOutros(v){return (v.outros||[]).map(x=>({n:aoT(x.nome),q:aoT(x.qual)})).filter(x=>x.n)}
// "parte autora" (como sempre) ou {intim, desc} quando a escolha é pelo nome
function aoQuemDe(a,v){if(v.parte!==AO_NOME||!a.i)return v.parte||aoVal(a.p,v);
  const N=aoNomes(v),O=aoOutros(v),todos=aoE([...N.map(x=>x.n),...O.map(x=>x.n+(x.q?" ("+x.q+")":""))]);
  if(O.length)return{intim:"procedo à intimação de "+todos,desc:"Intimação de "+aoE([...N,...O].map(x=>x.n)),nm:1};
  if(!N.length)return{intim:"fica a [parte] intimada",desc:"Parte intimada"};
  const um=N.every(x=>x.l===N[0].l),pl=N[0].l.replace(/^parte (.*)$/,"partes $1s");
  if(N.length===1){const so=aoPessoas().filter(x=>x.k===N[0].k).length===1;
    return{intim:`fica a ${N[0].l} ${N[0].n} intimada`,desc:so?aoQuem(N[0].l):"Intimação de "+N[0].n,nm:!so}}
  return{intim:`ficam as ${um?pl:"partes"} ${todos} intimadas`,desc:(um?pl.replace(/^p/,"P"):"Partes")+" intimadas"}}

/* Retorno de AR: um ou mais, cada um com mov., destinatário e motivo; os de mesmo motivo saem juntos.
   Motivos na ordem e com o número do formulário dos Correios. O que fazer depende do motivo (b):
   5: art. 130, V, do CNPFJ: a escrivania expede o mandado sem despacho, se há saldo de locomoção ou gratuidade (v.loc); sem saldo, intima para recolher;
   6: art. 130, VI: intima para se manifestar em 5 dias; e: pede também o novo endereço;
   sem b: a carta foi entregue, mas a assinatura não é do destinatário: intima pelo art. 203, § 4º, do CPC. */
const AR_MOT=[
 {k:"mudou",n:"1 · Mudou-se",b:6,e:1,i:"mudou-se"},
 {k:"insuficiente",n:"2 · Endereço insuficiente",b:6,e:1,i:"endereço insuficiente"},
 {k:"numero",n:"3 · Não existe o número",b:6,e:1,i:"não existe o número"},
 {k:"desconhecido",n:"4 · Desconhecido",b:6,e:1,i:"desconhecido"},
 {k:"recusado",n:"5 · Recusado",b:5,i:"recusado"},
 {k:"nproc",n:"6 · Não procurado",b:5,i:"não procurado"},
 {k:"ausente",n:"7 · Ausente",b:5,i:"ausente"},
 {k:"falecido",n:"8 · Falecido",b:6,i:"falecido"},
 {k:"natend",n:"9 · Outros: não atendido",b:5,i:"não atendido"},
 {k:"outro",n:"9 · Outros: escrever o motivo",b:6},
 {k:"terceiro",n:"Assinado por terceiro",t:["assinado por terceiro","assinados por terceiros"],
  dica:"Confira antes: a entrega vale se o destinatário for pessoa jurídica e quem assinou administra ou recebe a correspondência, ou se for condomínio com controle de acesso e quem assinou foi a portaria (art. 248, §§ 2º e 4º, do CPC)."},
 {k:"semid",n:"Sem identificar quem recebeu",t:["sem a identificação de quem recebeu","sem a identificação de quem recebeu"]}];
const AR_LOC=[["saldo","Sim, há saldo de locomoção","a existência de saldo de locomoção suficiente"],["grat","Sim, há gratuidade da justiça","a gratuidade da justiça concedida à parte"],
 ["jec","Sim, é do Juizado (sem despesas)","a isenção de despesas em primeiro grau no Juizado Especial (art. 54 da Lei n. 9.099/1995)"],["sem","Não: intimar para recolher"]];
const AR_DICA5="Ausente, recusado, não procurado e não atendido: digitalize o envelope, junte aos autos e expeça o mandado, sem despacho (art. 130, V, do CNPFJ).";
const AR_DICAE="Se a carta era de intimação e foi para o endereço que está nos autos, a intimação presume-se válida quando a mudança não foi comunicada ao juízo (art. 274, parágrafo único, do CPC).";
const arMot=x=>AR_MOT.find(m=>m.k===x.mot);
const arMovs=x=>expMov(x.mov).split(/\s*(?:[,;\/]|\be\b)\s*/i).map(y=>expMov(y)).filter(Boolean);
const arDest=x=>aoT(x.dest==="*"?x.destOut:x.dest);
function arLista(v){return (v.ars&&v.ars.length?v.ars:[{}])}
function arGrupos(v){const G=[];arLista(v).filter(x=>arMovs(x).length&&arMot(x)).forEach(x=>{const m=arMot(x),ot=m.k==="outro"?aoT(x.motOut).replace(/^["“]+|["”.]+$/g,""):"";
  let g=G.find(y=>y.m===m&&y.ot===ot);if(!g)G.push(g={m,ot,L:[]});g.L.push({movs:arMovs(x),d:arDest(x)})});return G}
const arTem5=v=>arLista(v).some(x=>(arMot(x)||{}).b===5);
const arLoc=v=>AR_LOC.find(x=>x[0]===v.loc)||null;
// M: ARs que vão direto a mandado; L: os que dependem do recolhimento; I: os que pedem manifestação da parte
function arDiv(v){const G=arGrupos(v),c=G.filter(g=>g.m.b===5),sem=v.loc==="sem";return{M:sem?[]:c,L:sem?c:[],I:G.filter(g=>g.m.b!==5)}}
// só mandado: não há parte a intimar nem prazo
const arSoMandado=v=>{const L=arLista(v).map(arMot).filter(Boolean);return L.length>0&&v.loc!=="sem"&&L.every(m=>m.b===5)};
const arMv=L=>(L.length>1?"movs. ":"mov. ")+aoE(L);
function arMotTx(g,pl){const m=g.m;return m.t?m.t[pl?1:0]:`com a indicação "${m.i||g.ot||"[motivo]"}"`}
// curta: "..., com a indicação X" em vez de "..., o qual retornou com a indicação X"; ja: o nome por extenso já saiu antes
function arFrase(G,curta,ja){if(!G.length)return"do aviso de recebimento (AR) de mov. [X]";
  const P=G.map(g=>{const movs=g.L.flatMap(x=>x.movs),pl=movs.length>1,ds=[...new Set(g.L.map(x=>x.d))];
    const nome=ja?(pl?"dos ARs":"do AR"):(pl?"dos avisos de recebimento (ARs)":"do aviso de recebimento (AR)");ja=1;
    const quais=ds.length===1?arMv(movs)+(ds[0]?`, ${pl?"destinados":"destinado"} a ${ds[0]}`:""):aoE(g.L.map(x=>arMv(x.movs)+(x.d?` (${x.d})`:"")));
    return `${nome} de ${quais}, ${curta?"":pl?"os quais retornaram ":"o qual retornou "}${arMotTx(g,pl)}`});
  return P.length<2?P[0]:P.slice(0,-1).join("; ")+"; e "+P[P.length-1]}
function arFaltam(v){const f=[];arLista(v).forEach((x,i,T)=>{const q=T.length>1?" do AR "+(i+1):" do AR";
  if(!arMovs(x).length)f.push("mov."+q);if(!arMot(x))f.push("como retornou"+(T.length>1?" o AR "+(i+1):" o AR"));
  else if(x.mot==="outro"&&!aoT(x.motOut))f.push("o motivo"+q);
  if(x.dest==="*"&&!aoT(x.destOut))f.push("o nome do destinatário"+q)});
  if(arTem5(v)&&!arLoc(v))f.push("se há saldo de locomoção ou gratuidade");return f}

/* Apelação, recurso inominado e embargos de declaração: o servidor responde a uma pergunta por vez e o ato sai conforme as respostas (17/12/2026).
   Rito: sai do que foi apresentado (v.rec: ape, apelação; ino, recurso inominado; emb, embargos), sem lista a escolher (pedido do Franco):
   C, vara comum (CPC); J, Juizado (Lei 9.099/1995); I, Infância e Juventude (ECA), pela classe ou pela caixa v.inf.
   Fim do caminho (rtFim): rem, remessa; int, intimação para contrarrazões; conc, conclusão (retratação ou admissibilidade);
   dir, conclusão direta, sem ato nenhum (embargos de declaração: o Franco quer evitar certidão desnecessária);
   cit, citação da parte ré que ainda não integra o processo (arts. 331, § 1º, e 332, § 4º, do CPC); para, não há remessa a fazer. */
function rtAuto(){const c=String(AO_P.classe||""),s=String(AO_P.serventia||""),so=!/\bvara\b.*(c[íi]vel|fam[íi]lia)/i.test(s);
  if(/juizado especial|9\.?099/i.test(c)||(so&&/juizado/i.test(s)))return"J";
  return sfAreaClasse(c)==="I"||(so&&/inf[âa]ncia/i.test(s))?"I":"C"}
const rtRito=v=>v.rec==="ino"?"J":v.rec==="ape"?((v.inf!=null?v.inf==="1":rtAuto()==="I")?"I":"C"):rtAuto();
// o que foi marcado não combina com a classe do processo: avisa, sem travar
const rtAviso=v=>v.rec==="ape"&&rtAuto()==="J"?"Pela classe, este processo é do Juizado, onde o recurso contra a sentença é o inominado. Confira a resposta.":v.rec==="ino"&&rtAuto()!=="J"?"Pela classe, este processo não é do Juizado, e o recurso contra a sentença é a apelação. Confira a resposta.":"";
const rtEmb=v=>v.rec==="emb",rtPz=v=>rtEmb(v)?5:rtRito(v)==="C"?15:10;
const RT_P={
 rec:()=>{const A=["ape","Apelação","Vara Cível, Família, Infância e outras."],N=["ino","Recurso inominado","Só no Juizado Especial."];
  return{q:"O que a parte apresentou?",op:[...(rtAuto()==="J"?[N,A]:[A,N]),["emb","Embargos de declaração","Em qualquer processo, inclusive do Juizado."]]}},
 mer:()=>({q:"Como foi a sentença?",op:[["com","Com resolução de mérito","Art. 487 do CPC: procedência, improcedência, acordo homologado, prescrição."],["sem","Sem resolução de mérito","Art. 485 do CPC: inépcia, abandono, desistência, ilegitimidade, falta de interesse."],["lim","Improcedência liminar","Art. 332 do CPC: pedido negado antes de citar a parte ré."]]}),
 ret:()=>({q:"Já houve decisão de retratação, depois da apelação?",op:[["sim","Sim, e manteve a sentença","O recurso segue."],["nao","Ainda não","Os autos vão conclusos para decisão."],["ref","Sim, e mudou a sentença","O juiz se retratou."]]}),
 adm:()=>({q:"O juiz já decidiu se recebe o recurso?",op:[["sim","Sim, e recebeu","O recurso segue."],["nao","Ainda não","Os autos vão conclusos para o juízo de admissibilidade."],["neg","Sim, e não recebeu","Deserto, fora do prazo ou incabível."]]}),
 ctr:v=>{if(rtEmb(v))return{q:"A parte embargada apresentou contrarrazões?",nota:"Se já foi intimada e o prazo ainda está correndo, aguarde o fim do prazo.",op:[["sim","Sim, já apresentou","Faça a conclusão, sem certidão."],["int","Não, e falta intimar","Sai a intimação para contrarrazões."],["venc","Não, e o prazo já terminou","Faça a conclusão, sem certidão."]]};
  const J=rtRito(v)==="J",c=rtRito(v)==="C",op=[["sim","Sim, já apresentou","Sai a remessa."]];
  if(!(c&&v.mer==="lim"))op.push(["int","Não, e falta intimar","Sai a intimação, com a remessa depois do prazo."]);
  op.push(["venc","Não, e o prazo já terminou","Sai a remessa, sem contrarrazões."]);
  if(c&&/^(sem|lim)$/.test(v.mer))op.push(["cit","Não, e a parte ré nem foi citada",v.mer==="lim"?"Sai a citação para responder ao recurso.":"Petição inicial indeferida: sai a citação para responder ao recurso."]);
  return{q:"A parte "+(J?"recorrida":"apelada")+" apresentou contrarrazões?",nota:"Se já foi intimada e o prazo ainda está correndo, aguarde o fim do prazo.",op}}};
// perguntas até a primeira sem resposta: [{k,q,op,r}] (r: opção respondida)
function rtPassos(v){const L=[],r=rtRito(v),add=k=>{const p=Object.assign({k},RT_P[k](v));p.r=p.op.find(o=>o[0]===v[k])||null;L.push(p);return p.r?p.r[0]:""};
  const c=add("rec");if(!c)return L;if(c==="emb"){add("ctr");return L}
  if(r==="J"){if(add("adm")==="sim")add("ctr");return L}
  if(r==="C"){const m=add("mer");if(!m)return L;if(m==="com"){add("ctr");return L}}
  if(add("ret")==="sim")add("ctr");return L}
const rtResp=(v,k)=>{const p=rtPassos(v).find(x=>x.k===k);return p&&p.r?p.r[0]:""};
function rtFim(v){const u=rtPassos(v).pop();if(!u.r)return"";if(rtEmb(v))return u.r[0]==="int"?"int":"dir";return{sim:"rem",venc:"rem",int:"int",cit:"cit",nao:"conc",ref:"para",neg:"para"}[u.r[0]]||""}
const rtDir=v=>(v.ctr==="sim"?"As contrarrazões já estão nos autos.":"O prazo terminou sem contrarrazões.")+" Não precisa de certidão: faça os autos conclusos para o julgamento dos embargos de declaração.";
const rtPara=v=>rtResp(v,"adm")==="neg"?"O recurso não foi recebido: não há remessa a fazer agora. Cumpra a decisão e acompanhe o prazo das partes."
  :"O juiz mudou a sentença: não há remessa a fazer agora. "+(rtRito(v)==="I"?"A remessa depende de pedido expresso da parte ou do Ministério Público, em 5 dias da intimação (art. 198, VIII, do ECA).":"Cumpra a decisão que retomou o processo.");
function rtNome(v){if(rtEmb(v))return rtFim(v)==="int"?"Intimação para contrarrazões aos embargos de declaração":"";const J=rtRito(v)==="J";return{rem:J?"Remessa à Turma Recursal":"Remessa ao Tribunal",int:"Intimação para contrarrazões",cit:"Citação para responder à apelação",conc:J?"Conclusão para juízo de admissibilidade":"Conclusão para juízo de retratação"}[rtFim(v)]||""}
const RT_ECA="da Lei n. 8.069/1990 (Estatuto da Criança e do Adolescente, ECA)",RT_JEC="da Lei n. 9.099/1995",RT_CPC="do Código de Processo Civil (CPC)",RT_TJ="ao Tribunal de Justiça do Estado de Goiás";
function rtTexto(v,P){const r=rtRito(v),f=rtFim(v),mv=x=>expMov(x)?" (mov. "+expMov(x)+")":"",lim=r==="C"&&v.mer==="lim",ret=rtResp(v,"ret")==="sim";
  if(rtEmb(v))return`Nos termos dos arts. 203, § 4º, e 1.023, § 2º, ${RT_CPC}, opostos embargos de declaração${mv(v.mov)}, ${aoIntim(P)} para, em ${aoPz(v,5)}, apresentar contrarrazões.`;
  const F=r==="J"?(expMov(v.mov)?["interposto recurso inominado"+mv(v.mov),"recebido o recurso"+mv(v.movAdm)]:["recebido o recurso inominado"+mv(v.movAdm)]):["interposta apelação"+mv(v.mov)];if(ret)F.push("mantida a sentença em juízo de retratação"+mv(v.movRet));
  if(f==="conc"){
    if(r==="J")return`Nos termos dos arts. 42 e 43 ${RT_JEC}, interposto recurso inominado${mv(v.mov)}, faço os autos conclusos para decisão quanto ao juízo de admissibilidade do recurso.`;
    return`Nos termos do art. ${r==="I"?"198, VII, "+RT_ECA:(lim?"332, § 3º, ":"485, § 7º, ")+RT_CPC}, interposta apelação${mv(v.mov)}${r==="I"?"":lim?" contra sentença de improcedência liminar do pedido":" contra sentença sem resolução de mérito"}, faço os autos conclusos para decisão quanto ao juízo de retratação.`}
  if(f==="int"){const b=r==="J"?`do art. 42, § 2º, ${RT_JEC} e do art. 203, § 4º, ${RT_CPC}`:r==="I"?`do art. 198, II, ${RT_ECA} e do art. 203, § 4º, ${RT_CPC}`:`dos arts. 203, § 4º, ${ret?"485, § 7º, ":""}e 1.010, § 1º, ${RT_CPC}`;
    return`Nos termos ${b}, ${aoE(F)}, ${aoIntim(P)} para, em ${aoPz(v,r==="C"?15:10)}, apresentar contrarrazões.`}
  if(f==="cit")return`Nos termos do art. ${lim?"332, § 4º":"331, § 1º"}, ${RT_CPC}, ${aoE(F)}, providencio a citação da parte ré para responder ao recurso, no prazo de 15 (quinze) dias.`;
  F.push(v.ctr==="sim"?"apresentadas as contrarrazões"+mv(v.movCtr):"decorrido"+(v.fim?" em "+aoDataBR(v.fim)+",":"")+" sem manifestação"+(v.fim?",":"")+" o prazo de contrarrazões");
  const b=r==="J"?`do art. 42, § 2º, ${RT_JEC} e do art. 203, § 4º, ${RT_CPC}`:r==="I"?`do art. 198, VIII, ${RT_ECA} e do art. 130, XXXIV, ${CNPFJ}`:(ret?`dos arts. ${lim?"332, §§ 3º e 4º":"485, § 7º"}, e 1.010, § 3º, `:"do art. 1.010, § 3º, ")+`${RT_CPC} e do art. 130, XXXIV, ${CNPFJ}`;
  return`Nos termos ${b}, ${aoE(F)}, remeto os autos ${r==="J"?"à Turma Recursal":RT_TJ}.`}
function rtDepois(v){if(rtEmb(v))return"Decorrido o prazo, com ou sem contrarrazões, os autos irão à conclusão.";
  const r=rtRito(v),f=rtFim(v),J=r==="J",tj=J?"à Turma Recursal":RT_TJ;
  if(f==="conc")return J?"Recebido o recurso, os autos serão remetidos à Turma Recursal depois das contrarrazões ou do fim do prazo para apresentá-las."
    :`Mantida a sentença, os autos serão remetidos ${tj} depois das contrarrazões ou do fim do prazo para apresentá-las.`;
  if(f==="int"||f==="cit")return`Decorrido o prazo, com ou sem contrarrazões, os autos serão remetidos ${tj}${r==="C"?", independentemente de juízo de admissibilidade (art. 1.010, § 3º, do CPC)":""}.`;
  return`Retornando o processo ${J?"da Turma Recursal":"do Tribunal"}, as partes serão intimadas para requerer o que for de direito.`}
function rtDesc(v){const r=rtRito(v),f=rtFim(v);
  if(f==="conc")return r==="J"?"Recurso inominado interposto: conclusos para juízo de admissibilidade":`Apelação interposta: conclusos para juízo de retratação (art. ${r==="I"?"198, VII, ECA":v.mer==="lim"?"332, § 3º":"485, § 7º"})`;
  if(f==="cit")return"Expedição de mandado: citação da parte ré para responder à apelação";
  return f==="rem"?(v.ctr==="sim"?"Contrarrazões apresentadas":"Prazo de contrarrazões vencido")+": autos remetidos "+(r==="J"?"à Turma Recursal":"ao TJGO (apelação)"):""}

// i: com intimação (parte, prazo e faixa); sem i: ato da própria Secretaria (vista, remessa, concessão)
// meios do alvará de levantamento: t = como sai no texto; c = na descrição da movimentação
// declínio de competência
const DC_TJ=["Sim, redistribuir pelo Projudi","Não, outro tribunal: remeter por malote"];
const dcDo=j=>!j?"do [juízo competente]":/^(juizado|juízo)/i.test(j)?"do "+j:"do juízo da "+j;
const ALV_BEN=["Autora ou exequente","Ré ou executada","Ambas as partes","Terceiro"];
const ALV_MEIO={"SISCONDJ":{t:"no SISCONDJ",c:"SISCONDJ"},"Projudi (Caixa)":{t:"no Projudi, com cumprimento pela Caixa Econômica Federal,",c:"Projudi-Caixa"},"Híbrido":{t:"híbrido",c:"híbrido"}};
const AO=[
 {k:"arresto",n:"Citação após arresto",i:1,p:"parte exequente",pz:5,fx:"Prazo para promover a citação",
  t:(d,P)=>`Nos termos do art. 130, XLIX, "f", ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, promover a citação da parte executada, sob pena de desconstituição do arresto.`,
  s:"Requerida a citação, será expedida a carta ou o mandado. Sem manifestação, os autos irão à conclusão.",
  ds:"a promover a citação após arresto"},
 {k:"sem-embargos",n:"Ausência de embargos ou impugnação",i:1,p:"parte exequente",pz:5,
  t:(d,P)=>`Nos termos do art. 130, XXXII, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, requerer o que entender de direito, porque ${d.fim?"o prazo terminou em "+aoDataBR(d.fim)+" e ":""}não houve oposição de embargos ou de impugnação.`,
  c:[{k:"fim",r:"Fim do prazo para embargos ou impugnação",t:"data",d:"opcional",calc:{m:"fim",dias:15,quem:"Parte executada"}}],
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",ds:"a requerer: sem embargos ou impugnação"},
 // a chave continua "carta-endereco" (favoritos da equipe); até 16/12/2026 era só "Carta com endereço incorreto"
 {k:"carta-endereco",n:"Retorno de AR (carta)",i:1,p:"parte autora",auto:()=>aoRot("ativo"),pz:5,
  semInt:arSoMandado,
  // um parágrafo para cada providência: mandado (inciso V), manifestação (inciso VI ou CPC) e recolhimento da locomoção
  ts:(d,P)=>{const {M,L,I}=arDiv(d),R=[],pz=aoPz(d,5),loc=arLoc(d);
    if(M.length)R.push(`Nos termos do art. 130, V, ${CNPFJ}, considerando o retorno ${arFrase(M,1)}, e ${loc?loc[2]:"[saldo de locomoção ou gratuidade]"}, providencio a expedição de mandado para a realização do ato, independentemente de despacho.`);
    if(I.length||(!M.length&&!L.length)){const en=I.filter(g=>g.m.e).length,base=[];
      if(!I.length||I.some(g=>!g.m.b))base.push("do art. 203, § 4º, do Código de Processo Civil (CPC)");if(I.some(g=>g.m.b))base.push("do art. 130, VI, "+(M.length?"do CNPFJ":CNPFJ));
      R.push(`Nos termos ${base.join(" e ")}, ${aoIntim(P)} para, em ${pz}, ${en?"informar novo endereço"+(en<I.length?", se for o caso,":"")+" e ":""}manifestar-se acerca do retorno ${arFrase(I,0,M.length)}.`)}
    if(L.length)R.push(I.length?`No mesmo prazo, a parte intimada deve comprovar o recolhimento da locomoção do oficial de justiça, necessária à expedição do mandado (art. 130, V, do CNPFJ), em razão do retorno ${arFrase(L,1,1)}, e da falta de saldo suficiente.`
      :`Nos termos do art. 130, V, ${CNPFJ}, considerando o retorno ${arFrase(L,1)}, e a falta de saldo de locomoção suficiente, ${aoIntim(P)} para, em ${pz}, comprovar o recolhimento da locomoção do oficial de justiça, necessária à expedição do mandado.`);
    return R},
  s:d=>{const {M,L,I}=arDiv(d);if(M.length&&!I.length)return"Devolvido o mandado, o processo seguirá conforme o resultado da diligência.";
    const R=[];if(I.some(g=>g.m.e))R.push("Informado novo endereço, será expedido novo mandado ou carta precatória, conforme o caso.");
    if(L.length)R.push("Comprovado o recolhimento, será expedido o mandado.");
    if(I.some(g=>!g.m.b))R.push("Requerida a diligência por oficial de justiça, será expedido o mandado.");
    return R.length?R.join(" ")+" Nos demais casos, os autos irão à conclusão.":"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão."},
  c:[{k:"ars",r:"ARs que retornaram",t:"ars"}],faltam:arFaltam,
  dsx:v=>{const {M,L,I}=arDiv(v),mv=G=>{const X=G.flatMap(g=>g.L.flatMap(x=>x.movs));return(X.length>1?"ARs":"AR")+(X.length?" de "+arMv(X):"")},
      mot=(G,pl)=>G.length===1?(G[0].m.t?arMotTx(G[0],pl):(G[0].m.i||G[0].ot)):"",pl=G=>G.flatMap(g=>g.L.flatMap(x=>x.movs)).length>1,f=(G,a,z)=>{const m=mot(G,pl(G));return m?a+m+z:""};
    if(M.length&&!I.length)return expDesc80("Expedição de mandado: "+mv(M)+f(M," (",")"),1);
    const q=ds=>aoDs({...AO_AR(),ds},v);
    if(M.length)return expDesc80("Mandado para "+mv(M)+"; "+q("sobre "+mv(I)),1);
    if(L.length&&!I.length)return q("a recolher locomoção: "+mv(L)+f(L," (",")"));
    return q("sobre "+mv(I.concat(L))+(L.length?" e a recolher locomoção":f(I,": ","")))},
  sin:"aviso de recebimento, carta devolvida, correspondência, correios, assinado por terceiro, mudou-se, desconhecido, endereço incorreto insuficiente, não existe o número, ausente, não procurado, não atendido, recusado, falecido, mandado, locomoção, citação postal, novo endereço"},
 {k:"oficial-negativa",n:"Certidão negativa do oficial de justiça",i:1,p:"parte interessada",pz:5,
  t:(d,P)=>`Nos termos do art. 130, VII, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, manifestar-se sobre a certidão negativa do oficial de justiça${d.mov?" de mov. "+expMov(d.mov):""} e informar novo endereço, se for o caso.`,
  s:"Informado novo endereço, será reemitido o mandado ou expedida nova carta precatória, conforme o caso. Sem manifestação, os autos irão à conclusão.",
  c:[{k:"mov",r:"Mov. da certidão do oficial",t:"in",ph:"opcional",meia:1}],ds:"sobre certidão negativa do oficial"},
 {k:"constricao-frustrada",n:"Constrição de bens frustrada",i:1,p:"parte exequente",pz:5,fx:"Prazo para dar andamento",
  t:(d,P)=>`Nos termos do art. 921, III e § 1º, do Código de Processo Civil (CPC) e do art. 130, XLIX, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, dar andamento ao processo, sob pena de suspensão.`,
  s:"Havendo manifestação, os autos irão à conclusão. Sem manifestação, será certificado o início da suspensão por 1 (um) ano, com o seu termo final, e as partes serão comunicadas. Vencida a suspensão sem andamento, os autos serão arquivados provisoriamente (art. 921, § 2º, do CPC e art. 130, XLIX, \"a\" e \"b\", do CNPFJ).",
  ds:"a dar andamento: constrição frustrada"},
 {k:"deposito",n:"Depósito",i:1,p:"parte exequente",pz:5,
  t:(d,P)=>`Nos termos do art. 130, XXVI e XXXII, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, manifestar-se sobre o depósito realizado${d.mov?" (mov. "+expMov(d.mov)+")":""}.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",
  c:[{k:"mov",r:"Mov. do depósito",t:"in",ph:"opcional",meia:1}],ds:"sobre o depósito"},
 {k:"documentos-ilegiveis",n:"Documentos ilegíveis",i:1,p:"parte interessada",pz:15,fx:"Prazo para juntar os documentos",
  t:(d,P)=>`Nos termos do art. 130, LVI, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,15)}, juntar novamente, de forma nítida, legível e integral, os documentos${d.mov?" de mov. "+expMov(d.mov):""} que não atendem a esses requisitos.`,
  s:"Decorrido o prazo, o processo retoma o andamento que estava pendente e, se não houver ato pendente, os autos irão à conclusão.",
  c:[{k:"mov",r:"Mov. dos documentos",t:"in",ph:"opcional",meia:1}],ds:"a juntar documentos legíveis"},
 {k:"documentos-novos",n:"Documentos novos",i:1,p:"parte contrária",pz:15,
  t:(d,P)=>`Nos termos do art. 437, § 1º, do Código de Processo Civil (CPC) e do art. 130, X, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,15)}, manifestar-se sobre os documentos novos juntados aos autos${d.mov?" (mov. "+expMov(d.mov)+")":""}.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",
  c:[{k:"mov",r:"Mov. dos documentos",t:"in",ph:"opcional",meia:1}],ds:"sobre documentos novos"},
 {k:"execucao-sem-andamento",n:"Execução sem tentativa de citação ou constrição",i:1,p:"parte exequente",pz:5,fx:"Prazo para dar andamento",
  t:(d,P)=>`Nos termos do art. 130, XLIX, "e", ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, dar andamento ao processo, porque ainda não houve tentativa de citação ou de constrição de bens, sob pena de extinção.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",ds:"a dar andamento à execução"},
 {k:"laudo",n:"Laudo pericial",i:1,p:"partes",pz:15,
  t:(d,P)=>`Nos termos do art. 477, § 1º, do Código de Processo Civil (CPC) e do art. 130, X, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,15)}, manifestar-se sobre o laudo pericial${d.mov?" de mov. "+expMov(d.mov):""}.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",
  c:[{k:"mov",r:"Mov. do laudo",t:"in",ph:"opcional",meia:1}],ds:"sobre o laudo pericial"},
 {k:"penhora",n:"Penhora",i:1,p:"parte exequente",pz:5,
  t:(d,P)=>`Nos termos do art. 130, XXXII, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, manifestar-se sobre a penhora realizada${d.mov?" (mov. "+expMov(d.mov)+")":""}.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",
  c:[{k:"mov",r:"Mov. da penhora",t:"in",ph:"opcional",meia:1}],ds:"sobre a penhora"},
 {k:"planilha",n:"Planilha atualizada do débito",i:1,p:"parte exequente",pz:5,fx:"Prazo para juntar a planilha",
  t:(d,P)=>`Nos termos do art. 130, LII, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, juntar planilha atualizada do débito ao pedido de constrição de bens.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",ds:"a juntar planilha atualizada do débito"},
 {k:"procuracao",n:"Procuração e atos constitutivos",i:1,p:"parte autora",pz:15,fx:"Prazo para juntar os documentos",
  t:(d,P)=>`Nos termos do art. 130, III, "c", ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,15)}, juntar procuração e, se for pessoa jurídica, os atos constitutivos, sob pena de indeferimento da petição inicial.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",ds:"a juntar procuração e atos constitutivos"},
 {k:"proposta-acordo",n:"Proposta de acordo ou pagamento",i:1,p:"parte contrária",pz:5,
  t:(d,P)=>`Nos termos do art. 130, XXVI, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, manifestar-se sobre a proposta de acordo ou de pagamento apresentada${d.mov?" (mov. "+expMov(d.mov)+")":""}.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",
  c:[{k:"mov",r:"Mov. da proposta",t:"in",ph:"opcional",meia:1}],ds:"sobre proposta de acordo ou pagamento"},
 // sem inciso próprio conferido no art. 130 do CNPFJ: a base é só o CPC. Sem "sob pena de" e sem próximo passo, a pedido do Franco (16/12/2026): pode ser arquivamento, extinção ou conclusão
 {k:"retorno-segundo-grau",n:"Retorno dos autos do segundo grau",i:1,p:"partes",pz:5,
  t:(d,P)=>`Nos termos do art. 203, § 4º, do Código de Processo Civil (CPC), considerando o retorno dos autos do segundo grau${d.mov?" (mov. "+expMov(d.mov)+")":""}, ${aoIntim(P)} para, em ${aoPz(d,5)}, requerer o que for de direito.`,
  c:[{k:"mov",r:"Mov. do retorno",t:"in",ph:"opcional",meia:1}],ds:"a requerer após o retorno do segundo grau",
  sin:"2º grau, tribunal, TJGO, instância superior, turma recursal, acórdão, apelação, recurso, baixa dos autos, trânsito em julgado, requerer o que de direito"},
 {k:"honorarios-periciais",n:"Proposta de honorários periciais",i:1,p:"partes",pz:5,
  t:(d,P)=>`Nos termos do art. 465, § 3º, do Código de Processo Civil (CPC) e do art. 130, X, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, manifestar-se sobre a proposta de honorários periciais${d.mov?" (mov. "+expMov(d.mov)+")":""}. Havendo concordância, a parte responsável pela prova deve depositar o valor proposto.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão para o arbitramento dos honorários (art. 465, § 3º, do CPC).",
  c:[{k:"mov",r:"Mov. da proposta",t:"in",ph:"opcional",meia:1}],ds:"sobre proposta de honorários periciais"},
 {k:"resposta-oficio",n:"Resposta a ofício",i:1,p:"partes",pz:5,
  t:(d,P)=>`Nos termos do art. 130, XVII, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, manifestar-se sobre a resposta ao ofício juntada aos autos${d.mov?" (mov. "+expMov(d.mov)+")":""}.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",
  c:[{k:"mov",r:"Mov. da resposta",t:"in",ph:"opcional",meia:1}],ds:"sobre a resposta ao ofício"},
 {k:"andamento-advogado",n:"Andamento do processo pelo advogado",i:1,p:"parte autora",pz:5,fx:"Prazo para dar andamento",
  t:(d,P)=>`Nos termos do art. 130, XIII, ${CNPFJ}, ${aoIntim(P)}, na pessoa de seu advogado, para dar andamento ao processo em ${aoPz(d,5)}, sob pena de extinção.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",ds:"a dar andamento ao processo"},
 {k:"curador-especial",n:"Curadoria especial do réu citado por edital",i:1,p:null,pz:15,fx:"Prazo para contestar",
  t:(d)=>`Nos termos do art. 72, II, do Código de Processo Civil (CPC) e do art. 130, XXVIII, ${CNPFJ}, decorrido${d.fim?" em "+aoDataBR(d.fim):""} o prazo da citação por edital sem resposta, fica intimada a pessoa nomeada como defensora dativa na decisão de mov. ${expMov(d.mov)||"[X]"} para, em ${aoPz(d,15)}, atuar como curadora especial e apresentar contestação.`,
  s:"Apresentada a contestação, a parte autora será intimada para réplica (art. 130, XXIV, do CNPFJ). Sem contestação, os autos irão à conclusão.",
  c:[{k:"mov",r:"Mov. da decisão que nomeou",t:"in",req:1,meia:1},{k:"fim",r:"Fim do prazo da citação por edital",t:"data",d:"opcional",calc:{m:"fim",dias:15,meio:"edital",quem:"Réu citado por edital"}}],dsx:"Curador especial intimado a contestar (réu citado por edital)"},
 {k:"leilao-negativo",n:"Leilão negativo",i:1,p:"parte exequente",pz:5,
  t:(d,P)=>`Nos termos do art. 130, LIII, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,5)}, manifestar-se sobre o prosseguimento da execução, inclusive quanto ao interesse na adjudicação do bem ou na alienação por iniciativa particular.`,
  s:"Decorrido o prazo, com ou sem manifestação, os autos irão à conclusão.",ds:"sobre o prosseguimento: leilão negativo"},
 {k:"replica",n:"Réplica",i:1,p:"parte autora",pz:15,fx:"Prazo para réplica",
  t:(d,P)=>`Nos termos dos arts. 350 e 351 do Código de Processo Civil (CPC) e do art. 130, XXIV, ${CNPFJ}, ${aoIntim(P)} para, em ${aoPz(d,15)}, apresentar réplica à contestação${d.mov?" de mov. "+expMov(d.mov):""}.`,
  s:"Decorrido o prazo, apresentada ou não a réplica, os autos irão à conclusão.",
  c:[{k:"mov",r:"Mov. da contestação",t:"in",ph:"opcional",meia:1}],ds:"para réplica à contestação",
  sin:"impugnação à contestação, impugnar contestação, manifestar sobre contestação"},
 {k:"parcela-custas",n:"Parcela de custas vencida",i:1,p:"parte autora",pz:15,fx:"Prazo para comprovar o pagamento",
  t:(d,P)=>`Nos termos do art. 130, IV, ${CNPFJ}, do art. 203, § 4º, do Código de Processo Civil (CPC) e do art. 3º, § 5º, da Resolução TJGO n. 81/2017, considerando a parcela vencida e não paga das custas processuais parceladas, ${aoIntim(P)} para, em ${parseInt(d.prazo,10)||15} (${ofiExtenso(parseInt(d.prazo,10)||15)}) dias úteis, comprovar o recolhimento do valor remanescente das custas.`,
  s:"Sem o pagamento, a intimação será renovada pessoalmente, sob pena de extinção do processo e cancelamento da distribuição.",
  fxt:d=>(parseInt(d.prazo,10)||15)+" ("+ofiExtenso(parseInt(d.prazo,10)||15)+") dias úteis",ds:"a pagar parcela vencida das custas"},
 // atos da própria Secretaria, sem prazo para a parte
 {k:"desarquivamento",n:"Desarquivamento",p:"parte requerente",
  t:(d,P)=>`Nos termos do art. 130, XXII, ${CNPFJ}, a requerimento da parte, desarquivo os autos. ${aoIntim(P).replace(/^./,x=>x.toUpperCase())} do desarquivamento.`,
  s:d=>`Sem manifestação em ${aoPz(d,30)}, os autos retornarão ao arquivo.`,sel:1,
  c:[{k:"prazo",r:"Dias para voltar ao arquivo",t:"num",req:1,meia:1}],dsx:"Autos desarquivados a pedido; parte intimada"},
 {k:"dilacao",n:"Dilação de prazo",p:"parte autora",sel:1,
  t:(d,P)=>`Nos termos do art. 130, XIII, ${CNPFJ}, concedo à ${P==="partes"?"parte":P} a dilação do prazo pelo período requerido, limitado a 15 (quinze) dias, para cumprimento da diligência já determinada.`,
  s:"Decorrido o prazo, será observado o andamento previsto para a diligência e, se não houver, os autos irão à conclusão.",
  dsx:"Concedida dilação de prazo (até 15 dias)"},
 {k:"prioridade",n:"Prioridade de tramitação",
  t:()=>`Nos termos do art. 1.048, I, do Código de Processo Civil (CPC) e do art. 130, XXX, ${CNPFJ}, concedo à pessoa idosa a prioridade de tramitação requerida e procedo às anotações no sistema.`,
  s:"O processo segue o andamento regular, com a anotação de prioridade.",dsx:"Concedida e anotada prioridade de tramitação (pessoa idosa)"},
 {k:"reiteracao-oficio",n:"Reiteração de ofício",
  t:(d)=>`Nos termos do art. 130, XLVII, ${CNPFJ}, esgotado${d.fim?" em "+aoDataBR(d.fim):""} o prazo sem resposta, providencio a expedição de novo ofício${d.mov?", reiterando os termos do ofício de mov. "+expMov(d.mov):", reiterando os termos do anterior"}.`,
  s:"Não havendo resposta em 15 (quinze) dias, os autos irão à conclusão (art. 130, XLVII, \"a\", do CNPFJ).",
  c:[{k:"mov",r:"Mov. do ofício reiterado",t:"in",ph:"opcional",meia:1},{k:"fim",r:"Fim do prazo do ofício",t:"data",d:"opcional",calc:{m:"fim",dias:10,meio:"outro",quem:"Destinatário do ofício",nota:"Use a data em que o destinatário recebeu o ofício e o prazo que o ofício fixou."}}],dsx:"Reiterado ofício sem resposta"},
 // guiado por perguntas (RT_*, acima): remessa, intimação para contrarrazões, conclusão ou citação, conforme as respostas
 {k:"remessa-tribunal",n:"Recursos / Embargos de Declaração",i:1,guia:1,p:v=>rtEmb(v)?"parte embargada":rtRito(v)==="J"?"parte recorrida":"parte apelada",pz:rtPz,fx:"Prazo para contrarrazões",
  pzd:v=>rtRito(v)==="C"?(rtEmb(v)?"10":"30")+" para Fazenda, MP e Defensoria":"o da lei",
  semInt:v=>rtFim(v)!=="int",pend:v=>/^(|para|dir)$/.test(rtFim(v)),barra:v=>rtFim(v)==="para"?rtPara(v):rtFim(v)==="dir"?rtDir(v):"",faltam:v=>rtFim(v)?[]:['a resposta da pergunta "'+rtPassos(v).pop().q+'"'],reg:v=>rtRito(v)==="I"?"eca":"uteis",
  nx:rtNome,t:rtTexto,s:rtDepois,dsx:rtDesc,ds:v=>rtEmb(v)?"a apresentar contrarrazões aos embargos de declaração":"a apresentar contrarrazões; depois, remessa "+(rtRito(v)==="J"?"à Turma Recursal":"ao TJGO"),
  c:[{k:"mov",r:"Mov. do recurso",t:"in",ph:"opcional",meia:1,se:v=>!rtEmb(v)&&/^(rem|int|cit|conc)$/.test(rtFim(v))},
   {k:"mov",r:"Mov. dos embargos",t:"in",ph:"opcional",meia:1,se:v=>rtEmb(v)&&rtFim(v)==="int"},
   {k:"movRet",r:"Mov. da decisão que manteve a sentença",t:"in",ph:"opcional",meia:1,se:v=>rtFim(v)&&rtResp(v,"ret")==="sim"},
   {k:"movAdm",r:"Mov. da decisão que recebeu o recurso",t:"in",ph:"opcional",meia:1,se:v=>rtFim(v)&&rtResp(v,"adm")==="sim"},
   {k:"movCtr",r:"Mov. das contrarrazões",t:"in",ph:"opcional",meia:1,se:v=>rtFim(v)==="rem"&&v.ctr==="sim"},
   {k:"fim",r:"Fim do prazo de contrarrazões",t:"data",d:"opcional",se:v=>rtFim(v)==="rem"&&v.ctr==="venc",calc:v=>({m:"fim",dias:rtPz(v),reg:rtRito(v)==="I"?"eca":"uteis",quem:rtRito(v)==="J"?"Parte recorrida":"Parte apelada"})}],
  sin:"remessa ao tribunal, remessa à turma recursal, recursos, embargos de declaração, embargos declaratórios, aclaratórios, apelação, recurso inominado, contrarrazões, contrarrazoar, juízo de retratação, juízo de admissibilidade, conclusão, conclusos, sem resolução de mérito, com resolução de mérito, improcedência liminar, indeferimento da inicial, turma recursal, TJGO, segundo grau, 2º grau, juizado, remeter, remessa"},
 {k:"suspensao-partes",n:"Suspensão a pedido das partes",
  c:[{k:"fim",r:"Último dia da suspensão",t:"data",d:"opcional",futuro:1,calc:{m:"susp",n:6,un:"meses",lim:[6,"meses"]}}],
  t:d=>`Nos termos do art. 313, II e § 4º, do Código de Processo Civil (CPC) e do art. 130, XIII, ${CNPFJ}, suspendo o curso do processo pelo prazo requerido pelas partes, ${d.fim?"até "+aoDataBR(d.fim)+", observado o limite de":"limitado a"} 6 (seis) meses.`,
  s:"Vencida a suspensão sem manifestação, a parte autora será intimada, na pessoa de seu advogado, para dar andamento ao processo (art. 130, XIII, do CNPFJ).",dsx:"Processo suspenso a pedido das partes (até 6 meses)"},
 {k:"suspensao-parte",n:"Suspensão a pedido de uma parte",
  c:[{k:"fim",r:"Último dia da suspensão",t:"data",d:"opcional",futuro:1,calc:{m:"susp",n:30,un:"dias",lim:[30,"dias"]}}],
  t:d=>`Nos termos do art. 130, XIII, ${CNPFJ}, suspendo o curso do processo pelo prazo requerido, ${d.fim?"até "+aoDataBR(d.fim)+", observado o limite de":"limitado a"} 30 (trinta) dias.`,
  s:"Vencida a suspensão sem manifestação, a parte autora será intimada, na pessoa de seu advogado, para dar andamento ao processo (art. 130, XIII, do CNPFJ).",dsx:"Processo suspenso a pedido de uma parte (até 30 dias)"},
 {k:"vista-mp",n:"Vista ao Ministério Público",
  t:()=>`Nos termos do art. 130, II, ${CNPFJ}, abro vista dos autos ao Ministério Público.`,s:"Juntado o parecer, os autos irão à conclusão.",dsx:"Vista dos autos ao Ministério Público"},
 {k:"arquivamento",n:"Arquivamento definitivo",
  t:d=>{const dt=aoDataBR(d.transito),ct=d.cont==="1";
    return `Considerando o trânsito em julgado${dt?", ocorrido em "+dt+",":""} e a inexistência de pendências ou restrições em aberto, `+
      (ct?`promovo a criação da pendência "Arquivamento e Pedido Contadoria - Cálculo de Guia Final" para o devido arquivamento dos autos.`:"remeto os autos ao arquivo definitivo.")},
  c:[{k:"transito",r:"Data do trânsito em julgado",t:"data",d:"opcional",calc:{m:"transito"}},{k:"cont",r:"Enviar à Contadoria para apuração das custas finais",t:"chk"}],
  sin:"arquivar, arquivo, baixa, trânsito em julgado, contadoria, custas finais, guia final",
  dsx:d=>d.cont==="1"?"Sem pendências; criada pendência de cálculo da guia final para arquivar":"Trânsito em julgado; sem pendências; autos remetidos ao arquivo definitivo"},
 {k:"alvara-pericia",n:"Alvará de honorários periciais",
  t:()=>`Nos termos do art. 130, XI, ${CNPFJ}, entregue o laudo pericial, providencio a expedição de alvará para levantamento dos honorários periciais, que será submetido à assinatura do juiz.`,
  s:"Assinado o alvará, a pessoa perita será intimada para o levantamento.",dsx:"Laudo entregue; alvará de honorários periciais inserido"},
 // declínio de competência: dentro do TJGO, redistribuição pelo Projudi; outro tribunal, remessa por Malote Digital (pedido do Franco, 18/12/2026)
 {k:"declinio",n:"Declínio de competência: redistribuição ou remessa",
  sin:"incompetência competência declinou declínio redistribuir redistribuição remessa malote digital outro tribunal justiça federal",
  c:[{k:"mov",r:"Mov. da decisão que declinou da competência",t:"in",ph:"ex.: 40",req:1},
   {k:"juizo",r:"Juízo competente",t:"in",ph:"ex.: 1ª Vara Cível da Comarca de Aparecida de Goiânia",req:1},
   {k:"tj",r:"O juízo competente é do TJGO?",t:"sel",op:["Selecione",...DC_TJ],req:1},
   {k:"fim",r:"Fim do prazo de recurso contra a decisão",t:"data",d:"opcional; preenchida, entra no texto",calc:{m:"fim",dias:15,quem:"Partes"}}],
  faltam:v=>v.tj==="Selecione"?["se o juízo competente é do TJGO (declínio de competência)"]:[],
  t:d=>{const j=aoT(d.juizo),dt=aoDataBR(d.fim),pre=`Nos termos dos arts. 152, VI, e 203, § 4º, do Código de Processo Civil (CPC), em cumprimento à decisão de mov. ${expMov(d.mov)||"[X]"}, que declinou da competência em favor ${dcDo(j)}${dt?", decorrido o prazo sem recurso em "+dt:""}, `;
    return d.tj===DC_TJ[1]?pre+"remeto os autos ao juízo competente por meio do Malote Digital. Confirmado o recebimento, os autos serão baixados no Projudi."
      :pre+"promovo a redistribuição dos autos pelo Projudi."},
  dsx:v=>{const j=aoT(v.juizo)||"juízo competente",a=v.tj===DC_TJ[1]?"Autos remetidos por malote ":"Autos redistribuídos ",pr=/^(juizado|juízo)/i.test(j)?"ao ":"à ",f=" por declínio de competência";
    const k=j.replace(/ da Comarca de /i," de "),L=[a+pr+j+f,a+pr+k+f,a+pr+j,a+pr+k];const t=L.find(x=>x.length<=80);
    return t||L[3].slice(0,80).replace(/[\s,]+\S*$/,"")}},
 // alvará de levantamento que a decisão mandou expedir: o fecho depende do meio e de haver pendência (pedido do Franco, 18/12/2026)
 {k:"alvara-assinatura",n:"Alvará de levantamento à assinatura",i:1,p:"parte autora",auto:()=>aoRot("ativo"),pz:15,
  pzd:"o que a decisão fixou",fx:"Prazo para cumprir a decisão",pzFim:1,semInt:v=>v.pend!=="Sim",
  sin:"alvará levantamento valores siscondj projudi caixa híbrido assinatura juiz arquivamento",
  c:[{k:"mov",r:"Mov. da decisão que mandou expedir o alvará",t:"in",ph:"ex.: 60",req:1},
   {k:"benQ",r:"Quem recebe o valor",t:"sel",op:["Selecione",...ALV_BEN],req:1},
   {k:"ben",r:"Nome do terceiro",t:"in",ph:"ex.: Fulano de Tal (perito)",req:1,se:v=>v.benQ==="Terceiro"},
   {k:"meio",r:"Por onde sai o alvará",t:"sel",op:["Selecione",...Object.keys(ALV_MEIO)],req:1},
   {k:"pend",r:"Ainda há alguma providência no processo?",t:"sel",op:["Selecione","Não","Sim"],req:1,
    d:"ex.: a decisão mandou a parte dar andamento"},
   {k:"oque",r:"O que a parte deve fazer, conforme a decisão",t:"in",ph:"ex.: dar andamento à execução quanto ao saldo remanescente",req:1,se:v=>v.pend==="Sim"},
   {k:"cont",r:"Enviar à Contadoria para apuração das custas finais",t:"chk",se:v=>v.meio==="SISCONDJ"&&v.pend==="Não"}],
  faltam:v=>[["benQ","quem recebe o valor"],["meio","por onde sai o alvará"],["pend","se ainda há providência no processo"]].filter(([k])=>v[k]==="Selecione").map(x=>x[1]+" (alvará de levantamento à assinatura)"),
  ts:(d,P)=>{const m=d.meio,M=ALV_MEIO[m],mv=expMov(d.mov)||"[X]",pend=d.pend==="Sim",R=[],q=d.benQ,
    b=q==="Ambas as partes"?"das partes":q==="Terceiro"?(aoT(d.ben)?"de "+aoT(d.ben):"de [terceiro]"):q===ALV_BEN[0]?"da "+aoRot("ativo"):q===ALV_BEN[1]?"da "+aoRot("passivo"):"",
    acomp=`cabendo ${q==="Ambas as partes"?"às partes":q==="Terceiro"?"à pessoa beneficiária":"à parte beneficiária"} acompanhar o cumprimento e peticionar nos autos em caso de intercorrência`;
    R.push(`Nos termos dos arts. 152, VI, e 203, § 4º, do Código de Processo Civil (CPC), em cumprimento à decisão de mov. ${mv}, elaboro o alvará${M?" "+M.t:""} para o levantamento dos valores${b?" em favor "+b:""} e o submeto à assinatura do juiz.`);
    if(m==="Híbrido")R.push("Assinado, o alvará será encaminhado à instituição bancária por endereço eletrônico para cumprimento.");
    if(pend){const q=aoIntim(P),o=aoT(d.oque).replace(/[.;\s]+$/,"");
      R.push(`${q.charAt(0).toUpperCase()+q.slice(1)} para, em ${aoPz(d,15)}, ${o?o.charAt(0).toLowerCase()+o.slice(1):"[providência]"}, conforme a decisão de mov. ${mv}.`)}
    else if(m==="SISCONDJ")R.push((d.cont==="1"?`Não havendo outras pendências, promovo a criação da pendência "Arquivamento e Pedido Contadoria - Cálculo de Guia Final" para o arquivamento dos autos`
      :"Não havendo outras pendências, remeto os autos ao arquivo definitivo")+", "+acomp+".");
    else if(m==="Projudi (Caixa)")R.push("Não havendo outras pendências, os autos aguardarão o retorno do cumprimento pela Caixa Econômica Federal no Projudi e, em seguida, serão arquivados.");
    else if(m==="Híbrido")R.push("Não havendo outras pendências, os autos serão arquivados em seguida, "+acomp+".");
    return R},
  dsx:v=>{const M=ALV_MEIO[v.meio],a="Alvará"+(M?" "+M.c:"")+" à assinatura; ";
    if(v.pend==="Sim"){const n=parseInt(v.prazo,10)||15,q=aoQuemDe(AO.find(x=>x.k==="alvara-assinatura"),v),t=a+(typeof q==="string"?aoQuem(q).toLowerCase():"parte intimada")+" a cumprir a decisão em "+n+" dias";
      return t.length<=80?t:a+"parte intimada a cumprir a decisão em "+n+" dias"}
    if(v.meio==="SISCONDJ")return a+(v.cont==="1"?"sem pendências; guia final e arquivo":"sem pendências; autos arquivados");
    if(v.meio==="Projudi (Caixa)")return a+"aguarda retorno da Caixa e arquivamento";
    if(v.meio==="Híbrido")return a+"envio ao banco por e-mail e arquivamento";
    return "Alvará de levantamento inserido para assinatura do juiz"}}
];
const AO_AR=()=>AO.find(a=>a.k==="carta-endereco");
AO.sort((x,y)=>x.n.localeCompare(y.n,"pt-BR"));
// opções de cada ato marcado: quem é intimado, prazo e campos próprios (mov. etc.)
const aoVal=(x,v)=>typeof x==="function"?x(v||{}):x,aoNome=(a,v)=>(a.nx&&a.nx(v))||a.n;
function aoOpcoes(a,v){const L=[],p=aoVal(a.p,v),C=()=>(a.c||[]).forEach(f=>{if(!f.se||f.se(v||{}))L.push(f)});
  if(a.pzFim)C(); // ato em que a intimação só aparece depois das perguntas (ex.: alvará de levantamento)
  if(a.p&&(a.i||a.sel))L.push({k:"parte",r:a.i?"Quem é intimado":"Parte",t:"sel",op:aoPartes(p,a.i).concat(a.i?[AO_NOME]:[])});
  if(a.i)L.push({k:"prazo",r:"Prazo, em dias",t:"num",def:String(aoVal(a.pz,v)),d:aoVal(a.pzd,v)||"o do modelo; mude se a decisão fixou outro"});
  if(!a.pzFim)C();return L}
function aoMarcados(d){const S=d.atos||{};return AO.filter(a=>S[a.k]&&S[a.k].on).map(a=>({a,v:Object.assign({parte:aoVal(a.p,S[a.k]),prazo:a.pz!=null?String(aoVal(a.pz,S[a.k])):""},S[a.k])}))}
function aoFaltam(d){const f=[];aoMarcados(d).forEach(({a,v})=>aoOpcoes(a,v).filter(o=>o.req).forEach(o=>{if(!String(v[o.k]||"").trim())f.push(o.r.toLowerCase()+" ("+a.n.toLowerCase()+")")}));
  aoMarcados(d).forEach(({a,v})=>{if(a.i&&!(a.semInt&&a.semInt(v))&&v.parte===AO_NOME&&!aoNomes(v).length&&!aoOutros(v).length)f.push("quem é intimado ("+a.n+")");if(a.faltam)a.faltam(v).forEach(x=>f.push(x))});return f}
function aoBlocos(a,v,varios){const B=[];
  if(varios)B.push({t:"secao",texto:aoNome(a,v)});
  (a.ts?a.ts(v,aoQuemDe(a,v)):[a.t(v,aoQuemDe(a,v))]).forEach(texto=>B.push({t:"par",texto}));
  (a.c||[]).forEach(f=>{if(f.calc&&(!f.se||f.se(v))&&v[f.k]&&v[f.k+"Ct"])B.push({t:"par",texto:v[f.k+"Ct"]})}); // contagem do prazo, se pedida
  if(a.i&&!(a.semInt&&a.semInt(v)))B.push({t:"prazo",rotulo:String(a.fx||"Prazo para manifestação").toUpperCase(),texto:a.fxt?a.fxt(v):aoPz(v,aoVal(a.pz,v))});
  if(a.s)B.push({t:"par",texto:typeof a.s==="function"?a.s(v):a.s});return B}
// descrição da movimentação: "Autora intimada sobre..." ou, pelo nome, "Intimação de Fulano para..."
function aoDs(a,v){const q=aoQuemDe(a,v),ds=typeof a.ds==="function"?a.ds(v):a.ds;
  if(!q.nm)return expDesc80(aoQuem(q)+" "+ds,1);
  const f=" "+ds.replace(/^a /,"para "),m=80-f.length;return expDesc80((q.desc.length>m&&m>=24?expDesc80(q.desc,1).slice(0,m+1).replace(/[\s,]+\S*$/,""):q.desc)+f,1)}
// um documento só: a pessoa marca o ato (ou mais de um, que saem em seções no mesmo documento)
EXP_DOCS.push({id:"ato-ordinatorio",arq:"Ato ordinatorio",grupo:"Atos ordinatórios",nome:"Ato ordinatório · escolher na lista",
  titulo:"Ato ordinatório",sub:"",quem:"servidor",
  campos:[{k:"atos",r:"Atos",t:"atos",req:1,d:"busque pelo nome e marque; com mais de um, saem em seções no mesmo documento"}],
  subf(d){return aoMarcados(d).map(x=>aoNome(x.a,x.v)).join(" · ")},
  arqf(d){const M=aoMarcados(d);return "Ato ordinatorio"+(M.length?" - "+ofiSemAcento(M.map(x=>aoNome(x.a,x.v)).join(" e ")).slice(0,70):"")},
  faltam:aoFaltam,pre(d,P){AO_P=P||{}},
  // resposta que não leva a ato nenhum: a tela explica em vez de gerar
  barra(d){const x=aoMarcados(d).find(({a,v})=>a.barra&&a.barra(v));return x?x.a.barra(x.v):""},
  blocos(d,c,P){AO_P=P||{};const M=aoMarcados(d),B=[{t:"quadro",linhas:[["Autos n.",P.autos,1],["Serventia",P.serventia],["Procedimento",P.classe]]}];
    M.forEach(({a,v})=>aoBlocos(a,v,M.length>1).forEach(b=>B.push(b)));return B},
  desc(d){const M=aoMarcados(d);if(!M.length)return"";
    if(M.length===1){const {a,v}=M[0];if(a.pend&&a.pend(v))return"";return ((typeof a.dsx==="function"?a.dsx(v):a.dsx)||aoDs(a,v)).slice(0,80)}
    let s="Atos: "+M.map(x=>aoNome(x.a,x.v).toLowerCase()).join("; ");if(s.length>80)s="Atos ordinatórios ("+M.length+"): "+M.map(x=>aoNome(x.a,x.v).toLowerCase()).join("; ");return s.length>80?s.slice(0,79)+"…":s}});
/* ---------- certidão de remessa à Central de Intimação Remota ---------- */
// d.cir: [{pos, qual, nome, fones:[], mails:[], fin}]. Campo em branco não sai no documento.
const CIR_POS=["Parte autora","Parte ré","Perito","Outro"];
function cirNovo(){return {pos:"",qual:"",nome:"",fones:[""],mails:[""],fin:null}}
const cirT=s=>String(s==null?"":s).trim();
function cirLista(d){return d.cir&&d.cir.length?d.cir:[cirNovo()]}
function cirPos(x){return x.pos==="Outro"?cirT(x.qual)||"Outro":x.pos}
// telefone: só dígitos, sem o 55 do país; sai como (62) 99999-9999 ou (62) 3999-9999
function cirDig(v){let n=String(v||"").replace(/\D/g,"").replace(/^0+/,"");if(/^55\d{10,11}$/.test(n))n=n.slice(2);return n}
function cirFone(v){const s=cirT(v);if(/^\+(?!55)/.test(s))return s;const n=cirDig(s);
  return n.length===11?`(${n.slice(0,2)}) ${n.slice(2,7)}-${n.slice(7)}`:n.length===10?`(${n.slice(0,2)}) ${n.slice(2,6)}-${n.slice(6)}`:s}
// vários números colados de uma vez viram um por campo
function cirSepara(v){const L=String(v||"").split(/[;,\/|\n]|\s+e\s+/).map(cirT).filter(Boolean);return L.length>1&&L.every(x=>/^\d{10,11}$/.test(cirDig(x)))?L.map(cirFone):null}
function cirFoneErro(v,todos){const s=cirT(v);if(!s)return"";if(/^\+(?!55)/.test(s))return"";const n=cirDig(s);
  if(n.length<10)return"Número incompleto: use o DDD e mais 8 ou 9 dígitos.";if(n.length>11)return"Número com dígitos a mais: deixe um telefone por campo.";
  if(n.length===10&&/[6-9]/.test(n[2]))return"Celular sem o 9 depois do DDD.";
  if(n.length===11&&n[2]!=="9")return"Número com 11 dígitos precisa ter o 9 depois do DDD.";
  return (todos||[]).filter(x=>cirDig(x)===n).length>1?"Este número está repetido.":""}
function cirMailErro(v){const s=cirT(v);return !s||/^[^\s@;,]+@[^\s@;,]+\.[^\s@;,.]{2,}$/.test(s)?"":"Confira o e-mail: deixe um endereço por campo."}
const cirTodosFones=d=>cirLista(d).flatMap(x=>x.fones||[]);
// WhatsApp da serventia: o aplicativo costuma mostrar o celular sem o 9 (+55 62 9999-9999). O documento traz o número
// completo, e o link usa os dígitos como foram informados.
function cirZapMostra(v){const n=cirDig(v);return n.length===10&&/[6-9]/.test(n[2])?cirFone(n.slice(0,2)+"9"+n.slice(2)):cirFone(v)}
// A mensagem vai pronta, sem nada a completar, no mesmo padrão do assunto dos e-mails: PERÍCIA | Processo | serventia | Perito.
// Se o QR code ficar denso demais para a câmera (nome ou serventia muito compridos), sai a versão mais curta que couber.
function cirZapLink(v,P,nome,perito){const t=String(v||"").replace(/\D/g,""),n=/^55\d{10,11}$/.test(t)?t:"55"+cirDig(v),a=ofiAutosCurto(P.autos),sv=cirT(P.serventia),b="https://wa.me/"+n;
  if(!a)return b;const m=(q,s)=>[perito?"PERÍCIA":"INTIMAÇÃO","Processo "+a,s,q?(perito?"Perito: ":"")+q:""].filter(Boolean).join(" | ");
  const L=[m(nome,sv),m(nome,""),m("",sv),m("","")].map(x=>b+"?text="+encodeURIComponent(x));return L.find(u=>u.length<=213)||L[3]}
const CIR_CANAIS=["E-mail e WhatsApp","Só e-mail","Só WhatsApp"];
function cirCanais(d,c){const m=cirRespMail(d,c),z=cirT(d.cirZap)||cirT(c&&c.whats),q=d.cirCan||CIR_CANAIS[0];return{mail:q==="Só WhatsApp"?"":m,zap:q==="Só e-mail"?"":z}}
// orientações ao perito: entram prontas quando o destinatário é perito; cada linha pode ser mudada, retirada ou acrescentada
function cirPerNovo(c){const g=String((c&&c.contato)||"").match(/Gabinete Virtual:?\s*(\(?\d{2}\)?\s*[\d-]{8,11})/i);
  return{on:1,prazo:"",un:"dias úteis",copia:1,
   aceite:["CPF","Endereço, telefone e e-mail atualizados","Dados bancários de conta de titularidade própria, para a transferência dos honorários",
     "Demais informações exigidas na decisão, conforme a forma de custeio (proposta de honorários, currículo, PIS/NIT ou datas das diligências)"],
   geral:["Os demais prazos e condições, inclusive os de agendamento da perícia e de entrega do laudo, constam da decisão.",
     ...(g?["Dúvidas sobre a perícia podem ser esclarecidas com o Gabinete Virtual, pelo telefone "+g[1]+"."]:[])]}}
const cirPerOn=d=>cirPerito(d)&&!!(d.cirPer&&d.cirPer.on);
const CIR_FINPER="Intimar o perito da nomeação e para dizer se aceita o encargo";
function cirFaltam(d,c){const f=[],L=cirLista(d),n=L.length;
  L.forEach((x,i)=>{const q=n>1?" do destinatário "+(i+1):" do destinatário",tem=k=>(x[k]||[]).some(v=>cirT(v));
    if(!x.pos)f.push("quem é o destinatário"+(n>1?" "+(i+1):""));else if(x.pos==="Outro"&&!cirT(x.qual))f.push("qual é a posição"+q);
    if(!cirT(x.nome))f.push("nome"+q);if(!tem("fones")&&!tem("mails"))f.push("telefone ou e-mail"+q);
    if((x.fones||[]).some(v=>cirFoneErro(v,cirTodosFones(d))))f.push("telefone"+q+" (veja o aviso no campo)");
    if((x.mails||[]).some(cirMailErro))f.push("e-mail"+q+" (veja o aviso no campo)")});
  if(!cirT(d.finalidade)&&!L.every(x=>cirT(x.fin)))f.push("finalidade");
  if(cirResp(d)){const q=d.cirCan||CIR_CANAIS[0],K=cirCanais(d,c);if(!K.mail&&q!=="Só WhatsApp")f.push("e-mail para a resposta");if(!K.zap&&q==="Só WhatsApp")f.push("WhatsApp para a resposta");
    if(K.mail&&cirMailErro(K.mail))f.push("e-mail para a resposta (confira o endereço)");if(K.zap&&cirDig(K.zap).length<10)f.push("WhatsApp para a resposta (DDD e número)")}
  // a cópia da certidão levaria ao perito os telefones e e-mails das outras pessoas
  if(cirPerOn(d)&&d.cirPer.copia&&L.some(x=>x.pos!=="Perito"))f.push("uma certidão só para o perito: ele recebe cópia deste documento e veria os contatos dos outros destinatários (ou desmarque a cópia)");
  return f}
const cirPerito=d=>cirLista(d).some(x=>x.pos==="Perito");
const cirResp=d=>/^Incluir/.test(d.cirResp||"")||(!/^Não/.test(d.cirResp||"")&&cirPerito(d));
const cirRespMail=(d,c)=>cirT(d.cirMail)||(/@/.test((c&&c.email)||"")?cirT(c.email):"");
// contatos para a resposta, com link e QR code do WhatsApp: na folha do perito ou, sem ela, na própria certidão
function cirBlocoCanais(d,c,P){const K=cirCanais(d,c);if(!cirResp(d)||!(K.mail||K.zap))return[];
  const L=cirLista(d),W=cirPerito(d)?L.filter(x=>x.pos==="Perito"):L,u=K.zap?cirZapLink(K.zap,P,W.length===1?cirT(W[0].nome):"",cirPerito(d)):"";
  return[{t:"canais",rotulo:cirPerito(d)?"Para onde o perito envia a resposta":"Para onde enviar a resposta",linhas:[...(K.mail?[["E-mail",K.mail,"mailto:"+K.mail]]:[]),...(K.zap?[["WhatsApp",cirZapMostra(K.zap),u,u.replace(/^https:\/\//,"").replace(/\?.*$/,"")]]:[])],
    qr:u,leg:"Para abrir a conversa, aponte a câmera do celular para o QR code ou clique nele."}]}
const CIR_DEF={id:"cert-cir",arq:"Remessa - Central de Intimacao Remota",grupo:"Remessa a Centrais e CEJUSC",nome:"Remessa à Central de Intimação Remota",
 titulo:"Certidão",sub:"Remessa à Central de Intimação Remota",quem:"servidor",d100:1,
 campos:[
  {k:"mov",r:"Mov. da decisão",t:"in",ph:"ex.: 36",meia:1,d:"em branco, a certidão não cita a decisão"},
  {k:"cir",r:"Destinatários",t:"cir"},
  {k:"finalidade",r:"Finalidade",t:"ta",lin:80,ph:"ex.: intimar para comparecer à audiência de conciliação do dia 20/01/2027, às 14h",d:"vale para todos, menos para quem tiver finalidade própria"},
  {k:"obs",r:"Observação",t:"ta",lin:56,ph:"opcional: em branco, não sai"},
  {k:"cirResp",r:"Mostrar canais para a resposta",t:"sel",op:["Só se houver perito","Incluir sempre","Não incluir"],meia:1},
  {k:"cirCan",r:"Por onde responder",t:"sel",op:CIR_CANAIS,meia:1},
  {k:"cirMail",r:"E-mail para a resposta",t:"in",meia:1,ph:"em branco, o da serventia"},
  {k:"cirZap",r:"WhatsApp para a resposta",t:"in",meia:1,ph:"em branco, o da serventia",d:"sai com link e QR code"}],
 faltam:cirFaltam,
 blocos(d,c,P){const L=cirLista(d),B=[{t:"quadro",linhas:expQuadro(P)}],n=L.length;
  B.push({t:"par",texto:`Certifico e dou fé que, ${expMov(d.mov)?`em cumprimento à decisão de mov. ${expMov(d.mov)}, `:""}encaminho os autos à Central de Intimação Remota para a seguinte diligência:`.replace("que, encaminho","que encaminho")});
  // com finalidade própria em algum, cada destinatário leva a sua no quadro dele (a comum vai para os demais)
  const frase=v=>{v=cirT(v).replace(/\s*\n\s*/g," ");return v?expPonto(v.charAt(0).toUpperCase()+v.slice(1)):""},cada=L.some(x=>cirT(x.fin));
  L.forEach((x,i)=>{const F=(x.fones||[]).map(cirFone).filter(Boolean),M=(x.mails||[]).map(cirT).filter(Boolean),num=(A,r,s)=>A.map((v,j)=>[r+(A.length>1?" "+(j+1):"")+(s||""),v]);
   B.push({t:"contatos",rotulo:"Destinatário"+(n>1?" "+(i+1):"")+(x.pos?" · "+cirPos(x):""),nome:cirT(x.nome),linhas:[...num(F,"Telefone"," (WhatsApp)"),...num(M,"E-mail")],fin:cada?frase(cirT(x.fin)||d.finalidade):""})});
  const T=[["Finalidade",cada?[]:expParas(d.finalidade).map(frase)],["Custas",cuI(d)>1?[frase(cuLinha(d))]:[]],["Observação",expParas(d.obs).map(frase)]].filter(r=>r[1].length);if(T.length)B.push({t:"quadro",linhas:T});
  const per=cirPerOn(d)?d.cirPer:null,mv=expMov(d.mov);
  // por último na página da Central, para não passar despercebido
  if(per&&per.copia)B.push({t:"envio",rotulo:"Central de Intimação Remota: enviar ao perito",texto:"Junto com a intimação, solicito o envio ao perito de:",
    itens:["cópia desta certidão, com a folha \"Orientações ao perito\" (folha seguinte);","cópia da decisão"+(mv?" de mov. "+mv:" de nomeação")+";","cópia dos quesitos das partes, se houver."]});
  if(!per)cirBlocoCanais(d,c,P).forEach(x=>B.push(x));
  B.push({t:"junto",mm:21,mk:14}); // data e assinatura não ficam sozinhas na página seguinte
  return B},
 depois(d,c,P){const per=cirPerOn(d)?d.cirPer:null;if(!per)return[];const lim=a=>(a||[]).map(cirT).filter(Boolean),mv=expMov(d.mov),B=[],
   N=cirLista(d).filter(x=>x.pos==="Perito").map(x=>cirT(x.nome)).filter(Boolean),K=cirCanais(d,c);
  B.push({t:"espaco",mm:5},{t:"titulo2",texto:"ORIENTAÇÕES AO PERITO",sub:per.copia?"Folha a ser enviada ao perito pela Central de Intimação Remota":""});
  B.push({t:"quadro",linhas:[["Perito",N,1],["Autos n.",P.autos,1],["Serventia",P.serventia],["Nomeação","decisão"+(mv?" de mov. "+mv:" anexa")]]},{t:"espaco",mm:0});
  const pz=parseInt(per.prazo,10);
  if(pz>0)B.push({t:"prazo",rotulo:"PRAZO PARA DIZER SE ACEITA O ENCARGO",texto:`${pz} (${ofiExtenso(pz)}) ${pz===1?per.un.replace("dias úteis","dia útil").replace("dias corridos","dia corrido"):per.un}`,obs:"contados do recebimento desta intimação"});
  else B.push({t:"par",texto:"O prazo para dizer se aceita o encargo é o fixado na decisão."});
  const A=lim(per.aceite);if(A.length)B.push({t:"lista",texto:"Ao aceitar, o perito deve informar:",itens:A.map((x,n)=>x.replace(/[.;]$/,"")+(n<A.length-1?";":"."))});
  lim(per.geral).forEach(x=>B.push({t:"par",texto:expPonto(x)}));
  if(cirResp(d)&&(K.mail||K.zap)){B.push({t:"par",texto:K.mail&&K.zap?"O aceite e as respostas às intimações podem ser enviados por e-mail ou por WhatsApp. O laudo deve ser enviado por e-mail. Em todas as mensagens, indique o número do processo e a serventia.":"O aceite, as respostas às intimações e o laudo devem ser enviados pelo canal abaixo, com a indicação do número do processo e da serventia."});
   cirBlocoCanais(d,c,P).forEach(x=>B.push(x))}
  return B},
 desc(d){const L=cirLista(d),q=cirT(L[0].nome);return expDesc80("Autos à Central de Intimação Remota para intimar"+(q?" "+q:""),q?L.length:1)}};
/* ---------- remessa a Centrais e ao CEJUSC ---------- */
// Um item só no menu ("escolher na lista"), no mesmo esquema dos mandados: def.resolve devolve o ato escolhido (d.mItem).
// Base: Decreto Judiciário TJGO n. 439/2025 (arts. citados em cada ato, conferidos em 16/12/2026) e Informativos
// 28/2024 (CPA) e 5/2025 (CCARPV) da Diretoria Judiciária. O nome da pendência da CEAGO, da CCL e da CESNA não consta
// de documento público: é campo do formulário e, em branco, a frase não sai.
const RM_DJ="do Decreto Judiciário TJGO n. 439/2025",RM_CPC="do art. 203, § 4º, do Código de Processo Civil (CPC)";
const rmT=s=>String(s==null?"":s).trim().replace(/\s*\n\s*/g," ");
const rmBase=(d,arts,tipo)=>`Em cumprimento à ${tipo||"decisão"} de mov. ${expMov(d.mov)||"[X]"}, e nos termos ${RM_CPC} e ${arts} ${RM_DJ}, `;
const rmPend=n=>rmT(n)?`Para o devido cumprimento, foi gerada a pendência "${rmT(n).replace(/^["“]+|["”]+$/g,"")}". `:"";
const rmCorta=s=>expDesc80(s,1).replace(/[\s,;:.(]+$/,"");
const RM_MOV={k:"mov",r:"Mov. da decisão",t:"in",ph:"ex.: 36",req:1,meia:1};
const RM_PEND={k:"rmPend",r:"Nome da pendência gerada no Projudi",t:"in",ph:"como aparece no Projudi",d:"em branco, o ato não cita a pendência"};
function rmDef(o){return Object.assign({grupo:"Remessa a Centrais e CEJUSC",titulo:"Ato ordinatório",quem:"servidor"},o,{
  blocos(d,c,P){const B=[{t:"quadro",linhas:[["Autos n.",P.autos,1],["Serventia",P.serventia],["Procedimento",P.classe]]}];
    o.corpo(d,P).forEach(x=>B.push(typeof x==="string"?{t:"par",texto:x}:x));return B}})}
const RM_PRE=["Prazo de recurso decorrido","Trânsito em julgado","Acordo homologado em juizado"];
/* Custas antes da remessa. Três centrais dependem de recolhimento: Contadoria (Tabela VII, item 13), Intimação Remota (Tabela IX,
   item 16, XI, por pessoa) e Precatórias Ativas (custas do juízo deprecado: art. 266 do CPC e notas da Tabela II da Resolução TJGO
   n. 81/2017). Alvará, conciliação, RPV e SNA não têm custa de serviço na tabela (Provimento Conjunto 179/2026, conferido em 16/12/2026).
   O servidor diz a situação; "Ainda não recolheu" troca a remessa pela intimação de quem adianta (CU_INTIMA). Quem adianta: quem pediu
   (art. 82 do CPC); se o juízo mandou de ofício ou a pedido do MP como fiscal, a parte autora (art. 82, § 1º); ou quem a decisão indicou. */
const CU_PED=["Escolha na lista","Parte autora ou exequente","Parte ré ou executada","As duas partes","O juízo, de ofício, ou o Ministério Público como fiscal","A decisão já disse: paga a autora ou exequente","A decisão já disse: paga a ré ou executada"];
const CU_CUS=["Escolha a situação","Ainda não recolheu: intimar","Já recolheu","Tem gratuidade da justiça","Fazenda Pública, Ministério Público ou Defensoria","Processo do Juizado Especial","Processo da Infância e Juventude","Dispensadas na decisão"];
const cuI=d=>Math.max(0,CU_CUS.indexOf((d||{}).cuCus)),cuIntima=d=>cuI(d)===1;
const cuJuizado=P=>/juizado/i.test((P||{}).classe+" "+(P||{}).serventia),cuInfancia=P=>/inf[âa]ncia|adolescente/i.test((P||{}).classe+" "+(P||{}).serventia);
function cuRot(k,P){const ex=/[SE]/.test(ctFaseClasse((P||{}).classe));return k==="ativo"?(ex?"parte exequente":"parte autora"):(ex?"parte executada":"parte ré")}
// quem adianta as custas: null enquanto não se sabe quem pediu
function cuPaga(d,P){const i=CU_PED.indexOf(d.cuPed);return i<1?null:i===3?"partes":cuRot(i===2||i===6?"passivo":"ativo",P)}
function cuCampos(cu,d){const i=cuI(d),C=[{k:"cuPed",r:cu.ped,t:"sel",op:CU_PED,meia:1},{k:"cuCus",r:"Situação das custas de quem deve pagar",t:"sel",op:CU_CUS,meia:1}];
  if(i===1)C.push({k:"prazo",r:"Prazo, em dias",t:"num",ph:"5",def:"5",meia:1,d:"5 dias, salvo se a decisão fixou outro",prev:"proj"});
  if(i===2)C.push({k:"cuMov",r:"Mov. do comprovante das custas",t:"in",ph:"ex.: 95",req:1,meia:1});
  if(i===3||i===7)C.push({k:"cuMov",r:i===3?"Mov. em que a gratuidade foi concedida":"Mov. da dispensa",t:"in",ph:"opcional",meia:1});
  return C}
function cuLinha(d){const m=expMov(d.cuMov);return["","",`Recolhidas (mov. ${m})`,`Dispensadas pela gratuidade da justiça${m?` concedida em mov. ${m}`:""} (art. 98, § 1º, do CPC)`,"Pagas ao final, pelo vencido (art. 91 do CPC)",
  "Sem custas em primeiro grau no Juizado Especial (art. 54 da Lei n. 9.099/1995)","Isentas na Justiça da Infância e da Juventude (art. 141, § 2º, da Lei n. 8.069/1990)",`Dispensadas na decisão${m?` de mov. ${m}`:""}`][cuI(d)]}
// trechos da decisão colada que ajudam a saber quem pediu o ato e quem tem gratuidade
function cuTrechos(cu,P){const t=String((P||{}).txt||"");if(!t)return[];
  const re=[cu.re,/gratuidade|justi[çc]a gratuita|assist[êe]ncia judici[áa]ria/i];
  return t.split(/\n+|(?<=[a-zà-ú0-9)"”]{2}[.;])\s+(?=[A-ZÀ-Ú])/).map(x=>x.trim()).filter(x=>x.length>30&&re.some(r=>r.test(x))).map(x=>{
    const i=Math.max(0,Math.min(...re.map(r=>x.search(r)).filter(i=>i>=0))-110),a=i?x.indexOf(" ",i)+1:0;
    let s=x.slice(a,a+270);if(a+270<x.length)s=s.replace(/\s\S*$/,"")+"...";return(a?"...":"")+s}).slice(0,6)}
function cuDica(cu,d,P){const e=ofiHesc,q=cuPaga(d,P),T=cuTrechos(cu,P),i=CU_PED.indexOf(d.cuPed);
  const base=i===4?"o ato foi mandado pelo juízo (art. 82, § 1º, do CPC)":i>4?"a decisão definiu assim":"quem pede o ato adianta a despesa (art. 82 do CPC)";
  return(T.length?`<details class="ex-cutre"${q?"":" open"}><summary>Trechos da decisão sobre ${e(cu.assunto)} e a gratuidade (${T.length})</summary><ul>${T.map(x=>`<li>${e(x)}</li>`).join("")}</ul></details>`:"")+
   (q?`<p class="small"><b>Quem adianta as custas:</b> ${q==="partes"?"as duas partes, metade cada uma. Se só uma tem gratuidade, consulte o gestor antes de gerar":"a "+e(q)+", porque "+base}.</p>`:
     `<p class="small"><b>Para saber quem paga:</b> veja se a decisão já diz. Se não diz, paga quem pediu. Se o juiz mandou sem pedido das partes, paga a parte autora. A gratuidade só dispensa a parte que tem.</p>`)}
function cuFaltam(d,P){const f=[];if(!cuI(d))f.push("situação das custas");if(!cuIntima(d))return f;
  if(!cuPaga(d,P))f.push("quem pediu, para saber quem paga");if(cuJuizado(P))f.push("outra situação das custas (no Juizado não se cobra em primeiro grau)");return f}
// a intimação sai com o texto do ato de custas de serviço; muda só o que é próprio da central
const CU_GUIA="A guia pode ser emitida no Projudi (https://projudi.tjgo.jus.br), pelo ícone \"$\" no alto da página, ou no site do TJGO, no menu Processos > Emissão de Guias (https://www.tjgo.jus.br/index.php/processos/emissao-de-guias).";
function cuIntimaDef(cu){return{id:"rem-custas",nome:"Ato ordinatório · "+cu.sub.replace(/^./,x=>x.toLowerCase()),grupo:"Remessa a Centrais e CEJUSC",titulo:"Ato ordinatório",sub:cu.sub,arq:cu.arq,quem:"servidor",campos:[],obsFim:1,
 blocos(d,c,P){const q=cuPaga(d,P),duas=q==="partes",i=CU_PED.indexOf(d.cuPed),pz=parseInt(d.prazo,10)||5,px=`${pz} (${ofiExtenso(pz)}) dias`,mv=expMov(d.mov),E=n=>cu.base?(n?"arts. "+n+" e "+cu.base+" do CPC":"art. "+cu.base+" do CPC"):(n?"art. "+n+" do CPC e ":"")+"art. 3º, § 8º, da Resolução TJGO n. 81/2017",
   por=i===4?`O ato foi determinado pelo juízo, e o adiantamento da despesa cabe à ${q} (${E("82, § 1º,")}).`:i>4?`O pagamento antecipado cabe à parte indicada na decisão (${E("")}).`:`O pagamento antecipado cabe a quem requereu o ato (${E("82")}).`;
  return[{t:"quadro",linhas:[["Autos n.",P.autos,1],["Serventia",P.serventia],["Procedimento",P.classe]]},
   {t:"par",texto:`Com fundamento no art. 203, § 4º, do Código de Processo Civil (CPC), ${duas?"ficam as partes intimadas":"fica a "+(q||"[parte]")+" intimada"} para, em ${px}, recolher as custas ${cu.de}${mv?" em mov. "+mv:""}${duas?", metade cada uma,":""} e juntar o comprovante aos autos. ${por}`},
   {t:"secao",texto:"Serviço"},{t:"par",texto:cu.serv(d)},
   {t:"prazo",rotulo:"PRAZO PARA RECOLHER E COMPROVAR",texto:px},
   {t:"secao",texto:"Como emitir a guia"},{t:"par",texto:cu.guia||CU_GUIA},
   {t:"par",texto:`Após o pagamento, o comprovante deve ser juntado aos autos por petição. Em caso de dúvida, a Secretaria atende pelo Balcão Virtual indicado no cabeçalho. Juntado o comprovante, ${cu.fim}. Sem pagamento, os autos irão à conclusão.`}]},
 desc(d,P){const q=cuPaga(d,P)||"parte";return rmCorta((q==="partes"?"Partes intimadas":q.replace(/^parte /,"").replace(/^./,x=>x.toUpperCase())+" intimada")+" a recolher custas "+cu.desc)}}}
const CU_COMO="gere a intimação da parte com o prazo deste ato. Juntado o comprovante, volte aqui, marque \"Já recolheu\" e gere a remessa.";

/* Central Única de Contadores (CUC). Pendências: Manual Prático de Rotina da Escrivania Cível (Ofício-Circular CGJ 431/2023, item 30)
   e Informativo 165/2026. "Atualização de Conta": lista do Projudi no Informativo 17/2022. */
const CU_CALC=[
 {n:"Liquidação: primeiro cálculo do débito",s:"c132",t:"a elaboração do cálculo de liquidação",c:"liquidação do débito",p:"Pedido Contadoria - Cálculo de Liquidação (CPC)",m:1},
 {n:"Atualização ou complementação de cálculo já feito",s:"c131",t:"a atualização ou a complementação do cálculo",c:"atualização ou complementação do cálculo",p:"Pedido Contadoria - Atualização de Conta",m:1},
 {n:"Custas ou guia: apuração, atualização ou impugnação",s:"c131",t:"o cálculo das custas",c:"cálculo de custas",p:"Pedido Contadoria - Cálculo de Custas"},
 {n:"Tributos: imposto de renda ou previdência a reter",t:"o cálculo dos tributos a reter",c:"cálculo de tributos",p:"Pedido Contadoria - Cálculo de Tributos"}];
const CU_AUTO="Automática, pelo cálculo e pela serventia";
const CU_PEND=[CU_AUTO,...CU_CALC.map(x=>x.p),"Pedido Contadoria - Família","Pedido Contadoria - Juizado Cível","Pedido Contadoria - Restituição Previdenciária/IR/Planos de Saúde"];
const cuCalc=d=>CU_CALC.find(x=>x.n===d.cuCalc)||CU_CALC[0],CU_FCALC={k:"cuCalc",r:"Cálculo",t:"sel",op:CU_CALC.map(x=>x.n),meia:1};
function cuPend(d,P){if(d.cuPend&&d.cuPend!==CU_AUTO)return d.cuPend;const c=cuCalc(d);
  return!c.m?c.p:cuJuizado(P)?"Pedido Contadoria - Juizado Cível":/fam[íi]lia|alimentos/i.test((P||{}).serventia+" "+(P||{}).classe)?"Pedido Contadoria - Família":c.p}
const CUC_DEF=rmDef({id:"rem-cuc",arq:"Ato ordinatorio - Remessa a CUC",nome:"Ato ordinatório · Central Única de Contadores",sub:"Remessa à Central Única de Contadores (CUC)",
  campos:[RM_MOV,CU_FCALC,{k:"cuPend",r:"Pendência no Projudi",t:"sel",op:CU_PEND},
    {k:"cuPar",r:"O que a Contadoria deve observar",t:"ta",lin:64,ph:"opcional. ex.: extratos no mov. 89; abater o depósito do mov. 68. Em branco, o ato remete aos parâmetros da decisão."}],
  corpo(d,P){const c=cuCalc(d),L=[["Cálculo",c.c.charAt(0).toUpperCase()+c.c.slice(1),1]];
    if(rmT(d.cuPar))L.push(["Observar",expParas(d.cuPar).map(x=>expPonto(x.charAt(0).toUpperCase()+x.slice(1)))]);
    L.push(["Custas",cuLinha(d)]);
    return[`Em cumprimento à decisão de mov. ${expMov(d.mov)||"[X]"}, e nos termos ${RM_CPC}, remeto os autos à Central Única de Contadores (CUC) para ${c.t}, conforme os parâmetros fixados pelo juízo.`,
      {t:"quadro",linhas:L},rmPend(cuPend(d,P))+(c.m?"Juntado o cálculo, as partes serão intimadas para se manifestar.":"Juntado o cálculo, o processo seguirá conforme a decisão.")]},
  desc:d=>rmCorta("Autos à Contadoria (CUC) para "+cuCalc(d).c)});
const RM_ITENS=[
 {k:"cejusc",n:"CEJUSC",p:"audiência de conciliação",sin:"conciliação mediação audiência designar",
  como:"gere a pendência \"Marcar audiência de conciliação CEJUSC\" e insira o classificador \"Designar audiência de conciliação\".",
  def:rmDef({id:"rem-cejusc",arq:"Ato ordinatorio - Remessa ao CEJUSC",nome:"Ato ordinatório · remessa ao CEJUSC",sub:"Remessa ao CEJUSC para audiência de conciliação",campos:[RM_MOV],
   corpo:d=>[`Em cumprimento à decisão de mov. ${expMov(d.mov)||"[X]"}, e nos termos ${RM_CPC}, remeto os autos ao 2º Centro Judiciário de Solução de Conflitos e Cidadania (CEJUSC) Regional para a designação da audiência de conciliação.`,
    `Para o devido cumprimento, foi gerada a pendência "Marcar audiência de conciliação CEJUSC" e inserido o classificador "Designar audiência de conciliação".`],
   desc:()=>"Remessa ao 2º CEJUSC Regional para designar audiência de conciliação"})},
 {k:"cir",n:"Central de Intimação Remota",p:"intimação por telefone, WhatsApp ou e-mail",sin:"cir intimar parte perito telefone whatsapp e-mail",def:CIR_DEF,
  cu:{ped:"Quem pediu a diligência",assunto:"a intimação eletrônica",re:/whatsapp|meio eletr[ôo]nico|telefone|intima[çc][ãa]o remota/i,sub:"Custas da intimação por meio eletrônico",arq:"Ato ordinatorio - Custas da intimacao eletronica",de:"da comunicação por meio eletrônico determinada",desc:"da intimação por meio eletrônico",
   campos:[{k:"cuQtd",r:"Pessoas a intimar",t:"num",ph:"1",def:"1",meia:1,d:"a tabela cobra por pessoa"}],serv:d=>expServLinha({...EXP_SERV.find(x=>x.k==="xi"),q:parseInt(d.cuQtd,10)||1}),
   fim:"os autos serão remetidos à Central de Intimação Remota"}},
 {k:"cuc",n:"CUC, Contadoria",p:"cálculo do débito, de custas ou de tributos",sin:"central única de contadores contador contadoria cálculo liquidação atualização planilha custas tributos imposto de renda",
  como:(d,P)=>cuI(d)>1?`junte este ato, gere pela canetinha a pendência "${cuPend(d,P)}" e altere o classificador para "Ag. Cálculo Contadoria" ou similar.`:"sem custas recolhidas, nem dispensa delas, a Central devolve o processo.",
  nao:"custas finais no arquivamento. Para isso, use o ato de arquivamento definitivo, com a opção da Contadoria.",def:CUC_DEF,
  cu:{ped:"Quem pediu o cálculo",assunto:"o cálculo",re:/contador/i,sub:"Custas do cálculo da Contadoria",arq:"Ato ordinatorio - Custas do calculo da Contadoria",de:"do cálculo determinado",desc:"do cálculo da Contadoria",
   campos:[CU_FCALC],serv:d=>{const x=EXP_SERV.find(y=>y.k===cuCalc(d).s);return x?expServLinha(x):"Cálculo de tributos, pela Contadoria."},
   fim:"os autos serão remetidos à Central Única de Contadores (CUC), que só faz o cálculo com as custas recolhidas"}},
 {k:"ceago",n:"CEAGO",p:"alvará de levantamento",sin:"central de alvarás alvará levantamento valores depósito conta judicial",
  como:"gere a pendência de alvará destinada à Central na movimentação deste ato.",
  nao:"alvará urgente, falência, recuperação judicial, ação com muitos beneficiários (salvo acordo com alvará único) ou cálculo complexo: esses a própria serventia expede. Faltando procuração ou dados bancários, a Central devolve.",
  def:rmDef({id:"rem-ceago",arq:"Ato ordinatorio - Remessa a CEAGO",nome:"Ato ordinatório · remessa à CEAGO",sub:"Remessa à Central Estadual de Alvarás (CEAGO)",
   campos:[RM_MOV,{k:"rmDep",r:"Mov. do depósito",t:"in",ph:"ex.: 52",req:1,meia:1},{k:"rmBen",r:"Quem vai receber",t:"in",lista:1,ph:"nome do beneficiário",req:1},
    {k:"rmQuem",r:"Valor levantado por",t:"sel",op:["A própria parte","Advogado, em nome da parte"],meia:1},{k:"rmBanco",r:"Mov. dos dados bancários",t:"in",ph:"ex.: 55",req:1,meia:1},
    {k:"rmProc",r:"Mov. da procuração",t:"in",ph:"ex.: 1, arq. 2",meia:1,d:"com poderes expressos, se o advogado recebe"},{k:"rmPre",r:"Por que já pode levantar",t:"sel",op:RM_PRE,meia:1,d:"quem confere é a serventia"},
    {k:"rmPreMov",r:"Mov. da certidão ou da homologação",t:"in",ph:"ex.: 58",req:1,meia:1},{...RM_PEND,meia:1}],
   faltam:d=>/^Advogado/.test(d.rmQuem||"")&&!expMov(d.rmProc)?["mov. da procuração com poderes expressos"]:[],
   corpo:d=>{const adv=/^Advogado/.test(d.rmQuem||""),m=v=>expMov(v)?"mov. "+expMov(v):"";return[rmBase(d,"dos arts. 31 a 34")+"remeto os autos à Central Estadual de Alvarás (CEAGO) para a expedição do alvará de levantamento, conforme os dados abaixo.",
    {t:"quadro",linhas:[["Beneficiário",rmT(d.rmBen)+(adv?" (levantamento pelo advogado)":""),1],["Depósito",m(d.rmDep)],["Dados bancários",m(d.rmBanco)],["Procuração",m(d.rmProc)+(adv&&m(d.rmProc)?", com poderes expressos":"")],
     ["Preclusão",(d.rmPre===RM_PRE[2]?"acordo homologado em juizado, art. 41 da Lei n. 9.099/1995":d.rmPre===RM_PRE[1]?"trânsito em julgado certificado":"decurso do prazo de recurso certificado")+" ("+m(d.rmPreMov)+")"]]},
    rmPend(d.rmPend)+"O prazo da Central é de 15 (quinze) dias úteis, contados da criação da pendência."]},
   desc:d=>rmCorta("Autos à CEAGO para expedir alvará"+(rmT(d.rmBen)?" em favor de "+rmT(d.rmBen):""))})},
 {k:"ccl",n:"CCL",p:"liminar e ato emergencial",sin:"central de cumprimento de liminares tutela de urgência emergencial baixa restrição negativação",
  como:"gere a pendência da liminar destinada à Central na movimentação deste ato.",
  nao:"expedição de mandado, teimosinha, possessória de grande escala, ação agrária ou complexa e sistema sem resposta em tempo real.",
  def:rmDef({id:"rem-ccl",arq:"Ato ordinatorio - Remessa a CCL",nome:"Ato ordinatório · remessa à CCL",sub:"Remessa à Central Estadual de Cumprimento de Atos Emergenciais e de Liminares (CCL)",
   campos:[RM_MOV,{...RM_PEND,meia:1},{k:"rmOrd",r:"O que deve ser cumprido",t:"ta",lin:80,req:1,ph:"ex.: retirar o nome da parte autora do Serasajud, quanto ao contrato n. 123"}],
   corpo:d=>[rmBase(d,"dos arts. 27 e 28")+"remeto os autos à Central Estadual de Cumprimento de Atos Emergenciais e de Liminares (CCL) para o cumprimento da ordem abaixo.",
    {t:"quadro",linhas:[["Providência",expParas(d.rmOrd).map(x=>expPonto(x.charAt(0).toUpperCase()+x.slice(1)))]]},
    rmPend(d.rmPend)+"O prazo da Central é de 1 (uma) hora, contada da criação da pendência, dentro do expediente regular dos dias úteis."],
   desc:d=>rmCorta("Autos à CCL para cumprir a liminar"+(rmT(d.rmOrd)?": "+rmT(d.rmOrd):""))})},
 {k:"cpa",n:"CPA",p:"carta precatória para outro Estado",sin:"central de precatórias ativas carta precatória deprecado protocolo outro tribunal",
  como:"gere a pendência \"Ofício\" e expeça para o tipo \"Vara\", serventia \"CPE - Central de Precatórias Ativas - CPA\".",
  nao:"acompanhar a carta depois do protocolo: informado o número da autuação, o acompanhamento é da serventia.",naoRot:"A Central não faz:",
  cu:{ped:"Quem pediu a carta",assunto:"a carta precatória",re:/precat[óo]ria/i,sub:"Custas da carta precatória",arq:"Ato ordinatorio - Custas da carta precatoria",de:"da carta precatória determinada",desc:"da carta precatória",base:"266",
   campos:[{k:"rmJuizo",r:"Juízo de destino",t:"in",ph:"ex.: Comarca de Uberlândia/MG",req:1,meia:1}],serv:d=>expPonto("Distribuição e cumprimento da carta precatória no juízo de destino: "+rmT(d.rmJuizo)),
   guia:"As custas são devidas ao tribunal de destino, e a guia é emitida no site dele, conforme a tabela daquele tribunal.",fim:"a carta precatória será encaminhada para protocolo no tribunal de destino"},
  def:rmDef({id:"rem-cpa",arq:"Ato ordinatorio - Remessa a CPA",nome:"Ato ordinatório · remessa à CPA",sub:"Remessa à Central Estadual de Precatórias Ativas (CPA)",
   campos:[RM_MOV,{k:"rmCarta",r:"Mov. da carta precatória",t:"in",ph:"ex.: 41",req:1,meia:1},{k:"rmJuizo",r:"Juízo de destino",t:"in",ph:"ex.: Comarca de Uberlândia/MG",req:1,meia:1},{k:"rmFin",r:"Finalidade da carta",t:"in",ph:"ex.: citação da parte ré",req:1,meia:1}],
   corpo:d=>[rmBase(d,"dos arts. 39 e 40")+"encaminho à Central Estadual de Precatórias Ativas (CPA) a carta precatória indicada abaixo, para protocolo no tribunal de destino.",
    {t:"quadro",linhas:[["Carta precatória","mov. "+expMov(d.rmCarta),1],["Juízo de destino",rmT(d.rmJuizo)],["Finalidade",expPonto(rmT(d.rmFin).replace(/^./,x=>x.toUpperCase()))],["Custas",cuLinha(d)]]},
    rmPend("Ofício").replace(/\. $/,"")+", expedida à serventia \"CPE - Central de Precatórias Ativas - CPA\". Informado o número da autuação, esta serventia acompanhará o cumprimento da carta."],
   desc:d=>rmCorta("Carta precatória à CPA para protocolo"+(rmT(d.rmJuizo)?": "+rmT(d.rmJuizo):""))})},
 {k:"ccarpv",n:"CCARPV",p:"Requisição de Pequeno Valor (RPV)",sin:"rpv requisição de pequeno valor fazenda pública requisitório município estado inss",
  como:"na capa do processo, Opções Processo > Encaminhar (Cejusc). Cole este ato no texto que o sistema pede e escolha a serventia \"Goiânia - Central de Controle, Automação e Expedição de RPVs\".",
  nao:"processo com pendência aberta ou decisão que diga \"RPV/Precatório\": a ordem precisa ser expressa para RPV.",
  def:rmDef({id:"rem-ccarpv",arq:"Ato ordinatorio - Remessa a CCARPV",nome:"Ato ordinatório · remessa à CCARPV",sub:"Remessa à Central Estadual de Controle, Automação e Expedição de RPVs (CCARPV)",
   campos:[RM_MOV,{k:"rmCalc",r:"Mov. do cálculo homologado",t:"in",ph:"ex.: 60",req:1,meia:1},{k:"rmEnte",r:"Ente devedor",t:"in",lista:1,ph:"ex.: Município de ...",req:1,meia:1},{k:"rmCred",r:"Credor",t:"in",lista:1,req:1,meia:1},
    {k:"rmAlc",r:"Valor de alçada e lei",t:"in",ph:"opcional: como está na decisão"},
    {k:"rmOk1",r:"Conferi: a decisão manda expressamente expedir RPV",t:"chk",req:1},{k:"rmOk2",r:"Conferi: não há pendência aberta no processo",t:"chk",req:1}],
   corpo:d=>[rmBase(d,"dos arts. 21 a 25")+"remeto os autos à Central Estadual de Controle, Automação e Expedição de RPVs (CCARPV) para a expedição da Requisição de Pequeno Valor (RPV), conforme os dados abaixo.",
    {t:"quadro",linhas:[["Credor",rmT(d.rmCred),1],["Ente devedor",rmT(d.rmEnte)],["Cálculo","mov. "+expMov(d.rmCalc)],["Alçada e lei",rmT(d.rmAlc)]]},
    "A decisão traz ordem expressa de expedição de RPV, e não há pendência aberta nos autos."],
   desc:d=>rmCorta("Autos à CCARPV para expedir RPV"+(rmT(d.rmEnte)?" contra "+rmT(d.rmEnte):""))})},
 {k:"cesna",n:"CESNA",p:"cadastro no Sistema Nacional de Adoção e Acolhimento",sin:"sna adoção acolhimento infância criança adolescente guarda destituição",
  como:"preencha antes a Certidão Padrão SNA, disponível no Projudi, e gere a pendência destinada à Central.",
  nao:"habilitação de pretendentes, vinculação de criança a pretendente e busca ativa. Faltando dado obrigatório na certidão, a Central devolve.",
  def:rmDef({id:"rem-cesna",arq:"Ato ordinatorio - Remessa a CESNA",nome:"Ato ordinatório · remessa à CESNA",sub:"Remessa à Central Estadual do Sistema Nacional de Adoção (CESNA)",
   campos:[{...RM_MOV,r:"Mov. da decisão ou sentença"},{k:"rmCert",r:"Mov. da Certidão Padrão SNA",t:"in",ph:"ex.: 38",req:1,meia:1},{k:"rmSna",r:"Providência",t:"sel",op:["Cadastro","Atualização do cadastro"],meia:1},{...RM_PEND,meia:1}],
   corpo:d=>[rmBase(d,"dos arts. 41 a 43","determinação")+`remeto os autos à Central Estadual do Sistema Nacional de Adoção (CESNA) para ${/^Atual/.test(d.rmSna||"")?"a atualização do cadastro":"o cadastro"} no Sistema Nacional de Adoção e Acolhimento (SNA), conforme a Certidão Padrão SNA de mov. ${expMov(d.rmCert)}.`,
    rmPend(d.rmPend)+"O prazo da Central é de 5 (cinco) dias úteis, contados da criação da pendência."],
   desc:d=>`Autos à CESNA para ${/^Atual/.test(d.rmSna||"")?"atualizar o cadastro":"cadastro"} no SNA`})},
 {k:"cecagil",n:"CECAGIL",p:"audiência de custódia",sin:"custódia ágil prisão em flagrante preso",
  como:"a remessa do processo basta: esta Central não exige adesão da unidade.",
  def:rmDef({id:"rem-cecagil",arq:"Ato ordinatorio - Remessa a CECAGIL",nome:"Ato ordinatório · remessa à CECAGIL",sub:"Remessa à Central Estadual de Custódia Ágil (CECAGIL)",
   campos:[{k:"rmPes",r:"Pessoa presa",t:"in",lista:1,req:1},{k:"rmPris",r:"Data e hora da prisão",t:"in",ph:"ex.: 16/12/2026, às 8h30",req:1,meia:1},{k:"rmLoc",r:"Onde está custodiada",t:"in",ph:"ex.: unidade prisional ou delegacia",req:1,meia:1},{k:"mov",r:"Mov. da comunicação da prisão",t:"in",ph:"ex.: 1",req:1,meia:1}],
   corpo:d=>[`Nos termos dos arts. 45 e 46 ${RM_DJ}, remeto os autos à Central Estadual de Custódia Ágil (CECAGIL) para a inclusão em pauta e a realização da audiência de custódia.`,
    {t:"quadro",linhas:[["Pessoa presa",rmT(d.rmPes),1],["Prisão",rmT(d.rmPris)],["Local de custódia",rmT(d.rmLoc)],["Comunicação","mov. "+expMov(d.mov)]]}],
   desc:()=>"Autos à CECAGIL para realização da audiência de custódia"})}];
// mesma Observação opcional dos demais documentos
RM_ITENS.forEach(({def})=>{if(def.campos.some(f=>f.k==="obs"))return;def.campos=def.campos.concat({k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional: o que mais o documento precisa dizer. Linha em branco começa outro parágrafo."});def.obsFim=1});
let RM_D={},RM_P={};
const rmItem=d=>RM_ITENS.find(x=>x.k===(d||{}).mItem)||null;
function rmListaHtml(d,q){const e=ofiHesc,n=expNorm(q||""),V=RM_ITENS.filter(x=>!n||expNorm(x.n+" "+x.p+" "+x.sin).includes(n));
  return V.length?V.map(x=>`<div class="ex-sv"><label><input type="radio" name="ex_mitem" data-mitem="${x.k}"${d.mItem===x.k?" checked":""}><span>${e(x.n)} <span class="ex-src">${e(x.p)}</span></span></label></div>`).join(""):`<p class="small">Nenhuma central com esse nome ou assunto.</p>`}
// centrais com custas: as perguntas entram logo depois do mov.; sem recolhimento, o formulário fica só com o que a intimação usa
function rmCampos(it,d){const C=it.def.campos;if(!it.cu)return C;const m=C.filter(f=>f.k==="mov"),Q=cuCampos(it.cu,d);
  return cuIntima(d)?[...m.map(f=>({...f,d:""})),...it.cu.campos,...Q,...C.filter(f=>f.k==="obs")]:[...m,...Q,...C.filter(f=>f.k!=="mov")]}
const rmIntima=(it,d)=>!!(it&&it.cu&&cuIntima(d)),rmAto=(it,d)=>rmIntima(it,d)?cuIntimaDef(it.cu):it.def;
const REMESSA={id:"remessa",grupo:"Remessa a Centrais e CEJUSC",nome:"Remessa a Centrais/CEJUSC · escolher na lista",titulo:"Ato ordinatório",quem:"servidor",
  get campos(){const it=rmItem(RM_D);return[{k:"_mand",t:"mand",r:"Destino"},...(it?rmCampos(it,RM_D):[])]},
  pre(d,P){RM_D=d;RM_P=P||{};if(d._cuDe!==d.mItem){if(d._cuDe)["cuPed","cuCus","cuMov","prazo"].forEach(k=>{delete d[k]});d._cuDe=d.mItem}
    const it=rmItem(d);if(it&&it.cu&&!cuI(d)){const i=cuJuizado(P)?5:cuInfancia(P)?6:0;if(i)d.cuCus=CU_CUS[i]}},
  redesenha(k){const it=rmItem(RM_D);return!!(it&&it.cu)&&/^cu(Ped|Cus|Calc|Pend)$/.test(k)},blocos(){return[]},
  resolve(d){const it=rmItem(d);if(!it)throw new Error("escolha a central na lista");return rmAto(it,d)},
  arqf(d){const it=rmItem(d);return it?rmAto(it,d).arq:"Remessa"},
  desc(d){const it=rmItem(d);return it?rmAto(it,d).desc(d,RM_P):""},
  faltam(d,c){const it=rmItem(d);return it?[...(it.cu?cuFaltam(d,RM_P):[]),...(!rmIntima(it,d)&&it.def.faltam?it.def.faltam(d,c):[])]:["a central (escolha na lista)"]},
  lista(d,P,q){return rmListaHtml(d,q)},
  picker(d,P){const e=ofiHesc,it=rmItem(d),q=d._mBusca||"",como=it&&(rmIntima(it,d)?CU_COMO:typeof it.como==="function"?it.como(d,P||RM_P):it.como);
    if(it&&!d._mLista)return `<label class="fl">Destino</label><div class="ex-serv"><div class="ex-sv"><label><input type="radio" checked disabled><span><strong>${e(it.n)}</strong> <span class="ex-src">${e(it.p)}</span></span></label><button type="button" class="btn ghost" data-mtroca="1" style="margin-left:auto">Trocar</button></div></div>`+
      (como?`<p class="small"><b>No Projudi:</b> ${e(como)}</p>`:"")+(it.nao?`<p class="small"><b>${it.naoRot||"Não use para:"}</b> ${e(it.nao)}</p>`:"")+(it.cu?cuDica(it.cu,d,P||RM_P):"");
    return `<label class="fl" for="ex_mbusca">Destino<span class="ex-req">obrigatório</span></label><input class="in ex-aobusca" id="ex_mbusca" placeholder="Buscar: alvará, cálculo, liminar, precatória, RPV..." autocomplete="off" value="${e(q).replace(/"/g,"&quot;")}"><div class="ex-serv" id="ex_mlista">${rmListaHtml(d,q)}</div>`}};
EXP_DOCS.push(REMESSA);
// atalhos na lista de atos: documentos com formulário próprio, para quem procura por lá
// "geral" aparece sem busca; com busca, entram as centrais que casam com o que foi digitado
const AO_ATALHOS=[{id:"remessa",geral:1,n:"Remessa a Centrais/CEJUSC",sin:"remessa remeter encaminhar central centrais"},
  ...RM_ITENS.map(x=>({id:"remessa",item:x.k,n:"Remessa: "+x.n,sin:x.p+" "+x.sin}))];

// no menu, a remessa vem logo depois dos atos ordinatórios
{const i=EXP_DOCS.findIndex(x=>x.id==="remessa"),x=EXP_DOCS.splice(i,1)[0],u=EXP_DOCS.findIndex(y=>y.grupo==="Atos ordinatórios");EXP_DOCS.splice(u+1,0,x)}
// no menu, o ato de escolher na lista vem primeiro; custas e texto livre logo depois
{const i=EXP_DOCS.findIndex(x=>x.id==="ato-ordinatorio"),j=EXP_DOCS.findIndex(x=>x.grupo==="Atos ordinatórios");if(i>j&&j>=0)EXP_DOCS.splice(j,0,EXP_DOCS.splice(i,1)[0])}
// todo documento tem um campo de Observação para o que o modelo não traz; quem já o posiciona
// no meio do texto (editais, adjudicação, certidão de crédito) fica como está
EXP_DOCS.forEach(x=>{if(x.livre||x.resolve||x.campos.some(f=>f.k==="obs"))return;
  x.campos.push({k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional: o que mais o documento precisa dizer. Linha em branco começa outro parágrafo."});x.obsFim=1});
/* ---------- editais: custas da publicação e envio ao diário ----------
   Pedido do Franco (17/12/2026): antes de expedir, o servidor vê se há custas. Publicação: Tabela IX, item 16, IV, da Resolução TJGO n. 81/2017.
   Gratuidade, assinatura do juiz e envio por e-mail: Manual Prático de Rotina da Escrivania Cível, seção Edital, pp. 24 a 26. O diário pede o
   comprovante e a decisão que mandou expedir (informado pelo Franco). A pergunta vem sozinha; o resto do formulário abre com a resposta.
   "Ainda não recolheu" troca o edital pela intimação para recolher (cuIntimaDef). Nada disso sai no edital: só na tela e no e-mail. */
const ED_MAIL="dje@tjgo.jus.br";
let ED_D={},ED_P={};
const edCu=x=>({assunto:"a publicação e",re:/publica[çc][ãa]o d[eo]s? edita|custas/i,sub:"Custas da publicação do edital",arq:"Ato ordinatorio - Custas da publicacao do edital",
  de:"da publicação do edital determinada",desc:"da publicação do edital",serv:()=>"Publicação no Diário da Justiça (Tabela IX, item 16, IV, da Resolução TJGO n. 81/2017).",
  guia:"A guia é a de publicação no Diário da Justiça Eletrônico. Pode ser emitida no site do TJGO (https://www.tjgo.jus.br/index.php/processos/emissao-de-guias), no menu Processos > Emissão de Guias.",
  fim:"o edital será expedido e encaminhado para publicação"});
const edMp=P=>{const L=ofiLista((P||{}).ativo).filter(Boolean);return L.length>0&&L.every(n=>/minist[ée]rio p[úu]blico|defensoria p[úu]blica|fazenda p[úu]blica|^munic[íi]pio d|^estado de/i.test(n))};
function edCampos(base){const d=ED_D,i=cuI(d),mov=base.filter(f=>f.k==="mov");
  const C=[{k:"cuCus",r:"Custas da publicação no diário",t:"sel",req:1,op:["Selecione",CU_CUS[3],CU_CUS[2],CU_CUS[1],CU_CUS[4],...(cuJuizado(ED_P)?[CU_CUS[5]]:[]),CU_CUS[6],CU_CUS[7]],d:"confira nos autos se a parte tem gratuidade",meia:i>1&&i!==4&&i!==5&&i!==6}];
  if(!i)return C;
  if(i===1)return[...C,...mov,{k:"cuPed",r:"Quem pediu o edital",t:"sel",op:CU_PED,meia:1},{k:"prazo",r:"Prazo, em dias",t:"num",ph:"5",def:"5",meia:1,d:"5 dias, salvo se a decisão fixou outro",prev:"proj"},...base.filter(f=>f.k==="obs")];
  if(i===2||i===3||i===7)C.push({k:"cuMov",r:{2:"Mov. do comprovante das custas",3:"Mov. em que a gratuidade foi concedida",7:"Mov. da dispensa"}[i],t:"in",ph:"ex.: 12",req:1,meia:1});
  return[...C,...base]}
// e-mail ao diário, no padrão da Secretaria: assunto com barras, "Saudações.", voz no plural, sem nome de parte
function edEnvio(x,d,P,c){const i=cuI(d),v=s=>String(s||"").trim(),m=expMov(d.mov)||"[X]",g=expMov(d.cuMov)||"[X]",it=x.id==="edital-interdicao",ato=it?"Sentença":"Decisão",com=v(c.comarca).replace(/^comarca d[eo]s?\s+/i,"");
  const an=["Edital assinado "+(/ju[íi]za/i.test(v(P.magCargo))?"pela juíza":"pelo juiz"),`${ato} que determinou a expedição do edital (mov. ${m})`];let sem="";
  if(i===2)an.push(`Comprovante de recolhimento das custas da publicação (mov. ${g})`);
  else if(i===3){if(g===m)an[1]=`${ato} que determinou a expedição do edital e concedeu a gratuidade da justiça (mov. ${m})`;else an.push(`Decisão que concedeu a gratuidade da justiça (mov. ${g})`);sem="A parte é beneficiária da gratuidade da justiça, e não há custas a recolher (art. 98, § 1º, III, do CPC)."}
  else if(i===7){if(g!==m)an.push(`Decisão que dispensou as custas (mov. ${g})`);sem="As custas foram dispensadas na decisão."}
  else sem={4:"As despesas do ato são pagas ao final, pelo vencido (art. 91 do CPC).",5:"O processo é do Juizado Especial, sem custas em primeiro grau (art. 54 da Lei n. 9.099/1995).",6:"O processo é da Justiça da Infância e da Juventude, isento de custas (art. 141, § 2º, da Lei n. 8.069/1990)."}[i]||"";
  const tx=["Saudações.",`Solicitamos a publicação, no diário eletrônico, do edital anexo, expedido nos autos n. ${v(P.autos)||"[número]"}${v(P.serventia)?", "+v(P.serventia):""}, Comarca de ${com||"[comarca]"}.`];
  if(it)tx.push("Por se tratar de sentença de interdição, são necessárias 3 (três) publicações, com intervalo de 10 (dez) dias entre elas (art. 755, § 3º, do CPC).");
  if(sem)tx.push(sem);
  tx.push("Anexos:\n"+an.map((a,n)=>`${n+1}. ${a}`+(n===an.length-1?".":";")).join("\n"));
  tx.push("Solicitamos a confirmação do recebimento e a informação da edição e da data de disponibilização, para certidão nos autos.");
  return{para:ED_MAIL,assunto:["PUBLICAÇÃO DE EDITAL",ofiAutosCurto(v(P.autos)),v(P.serventia),com&&"Comarca de "+com].filter(Boolean).join(" | "),texto:tx.join("\n\n"),anexos:an}}
EXP_DOCS.filter(x=>x.grupo==="Editais").forEach(x=>{const b=Object.assign({},x),cu=edCu(x),campos=x.campos,I=d=>cuIntima(d)?cuIntimaDef(cu):b;
  Object.defineProperty(x,"campos",{get:()=>edCampos(campos)});
  Object.assign(x,{quemD:d=>cuIntima(d)?"servidor":"juiz",resolve:I,arqf:d=>I(d).arq,redesenha:k=>k==="cuCus"||k==="cuPed",
    pre(d,P){ED_D=d;ED_P=P||{};if(d.cuCus==null){if(cuInfancia(P))d.cuCus=CU_CUS[6];else if(edMp(P))d.cuCus=CU_CUS[4]}
      if(d._cuDe!==d.cuCus){if(d._cuDe!=null){delete d.cuMov;if(cuIntima({cuCus:d._cuDe})!==cuIntima(d))delete d.prazo}d._cuDe=d.cuCus}
      if(cuIntima(d)&&d.cuPed==null)d.cuPed=CU_PED[x.id==="edital-interdicao"?4:1];if(b.pre)b.pre(d,P)},
    desc:d=>I(d).desc(d,ED_P),
    faltam:(d,c)=>[...cuFaltam(d,ED_P),...(!cuIntima(d)&&b.faltam?b.faltam(d,c):[])],
    nota(d,P){const i=cuI(d),cx=cuTrechos(cu,P),e=ofiHesc;
      return(cx.length&&i<2?`<details class="ex-cutre" open><summary>Trechos da decisão sobre custas e gratuidade (${cx.length})</summary><ul>${cx.map(t=>`<li>${e(t)}</li>`).join("")}</ul></details>`:"")+
        (i===1?`<p class="small"><b>O edital ainda não sai.</b> Gere a intimação para recolher as custas. Juntado o comprovante, volte aqui e marque "Já recolheu".</p>`:!i?`<p class="small">Responda para abrir o edital. Sem gratuidade, o diário só publica com o comprovante das custas.</p>`:"")},
    envio:(d,P,c)=>cuI(d)>1?edEnvio(x,d,P,c):null})});
/* ---------- certidões: um item só no menu ("escolher na lista") ----------
   A fase sai da classe do processo, com troca à mão (d.cFase, d._faseManual), e filtra as certidões que servem nela.
   Os modelos são os mesmos de antes: saem de EXP_DOCS e viram opções, no esquema da remessa e dos mandados (def.resolve).
   fs: fases em que a certidão aparece; p: para que serve; nao: com o que não confundir (só na tela); desc: descrição da movimentação. */
const CT_FASES=[["C","Conhecimento"],["S","Cumprimento de sentença"],["E","Execução"],["T","Todas"]];
const CT_ITENS=[
 {k:"cert-transito",fs:"CSE",n:"Trânsito em julgado",p:"certificar a data em que não cabe mais recurso, com o prazo contado aqui mesmo",
  nao:"processo com recurso, embargos ou prazo ainda correndo. Se houve embargos de declaração, conte da intimação da decisão que os julgou.",
  desc:d=>"Trânsito em julgado"+(MC_DT(d.dtTrans)?" em "+MC_DT(d.dtTrans):"")+(expMov(d.mov)?", "+(d.trAto==="Acórdão"?"do acórdão":"da "+(d.trAto||"Sentença").toLowerCase())+" de mov. "+expMov(d.mov):"")},
 {k:"cert-517",fs:"S",n:"Teor da decisão, para protesto",p:"levar a protesto a decisão transitada em julgado que não foi paga (art. 517 do CPC)",
  nao:"averbação em imóvel ou veículo. Para isso, use a de admissão da execução.",
  desc:d=>"Certidão do teor da decisão"+(expMov(d.mov)?" de mov. "+expMov(d.mov):"")+", para protesto (art. 517 do CPC)"},
 {k:"cert-828",fs:"E",n:"Admissão da execução",p:"averbar a execução no registro de imóveis, de veículos ou de outros bens (art. 828 do CPC)",
  nao:"protesto de decisão. Para isso, use a do teor da decisão.",
  desc:()=>"Certidão de admissão da execução, para averbação (art. 828 do CPC)"},
 {k:"cert-credito",fs:"SE",n:"Certidão de crédito",p:"entregar à parte credora a prova do crédito não satisfeito, como nas execuções do Juizado sem bens penhoráveis",
  nao:"custas e despesas devidas ao Estado, que têm a Certidão de Crédito Judicial do TJGO (Decreto Judiciário n. 5.318/2025). Para protesto, o CPC prevê a do teor da decisão.",
  desc:d=>"Certidão de crédito"+(String(d.valor||"").trim()?" de "+String(d.valor).trim():"")+(expMov(d.movCalc)?", conforme cálculo de mov. "+expMov(d.movCalc):"")},
 {k:"cert-uhd",fs:"CSE",n:"Honorários dativos (UHD)",p:"o advogado ou a advogada dativa pedir ao Estado o pagamento dos honorários",
  nao:"honorários de sucumbência ou de perito. Antes de expedir, veja se já não há outra certidão nos autos.",
  desc:d=>"Certidão de honorários dativos"+(String(d.uhd||"").trim()?", "+String(d.uhd).trim()+" UHD":"")+(String(d.advNome||"").trim()?", "+String(d.advNome).trim():"")},
 {k:"cert-narrativa",fs:"CSE",n:"Certidão narrativa",p:"contar o andamento do processo, a pedido da parte",
  desc:d=>"Certidão narrativa"+(String(d.situacao||"").trim()?": "+String(d.situacao).trim().replace(/\.$/,""):"")},
 {k:"cert-generica",fs:"CSE",n:"Certidão genérica",p:"texto livre, para o que não tem modelo",
  desc:d=>"Certidão"+(String(d.sub||"").trim()?": "+String(d.sub).trim():"")}];
CT_ITENS.forEach(x=>{const i=EXP_DOCS.findIndex(y=>y.id===x.k);x.def=EXP_DOCS.splice(i,1)[0];
  if(x.k==="cert-517")x.def.campos.forEach(f=>{if(f.k==="exeqNome"||f.k==="execNome")f.lista=1})}); // sugere as partes do processo
// "Embargos à Execução" e afins são ação de conhecimento; sem classe, mostra todas
function ctFaseClasse(classe){const c=expNorm(classe);if(!c)return"T";if(/^embargos/.test(c))return"C";
  return/^cumprimento|execucao de titulo judicial/.test(c)?"S":/execu/.test(c)?"E":"C"}
function ctFase(d,P){return d._faseManual&&d.cFase?d.cFase:ctFaseClasse((P||{}).classe)}
const ctTem=(x,f)=>f==="T"||x.fs.includes(f);
function ctItem(d,P){const f=ctFase(d||{},P);return CT_ITENS.find(x=>x.k===(d||{}).mItem&&ctTem(x,f))||null}
const ctAtual=d=>ctItem(d,CT_CUR.P);
const CERTIDAO={id:"certidao",grupo:"Certidões",nome:"Certidão · escolher na lista",titulo:"Certidão",quem:"servidor",
  get campos(){const it=ctAtual(CT_CUR.d);return[{k:"_mand",t:"mand",r:"Certidão"},...(it?it.def.campos:[])]},
  pre(d,P){CT_CUR={d,P};const it=ctAtual(d);if(it&&it.def.pre)it.def.pre(d,P)},blocos(){return[]},
  resolve(d,P){const it=ctItem(d,P);if(!it)throw new Error("escolha a certidão na lista");return it.def},
  arqf(d){const it=ctAtual(d);if(!it)return"Certidao";const a=String(d.sub||"").trim();
    return it.def.arq+(it.def.livre&&a?" - "+ofiSemAcento(a).replace(/[\\\/:*?"<>|]/g,"-").slice(0,60):"")},
  desc(d){const it=ctAtual(d);return it?expDesc80(it.desc(d).replace(/\s*\n\s*/g," "),1).replace(/(\s(d[aeo]s?|[aeo]s?|em|n[ao]s?|para|com|por|mov\.|arq\.))+$/i,""):""},
  redesenha(k){return k==="atu"||k==="trComo"},
  faltam(d){const it=ctAtual(d);return it?(it.def.faltam?it.def.faltam(d):[]):["a certidão (escolha na lista)"]},
  picker(d,P){const e=ofiHesc,f=ctFase(d,P),it=ctItem(d,P);
    const fase=`<p class="fl">Fase do processo <span class="ex-src">${d._faseManual?"escolhida à mão":String(P.classe||"").trim()?"pela classe; troque se for outra":"escolha para filtrar a lista"}</span></p>`+
      `<div class="ex-modo ex-fases" role="group" aria-label="Fase do processo">${CT_FASES.map(([k,n])=>`<button type="button" data-cfase="${k}" aria-pressed="${k===f}">${e(n)}</button>`).join("")}</div>`;
    if(it&&!d._mLista)return fase+`<p class="fl">Certidão</p><div class="ex-serv"><div class="ex-sv"><label><input type="radio" checked disabled><span><strong>${e(it.n)}</strong></span></label><button type="button" class="btn ghost" data-mtroca="1" style="margin-left:auto">Trocar</button></div></div>`+
      `<p class="small"><b>Serve para:</b> ${e(it.p)}.</p>`+(it.nao?`<p class="small"><b>Não use para:</b> ${e(it.nao)}</p>`:"");
    return fase+`<p class="fl">Certidão<span class="ex-req">obrigatório</span></p><div class="ex-serv ex-certs">${CT_ITENS.filter(x=>ctTem(x,f)).map(x=>
      `<div class="ex-sv"><label><input type="radio" name="ex_mitem" data-mitem="${x.k}"${d.mItem===x.k?" checked":""}><span><b>${e(x.n)}</b><span class="ex-src">${e(x.p)}</span></span></label></div>`).join("")}</div>`}};
// no menu, as certidões ficam onde estavam: depois dos alvarás
{const u=EXP_DOCS.map(x=>x.grupo).lastIndexOf("Alvará");EXP_DOCS.splice(u+1,0,CERTIDAO)}
/* ---------- mandados ao cartório: um item só, no esquema das certidões (def.resolve) ----------
   Mandado ao Registro Civil ou ao Registro de Imóveis, para averbar ou registrar o que foi decidido. Assina o juiz.
   Requisitos: Lei 6.015/1973 (arts. 92, 93, 97, 109, 225, 226, 248 e 250), arts. 9º e 10 do Código Civil, arts. 98, § 1º, IX,
   755, § 3º, e 1.012, § 1º, VI, do CPC. Na tela, também o Código de Normas do Foro Extrajudicial de Goiás.
   g: cartório; n: nome; p: para que serve; at: atenção (só na tela); cl: classes em que é sugerido; pede: o que o cartório costuma exigir. */
const MC_ESC="Selecione",MC_T=(d,k)=>String(d[k]||"").trim(),MC_S=(d,k)=>MC_T(d,k)===MC_ESC?"":MC_T(d,k);
const MC_DT=v=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(String(v||"").trim());return m?m[3]+"/"+m[2]+"/"+m[1]:""};
const MC_L=L=>L.filter(x=>Array.isArray(x[1])?x[1].length:String(x[1]||"").trim());
const MC_REG=(o)=>[
  {k:"matric",r:"Matrícula do registro de "+o,t:"in",ph:"32 números, na certidão atual",d:"ou livro, folha e termo, abaixo"},
  {k:"lft",r:"Livro, folha e termo",t:"in",ph:"ex.: livro B-12, folha 34, termo 567",d:"se a certidão for antiga"}];
const MC_REGF=(d,o)=>MC_T(d,"matric")||MC_T(d,"lft")?[]:["a matrícula do registro de "+o+", ou livro, folha e termo"];
const MC_REGQ=d=>MC_L([["Matrícula",d.matric,1],["Livro, folha e termo",d.lft,1]]);
const MC_NOMES=["Os dois continuam com o nome que usam hoje","Um volta a usar o nome de solteiro","Os dois voltam a usar o nome de solteiro"];
const MC_PAT=["Incluir o pai ou a mãe","Excluir o pai ou a mãe","Excluir um e incluir outro"];
const MC_CANC=["Penhora","Arresto","Sequestro","Averbação da execução (art. 828 do CPC)","Indisponibilidade","Hipoteca","Outra restrição"];
const MC_ITENS=[
 {k:"divorcio",g:"Registro Civil",n:"Averbação de divórcio",cl:/divorcio|separacao/,arq:"Mandado de averbacao de divorcio",tit:"Mandado de averbação",sub:"Divórcio",
  p:"averbar o divórcio no registro de casamento",
  at:"vai ao cartório em que o casamento foi registrado. É ele que comunica o divórcio aos cartórios de nascimento.",
  c:()=>[{k:"conj1",r:"Cônjuge",t:"in",lista:1,req:1,meia:1},{k:"conj2",r:"Outro cônjuge",t:"in",lista:1,req:1,meia:1},...MC_REG("casamento"),
   {k:"nomes",r:"Nome depois do divórcio",t:"sel",op:[MC_ESC,...MC_NOMES],req:1},
   {k:"nomeNovo",r:"Como fica o nome",t:"in",ph:"ex.: Maria Silva Souza volta a se chamar Maria Silva",off:d=>!/volta/.test(d.nomes||"")}],
  pre(d,P){const A=ofiLista(P.ativo).filter(Boolean),B=ofiLista(P.passivo).filter(Boolean);if(d.conj1==null&&A[0])d.conj1=A[0];if(d.conj2==null&&(B[0]||A[1]))d.conj2=B[0]||A[1]},
  falta:d=>[...MC_REGF(d,"casamento"),...(MC_S(d,"nomes")?[]:["como ficam os nomes depois do divórcio"]),...(/volta/.test(d.nomes||"")&&!MC_T(d,"nomeNovo")?["como fica o nome"]:[])],
  ato:"a averbação do divórcio no registro de casamento indicado abaixo",
  corpo(d){const B=[{t:"secao",texto:"Registro de casamento"},{t:"quadro",linhas:[["Cônjuges",[d.conj1,d.conj2].filter(Boolean),1],...MC_REGQ(d)]},
    {t:"secao",texto:"Nome depois do divórcio"}];
   B.push({t:"par",texto:/volta/.test(d.nomes||"")?expPonto(d.nomeNovo||"[como fica o nome]"):"Os dois cônjuges continuam com o nome que usam atualmente."});return B},
  base:"art. 10, I, do Código Civil e art. 97 da Lei n. 6.015/1973",desc:()=>"Mandado de averbação de divórcio"},
 {k:"interdicao",g:"Registro Civil",n:"Registro de interdição (curatela)",cl:/interdicao|curatela/,arq:"Mandado de registro de interdicao",tit:"Mandado de registro",sub:"Interdição",imediato:1,
  p:"registrar a sentença que decretou a interdição e nomeou curador",
  at:"vai ao Registro Civil da sede da comarca em que mora a pessoa curatelada (1ª circunscrição, se houver mais de um), no Livro E. O termo de compromisso só é assinado depois do registro. Não precisa esperar o trânsito em julgado.",
  c:()=>[{k:"curNome",r:"Pessoa curatelada",t:"in",lista:1,req:1,meia:1},{k:"curCpf",r:"CPF da pessoa curatelada",t:"in",meia:1},
   {k:"curNasc",r:"Data de nascimento",t:"data",meia:1},{k:"curCiv",r:"Estado civil e nome do cônjuge",t:"in",ph:"ex.: casado com Fulana de Tal",meia:1},
   {k:"curProf",r:"Profissão",t:"in",meia:1},{k:"curNat",r:"Naturalidade",t:"in",ph:"cidade e UF",meia:1},
   {k:"curEnd",r:"Endereço da pessoa curatelada",t:"in"},
   {k:"curReg",r:"Registro de nascimento ou de casamento",t:"in",ph:"cartório, data e matrícula"},
   {k:"curInt",r:"Lugar em que está internada ou acolhida",t:"in",ph:"só se for o caso"},
   {k:"cdNome",r:"Quem foi nomeado para a curatela",t:"in",lista:1,req:1,meia:1},{k:"cdCpf",r:"CPF de quem foi nomeado",t:"in",meia:1},
   {k:"cdCiv",r:"Estado civil de quem foi nomeado",t:"in",meia:1},{k:"cdProf",r:"Profissão de quem foi nomeado",t:"in",meia:1},{k:"cdEnd",r:"Endereço de quem foi nomeado",t:"in"},
   {k:"reqNome",r:"Quem pediu a interdição",t:"in",lista:1,req:1,meia:1},{k:"causa",r:"Causa da interdição",t:"in",ph:"como está na sentença",req:1,meia:1},
   {k:"limites",r:"Limites da curatela",t:"ta",lin:90,req:1,ph:"copie da sentença os limites que o juiz fixou"}],
  pre(d,P){const A=ofiLista(P.ativo).filter(Boolean),B=ofiLista(P.passivo).filter(Boolean),E=P.ends||{};
   if(d.curNome==null&&B[0]){d.curNome=B[0];const e=E[B[0]]||{};if(e.cpf&&d.curCpf==null)d.curCpf=e.cpf;if(e.end&&d.curEnd==null)d.curEnd=e.end}if(d.reqNome==null&&A[0])d.reqNome=A[0]},
  pede:[["curNasc","data de nascimento"],["curCiv","estado civil"],["curProf","profissão"],["curNat","naturalidade"],["curEnd","endereço da pessoa curatelada"],["curReg","registro de nascimento ou de casamento"],["cdCiv","estado civil de quem foi nomeado"],["cdProf","profissão de quem foi nomeado"],["cdEnd","endereço de quem foi nomeado"]],
  ato:"o registro, no Livro E, da sentença que decretou a interdição da pessoa indicada abaixo",
  corpo:d=>[{t:"secao",texto:"Pessoa curatelada"},{t:"quadro",linhas:MC_L([["Nome",d.curNome,1],["CPF",d.curCpf],["Nascimento",MC_DT(d.curNasc)],["Estado civil",d.curCiv],["Profissão",d.curProf],["Naturalidade",d.curNat],["Domicílio e residência",d.curEnd],["Registro anterior",d.curReg],["Internação ou acolhimento",d.curInt]])},
   {t:"secao",texto:"Curatela"},{t:"quadro",linhas:MC_L([["Pessoa nomeada",d.cdNome,1],["CPF",d.cdCpf],["Estado civil",d.cdCiv],["Profissão",d.cdProf],["Domicílio e residência",d.cdEnd],["Requerente",d.reqNome],["Causa",d.causa]])},
   {t:"secao",texto:"Limites da curatela"},...expParas(d.limites||"[limites fixados na sentença]").map(x=>({t:"par",texto:expPonto(x)}))],
  base:"art. 9º, III, do Código Civil, art. 92 da Lei n. 6.015/1973 e art. 755, § 3º, do Código de Processo Civil (CPC)",
  fim:"Feito o registro, o cartório deve comunicá-lo a este juízo, para a assinatura do termo de compromisso pela pessoa nomeada (art. 93, parágrafo único, da Lei n. 6.015/1973).",
  desc:()=>"Mandado de registro de interdição"},
 {k:"filiacao",g:"Registro Civil",n:"Averbação de paternidade ou maternidade",cl:/paternidade|maternidade|filiacao/,arq:"Mandado de averbacao de filiacao",tit:"Mandado de averbação",sub:"Filiação",
  p:"incluir ou excluir o pai ou a mãe no registro de nascimento",
  at:"vai ao cartório em que o nascimento foi registrado.",
  c:d=>[{k:"filNome",r:"Nome atual do filho ou da filha",t:"in",lista:1,req:1},...MC_REG("nascimento"),{k:"patTipo",r:"O que a sentença mandou fazer",t:"sel",op:[MC_ESC,...MC_PAT],req:1},
   {k:"patSai",r:"Quem sai do registro",t:"in",ph:"nome, e dizer se os avós também saem",off:x=>!/xcluir/.test(x.patTipo||"")},
   {k:"patEntra",r:"Quem entra no registro",t:"in",ph:"nome, CPF e naturalidade",off:x=>!/ncluir/.test(x.patTipo||"")},
   {k:"patAvos",r:"Avós que entram no registro",t:"in",ph:"nome dos pais de quem entra",off:x=>!/ncluir/.test(x.patTipo||"")},
   {k:"filNovo",r:"Nome que o filho ou a filha passa a usar",t:"in",ph:"em branco, o nome não muda"}],
  falta:d=>{const t=MC_S(d,"patTipo");return[...MC_REGF(d,"nascimento"),...(t?[]:["o que a sentença mandou fazer"]),...(/xcluir/.test(t)&&!MC_T(d,"patSai")?["quem sai do registro"]:[]),...(/ncluir/.test(t)&&!MC_T(d,"patEntra")?["quem entra no registro"]:[])]},
  pede:[["patAvos","nome dos avós",d=>/ncluir/.test(d.patTipo||"")]],
  ato:"a averbação da filiação no registro de nascimento indicado abaixo",
  corpo(d){const t=MC_S(d,"patTipo");return[{t:"secao",texto:"Registro de nascimento"},{t:"quadro",linhas:[["Nome no registro",d.filNome,1],...MC_REGQ(d)]},
   {t:"secao",texto:"O que muda no registro"},{t:"quadro",linhas:MC_L([["Sai do registro",/xcluir/.test(t)?d.patSai:""],["Entra no registro",/ncluir/.test(t)?d.patEntra:""],["Avós que entram",/ncluir/.test(t)?d.patAvos:""],["Nome que passa a usar",MC_T(d,"filNovo")||"Sem alteração",1]])}]},
  base:"art. 97 da Lei n. 6.015/1973",desc:()=>"Mandado de averbação de filiação"},
 {k:"retificacao",g:"Registro Civil",n:"Retificação de registro",cl:/retificacao|restauracao|suprimento|registro civil/,arq:"Mandado de retificacao de registro",tit:"Mandado de retificação",sub:"Registro civil",
  p:"corrigir nascimento, casamento ou óbito, quando a correção foi decidida em juízo",
  at:"o mandado precisa dizer exatamente o que muda e em que sentido, e mencionar o trânsito em julgado. Se o cartório for de outra comarca, o juiz de lá precisa pôr o \"cumpra-se\" (art. 109, §§ 4º e 5º, da Lei n. 6.015/1973).",
  c:()=>[{k:"retTipo",r:"Registro a corrigir",t:"sel",op:[MC_ESC,"Nascimento","Casamento","Óbito"],req:1,meia:1},{k:"retNome",r:"Pessoa registrada",t:"in",lista:1,req:1,meia:1},...MC_REG("nascimento, casamento ou óbito"),
   {k:"retDe",r:"Onde está escrito",t:"ta",lin:60,req:1,ph:"copie do registro o trecho errado"},{k:"retPara",r:"Passa a constar",t:"ta",lin:60,req:1,ph:"copie da sentença o texto certo"}],
  falta:d=>[...(MC_S(d,"retTipo")?[]:["o registro a corrigir"]),...MC_REGF(d,"nascimento, casamento ou óbito")],
  ato:d=>`a retificação do registro de ${(MC_S(d,"retTipo")||"[nascimento, casamento ou óbito]").toLowerCase()} indicado abaixo`,
  corpo:d=>[{t:"secao",texto:"Registro a corrigir"},{t:"quadro",linhas:[["Pessoa registrada",d.retNome,1],["Registro",MC_S(d,"retTipo")],...MC_REGQ(d)]},
   {t:"secao",texto:"Correção"},{t:"quadro",linhas:[["Onde está escrito",d.retDe],["Passa a constar",d.retPara,1]]}],
  base:"art. 109, § 4º, da Lei n. 6.015/1973",desc:()=>"Mandado de retificação"},
 {k:"usucapiao",g:"Registro de Imóveis",n:"Registro de usucapião",cl:/usucapiao/,arq:"Mandado de registro de usucapiao",tit:"Mandado de registro",sub:"Usucapião",imovel:1,
  p:"registrar a sentença que declarou a propriedade por usucapião",
  at:"o próprio mandado tem que trazer os dados da matrícula: imóvel descrito por inteiro e qualificação completa de quem adquiriu. Imóvel rural pede memorial assinado por profissional, com ART e coordenadas (arts. 176, 225, § 3º, e 226 da Lei n. 6.015/1973).",
  c:()=>[{k:"usuQuem",r:"Quem adquiriu, com a qualificação",t:"ta",lin:80,req:1,ph:"nome, nacionalidade, estado civil e regime de bens, profissão, CPF, RG e endereço; o mesmo do cônjuge"},
   {k:"usuImo",r:"Descrição do imóvel",t:"ta",lin:110,req:1,ph:"copie do memorial: área, medidas, limites, confrontações e localização; urbano: rua, número e inscrição municipal; rural: nome e código no CCIR"},
   {k:"usuAnt",r:"Matrícula ou transcrição anterior",t:"in",ph:"em branco, sai que não foi informada",meia:1},{k:"usuMem",r:"Memorial e planta",t:"in",ph:"ex.: mov. 1, arqs. 5 e 6",meia:1}],
  pede:[["usuMem","onde estão o memorial e a planta"]],
  ato:"o registro da sentença que declarou a aquisição, por usucapião, do imóvel descrito abaixo",
  corpo:d=>[{t:"secao",texto:"Quem adquiriu"},...expParas(d.usuQuem||"[qualificação]").map(x=>({t:"par",texto:expPonto(x)})),
   {t:"secao",texto:"Imóvel"},...expParas(d.usuImo||"[descrição]").map(x=>({t:"par",texto:expPonto(x)})),
   {t:"quadro",linhas:MC_L([["Registro anterior",MC_T(d,"usuAnt")||"Não informado nos autos"],["Memorial e planta",MC_T(d,"usuMem")?expRef(d.usuMem):""]])}],
  base:"arts. 167, I, 28, e 226 da Lei n. 6.015/1973",desc:()=>"Mandado de registro de usucapião"},
 {k:"cancelamento",g:"Registro de Imóveis",n:"Cancelamento de penhora ou outra restrição",cl:/execucao|cumprimento|embargos de terceiro/,arq:"Mandado de cancelamento de restricao",tit:"Mandado de cancelamento",sub:"Restrição em imóvel",imovel:1,interl:1,
  p:"dar baixa na matrícula do imóvel",
  at:"se a restrição foi lançada pela CNIB, a baixa é feita na própria CNIB, sem mandado.",
  c:()=>[{k:"cnTipo",r:"O que será cancelado",t:"sel",op:[MC_ESC,...MC_CANC],req:1,meia:1},{k:"cnOutra",r:"Qual restrição",t:"in",off:d=>!/^Outra/.test(d.cnTipo||""),meia:1},
   {k:"cnMat",r:"Matrícula do imóvel",t:"in",ph:"ex.: 12.345",req:1,meia:1},{k:"cnAto",r:"Registro ou averbação a cancelar",t:"in",ph:"ex.: R-4 ou AV-7",meia:1},
   {k:"cnDono",r:"Proprietário na matrícula",t:"in",lista:1},
   {k:"cnExt",r:"Extensão",t:"sel",op:["Cancelamento total","Cancelamento parcial"],meia:1},{k:"cnPar",r:"O que continua valendo",t:"in",off:d=>!/parcial/.test(d.cnExt||""),meia:1}],
  falta:d=>[...(MC_S(d,"cnTipo")?[]:["o que será cancelado"]),...(/^Outra/.test(d.cnTipo||"")&&!MC_T(d,"cnOutra")?["qual restrição"]:[]),...(/parcial/.test(d.cnExt||"")&&!MC_T(d,"cnPar")?["o que continua valendo"]:[])],
  pede:[["cnAto","número do registro ou da averbação a cancelar"]],
  ato:"o cancelamento, na matrícula indicada abaixo, da restrição lançada por ordem deste juízo",
  corpo:d=>[{t:"secao",texto:"Restrição a cancelar"},{t:"quadro",linhas:MC_L([["Matrícula do imóvel",d.cnMat,1],["Restrição",/^Outra/.test(d.cnTipo||"")?d.cnOutra:MC_S(d,"cnTipo"),1],["Registro ou averbação",d.cnAto],["Proprietário",d.cnDono],["Extensão",/parcial/.test(d.cnExt||"")?"Parcial. Continua valendo: "+MC_T(d,"cnPar"):"Total"]])}],
  base:"arts. 248 e 250, I, da Lei n. 6.015/1973",desc:d=>{const t=/^Outra/.test(d.cnTipo||"")?"restrição":MC_S(d,"cnTipo").replace(/\s*\(.*$/,"").toLowerCase()||"restrição";return"Mandado de cancelamento de "+t+(MC_T(d,"cnMat")?", matrícula "+MC_T(d,"cnMat"):"")}}];
const MC_GRAT=["Sim, o ato é gratuito","Não, a parte paga os emolumentos"];
const mcItem=d=>MC_ITENS.find(x=>x.k===(d||{}).mItem)||null;
const mcInterl=(x,d)=>!!x.interl&&/^Decis/.test(d.atoTipo||"");
function mcPede(d){const x=mcItem(d);if(!x)return"";const L=(x.pede||[]).filter(([k,,se])=>(!se||se(d))&&!MC_T(d,k)).map(y=>y[1]);
  return L.length?"O cartório costuma pedir e está em branco: "+L.join("; ")+". O mandado sai assim mesmo.":""}
function mcCampos(d){const x=mcItem(d),L=[{k:"_mand",t:"mand",r:"Mandado"}];if(!x)return L;
  const im=x.imovel;
  if(x.interl)L.push({k:"atoTipo",r:"O que mandou cancelar",t:"sel",op:["Sentença","Decisão interlocutória"]});
  L.push({k:"mov",r:x.interl?"Mov. da sentença ou da decisão":"Mov. da sentença",t:"in",ph:"ex.: 60",req:1,meia:1},{k:"dtSent",r:x.interl?"Data da sentença ou da decisão":"Data da sentença",t:"data",req:1,meia:1});
  if(x.k==="divorcio")L.push({k:"imed",r:"O juiz mandou averbar sem esperar o trânsito em julgado",t:"chk"});
  L.push({k:"dtTrans",r:x.interl?"Data do trânsito em julgado ou do fim do prazo de recurso":"Data do trânsito em julgado",t:"data",d:x.imediato?"opcional":"",req:x.imediato||x.k==="divorcio"?0:1,calc:{m:"transito"},meia:1},
    {k:"movTrans",r:"Mov. da certidão do trânsito",t:"in",ph:"ex.: 66",meia:1});
  L.push({k:"cart",r:"Cartório",t:"in",req:1,ph:im?"ex.: Registro de Imóveis de Hidrolândia/GO":"ex.: Registro Civil das Pessoas Naturais de Hidrolândia/GO"});
  L.push(...x.c(d));
  L.push({k:"grat",r:"A parte tem gratuidade da justiça?",t:"sel",op:[MC_ESC,...MC_GRAT],req:1},
    {k:"obs",r:"Observação",t:"ta",lin:64,ph:"opcional: o que mais a sentença mandou",av:mcPede},
    assCampo("Há cartório que só aceita mandado assinado pelo juiz. Confira antes, para o mandado não voltar."));
  return L}
function mcBlocos(x,d,c,P){
  const B=[{t:"quadro",linhas:expQuadro(P)}],dec=mcInterl(x,d),q=dec?"decisão":"sentença",tr=MC_DT(d.dtTrans),mt=expMov(d.movTrans),im=x.k==="divorcio"&&d.imed;
  let sit=tr?(dec?`contra a qual não cabe mais recurso desde ${tr}`:`transitada em julgado em ${tr}`)+(mt?` (mov. ${mt})`:""):"";
  const ato=typeof x.ato==="function"?x.ato(d):x.ato;
  B.push({t:"par",texto:`Em cumprimento à ${q} de ${expRef(d.mov)||"mov. [X]"}, proferida em ${MC_DT(d.dtSent)||"[data]"} por ${P.magNome||"[magistrado]"}${sit?" e "+sit:""}, este mandado determina ${ato}, nos termos ${/^arts/.test(x.base)?"dos":"do"} ${x.base}.`});
  if(!tr&&x.imediato)B.push({t:"par",texto:"A sentença que decreta a interdição produz efeitos desde a publicação, ainda que sujeita a recurso (art. 1.012, § 1º, VI, do CPC)."});
  if(!tr&&im)B.push({t:"par",texto:"A averbação foi determinada independentemente do trânsito em julgado."});
  // o cartório entra como primeira linha do primeiro quadro, para o mandado não ficar cheio de caixas soltas
  const C=x.corpo(d),q1=C[1]&&C[1].t==="quadro"?C[1]:null,lc=["Cartório",d.cart||"",1];
  if(q1)q1.linhas=[lc,...q1.linhas];else C.unshift({t:"quadro",linhas:[lc]});
  B.push(...C);
  if(MC_T(d,"obs")){B.push({t:"secao",texto:"Observação"});expParas(d.obs).forEach(y=>B.push({t:"par",texto:expPonto(y)}))}
  B.push({t:"secao",texto:"Emolumentos e resposta"});
  const g=MC_S(d,"grat"),cpc=/Processo Civil/.test(x.base)?"CPC)":"Código de Processo Civil)";
  B.push({t:"par",texto:/^Sim/.test(g)?`A parte tem a gratuidade da justiça, que alcança os emolumentos deste ato (art. 98, § 1º, IX, do ${cpc}.`:"Os emolumentos são pagos pela parte interessada, diretamente ao cartório."});
  if(x.fim)B.push({t:"par",texto:x.fim});
  B.push({t:"par",texto:`${x.fim?"A comunicação":"Cumprido o mandado, o comprovante"} deve ser ${x.fim?"enviada":"enviado"} a este juízo${c.email?" pelo e-mail "+c.email+" ou":""} por Malote Digital, com o número dos autos.`});
  return expFecho(B)}
const MC_DEF=x=>x._def||(x._def={id:"mandado-cartorio",arq:x.arq,grupo:"Mandados",nome:"Mandado · "+x.n,titulo:x.tit,sub:x.sub,quem:"juiz",d100:1,campos:[],blocos:(d,c,P)=>mcBlocos(x,d,c,P),assin:(d,c,P)=>[{t:"assin",pessoas:[assPessoa(d,c,P)||expAssin("juiz",c,P).pessoas[0]]}]});
const MANDCART={id:"mandado-cartorio",grupo:"Mandados",nome:"Mandado ao cartório · escolher na lista",titulo:"Mandado",quem:"juiz",
  quemD:assQuem,get campos(){return mcCampos(MC_CUR)},
  pre(d,P){MC_CUR=d;const x=mcItem(d);if(x&&x.pre)x.pre(d,P)},blocos(){return[]},
  resolve(d){const x=mcItem(d);if(!x)throw new Error("escolha o mandado na lista");return MC_DEF(x)},
  arqf(d){const x=mcItem(d);return x?x.arq:"Mandado"},
  desc(d){const x=mcItem(d);return x?expDesc80(x.desc(d)+(x.imovel?"":" ao Registro Civil")+(expMov(d.mov)?` (mov. ${expMov(d.mov)})`:""),1):""},
  faltam(d){const x=mcItem(d);if(!x)return["o mandado (escolha na lista)"];
    return[...(x.falta?x.falta(d):[]),...(x.k==="divorcio"&&!d.imed&&!MC_T(d,"dtTrans")?["data do trânsito em julgado"]:[]),...(MC_S(d,"grat")?[]:["se a parte tem gratuidade da justiça"]),...assFalta(d)]},
  picker(d,P){const e=ofiHesc,x=mcItem(d),cl=expNorm((P||{}).classe);
    if(x&&!d._mLista)return `<p class="fl">Mandado ao cartório</p><div class="ex-serv"><div class="ex-sv"><label><input type="radio" checked disabled><span><strong>${e(x.n)}</strong></span></label><button type="button" class="btn ghost" data-mtroca="1" style="margin-left:auto">Trocar</button></div></div>`+
      `<p class="small"><b>Serve para:</b> ${e(x.p)}.</p><p class="small"><b>Atenção:</b> ${e(x.at)}</p>`;
    return ["Registro Civil","Registro de Imóveis"].map(g=>`<p class="fl">${g}${g==="Registro Civil"?'<span class="ex-req">escolha um mandado</span>':""}</p><div class="ex-serv ex-certs">${MC_ITENS.filter(y=>y.g===g).map(y=>
      `<div class="ex-sv"><label><input type="radio" name="ex_mitem" data-mitem="${y.k}"${d.mItem===y.k?" checked":""}><span><b>${e(y.n)}</b>${cl&&y.cl.test(cl)?' <span class="ex-src">· combina com a classe</span>':""}<span class="ex-src">${e(y.p)}</span></span></label></div>`).join("")}</div>`).join("")}};
let MC_CUR={};
EXP_DOCS.push(MANDCART);
function expDoc(id){return EXP_DOCS.find(x=>x.id===id)}
// monta o documento inteiro: cabeçalho, quadro, corpo, data e assinatura
function expSpec(def,c,P,d,data){
  if(def.resolve){const r=def.resolve(d,P);if(!r)throw new Error("escolha o mandado na lista");def=r}
  if(def.sf&&typeof sfSpec==="function")return sfSpec(def,c,P,d,data);
  const cab={comarca:c.comarca,vara:c.vara,end:c.end,contato:c.contato};
  const B=def.blocos(d,c,P).slice();
  if(def.obsFim&&String(d.obs||"").trim()){
    // se o documento já termina numa seção "Observação" (alvará), o texto entra nela
    const sec=B.filter(b=>b.t==="secao").pop();if(!sec||!/^observa/i.test(sec.texto))B.push({t:"secao",texto:"Observação"});
    expParas(d.obs).forEach(x=>B.push({t:"par",texto:expPonto(x)}))}
  B.push({t:"par",texto:expData(c,data||new Date())});
  (def.assin?def.assin(d,c,P):[expAssin(def.quem,c,P)]).forEach(x=>B.push(x));
  // folha que vem depois da assinatura, em página própria (orientações ao perito)
  const dep=def.depois?def.depois(d,c,P):[];if(dep.length)B.push({t:"quebra",ed:1},...dep);
  const tit=def.numera&&d.numero?def.titulo+" n. "+d.numero:def.titulo;
  return {cab,...(dep.length?{alvo:2}:{}),titulo:tit,sub:(def.subf&&def.subf(d))||(def.livre&&String(d.sub||"").trim())||def.sub||"",semData:true,d100:!!def.d100,numeroRef:def.titulo,autos:P.autos,
    meta:{tipo:def.nome.replace(/\s*·\s*/g," - "),serventia:P.serventia,classe:P.classe,mov:d.mov||P.mov},
    cidade:c.cidade,data:autoDataCurta(data||new Date()),blocos:B}}
function expNomeArquivo(def,P,d){
  const a=ofiAutosCurto(P.autos||"");
  const as=def.livre&&String(d.sub||"").trim()?ofiSemAcento(String(d.sub).trim()).replace(/[\\\/:*?"<>|]/g,"-").slice(0,60):"";
  return [(def.arqf&&def.arqf(d))||def.arq||def.titulo,as,def.numera&&d.numero?"n "+String(d.numero).replace("/","-"):"",a].filter(Boolean).join(" - ")+".pdf"}

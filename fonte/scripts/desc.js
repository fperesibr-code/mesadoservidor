/* ---------- descrição e tipo de arquivo ---------- */
const ARQ={30:"Alvará",198:"Alvará de Soltura",48:"Análise de Arquivamento",46:"Análise de Recurso",47:"Análise de Retorno da Turma",199:"Ato Ordinatório",128:"Auto de 1º Leilão Negativo",129:"Auto de 2º Leilão Negativo",153:"Auto de Adjudicação",130:"Auto de Arrematação",305:"Auto de Divisão",19:"Cálculos",31:"Carta de Adjudicação",204:"Carta de Arrematação",2:"Carta de Citação",151:"Carta de Intimação",127:"Carta de Notificação",32:"Carta Precatória",13:"Certidão",28:"CI",10:"Comprovante de Citação",29:"Comprovante de Endereço",11:"Comprovante de Intimação",27:"CPF",40:"Cumprimento",15:"Decisão",45:"Decisão de Pedido de Urgência",38:"Despacho",49:"Despacho de Execução Extrajudicial",35:"Edital",201:"Formal de Partilha",202:"Infojud",41:"Inspeção",5:"Intimação",190:"Intimação Via Diário Eletrônico",33:"Mandado",34:"Nota de Foro",36:"Ofício",1:"Outros",102:"Penhora",16:"Petição",6:"Petição Inicial",8:"Procuração",43:"Projeto de Voto",4:"Provimento",135:"Renajud",150:"Requisição de Pequeno Valor",14:"Sentença",50:"Sentença de Homologação",142:"Termo",24:"Termo Circunstanciado de Ocorrência",9:"Termo de Audiência",122:"Termo de Audiência com Sentença",136:"Termo de Compromisso",137:"Termo de Compromisso de Inventariante",133:"Termo de Curador",131:"Termo de Depósito",132:"Termo de Guarda",138:"Termo de Primeiras Declarações",139:"Termo de Últimas Declarações",7:"Tomada de Termo"};
const FAC=[
["pesq",/\bsiel\b/,"Siel"],["pesq",/\b(sisbajud|bacenjud|bacen|teimosinha)\b/,"Sisbajud"],["pesq",/\brenajud\b/,"Renajud"],["pesq",/\binfojud\b/,"Infojud"],["pesq",/\b(serasajud|serasa)\b/,"Serasajud"],["pesq",/\bcnib\b/,"CNIB"],["pesq",/\binfoseg\b/,"Infoseg"],["pesq",/\bsniper\b/,"Sniper"],["pesq",/\bccs\b/,"CCS"],["pesq",/\b(onr|srei)\b/,"ONR"],["pesq",/\b(pesquisa|busca|consulta) de endereco\b/,"Endereço"],
["doc",/\b(ar|aviso de recebimento)\b/,"AR"],["doc",/\blaudo\b/,"Laudo"],["doc",/\b(estudo social|psicossocial|relatorio social)\b/,"Estudo Psicossocial"],["doc",/\b(comprovante de deposito|deposito judicial)\b/,"Comprovante de Depósito"],["doc",/\bcomprovante de pagamento\b/,"Comprovante de Pagamento"],["doc",/\bcomprovante de endereco\b/,"Comprovante de Endereço"],["doc",/\bcertidao de obito\b/,"Certidão de Óbito"],["doc",/\bcertidao de nascimento\b/,"Certidão de Nascimento"],["doc",/\bcertidao de casamento\b/,"Certidão de Casamento"],["doc",/\bcontracheque\b/,"Contracheque"],["doc",/\bextrato\b/,"Extrato"],["doc",/\be ?mail\b/,"E-mail"],["doc",/\bresposta (do|de|ao) oficio\b/,"Resposta de Ofício"],["doc",/\bguia\b/,"Guia"],
["exp",/\bcarta precatoria\b/,"Carta Precatória"],["exp",/\bformal de partilha\b/,"Formal de Partilha"],["exp",/\bcarta de adjudicacao\b/,"Carta de Adjudicação"],["exp",/\bcarta de arrematacao\b/,"Carta de Arrematação"],["exp",/\bedital\b/,"Edital"],["exp",/\btermo de (curatela|curador)\b/,"Termo de Curador"],["exp",/\btermo de guarda\b/,"Termo de Guarda"],["exp",/\btermo de compromisso de inventariante\b/,"Termo de Compromisso de Inventariante"],["exp",/\btermo de compromisso\b/,"Termo de Compromisso"],["exp",/\btermo de deposito\b/,"Termo de Depósito"],["exp",/\bcarta rogatoria\b/,"Carta Rogatória"],["exp",/\bcarta de sentenca\b/,"Carta de Sentença"],
["mand",/\bcitac\w*|\bcitar\b/,"Citação"],["mand",/\bintimac\w*|\bintimar\b/,"Intimação"],["mand",/\bpenhora\b/,"Penhora"],["mand",/\bavaliac\w*/,"Avaliação"],["mand",/\bbusca e apreensao\b/,"Busca e Apreensão"],["mand",/\bdespejo\b/,"Despejo"],["mand",/\breintegrac\w*/,"Reintegração de Posse"],["mand",/\bimissao\b/,"Imissão na Posse"],["mand",/\baverbac\w*/,"Averbação"],["mand",/\bprisao\b/,"Prisão Civil"],["mand",/\bconstatac\w*/,"Constatação"],["mand",/\bafastamento\b/,"Afastamento do Lar"],["mand",/\bremoc\w*/,"Remoção"],
["org",/\bdetran\b/,"Detran"],["org",/\binss\b/,"INSS"],["org",/\bcaixa\b/,"Caixa"],["org",/\bbanco do brasil\b/,"Banco do Brasil"],["org",/\bbanco\b/,"Banco"],["org",/\b(cri|registro de imoveis)\b/,"CRI"],["org",/\bregistro civil\b/,"Registro Civil"],["org",/\bcartorio\b/,"Cartório"],["org",/\b(empregador|empresa empregadora|rh)\b/,"Empregador"],["org",/\breceita federal\b/,"Receita Federal"],["org",/\b(prefeitura|municipio)\b/,"Município"],["org",/\b(delegacia|policia)\b/,"Delegacia"],["org",/\bconselho tutelar\b/,"Conselho Tutelar"],["org",/\bcreas\b/,"CREAS"],["org",/\bcras\b/,"CRAS"],["org",/\bjunta comercial|juceg\b/,"Junta Comercial"],["org",/\b(tre|justica eleitoral)\b/,"TRE"],["org",/\bipasgo\b/,"Ipasgo"],["org",/\bgoiasprev\b/,"GoiásPrev"],["org",/\bseguradora\b/,"Seguradora"],["org",/\bplano de saude|operadora\b/,"Plano de Saúde"],["org",/\bestado de goias|estado\b/,"Estado de Goiás"],
["parte",/\bautora\b/,"Autora"],["parte",/\bautor\b/,"Autor"],["parte",/\b(reu|reus)\b/,"Réu"],["parte",/\bre\b/,"Ré"],["parte",/\brequerente\b/,"Requerente"],["parte",/\brequerida\b/,"Requerida"],["parte",/\brequerido\b/,"Requerido"],["parte",/\bexequente\b/,"Exequente"],["parte",/\bexecutada\b/,"Executada"],["parte",/\bexecutado\b/,"Executado"],["parte",/\bembargante\b/,"Embargante"],["parte",/\bembargad[oa]\b/,"Embargado"],["parte",/\btestemunhas?\b/,"Testemunha"],["parte",/\bperit[oa]\b/,"Perito"],["parte",/\b(mp|ministerio publico|promotor\w*)\b/,"MP"],["parte",/\bdefensoria\b/,"Defensoria"],["parte",/\binventariante\b/,"Inventariante"],["parte",/\bcurador[a]?\b/,"Curador"],["parte",/\bcredor\b/,"Credor"],["parte",/\bdevedor\b/,"Devedor"],["parte",/\bpartes\b/,"Partes"],
["meio",/\b(whats|whatsapp|zap|wpp)\b/,"WhatsApp"],["meio",/\b(correio|postal|carta)\b/,"Correio"],["meio",/\be ?mail\b/,"E-mail"],["meio",/\bedital\b/,"Edital"],["meio",/\b(oficial|mandado)\b/,"Oficial de Justiça"],["meio",/\b(sistema|projudi|eletronic\w*|domicilio judicial)\b/,"Sistema"],["meio",/\b(telefone|ligacao|ligar)\b/,"Telefone"],["meio",/\b(balcao|presencial)\b/,"Balcão"],["meio",/\b(dje|diario)\b/,"DJE"],
["fin",/\breplica\b/,"Réplica"],["fin",/\bcontrarrazoes\b/,"Contrarrazões"],["fin",/\bcustas\b/,"Custas"],["fin",/\bemend\w*/,"Emenda à Inicial"],["fin",/\b(especificar|especificacao de) provas\b/,"Especificação de Provas"],["fin",/\bsobre o laudo|manifestar sobre laudo\b/,"Manifestação sobre Laudo"],["fin",/\b(informar|indicar|fornecer) (o )?endereco\b/,"Informar Endereço"],["fin",/\b(pagar|pagamento|523)\b/,"Pagamento"],["fin",/\b(impulsionar|prosseguimento|andamento)\b/,"Prosseguimento do Feito"],["fin",/\bcertidao do oficial\b/,"Manifestação sobre Certidão do Oficial"],["fin",/\bacordo\b/,"Acordo"],["fin",/\baudiencia\b/,"Audiência"],["fin",/\balegacoes finais\b/,"Alegações Finais"],["fin",/\bcalculos?\b/,"Cálculos"],
["alv",/\blevantamento|levantar|liberar valores\b/,"Levantamento de Valores"],["alv",/\bvenda\b/,"Venda de Bem"],["alv",/\bviagem\b/,"Viagem"],["alv",/\bautorizac\w*/,"Autorização"],
["cert",/\btransito\b/,"Trânsito em Julgado"],["cert",/\binteiro teor\b/,"Inteiro Teor"],["cert",/\bnarrativa\b/,"Narrativa"],["cert",/\bobjeto e pe\b/,"Objeto e Pé"],["cert",/\b(credito|protesto)\b/,"Crédito para Protesto"],
["conc",/\b(liminar|tutela)\b/,"Liminar"],["conc",/\b(acordo|homolog\w*)\b/,"Homologação de Acordo"],["conc",/\bextinc\w*/,"Extinção"],["conc",/\bembargos de declaracao\b/,"Embargos de Declaração"],["conc",/\bsaneamento\b/,"Saneamento"],["conc",/\bdesistencia\b/,"Desistência"]
];
function facets(q){let s=nrm(q);const f={};for(const[c,re,l]of FAC){if(re.test(s)){(f[c]=f[c]||[]);if(!f[c].includes(l))f[c].push(l)}}
  if(f.parte&&f.parte.includes("Autora"))f.parte=f.parte.filter(x=>x!=="Autor");
  if(f.org&&f.org.includes("Banco do Brasil"))f.org=f.org.filter(x=>x!=="Banco");
  if(f.org&&f.org.some(x=>x==="CRI"||x==="Registro Civil"))f.org=f.org.filter(x=>x!=="Cartório");
  if(f.exp&&f.exp.includes("Termo de Compromisso de Inventariante"))f.exp=f.exp.filter(x=>x!=="Termo de Compromisso");
  f.neg=/\b(nao|negativ\w*|frustrad\w*|sem sucesso|infrutifer\w*)\b/.test(s);f.pos=/\bpositiv\w*|deu certo\b/.test(s);
  return f}
const one=(f,c)=>f[c]?f[c][0]:"",all=(f,c,j=", ")=>f[c]?f[c].slice(0,2).join(j):"";
const par=(f)=>f.parte?" ("+f.parte.slice(0,2).join(" e ")+")":"";
const tail=n=>n.split("->").pop().trim();
function sug(d,q){const f=facets(q),id=d.id;let a="",b="";const P=par(f);
  const mandT=f.mand?f.mand.filter(x=>!(x==="Intimação"&&f.mand.includes("Citação"))).slice(0,2).join(" e "):"";
  switch(id){
  case 339:if(f.pesq){a="Juntada de Pesquisa";b=all(f,"pesq")+(f.neg?" (Negativa)":f.pos?" (Positiva)":"")}
    else if(f.doc&&f.doc[0]==="AR"){a="Juntada de AR";b=(f.neg?"Negativo":"Positivo")+(f.mand?" - "+one(f,"mand"):"")+P}
    else if(f.doc){a="Juntada de "+one(f,"doc");b=one(f,"org")||(f.parte?f.parte.join(" e "):"")}
    else{a="Juntada de Documento";b=one(f,"org")}break;
  case 10573:a="Juntada de Laudo";b=f.doc&&f.doc.includes("Estudo Psicossocial")?"Estudo Psicossocial":"Pericial";break;
  case 90:a="Expedição de Mandado";b=mandT+P;break;
  case 113:a="Expedição de Ofício";b=all(f,"org")+(f.fin?" ("+one(f,"fin")+")":"");break;
  case 27:a="Expedição de Alvará";b=one(f,"alv")+P;break;
  case 786:a="Expedição de Alvará de Soltura";b=P.replace(/[()]/g,"").trim();break;
  case 222:a="Expedição de Certidão";b=one(f,"cert")+P;break;
  case 257:a=f.exp?"Expedição de "+one(f,"exp"):"Expedição de Documento";b=(mandT||one(f,"org"))+P;break;
  case 12129:case 5:case 725:a="Intimação"+(f.meio&&id===12129?" por "+one(f,"meio"):id===725?" pelo DJE":id===5?" pelo Sistema":"");b=(f.parte?f.parte.slice(0,2).join(" e "):"")+(f.fin?" ("+one(f,"fin")+")":"");break;
  case 12126:case 197:a="Citação"+(f.meio&&id===12126?" por "+one(f,"meio"):id===197?" pelo Sistema":"");b=f.parte?f.parte.slice(0,2).join(" e "):"";break;
  case 134:a="Prazo Decorrido";b=(f.parte?f.parte.slice(0,2).join(" e "):"")+(f.fin?" ("+one(f,"fin")+")":"");break;
  case 301:{const s=nrm(q);a="Leilão";b=[/\b(2|segundo)\b/.test(s)?"2º Leilão":/\b(1|primeiro)\b/.test(s)?"1º Leilão":"",f.neg?"Negativo":/\b(designa\w*|marcar|agendar)\b/.test(s)?"Designado":/\bcancel\w*/.test(s)?"Cancelado":/\b(realizado|arremat\w*)\b/.test(s)?"Realizado":""].filter(Boolean).join(" ");break}
  case 345:a="Trânsito em Julgado";b=/acordao/.test(nrm(q))?"Acórdão":"Sentença";break;
  case 830:a="Ato Ordinatório";b=(f.fin?"Intimação para "+one(f,"fin"):"")+P;break;
  case 21:case 44:case 45:a=d.n.replace("Autos ","");b=one(f,"conc");break;
  case 212:case 213:a=d.n;b=all(f,"pesq")||one(f,"mand");break;
  case 152:case 262:case 216:case 399:case 401:case 402:a=d.n;b=all(f,"org");break;
  case 91:case 17:case 18:case 150:case 375:a=d.n;b=mandT+P;break;
  case 393:case 394:a=d.n;b=mandT+P;break;
  case 10254:case 10255:case 10256:case 10257:case 10258:case 10259:a="RPV "+tail(d.n).replace("Enviada ao Tribunal/Ente Devedor","Enviada");b=one(f,"org");break;
  case 10246:case 10247:case 10248:case 10249:case 10250:case 10251:case 10252:a=d.n.startsWith("Precatório")?d.n:"Precatório "+tail(d.n);b=one(f,"org");break;
  default:
    if(d.pt){a=d.n.startsWith("Juntada -> Petição ->")?"Juntada de "+tail(d.n):"Juntada de Petição";b=f.parte?f.parte.slice(0,2).join(" e "):""}
    else{a=tail(d.n).replace(/\s*\(.*?\)\s*/g," ").trim();b=f.parte?f.parte.slice(0,2).join(" e "):(one(f,"org")||mandT||one(f,"pesq"))}
  }
  b=b.trim();if(/^\([^()]*\)$/.test(b))b=b.slice(1,-1);
  let s=a+" -> "+b;if(s.length>80)s=s.slice(0,80).replace(/\s+\S*$/,"");
  return{s,done:!!b,arq:arq(d,f,q)}}
function arq(d,f,q){const id=d.id;
  const M={90:33,113:36,27:30,786:198,222:13,134:13,345:13,830:199,336:19,335:19,337:19,551:19,212:102,10255:150,10254:150,10256:150,208:34,10007:6,10029:8,10030:8,12124:13,12127:13,176:13,12128:13,177:13,60:13,178:13,2:13,91:13,17:13,18:13,150:13,660:13,393:32,394:32,213:13,152:36,262:36,216:13,12125:13,10573:1,12126:2,197:5,12129:5,5:5,725:190};
  let k=M[id];
  if(id===12126){k=f.meio&&f.meio.includes("Edital")?35:f.meio&&f.meio.includes("Oficial de Justiça")?33:2}
  if(id===12129){k=f.meio&&f.meio.includes("Correio")?151:f.meio&&f.meio.includes("Edital")?35:f.meio&&f.meio.includes("Oficial de Justiça")?33:f.meio&&f.meio.includes("DJE")?190:5}
  if(id===257){const e=one(f,"exp");const X={"Carta Precatória":32,"Formal de Partilha":201,"Carta de Adjudicação":31,"Carta de Arrematação":204,"Edital":35,"Termo de Curador":133,"Termo de Guarda":132,"Termo de Compromisso de Inventariante":137,"Termo de Compromisso":136,"Termo de Depósito":131};k=X[e]||142}
  if(id===339){if(f.pesq&&f.pesq.includes("Infojud"))k=202;else if(f.pesq&&f.pesq.includes("Renajud"))k=135;else if(f.doc&&f.doc[0]==="AR")k=f.mand&&f.mand[0]==="Intimação"?11:10;else if(f.doc&&f.doc.includes("Comprovante de Endereço"))k=29;else if(/oficio/.test(nrm(q)))k=36;else k=1}
  if(id===301&&f.neg)k=/\b(2|segundo)\b/.test(nrm(q))?129:128;
  if(!k&&d.pt)k=16;
  return k?{id:k,n:ARQ[k]}:null}

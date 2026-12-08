# Dados da Rede de Pesquisa Patrimonial (CGJT/TST), consultada em 29/11/2026.
# Ficam de fora e-mails e celulares de pessoas nomeadas (LGPD); só canais institucionais.
import json
OJ={ # nome exato no BCB -> e-mails para ofícios judiciais
 'BANCO C6 S.A.':[['oficiosbacen@c6bank.com.br','']],
 'BANCO DO BRASIL S.A.':[['cenopserv.oficioscwb@bb.com.br','ofícios'],['cenopserv.bloq.jud@bb.com.br','bloqueios judiciais']],
 'BANCO DO ESTADO DO RIO GRANDE DO SUL S.A.':[['oficiosjudiciais@banrisul.com.br','']],
 'BANCO BRADESCO S.A.':[['oficiosjudiciais@bradesco.com.br','']],
 'CAIXA ECONOMICA FEDERAL':[['sisbajud@caixa.gov.br','assuntos de Sisbajud'],['bacenjud@caixa.gov.br','']],
 'ITAÚ UNIBANCO S.A.':[['itaujudicial@itau-unibanco.com.br','ofícios'],['atendimento.sisbajud@itau-unibanco.com.br','assuntos de Sisbajud']],
 'MERCADO PAGO INSTITUIÇÃO DE PAGAMENTO LTDA.':[['regulatorio@mercadopago.com.br','']],
 'NU PAGAMENTOS S.A. - INSTITUIÇÃO DE PAGAMENTO':[['jud.ops@nubank.com.br','']],
 'PAYPAL DO BRASIL INSTITUIÇÃO DE PAGAMENTO LTDA.':[['eedoc@paypal.com','']],
 'BANCO SANTANDER (BRASIL) S.A.':[['gerenciaoficios@santander.com.br','ofícios'],['corgreguladores@santander.com.br','']],
 'BANCO SOFISA S.A.':[['institucionalsofisabcb@sofisa.com.br','']],
 'STONE INSTITUIÇÃO DE PAGAMENTO S.A.':[['oficios@stone.com.br','']],
 'COOPERATIVA DE CREDITO VALE DO ITAJAI - VIACREDI':[['juridico@ailos.coop.br','']],
 'COOPERATIVA CENTRAL DE CRÉDITO - AILOS':[['juridico@ailos.coop.br','']],
}
PORTAL={'NU INVESTIMENTOS S.A. - CORRETORA DE TÍTULOS E VALORES MOBILIÁRIOS':'https://www.nubank.com.br/transparencia/praja'}
SICREDI=[['jud_oficios@sicredi.com.br','canal judicial do sistema Sicredi']]
# entradas novas: nome, segmento, cnpj, endereco, emails(list), portal, telefones, nota
NEW=[
 ['APPLE COMPUTER BRASIL LTDA.','Tecnologia','00.623.904/0001-73','Rua Leopoldo Couto de Magalhães Júnior, nº 700, 7º andar, Itaim Bibi, São Paulo/SP, CEP 04542-000',['lawenforcement@apple.com','fiscal@apple.com'],'','',''],
 ['CLARO S.A.','Telefonia','40.432.544/0001-47','Rua Henri Dunant, nº 780, Torre B, 2º andar, Santo Amaro, São Paulo/SP, CEP 04709-110',['oficios.doc@claro.com.br','oficios.juridico@claro.com.br'],'https://vigia.claro.com.br/login.html','(11) 3579-6700, (11) 3579-6810, (11) 2111-2284, (11) 3579-6780',''],
 ['FACEBOOK SERVIÇOS ONLINE DO BRASIL LTDA. (Facebook)','Tecnologia','13.347.016/0001-17','Rua Leopoldo Couto de Magalhães Júnior, 700, 5º andar, Edifício Infinity, Itaim Bibi, São Paulo/SP, CEP 04542-000',['records@fb.com','records@records.facebook.com','taxcompliancebr@fb.com'],'https://www.facebook.com/records/login/','(11) 2392-4012','Representa o Facebook, Inc. (Law Enforcement Response Team). Escritório terceirizado: TozziniFreire Advogados, Av. Paulista, nº 2421, 8º andar, São Paulo/SP, CEP 01311-300.'],
 ['FACEBOOK SERVIÇOS ONLINE DO BRASIL LTDA. (Instagram)','Tecnologia','13.347.016/0001-17','Rua Leopoldo Couto de Magalhães Júnior, 700, 5º andar, Edifício Infinity, Itaim Bibi, São Paulo/SP, CEP 04542-000',['records@fb.com','records@records.whatsapp.com','taxcompliancebr@fb.com'],'https://www.facebook.com/records/login/','(11) 2392-4012','Representa o Instagram (Facebook, Inc., Law Enforcement Response Team). Escritório terceirizado: TozziniFreire Advogados, Av. Paulista, nº 2421, 8º andar, São Paulo/SP, CEP 01311-300.'],
 ['FACEBOOK SERVIÇOS ONLINE DO BRASIL LTDA. (WhatsApp)','Tecnologia','13.347.016/0001-17','Rua Leopoldo Couto de Magalhães Júnior, 700, 5º andar, Edifício Infinity, Itaim Bibi, São Paulo/SP, CEP 04542-000',['records@whatsapp.com','records@records.whatsapp.com'],'http://whatsapp.com/records','','Representa o WhatsApp, Inc. (Law Enforcement Response Team). Escritório terceirizado: TozziniFreire Advogados, Av. Paulista, nº 2421, 8º andar, São Paulo/SP, CEP 01311-300.'],
 ['GOOGLE BRASIL INTERNET LTDA. (Google e Gmail)','Tecnologia','06.990.590/0001-23','Avenida Brigadeiro Faria Lima, nº 3477, 18º andar, Itaim Bibi, São Paulo/SP, CEP 04538-133',['lis-latam@google.com','juridicobrasil@google.com'],'https://lers.google.com/signup_v2/landing','',''],
 ['GOOGLE BRASIL INTERNET LTDA. (YouTube)','Tecnologia','06.990.590/0001-23','Avenida Brigadeiro Faria Lima, nº 3477, 18º andar, Itaim Bibi, São Paulo/SP, CEP 04538-133',['lis-latam@google.com'],'https://lers.google.com','(11) 2395-0135; (11) 3842-5266 (Departamento Jurídico)',''],
 ['MICROSOFT INFORMÁTICA LTDA. (Hotmail, Outlook, Skype, LinkedIn)','Tecnologia','60.316.817/0001-03','Avenida Presidente Juscelino Kubitschek, nº 1909, 16º andar, São Paulo Corporate Towers, Vila Nova, São Paulo/SP, CEP 04543-907',['cadastro@microsoft.com','lelatam@microsoft.com','lerm@skype.net'],'https://leportal.microsoft.com/home','(11) 3054-1020',''],
 ['NET SERVIÇOS DE COMUNICAÇÃO S.A. (Virtua)','Telefonia e internet','00.108.786/0001-65','Rua Verbo Divino, 1356, Chácara Santo Antônio, São Paulo/SP, CEP 04719-002',['oficios.doc@claro.com.br'],'','(11) 2111-2284, (11) 2111-2161, (11) 2111-3073',''],
 ['OI MÓVEL S.A.','Telefonia','05.423.963/0001-11','Setor Comercial Norte, Quadra 03, Bloco A, Edifício Estação Telefônica, térreo, parte 2, Brasília/DF',['qsoi@oi.net.br','pp-acoesrestritasplantao@oi.net.br'],'https://ilc.oiloja.com.br/','0800 031 7053',''],
 ['SPOTIFY BRASIL SERVIÇOS DE MÚSICA LTDA.','Tecnologia','17.687.734/0001-93','Alameda Santos, 2159, andares 7, 16, 17 e 18, conjuntos 71, 72, 161, 162, 171, 172 e 181, Cerqueira César, São Paulo/SP, CEP 01419-100',[],'','(11) 5186-1000, (11) 3509-8200','A fonte indica só o e-mail de um funcionário. Prefira o ofício ao endereço.'],
 ['TIM S.A.','Telefonia','02.421.421/0001-11','Avenida João Cabral de Mello Neto, nº 850, Bloco 001, Sala 1212, Barra da Tijuca, Rio de Janeiro/RJ, CEP 22775-057',['graop_oficios@timbrasil.com.br','graop@timbrasil.com.br'],'https://infoguard.timbrasil.com.br/login.html','(11) 2113-6633, (11) 4251-6633, (11) 4251-6634',''],
 ['TWITTER BRASIL REDE DE INFORMAÇÕES LTDA. (X)','Tecnologia','','Rua Professor Atílio Innocenti, 642 e 668, 9º andar, Vila Nova Conceição, São Paulo/SP, CEP 04538-001',['legalnoticesbr@twitter.com'],'https://legalrequests.twitter.com/forms/landing_disclaimer','(11) 3033-2900','A plataforma passou a se chamar X; confira se o canal continua ativo.'],
 ['UBER B.V.','Tecnologia','','Avenida Brigadeiro Faria Lima, 201, 26º e 27º andares, salas 2601 e 2701, São Paulo/SP, CEP 05426-100',['lert@uber.com'],'https://lert.uber.com/s/terms-and-conditions?language=pt_BR','','Sede: Mr. Treublaan 7, 1097 DP Amsterdam, Países Baixos.'],
 ['VIVO S.A. (Telefônica)','Telefonia','02.449.992/0056-38','Avenida Roque Petroni Junior, nº 1464, 3º andar, Lado A, Morumbi, São Paulo/SP, CEP 04707-000',['ordens.sigilo.br@telefonica.com'],'https://portaljud.vivo.com.br/portaljud/login.jsf','(11) 3548-6103, 0800 770 8486',''],
 ['CCLA MAXI ALFA','Cooperativa de crédito','','',['juridico@maxicredito.coop.br'],'','',''],
 ['FEDERAÇÃO NACIONAL DE SEGUROS GERAIS - FENSEG','Seguros','','',['sjur@cnseg.org.br'],'','',''],
 ['JUNTA COMERCIAL DO ESTADO DO RIO DE JANEIRO - JUCERJA','Junta comercial','','',['centraldeoficios@jucerja.rj.gov.br'],'','',''],
 ['SICREDI (sistema de cooperativas)','Cooperativa de crédito','','',[],'','','Canal judicial único indicado para as cooperativas do sistema Sicredi.'],
]
ONLY_BCB=True  # dados da Rede (TST) agora vivem na planilha

def goias(caminho='ct/goias.csv'):
  """Base de contatos públicos de Goiás (fonte/scripts/contatos/gerar.py)."""
  import csv,os
  if not os.path.exists(caminho): return []
  out=[]
  for r in csv.DictReader(open(caminho,encoding='utf-8')):
    oj=[[e,''] for e in r['emails'].split(' / ') if e]
    out.append([r['cnpj'],r['nome'],r['grupo'],r['endereco'],'','','',
                r['municipio'],r['uf'],'','','',r['portal'],oj,'',
                r['observacao'],r['telefone'],'G'])
  return out
def build(raw):
  out=[]
  if ONLY_BCB:
    return [[o['c'],o['n'],o['s'],o['e'],o['x'],o['b'],o['p'],o['m'],o['u'],o['d'],o['t'],o['em'],o['w'],[],'','','','B'] for o in raw]
  for o in raw:
    oj=OJ.get(o['n'],[])
    if o['em'].endswith('@sicredi.com.br') or 'SICREDI' in o['n'].upper(): oj=SICREDI
    pt=PORTAL.get(o['n'],'')
    out.append([o['c'],o['n'],o['s'],o['e'],o['x'],o['b'],o['p'],o['m'],o['u'],o['d'],o['t'],o['em'],o['w'],oj,pt,'','', 'BT' if (oj or pt) else 'B'])
  miss=set(OJ)-{o['n'] for o in raw}|set(PORTAL)-{o['n'] for o in raw}
  assert not miss,miss
  for n,s,c,e,ems,pt,tel,nota in NEW:
    oj=[[x,''] for x in ems]
    if n.startswith('SICREDI'): oj=SICREDI
    out.append([c,n,s,e,'','','','','','','','','',oj,pt,nota,tel,'T'])
  return out
def mun_goias(A):
  """O cadastro do Banco Central grava o municipio em caixa alta e sem acento
  ("ANAPOLIS"), e a base de Goias grava por extenso ("Anapolis"). Sem acertar
  isso, o mesmo municipio aparece duas vezes no seletor. So mexe em linha de
  Goias escrita toda em caixa alta: grafia ja decente fica como esta."""
  import sys,os
  sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..','scripts','contatos'))
  from comum import chave, municipios_oficiais
  of=municipios_oficiais(); n=0
  for r in A:
    m=r[7]
    if r[8]=='GO' and m and m==m.upper():
      bom=of.get(chave(m))
      if bom and bom!=m: r[7]=bom; n+=1
  return n
if __name__=='__main__':
  raw=json.load(open('bcb/raw.json'));A=build(raw)+goias()
  print(mun_goias(A),'municípios de Goiás acertados')
  json.dump(A,open('ct/data.json','w'),ensure_ascii=False,separators=(',',':'))
  print(len(A),'registros |',sum(1 for a in A if a[17]=='G'),'de Goiás |',
        sum(1 for a in A if a[13]),'com e-mail para ofícios')

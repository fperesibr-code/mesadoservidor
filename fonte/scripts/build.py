import json,re,sys,unicodedata
sys.path.insert(0,'scripts')
from curated import CUR,EXTRA_J,J
p=json.load(open('data/projudi.json'));t={r['code']:r for r in json.load(open('data/tpu.json'))}
def norm(s): return unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()
def path(c):
  out=[]
  while c in t:
    out.append(t[c]['name']); par=t[c]['parent']; c=int(par) if par.isdigit() else None
  return ' › '.join(reversed(out))
def clean(g):
  g=re.sub(r'\s+',' ',g).strip()
  return g if len(g)<=700 else g[:690].rsplit(' ',1)[0]+' […]'
out=[];miss=[]
for x in p:
  i=x['id']; n=x['nome']
  if i in CUR: gr,k,d=CUR[i]
  elif n.startswith('Juntada -> Petição -> '):
    tail=n.split('-> ')[-1]; gr=J
    k=[norm(tail),'juntar '+norm(tail),'juntada de '+norm(tail)]
    d=f'Juntada de petição do tipo “{tail}”.'
  else: miss.append((i,n)); continue
  if i in EXTRA_J: k=k+EXTRA_J[i]
  if i==144: d='Duplicado de “Exceção de Incompetência” (id 1009), que tem a grafia correta. Prefira o 1009.'
  if i==176: pass
  nn=norm(n)
  pol='neg' if re.search(r'\bnao\b|infrutif|devolvido nao',nn) else ('par' if 'em parte' in nn else '')
  r=t.get(x['cnj'],{})
  pt = n.startswith('Juntada -> Petição') or i in (46,260,264)
  if pt and i not in (264,):
    gr='Petições das partes'
    d=d+' É movimento de peça da parte: o peticionamento eletrônico já o gera sozinho; lance à mão só ao juntar peça recebida por outro meio (e-mail, balcão, ofício).'
  out.append(dict(id=i,n=n,c=x['cnj'],p=path(x['cnj']),g=clean(r.get('gloss','')),gr=gr,k=k,d=d,pol=pol,pt=int(pt)))
print('missing curated:',miss); print(len(out))
# Em que fase cada ferramenta esta. "site" entra no index.html publico.
# "app" fica so no app da equipe, que e abastecido pelo gera_ferr.py e leva todas.
# Mudar uma palavra aqui e republicar e o unico passo para liberar ao publico.
ESTADO={
 'movimentos':'site',
 'decisao':'app',
 'classes':'site',
 'prazos':'site',
 'locomocoes':'site',
 'contatos':'site',
 'cace':'site',
 'expedientes':'app',
}
# rota -> prefixos dos lugares reservados no template
MARCAS={'movimentos':[],'decisao':['CHK'],'classes':['CLS'],'prazos':['PZ'],
 'locomocoes':['LOC'],'contatos':['CT'],'cace':['CACE'],'expedientes':['OFI']}

def _guarda(html):
    """Tira do site, por inteiro, a ferramenta que ainda nao foi liberada."""
    import re as _re
    fora=[k for k,v in ESTADO.items() if v!='site']
    for k in fora:
        for m in MARCAS.get(k,[]):
            html=html.replace('/*%s_HTML*/'%m,'').replace('/*%s_JS*/'%m,'')
        # o cartao na pagina inicial
        html=_re.sub(r'<a class="tool" href="#%s".*?</a>'%_re.escape(k),'',html,flags=_re.S)
        # a linha em Novidades
        html=_re.sub(r'<li><time>[^<]*</time><span><a href="#%s".*?</li>'%_re.escape(k),'',html,flags=_re.S)
        # a rota
        html=_re.sub(r'"%s",\s*'%_re.escape(k),'',html,count=1)
        # o nome na tabela de rotas
        html=_re.sub(r'"%s":\s*"[^"]*",\s*'%_re.escape(k),'',html)
        html=_re.sub(r',\s*"%s":\s*"[^"]*"'%_re.escape(k),'',html)
    if fora: print('fora do site:',', '.join(fora))
    return html
html=_guarda(open('scripts/template.html',encoding='utf-8').read()).replace('/*DATA*/[]',json.dumps(out,ensure_ascii=False)).replace('/*DESC*/',open('scripts/desc.js',encoding='utf-8').read())
cl=open('cace/cace_logic.js',encoding='utf-8').read().replace('/*BRASAO*/""',json.dumps(re.search(r'<img src="(data:image/png;base64,[^"]+)"',open('cace/modelo_vara.html',encoding='utf-8').read()).group(1))).replace('/*CACE_T*/""',json.dumps(open('cace/cace_src.html',encoding='utf-8').read(),ensure_ascii=False))
ui=open('cace/cace_ui.js',encoding='utf-8').read()
html=html.replace('/*CACE_HTML*/',open('cace/cace_ui.html',encoding='utf-8').read()).replace('/*CACE_JS*/',cl+'\n'+ui)
ex=open('chk/decisao_inss.txt',encoding='utf-8').read()
ex=ex[:ex.index('Cumpra-se.')+len('Cumpra-se.')]
html=html.replace('/*CHK_HTML*/',open('chk/chk_ui.html',encoding='utf-8').read()).replace('/*CHK_JS*/','const DK_EXAMPLE='+json.dumps(ex,ensure_ascii=False)+';\n'+open('chk/chk_logic.js',encoding='utf-8').read()+'\n'+open('chk/chk_ui.js',encoding='utf-8').read())
html=html.replace('/*PZ_HTML*/',open('prazo/prazo_ui.html',encoding='utf-8').read()).replace('/*PZ_JS*/',open('prazo/prazo_logic.js',encoding='utf-8').read().replace('/*PZDATA*/{}',open('prazo/data.json',encoding='utf-8').read())+'\n'+open('prazo/prazo_ui.js',encoding='utf-8').read())
html=html.replace('/*LOC_HTML*/',open('loc/loc_ui.html',encoding='utf-8').read()).replace('/*LOC_JS*/',open('loc/loc_ui.js',encoding='utf-8').read().replace('/*LOCROWS*/[]',open('loc/rows.json',encoding='utf-8').read()))
html=html.replace('/*CT_HTML*/',open('ct/ct_ui.html',encoding='utf-8').read().replace('/*CTPOS*/','30/10/2026')).replace('/*CT_JS*/',open('ct/ct_ui.js',encoding='utf-8').read().replace('/*CTDATA*/[]',open('ct/data.json',encoding='utf-8').read()).replace('/*CT_SHEET*/""',json.dumps(open('ct/sheet_url.txt').read().strip())))
# a ferramenta só precisa da hierarquia e dos códigos; o glossário do CNJ
# fica no classes.json e é lido à parte, para não inflar a página
def _cls_enxuto():
    import json as _j
    L=_j.load(open('cls/classes.json',encoding='utf-8'))
    return _j.dumps([{'id':c['id'],'path':c['path'],'cod':c['cod'],'cnj':c['cnj']} for c in L],ensure_ascii=False,separators=(',',':'))
html=html.replace('/*CLS_HTML*/',open('cls/cls_ui.html',encoding='utf-8').read()).replace('/*CLS_JS*/',open('cls/cls_ui.js',encoding='utf-8').read().replace('/*CLSDATA*/[]',_cls_enxuto()))
def _ofi_cls():
    # nomes das classes do Projudi (TPU), para o campo Classe do gerador
    import json as _j
    L=_j.load(open('cls/classes.json',encoding='utf-8'))
    return _j.dumps(sorted({c['path'][-1] for c in L}),ensure_ascii=False,separators=(',',':'))
html=html.replace('/*OFI_HTML*/',open('ofi/ofi_ui.html',encoding='utf-8').read()).replace('/*OFI_JS*/',open('ofi/ofi_logic.js',encoding='utf-8').read().replace('/*OFIDATA*/{}',open('ofi/data.json',encoding='utf-8').read())+'\n'+open('ofi/auto_logic.js',encoding='utf-8').read()+'\n'+open('ofi/exp_cat.js',encoding='utf-8').read().replace('/*OFICLS*/[]',_ofi_cls())+'\n'+open('ofi/mand_cat.js',encoding='utf-8').read()+'\n'+open('ofi/ofi_ui.js',encoding='utf-8').read())
import datetime,zoneinfo
_n=datetime.datetime.now(zoneinfo.ZoneInfo('America/Sao_Paulo'))
html=html.replace('/*BUILD*/',_n.strftime('%d/%m/%Y, às %Hh%M'))
_sobra=[k for k,v in ESTADO.items() if v!='site' and ('#'+k) in html]
if _sobra: raise SystemExit('build: sobrou referencia a %s no index.html'%', '.join(_sobra))
open('central.html','w',encoding='utf-8').write(html)

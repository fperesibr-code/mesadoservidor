# -*- coding: utf-8 -*-
"""Cadastro de Autoridades 2026 (Governadoria de Goiás, atualizado em 08/12/2026).

Tira do PDF: as 246 prefeituras e suas câmaras, os órgãos da administração
estadual, os órgãos federais sediados em Goiás, a Justiça, o Ministério
Público, a Defensoria e as universidades.

Ficam de fora, de propósito: nomes e aniversários das autoridades, gabinetes
de deputado e de vereador, governadores de outros estados e gabinetes de
ministro em Brasília (um cartório não oficia nenhum deles).
"""
import re
from comum import (pdf_texto, emails, telefones, endereco, titulo, chave,
                   RE_EMAIL, RE_CEP)

PDF = 'cadastro-autoridades-2026.pdf'
FONTE = 'Cadastro de Autoridades 2026 (Governadoria de Goiás).'
LINHA_MUN = (2600, 4905)      # faixa das páginas dos municípios

_cache = None
def linhas():
    global _cache
    if _cache is None: _cache = pdf_texto(PDF)
    return _cache

CAB_MUN = re.compile(r"^\s{2,}([A-ZÁÂÃÉÊÍÓÔÕÚÜÇ][A-ZÁÂÃÉÊÍÓÔÕÚÜÇ'’ .\-/]{2,60}?)\s*[–\-]?\s*\.?\s*\d{2}\s?/\s?\d{2}\b")
CEP_SOLTO = re.compile(r'\b\d{4,5}\s?-\s?\d{3}\b')
URL = re.compile(r'(?:https?://)?www\.[A-Za-z0-9.\-]+|[A-Za-z0-9.\-]+\.go\.(?:gov|leg)\.br')
E_CAMARA = re.compile(r'camara|câmara|cmr|\.leg\.|legislativo|vereador', re.I)

def _blocos_municipios():
    L = linhas()
    ini = []
    for i, l in enumerate(L):
        if not (LINHA_MUN[0] <= i <= LINHA_MUN[1]): continue
        m = CAB_MUN.match(l.rstrip())
        if not m: continue
        if not CEP_SOLTO.search(' '.join(L[i+1:i+3])): continue
        nome = m.group(1).strip().strip('.–- ')
        if len(nome) > 2: ini.append((i, nome))
    ini.insert(0, (2626, 'GOIÂNIA'))          # a capital vem fora do padrão
    for k, (i, nome) in enumerate(ini):
        fim = ini[k+1][0] if k+1 < len(ini) else LINHA_MUN[1]
        yield nome, [l for l in L[i:fim]]

def municipios():
    return [titulo(n) for n, _ in _blocos_municipios()]

def _pref_e_camara(nome, bloco):
    txt = '\n'.join(bloco)
    corte = next((j for j, l in enumerate(bloco) if re.search(r'C[ÂA]MARA\s+MUNICIPAL', l, re.I)), None)
    parte_pref = '\n'.join(bloco[:corte]) if corte is not None else txt
    parte_cam  = '\n'.join(bloco[corte:]) if corte is not None else ''

    ems_p, nt_p = emails(parte_pref)
    ems_p = [e for e in ems_p if not E_CAMARA.search(e)]
    ems_c, nt_c = emails(txt)
    ems_c = [e for e in ems_c if E_CAMARA.search(e)]
    extra, nt2 = emails(parte_cam)
    ems_c += [e for e in extra if e not in ems_c and not E_CAMARA.search(e)]

    sites = lambda t, cam: [u for u in dict.fromkeys(URL.findall(t))
                            if '@' not in u and (bool(E_CAMARA.search(u)) == cam)]
    site_p = next((u for u in sites(parte_pref, False) if u.startswith('www')), '')
    site_c = next((u for u in sites(txt, True) if u.startswith('www')), '')

    end_p = ''
    for l in bloco[:4]:
        if CEP_SOLTO.search(l):
            for p in re.split(r'\s{4,}', l.strip()):
                if CEP_SOLTO.search(p): end_p = endereco(p); break
            break
    tel_p = []
    for l in bloco[:5]:
        for p in re.split(r'\s{4,}', l.strip()):
            if '@' in p or 'www' in p: continue
            for t in telefones(p):
                if t not in tel_p: tel_p.append(t)

    end_c, tel_c = '', []
    if parte_cam:
        prim = parte_cam.split('\n')[0]
        corpo = re.split(r'\s{4,}', prim.strip())[0]
        corpo = re.sub(r'^C[âÂaA]mara\s+Municipal\s*[-–]?\s*', '', corpo, flags=re.I)
        pedacos = re.split(r'FONE[S]?\s*:', corpo, flags=re.I)
        end_c = endereco(pedacos[0])
        tel_c = telefones(pedacos[1] if len(pedacos) > 1 else prim)

    mun = titulo(nome)
    yield dict(grupo='Prefeituras de Goiás', nome='Prefeitura Municipal de ' + mun,
               municipio=mun, emails=ems_p, telefone=' / '.join(tel_p), endereco=end_p,
               portal=site_p, notas=nt_p)
    if ems_c or end_c or tel_c:
        yield dict(grupo='Câmaras municipais de Goiás', nome='Câmara Municipal de ' + mun,
                   municipio=mun, emails=ems_c, telefone=' / '.join(tel_c), endereco=end_c,
                   portal=site_c, notas=nt_c + nt2)

CNPJ = re.compile(r'CNPJ\s*[:–-]?\s*([\d.\s/–\-]{10,25})')
CARGOS = re.compile(r'^(FONE|CNPJ|SECRET[ÁA]RIO|CHEFE|SUPERINTENDENTE|DIRETOR|PRESIDENTE|ASSESSOR|'
                    r'PROCURADOR|SUBSECRET|COORDENADOR|OUVIDOR|CONSELHEIRO|VICE|AUDITOR|CORREGEDOR|'
                    r'GERENTE|SUBPROCURADOR|SUBCONTROLADOR|JUIZ|DESEMBARGADOR|MINISTRO|REITOR|'
                    r'PR[ÓO]-REITOR|TOTAL)')
ENDERECO_COMO_NOME = re.compile(r'^(AV\b|AVENIDA|RUA|R\.|PRA[ÇC]A|PÇA|ESPLANADA|SAUN|SHS|SCS|SETOR|'
                                r'QUADRA|QD\b|GAB\b|COMPLEXO|PAL[ÁA]CIO|ED\b|EDIF|ALAMEDA|ROD\b|'
                                r'LARGO|TRAVESSA|CEP\b|BR\b|SBS|SQ\b)', re.I)

def _grupo_por_linha(i):
    if i < 1726:  return 'Órgãos do Estado de Goiás'
    if i < 1955:  return None                      # Assembleia: gabinetes de deputado
    if i < 2470:  return 'Justiça, Ministério Público e Defensoria'
    if i < 5500:  return 'Órgãos federais em Goiás'
    if i < 5745:  return None                      # ministérios em Brasília
    if i < 5800:  return 'Justiça, Ministério Público e Defensoria'
    if i < 6000:  return 'Órgãos federais em Goiás'
    if i < 6190:  return None                      # governadores de outros estados
    return 'Universidades e institutos'

def _orgaos():
    L = linhas()
    vistos = set()
    for i, l in enumerate(L):
        if LINHA_MUN[0] <= i <= LINHA_MUN[1]: continue
        grupo = _grupo_por_linha(i)
        if not grupo: continue
        cabeca = re.split(r'\s{3,}', l.strip())[0].strip()
        letras = [c for c in cabeca if c.isalpha()]
        if len(letras) < 8: continue
        if sum(1 for c in letras if c.isupper()) / len(letras) < 0.85: continue
        if not (CNPJ.search(l) or URL.search(l) or RE_EMAIL.search(l)): continue
        if CARGOS.match(cabeca) or ENDERECO_COMO_NOME.match(cabeca): continue
        nome = re.sub(r'\s+', ' ', re.sub(r'CNPJ.*$', '', cabeca)).strip(' .:–-')
        if len(nome) < 6: continue
        k = chave(nome)[:28]
        if k in vistos: continue
        vistos.add(k)
        bloco = '\n'.join(L[i:i+4])
        ems, nt = emails(bloco)
        cj = CNPJ.search(l)
        end, tel = '', []
        for j in range(i, min(i+4, len(L))):
            if CEP_SOLTO.search(L[j]) and not end:
                for p in re.split(r'\s{3,}', L[j].strip()):
                    if CEP_SOLTO.search(p):
                        end = endereco(re.sub(r'FONE.*$', '', p, flags=re.I)); break
            for t in telefones(re.sub(r'CNPJ[^A-Za-z]*', '', L[j]),
                               ddd='62' if 'GOI' in L[j].upper() else ''):
                if t not in tel: tel.append(t)
        yield dict(grupo=grupo, nome=titulo(nome).replace('–', '-'),
                   municipio='Goiânia' if 'GOIÂNIA' in end.upper() or 'GOIANIA' in end.upper() else '',
                   emails=ems, telefone=' / '.join(tel[:4]), endereco=end,
                   portal=next((u for u in URL.findall(bloco) if u.startswith('www')), ''),
                   cnpj=re.sub(r'\s+', '', cj.group(1)).strip('.:-–') if cj else '', notas=nt)

# Órgãos cujo cabeçalho foge do padrão do PDF e que um cartório procura.
MAO = [
 ('Órgãos do Estado de Goiás','Procuradoria-Geral do Estado de Goiás (PGE)','Goiânia',['gabinete@pge.go.gov.br'],'(62) 3252-8500','Rua 02 esq. c/ Av. República do Líbano, nº 1693, Setor Oeste, Goiânia-GO, CEP 74115-120','www.procuradoria.go.gov.br','01.409.697/0001-11'),
 ('Órgãos do Estado de Goiás','Delegacia-Geral da Polícia Civil de Goiás (DGPC)','Goiânia',[],'(62) 3201-2549 / (62) 3201-2465 / Disque Denúncia 197','Av. Anhanguera, nº 7364, Setor Aeroviário, Goiânia-GO, CEP 74435-300','www.policiacivil.go.gov.br','37.014.123/0001-91'),
 ('Órgãos do Estado de Goiás','Diretoria da Polícia Científica de Goiás (DPCI)','Goiânia',['policiacientifica@goias.gov.br'],'(62) 3201-9545 / (62) 3201-9578','Av. Atílio Correia Lima, nº 1223, Cidade Jardim, Goiânia-GO, CEP 74425-030','','68.155.024/0001-53'),
 ('Justiça, Ministério Público e Defensoria','Ministério Público do Estado de Goiás (MPGO)','Goiânia',['gabinete@mpgo.mp.br'],'(62) 3243-8000 / (62) 3243-8301 / (62) 3243-8302','Rua 23 c/ Av. Fued José Sebba, Qd. 06, Lts. 15/24, sala 223, Jardim Goiás, Goiânia-GO, CEP 74805-100','www.mpgo.mp.br','01.409.598/0001-30'),
 ('Justiça, Ministério Público e Defensoria','Justiça Federal - Seção Judiciária de Goiás','Goiânia',[],'(62) 3226-1500 / (62) 3226-1623 / (62) 3224-0805','Rua 19, nº 244, Centro, Goiânia-GO, CEP 74030-090','portal.trf1.jus.br/sjgo',''),
 ('Justiça, Ministério Público e Defensoria','Tribunal Regional do Trabalho da 18ª Região (TRT-18)','Goiânia',['presidencia@trt18.jus.br','vicepresidencia@trt18.jus.br'],'(62) 3222-5000 / (62) 3222-5404','Rua T-51, nº 1403, Setor Bueno, Goiânia-GO, CEP 74215-901','www.trt18.jus.br',''),
 ('Justiça, Ministério Público e Defensoria','Procuradoria da República em Goiás (MPF)','Goiânia',['prgo-chefiagabinete@mpf.mp.br'],'(62) 3243-5400','Av. Olinda, Qd. G, Lt. 02, nº 500, Ed. Rosângela Pofahl Batista, Park Lozandes, Goiânia-GO, CEP 74884-120','www.mpf.mp.br/go',''),
]

def extrair():
    for nome, bloco in _blocos_municipios():
        for r in _pref_e_camara(nome, bloco): yield r
    for r in _orgaos(): yield r
    for g, n, m, ems, tel, end, pt, cj in MAO:
        yield dict(grupo=g, nome=n, municipio=m, emails=ems, telefone=tel,
                   endereco=end, portal=pt, cnpj=cj, notas=[])

if __name__ == '__main__':
    import collections
    r = list(extrair())
    print(len(r), 'linhas |', len(municipios()), 'municípios')
    for g, n in collections.Counter(x['grupo'] for x in r).most_common(): print(f'  {n:4d}  {g}')

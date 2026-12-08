# -*- coding: utf-8 -*-
"""Rede de proteção e atendimento de Goiás.

Três fontes, todas em fontes/:
  conselhos-tutelares.pdf  Conselhos Tutelares (Associação de Conselheiros
                           e Ex-Conselheiros do Estado de Goiás)
  creas.pdf                CREAS (Secretaria de Estado de Desenvolvimento Social)
  caps-raps.pdf            CAPS da Rede de Atenção Psicossocial (Secretaria
                           de Estado da Saúde)

Os PDFs trazem nomes de coordenador, assistente social e psicólogo. Nada
disso entra: só a unidade, o endereço, o telefone e a caixa institucional.
"""
import re
from comum import (pdf_texto, emails, telefones, endereco, titulo, chave,
                   APELIDOS, RE_EMAIL)

FONTE_CT = 'Relação de Conselhos Tutelares de Goiás (Associação de Conselheiros e Ex-Conselheiros do Estado de Goiás).'
FONTE_CR = 'Relação de CREAS de Goiás (Secretaria de Estado de Desenvolvimento Social).'
FONTE_CA = 'Rede de Atenção Psicossocial do Estado de Goiás (Secretaria de Estado da Saúde).'

CABECA_KM = re.compile(r"^\s*([A-ZÁÂÃÉÊÍÓÔÕÚÜÇ][A-ZÁÂÃÉÊÍÓÔÕÚÜÇ '’.\-]{2,40})\s*\(\s*\d+\s*km\s*\)")
PESSOAL = re.compile(r'^\s*(Coordenador|Assistente|Psic[óo]log|Educador|Advogad|T[ée]cnic|'
                     r'Orientador|Auxiliar|Pedagog)', re.I)
# caixas institucionais; o resto do PDF do CREAS é e-mail de servidor
INSTITUCIONAL = re.compile(r'creas|cras|smas|semas|setas|assist|social|prefeitura|secretaria|conselho', re.I)

def _oficiais():
    from p_autoridades import municipios
    return {chave(m): m for m in municipios()}

def _municipio_e_regional(bruto, oficiais):
    """Separa "Goiania Noroeste" em ("Goiânia", " Noroeste").

    O PDF escreve sem acento e às vezes corta o nome na largura da coluna, então
    procura-se o maior nome oficial que comece igual; o que sobra é a regional.
    """
    k = chave(bruto)
    if k in APELIDOS: return APELIDOS[k], ''
    for ka, oficial in APELIDOS.items():
        if k.startswith(ka):
            palavras = bruto.split()
            return oficial, (' ' + ' '.join(palavras[len(ka.split()) if False else 2:]) if len(palavras) > 2 else '')
    achado, resto = '', ''
    for ko, oficial in oficiais.items():
        if k.startswith(ko) and len(ko) > len(chave(achado)):
            achado, resto = oficial, bruto[len(oficial):] if len(bruto) >= len(oficial) else ''
    if achado:
        # o que sobra em texto: usa as palavras do bruto que não entraram no nome
        palavras = bruto.split()
        n = len(achado.split())
        resto = ' '.join(palavras[n:]) if len(palavras) > n else ''
        return achado, (' ' + resto if resto else '')
    for ko, oficial in oficiais.items():      # nome cortado pela coluna
        if ko.startswith(k) and len(k) >= 6:
            return oficial, ''
    return titulo(bruto), ''

def conselhos_tutelares():
    L = [l.rstrip() for l in pdf_texto('conselhos-tutelares.pdf')]
    CIDADE = re.compile(r"^\s*(\d{1,3})\s{2,}([A-Za-zÀ-ÿ'’ .\-]{3,60}?)(?:\s{3,}.*)?$")
    def ecidade(l):
        m = CIDADE.match(l)
        return m if (m and not RE_EMAIL.search(l) and len(m.group(2).strip()) >= 3) else None
    idx = [i for i, l in enumerate(L) if ecidade(l)]
    of = _oficiais()
    for j, i in enumerate(idx):
        cidade = ecidade(L[i]).group(2).strip()
        ini = idx[j-1] + 1 if j else 0
        txt = ' '.join(L[k] for k in range(ini, i+1) if L[k].strip())
        ems, nt = emails(txt)
        d = re.search(r'\b(6[124])\b', txt)
        tel = telefones(txt, ddd=d.group(1) if d else '')
        if not (ems or tel): continue
        mun, suf = _municipio_e_regional(cidade, of)
        yield dict(grupo='Conselhos Tutelares de Goiás',
                   nome='Conselho Tutelar de ' + mun + suf, municipio=mun,
                   emails=ems, telefone=' / '.join(tel), endereco='', portal='', notas=nt)

def creas():
    L = [l.rstrip() for l in pdf_texto('creas.pdf')]
    of = _oficiais(); atual = None
    def fechar(a):
        if not a: return None
        ems = [e for e in a['mail'] if INSTITUCIONAL.search(e.split('@')[0])]
        if not (ems or a['tel']): return None
        cep = re.sub(r'\D', '', a['cep'])
        end = a['end'].strip(' ,.-')
        if len(cep) == 8: end = (end + ', CEP ' + cep[:5] + '-' + cep[5:]).strip(' ,')
        mun = of.get(chave(a['mun'])) or APELIDOS.get(chave(a['mun'])) or titulo(a['mun'])
        return dict(grupo='CREAS de Goiás', nome='CREAS de ' + mun, municipio=mun,
                    emails=ems, telefone=' / '.join(a['tel']), endereco=endereco(end),
                    portal='', notas=a['nt'])
    for l in L:
        if not l.strip(): continue
        h = CABECA_KM.match(l)
        if h:
            r = fechar(atual)
            if r: yield r
            atual = dict(mun=h.group(1).strip(), end='', cep='', tel=[], mail=[], nt=[])
            continue
        if not atual or PESSOAL.match(l): continue
        m = re.match(r'^\s*Endere[çc]o\s*:\s*(.+)$', l, re.I)
        if m: atual['end'] = m.group(1).strip(); continue
        m = re.match(r'^\s*CEP\s*:?\s*(.+)$', l, re.I)
        if m: atual['cep'] = m.group(1).strip(); continue
        m = re.match(r'^\s*Fones?\s*:?\s*(.+)$', l, re.I)
        if m:
            atual['tel'] += [t for t in telefones(m.group(1), ddd='62') if t not in atual['tel']]
            continue
        ems, nt = emails(l)
        for e in ems:
            if e not in atual['mail']: atual['mail'].append(e)
        atual['nt'] += [x for x in nt if x not in atual['nt']]
    r = fechar(atual)
    if r: yield r

def caps():
    L = [l.rstrip() for l in pdf_texto('caps-raps.pdf')]
    of = _oficiais()
    ITEM = re.compile(r'^\s*(\d{1,3})\.\s*(CAPS[^–\-]*)')
    mun, atual = '', None
    def fechar(a):
        if not a: return None
        a['endereco'] = endereco(re.sub(r'\s+', ' ', a['endereco']))
        return a
    for l in L:
        if not l.strip(): continue
        h = CABECA_KM.match(l)
        if h:
            r = fechar(atual)
            if r: yield r
            atual = None; mun = of.get(chave(h.group(1)), titulo(h.group(1))); continue
        i = ITEM.match(l)
        if i:
            r = fechar(atual)
            if r: yield r
            atual = dict(grupo='CAPS e Rede de Atenção Psicossocial',
                         nome=re.sub(r'\s+', ' ', i.group(2)).strip(' -–') + ' (' + mun + ')',
                         municipio=mun, emails=[], telefone='', endereco='', portal='', notas=[])
            continue
        if not atual: continue
        f = re.search(r'fones?\s*:?\s*(.+)$', l, re.I)
        if f:
            atual['telefone'] = ' / '.join(telefones(f.group(1)))
            antes = re.sub(r'fones?\s*:?.*$', '', l, flags=re.I).strip()
            if antes: atual['endereco'] = (atual['endereco'] + ' ' + antes).strip()
        else:
            atual['endereco'] = (atual['endereco'] + ' ' + l.strip()).strip()
    r = fechar(atual)
    if r: yield r

def extrair():
    for r in conselhos_tutelares(): yield r
    for r in creas(): yield r
    for r in caps(): yield r

if __name__ == '__main__':
    import collections
    r = list(extrair())
    for g, n in collections.Counter(x['grupo'] for x in r).most_common(): print(f'  {n:4d}  {g}')
    print('sem e-mail:', sum(1 for x in r if not x['emails']))

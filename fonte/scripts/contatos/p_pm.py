# -*- coding: utf-8 -*-
"""Articulação da PMGO (www.pm.go.gov.br, consultada em 08/12/2026).

Guarda só as unidades que um cartório procura: comando-geral, comandos
regionais, batalhões, companhias, pelotões, destacamentos, grupamentos e
os COPOM. Ficam de fora os colégios militares e as seções internas
(ajudância, divisão de pessoal, assessoria), que ninguém oficia.
"""
import re
from comum import texto, emails, telefones, endereco, titulo, chave, RE_EMAIL

FONTE = 'Articulação da PMGO, site da Polícia Militar de Goiás (consulta de 08/12/2026).'
CAMPO = re.compile(r'^\s*(Comandante|Subcomandante|Endere[çc]o|Telefone|Celular|SEI|E-?mail|'
                   r'Atendimento|Chefe|Diretor|Respons[áa]vel)\s*:', re.I)
OPERACIONAL = re.compile(r'BATALH[ÃA]O|COMPANHIA|PELOT[ÃA]O|DESTACAMENTO|GRUPAMENTO|COPOM|'
                         r'COMANDO[\- ]GERAL|COMANDO REGIONAL|COMANDO DE', re.I)
MUNICIPIO = re.compile(r'[,\-–]\s*([^,\-–/]{2,40}?)\s*[-–]\s*GO\b')

def _unidades():
    atual = None
    for bruto in texto('pmgo-articulacao.txt'):
        l = bruto.rstrip()
        if not l.strip(): continue
        if CAMPO.match(l):
            if not atual: continue
            k, v = l.split(':', 1); k = k.strip().lower(); v = v.strip()
            if 'ndere' in k: atual['end'] = v
            elif k in ('telefone', 'celular'): atual['tel'].append(v)
            else:
                for e in RE_EMAIL.findall(v):
                    if e not in atual['mail']: atual['mail'].append(e)
                if k == 'atendimento': atual['tel'].append(v)
            continue
        nome = l.strip()
        letras = [c for c in nome if c.isalpha()]
        if len(letras) < 4: continue
        if sum(1 for c in letras if c.isupper()) / len(letras) < 0.7: continue
        if nome.upper() in ('ÓRGÃOS DE DIREÇÃO', 'POLÍCIA MILITAR DO ESTADO DE GOIÁS'): continue
        if atual: yield atual
        atual = dict(nome=nome, end='', tel=[], mail=[])
    if atual: yield atual

def _resolver(bruto, oficiais):
    """"Setor Centro em Jataí" -> "Jataí": maior sufixo que existe na lista."""
    if not bruto: return ''
    palavras = re.sub(r'\s+', ' ', bruto).strip().split(' ')
    for ini in range(len(palavras)):
        tentativa = ' '.join(palavras[ini:])
        if chave(tentativa) in oficiais: return oficiais[chave(tentativa)]
    return ''

def extrair():
    from p_autoridades import municipios
    oficiais = {chave(m): m for m in municipios()}
    for u in _unidades():
        if not OPERACIONAL.search(u['nome']): continue
        if not (u['mail'] or u['tel']): continue
        ems, nt = emails(' '.join(u['mail']))
        m = MUNICIPIO.search(u['end'])
        mun = m.group(1).strip() if m else ''
        mun = _resolver(mun, oficiais)
        yield dict(grupo='Unidades da Polícia Militar de Goiás',
                   nome=re.sub(r'\s+', ' ', u['nome']).strip(), municipio=mun,
                   emails=ems, telefone=' / '.join(telefones(' / '.join(u['tel']))),
                   endereco=endereco(u['end']), portal='www.pm.go.gov.br', notas=nt)

if __name__ == '__main__':
    r = list(extrair()); print(len(r), 'unidades operacionais da PM')
    print('sem e-mail:', sum(1 for x in r if not x['emails']))
    for x in r[:3]: print('  ', x['nome'][:62], '|', (x['emails'] or [''])[0], '|', x['municipio'])

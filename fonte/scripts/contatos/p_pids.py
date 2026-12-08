# -*- coding: utf-8 -*-
"""Pontos de Inclusão Digital (PIDs) do Judiciário em Goiás.

Resolução 508/2023 do CNJ. A página do TJGO lista, por localidade, o PID com
comarca sede, endereço, caixa, telefone e os serviços que ele presta. Não traz
nome de pessoa, e os telefones são da unidade, então entram também os celulares.

O município da linha é a comarca sede, que é a unidade que interessa a quem vai
encaminhar alguém; a localidade do PID fica no nome, que é o que a busca varre.
Muitos PIDs ficam em distrito ou em comunidade quilombola, que não são município.

A transcrição é conferida contra fontes/tjgo-pids-conferencia.txt, lista tirada
da página em passagem separada. conferir() devolve o que não casar.
"""
import re
from comum import texto, emails, telefones, endereco

FONTE = ('Pontos de Inclusão Digital do TJGO (Resolução 508/2023 do CNJ), '
         'página atualizada em 02/09/2026 (consulta de 08/12/2026).')
GRUPO = 'PIDs (Pontos de Inclusão Digital)'
ARQUIVO = 'tjgo-pids.tsv'
CONFERENCIA = 'tjgo-pids-conferencia.txt'

def _linhas():
    for l in texto(ARQUIVO):
        if not l.strip() or l.lstrip().startswith('#'): continue
        c = (l.split('\t') + [''] * 6)[:6]
        if not c[0].strip(): continue
        yield [x.strip() for x in c]

def extrair():
    for local, comarca, end, em, tel, servicos in _linhas():
        ems, nt = emails(em)
        nome = f'PID de {local}'
        if local != comarca: nome += f' (comarca de {comarca})'
        if servicos: nt.append('serviços: ' + servicos.rstrip('.').lower())
        fones = ' / '.join(telefones(tel))
        yield dict(grupo=GRUPO, nome=nome, municipio=comarca, emails=ems,
                   telefone=fones, endereco=endereco(end),
                   portal='www.tjgo.jus.br/index.php/pids', notas=nt)

def _referencia():
    ems, digs, alvo = set(), set(), ''
    for l in texto(CONFERENCIA):
        l = l.strip()
        if l.startswith('@@'): alvo = l; continue
        if not l or l.startswith('#'): continue
        if alvo == '@@EMAILS@@': ems.add(l.lower())
        elif alvo == '@@DIGITOS@@': digs.add(l)
    return ems, digs

def conferir():
    """Todo e-mail e telefone do TSV está na lista tirada da página?"""
    ems_ref, digs_ref = _referencia()
    fora = []
    for r in extrair():
        for e in r['emails']:
            if e not in ems_ref: fora.append((r['nome'], e))
        for t in filter(None, r['telefone'].split(' / ')):
            d = re.sub(r'\D', '', t)
            if d and not any(d in x or d[-8:] in x for x in digs_ref):
                fora.append((r['nome'], t))
    return fora

if __name__ == '__main__':
    r = list(extrair())
    print(len(r), 'PIDs |', sum(1 for x in r if x['emails']), 'com e-mail |',
          sum(1 for x in r if x['telefone']), 'com telefone |',
          sum(1 for x in r if not (x['emails'] or x['telefone'])), 'sem contato')
    f = conferir()
    print('fora da conferência:', len(f))
    for x in f: print('   !', x)
    for x in r[:3]: print('  ', x['nome'][:52], '|', (x['emails'] or ['(sem)'])[0], '|', x['telefone'])

# -*- coding: utf-8 -*-
"""Grupos Reflexivos da Coordenadoria da Mulher do TJGO.

A página publica, por comarca, o grupo reflexivo para autores de violência
doméstica: a iniciativa, a instituição que a toca, o endereço e os contatos.
Publica também o nome da pessoa responsável, o celular e, em muitas linhas, o
e-mail particular dela. Nada disso entra: fontes/tjgo-grupos-reflexivos.tsv
guarda só instituição, caixas institucionais e telefones fixos.

A transcrição é conferida contra fontes/tjgo-grupos-reflexivos-conferencia.txt,
lista tirada da página em passagem separada. conferir() devolve o que não casar
e gerar.py aborta.
"""
import re
from comum import texto, emails, telefones, endereco, titulo

FONTE = ('Grupos Reflexivos da Coordenadoria da Mulher do TJGO, página '
         'atualizada em 04/05/2026 (consulta de 08/12/2026). Nome, celular e '
         'e-mail particular das pessoas responsáveis não foram copiados.')
GRUPO = 'Grupos Reflexivos (violência doméstica)'
ARQUIVO = 'tjgo-grupos-reflexivos.tsv'
CONFERENCIA = 'tjgo-grupos-reflexivos-conferencia.txt'

def _linhas():
    for l in texto(ARQUIVO):
        if not l.strip() or l.lstrip().startswith('#'): continue
        c = l.split('\t')
        if len(c) < 7: continue
        yield [x.strip() for x in c[:7]]

def extrair():
    for comarca, iniciativa, instituicao, em, tel, pessoal, end in _linhas():
        ems, nt = emails(em)
        nome = f'{instituicao} ({comarca})' if comarca.lower() not in instituicao.lower() \
               else instituicao
        nome = 'Grupo Reflexivo: ' + nome
        if iniciativa:
            nt.append(f'iniciativa: {iniciativa}')
        fones = ' / '.join(telefones(tel)) or tel
        if not ems and pessoal == 'sim':
            nt.append('a página não traz caixa institucional, só o e-mail da pessoa '
                      'responsável, que não entra aqui' +
                      ('' if fones else '; procure a instituição pelo endereço'))
        yield dict(grupo=GRUPO, nome=nome, municipio=comarca, emails=ems,
                   telefone=fones,
                   endereco=endereco(end.replace('–', '-')),
                   portal='docs.tjgo.jus.br/institucional/departamentos/coordenadoria_mulher/GruposReflexivos.html',
                   notas=nt,
                   sem_contato=('pessoal' if pessoal == 'sim' and not (ems or fones) else ''))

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
            d = re.sub(r'\D', '', re.sub(r'ramal\s*\d+', '', t, flags=re.I))
            if not d: continue
            if not any(d in x or d[-8:] in x for x in digs_ref):
                fora.append((r['nome'], t))
    return fora

if __name__ == '__main__':
    r = list(extrair())
    print(len(r), 'grupos reflexivos |', sum(1 for x in r if x['emails']), 'com e-mail |',
          sum(1 for x in r if x['telefone']), 'com telefone fixo')
    f = conferir()
    print('fora da conferência:', len(f))
    for x in f: print('   !', x)
    for x in r[:3]: print('  ', x['nome'][:60], '|', (x['emails'] or ['(sem)'])[0], '|', x['telefone'])

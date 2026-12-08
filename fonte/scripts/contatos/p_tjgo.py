# -*- coding: utf-8 -*-
"""Organograma e Mapa de Contatos do TJGO (www.tjgo.jus.br, atualização de 04/12/2026).

A página é montada por JavaScript, então a extração foi feita no navegador e o
resultado ficou em fontes/tjgo-unidades.tsv e fontes/tjgo-desembargadores.tsv.
fontes/tjgo-emails-da-pagina.txt guarda os 327 e-mails que a página publica, e
`conferir()` garante que todo e-mail daqui existe lá (fora as correções de
comum.CORRECOES). Rode `python3 p_tjgo.py` para refazer essa conferência.

Ficam de fora os e-mails pessoais de servidor; só caixa de unidade e de gabinete.
"""
from comum import texto, telefones, completar_ramais, CORRECOES

FONTE = 'Organograma e Mapa de Contatos do TJGO (atualização de 04/12/2026).'
PAL = ('Av. Assis Chateaubriand, Palácio Desembargador Clenon de Barros Loyola, '
       'nº 195, Setor Oeste, Goiânia-GO, CEP 74130-011')
ENDERECOS = {
 'PAL': PAL,
 'LOU24': 'Av. T-7, Edifício Lourenço Office, nº 371, 24º andar, Setor Oeste, Goiânia-GO, CEP 74140-110',
 'DJ':  'Av. T-7 esq. c/ Av. Mutirão, Edifício Lourenço Office, Diretoria Judiciária, Setor Oeste, Goiânia-GO, CEP 74140-150',
 'AX1': 'Rua 19, s/n, quadra A8, lote 6, Setor Oeste, Goiânia-GO, CEP 74120-100 (Anexo I do TJGO)',
 'ENG': 'Rua 18 esq. c/ Avenida 85, Anexo Administrativo, nº 508, Setor Oeste, Goiânia-GO, CEP 74120-080',
 'SAU': 'Avenida 85, nº 603, Setor Sul, Goiânia-GO',
 'PAT': 'Rua 06, Quadra 24, Lote 3, Polo Empresarial de Goiás, Aparecida de Goiânia-GO, CEP 74985-105',
 'OLI5':'Av. Olinda, nº 722, Qd. G, Lt. 04, 5º andar, sala 515, Park Lozandes, Goiânia-GO, CEP 74884-120',
 'OLI7':'Av. Olinda esq. c/ Rua PL-03, Qd. G, Lt. 04, 7º andar, sala 714, Park Lozandes, Goiânia-GO, CEP 74884-120',
}

def _linhas(arquivo, campos):
    for l in texto(arquivo):
        c = l.rstrip('\n').split('\t')
        if len(c) == campos and c[0].strip(): yield c

def extrair():
    for unidade, email, tel, end in _linhas('tjgo-unidades.tsv', 4):
        nota = []
        for antigo, (novo, aviso) in CORRECOES.items():
            if email == novo: nota.append(aviso)
        yield dict(grupo='Unidades do TJGO', nome=unidade.strip(), municipio='Goiânia',
                   emails=[email.strip().lower()] if email.strip() else [],
                   telefone=completar_ramais(' / '.join(telefones(tel)) or tel.strip()),
                   endereco=ENDERECOS.get(end.strip(), end.strip()),
                   portal='www.tjgo.jus.br', notas=nota)
    for unidade, email, tel in _linhas('tjgo-desembargadores.tsv', 3):
        yield dict(grupo='Gabinetes de desembargador do TJGO', nome=unidade.strip(),
                   municipio='Goiânia', emails=[email.strip().lower()],
                   telefone=completar_ramais(tel.strip()), endereco=PAL, portal='www.tjgo.jus.br', notas=[])

def conferir():
    """Todo e-mail daqui existe na página? Devolve os que não existem."""
    pagina = {l.strip().lower() for l in texto('tjgo-emails-da-pagina.txt') if l.strip()}
    corrigidos = {novo for novo, _ in CORRECOES.values()}
    fora = []
    for r in extrair():
        for e in r['emails']:
            if e not in pagina and e not in corrigidos: fora.append((r['nome'], e))
    return fora

if __name__ == '__main__':
    r = list(extrair()); f = conferir()
    print(len(r), 'linhas |', sum(1 for x in r if x['grupo'].startswith('Unidades')), 'unidades,',
          sum(1 for x in r if x['grupo'].startswith('Gabinetes')), 'gabinetes')
    print('e-mails que não existem na página:', len(f))
    for n, e in f: print('   !!', n, e)

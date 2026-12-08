# -*- coding: utf-8 -*-
"""Delegacias da Polícia Civil de Goiás (www.policiacivil.go.gov.br).

Três páginas do portal, salvas em fontes/: regionais (27/05/2026),
distritais (13/05/2026) e especializadas (01/07/2026). Guarda a unidade,
o endereço, os telefones e a caixa institucional; o nome do delegado fica
de fora.
"""
import re
from comum import texto, emails, telefones, endereco, titulo

FONTE = 'Portal da Polícia Civil de Goiás (consulta de 08/12/2026).'
ARQUIVOS = [('pc-delegacias-regionais.txt',   'regionais'),
            ('pc-delegacias-distritais.txt',  'distritais'),
            ('pc-delegacias-especializadas.txt', 'especializadas')]
CAMPO = re.compile(r'^\s*(Delegad[oa]s?|Endere[çc]o|Telefones?|Fones?|E-?mails?|ATENDIMENTO|Novo Endere[çc]o)\s*:', re.I)
CABECA = re.compile(r'^\s*(\d{1,2}[ºª]?\s*(?:Delegacia Regional de Pol[íi]cia|Distrito Policial)[^:]*|'
                    r'(?:Central-Geral|Delegacia|Grupo|Coordenadoria|Cart[óo]rio)[^:]{4,}?)\s*$', re.I)
MUN_REG = re.compile(r'[–-]\s*([A-ZÁÂÃÉÊÍÓÔÕÚÇ][^–\-]{2,40}?)\s*$')

def _blocos(arquivo):
    atual = None
    for bruto in texto(arquivo):
        l = bruto.rstrip()
        if not l.strip(): continue
        if re.match(r'^\s*(Publicado em|Última Atualização|As Delegacias|Os \d+ distritos|'
                    r'Delegacias (Regionais|Distritais|Especializadas))', l, re.I): continue
        if CAMPO.match(l):
            if atual: atual['linhas'].append(l)
            continue
        m = CABECA.match(l)
        if m:
            if atual: yield atual
            atual = dict(nome=re.sub(r'\s+', ' ', m.group(1)).strip(' -–'), linhas=[])
        elif atual:
            atual['linhas'].append(l)
    if atual: yield atual

def extrair():
    for arquivo, tipo in ARQUIVOS:
        for b in _blocos(arquivo):
            txt = '\n'.join(b['linhas'])
            ems, nt = emails(txt)
            end, tel, mun = '', [], ''
            for l in b['linhas']:
                m = re.match(r'^\s*(?:Novo )?Endere[çc]o\s*:\s*(.+)$', l, re.I)
                if m and not end: end = m.group(1).strip()
                m = re.match(r'^\s*(?:Telefones?|Fones?)\s*:\s*(.+)$', l, re.I)
                if m: tel += telefones(m.group(1), ddd='62')
            if not end:   # regionais trazem o endereço solto, sem rótulo
                for l in b['linhas']:
                    if re.search(r'\bCEP\b|\d{5}\s?-\s?\d{3}|^(Rua|Av|Avenida|Pra|Alameda|Jardim|Rodovia)', l.strip(), re.I):
                        end = l.strip(); break
            if not tel:
                for l in b['linhas']: tel += telefones(l, ddd='62')
            nome = b['nome']
            if tipo == 'regionais':
                m = re.search(r'[–-]\s*([^–\-]+)$', nome)
                if m:
                    mun = titulo(m.group(1).strip())
                    nome = nome[:m.start()].strip()
            if not mun:
                m = MUN_REG.search(re.sub(r'\s*[-–]\s*GO\s*$', '', end))
                if m: mun = titulo(m.group(1).strip())
            if mun.lower().startswith('go') or len(mun) < 3: mun = 'Goiânia' if tipo != 'regionais' else mun
            yield dict(grupo='Delegacias de Polícia Civil de Goiás', nome=nome, municipio=mun,
                       emails=ems, telefone=' / '.join(dict.fromkeys(tel)),
                       endereco=endereco(re.sub(r'\s*[-–]\s*GO\s*$', '', end)),
                       portal='www.policiacivil.go.gov.br', notas=nt)

if __name__ == '__main__':
    r = list(extrair()); print(len(r), 'delegacias')
    print('sem e-mail:', sum(1 for x in r if not x['emails']), '| sem município:', sum(1 for x in r if not x['municipio']))
    for x in r[:2] + r[-2:]: print('  ', x['nome'][:58], '|', (x['emails'] or [''])[0], '|', x['municipio'])

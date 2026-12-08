# -*- coding: utf-8 -*-
"""Agências da CAIXA em Goiás (Anexo I do Ofício nº 035/2020, SEG Sul de Goiás).

Tabela de colunas fixas: agência, nome, telefone, endereço, cidade e e-mail.
Serve para alvará e depósito judicial.
"""
import re
from comum import pdf_texto, emails, telefones, endereco, titulo, chave, RE_EMAIL

FONTE = 'Anexo I do Ofício nº 035/2020 da CAIXA (SEG Sul de Goiás).'
LINHA = re.compile(r'^\s*(\d{4})\s{2,}(.+?)\s{2,}(\(\d{2}\)\s?[\d\-]{7,12})\s{2,}(.+?)\s{2,}'
                   r'([A-ZÁÂÃÉÊÍÓÔÕÚÇ ]{3,30}?)\s{2,}(' + RE_EMAIL.pattern + r')\s*$')

def extrair():
    from p_autoridades import municipios
    of = {chave(m): m for m in municipios()}
    for l in pdf_texto('caixa-agencias.pdf'):
        m = LINHA.match(l.rstrip('\n'))
        if not m: continue
        ag, nome, tel, end, cid, mail = m.groups()
        ems, nt = emails(mail)
        mun = of.get(chave(cid), titulo(cid))
        end = titulo(re.sub(r'\s+', ' ', end).strip())
        end = re.sub(r'\bQ\b', 'Qd.', end); end = re.sub(r'\bLt\b', 'Lt.', end)
        yield dict(grupo='Agências da Caixa Econômica Federal em Goiás',
                   nome=f'Agência {ag} - {nome.strip()}', municipio=mun, emails=ems,
                   telefone=' / '.join(telefones(tel)), endereco=endereco(end),
                   portal='www.caixa.gov.br', notas=nt)

if __name__ == '__main__':
    r = list(extrair()); print(len(r), 'agências |', len({x['municipio'] for x in r}), 'municípios')
    for x in r[:2]: print('  ', x['nome'], '|', x['emails'][0], '|', x['municipio'])

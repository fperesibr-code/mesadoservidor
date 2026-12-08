# -*- coding: utf-8 -*-
"""Agências do Banco do Brasil em Goiás.

Vêm da relação de agências do Banco Central (dados abertos, serviço
Informes_Agencias), que traz número, nome, endereço e telefone conferidos.

O e-mail é outra história. O Banco do Brasil usa "age" + o número da agência,
padrão que aparece em atos de corregedoria de vários tribunais, mas não existe
lista oficial publicada. Então só entra no campo de e-mail o que está
confirmado em uso; para as demais, a regra fica na observação, para quem for
usar saber que está compondo o endereço, e não copiando um endereço conferido.
"""
import re
from comum import texto, telefones, endereco, chave, APELIDOS, titulo

def _fone(t):
    """O Banco Central manda "(61) 36138524"; vira "(61) 3613-8524"."""
    m = re.match(r'^\((\d{2})\)\s*(\d{8,9})$', (t or '').strip())
    if m:
        d, n = m.group(1), m.group(2)
        t = f'({d}) {n[:-4]}-{n[-4:]}'
    return ' / '.join(telefones(t))

def _end(e):
    """Solta as abreviaturas que o cadastro escreve grudadas."""
    e = re.sub(r'\.(?=[A-Za-zÀ-Ú])', '. ', e)
    e = re.sub(r',(?=\S)', ', ', e)
    e = re.sub(r'\bAV\b\.?', 'Avenida', e, flags=re.I)
    e = re.sub(r'\bR\.', 'Rua ', e, flags=re.I)
    e = re.sub(r'\bPCA\b\.?|\bPC\b\.?', 'Praça', e, flags=re.I)
    e = re.sub(r'\bQD\b\.?', 'Qd.', e, flags=re.I)
    e = re.sub(r'\bLT\b\.?', 'Lt.', e, flags=re.I)
    e = re.sub(r'\bST\b\.?(?=\s)', 'Setor', e, flags=re.I)
    e = re.sub(r'\bJD\b\.?(?=\s)', 'Jardim', e, flags=re.I)
    e = re.sub(r'\s+', ' ', e)
    return e.strip()

FONTE = ('Relação de agências do Banco Central do Brasil (dados abertos, '
         'Informes_Agencias), posição de 07/12/2026, consulta de 08/12/2026.')
GRUPO = 'Agências do Banco do Brasil em Goiás'
ARQUIVO = 'bb-agencias-go.txt'
REGRA = ('o Banco do Brasil usa age + o número da agência, como em '
         'age0704@bb.com.br; esse endereço não foi conferido um a um, confira '
         'antes de usar')
# agências cujo endereço está confirmado em uso
CONFIRMADOS = {'86': 'age0086@bb.com.br', '704': 'age0704@bb.com.br',
               '1452': 'age1452@bb.com.br', '3421': 'age3421@bb.com.br'}

def extrair():
    oficiais = {}
    import p_autoridades
    for m in p_autoridades.municipios(): oficiais[chave(m)] = m
    for l in texto(ARQUIVO):
        if not l.strip() or l.lstrip().startswith('#'): continue
        c = l.split('|')
        if len(c) < 7: continue
        num, nome, mun, end, bairro, cep, tel = (x.strip() for x in c[:7])
        k = chave(mun)
        municipio = oficiais.get(k) or APELIDOS.get(k) or titulo(mun)
        partes = [titulo(_end(end)), titulo(_end(bairro)), 'CEP ' + cep]
        ems, notas = [], []
        if num in CONFIRMADOS: ems = [CONFIRMADOS[num]]
        else: notas.append(REGRA)
        # quando o nome da agência é o próprio município, usa o nome acentuado
        sem = lambda x: re.sub(r'(de|do|da|dos|das)', '', chave(x))
        kn, km = sem(nome), sem(municipio)
        rotulo = municipio if (kn in km or km in kn) else titulo(_end(nome))
        yield dict(grupo=GRUPO, nome=f'Agência {num} - {rotulo}',
                   municipio=municipio, emails=ems,
                   telefone=_fone(tel),
                   endereco=endereco(', '.join(p for p in partes if p)),
                   portal='www.bb.com.br', notas=notas, cnpj='00.000.000',
                   sem_contato='')

if __name__ == '__main__':
    r = list(extrair())
    print(len(r), 'agências |', sum(1 for x in r if x['emails']), 'com e-mail confirmado |',
          len({x['municipio'] for x in r}), 'municípios')
    fora = sorted({x['municipio'] for x in r} - set(__import__('p_autoridades').municipios()))
    print('municípios fora da lista oficial:', fora or 'nenhum')
    for x in r[:3]: print('  ', x['nome'][:40], '|', x['municipio'], '|', x['telefone'], '|', x['endereco'][:46])

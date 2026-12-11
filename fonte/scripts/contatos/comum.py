# -*- coding: utf-8 -*-
"""Normalização e validação compartilhadas pelos extratores de contatos de Goiás.

Regra geral: o que vem da fonte entra como está, só com a forma arrumada
(espaço, maiúscula, pontuação). Correção de conteúdo é explícita, fica em
CORRECOES e aparece na observação da linha.
"""
import re, unicodedata, subprocess, os

AQUI = os.path.dirname(os.path.abspath(__file__))
FONTES = os.path.join(AQUI, 'fontes')

RE_EMAIL = re.compile(r'[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}')
RE_CEP   = re.compile(r'\b(\d{5})\s?-\s?(\d{3})\b')

# Erros da própria fonte, corrigidos de propósito. A nota sai na linha.
CORRECOES = {
 'cca@tigo.jus.br':            ('cca@tjgo.jus.br',        'o mapa do TJGO traz "cca@tigo.jus.br"; domínio inexistente'),
 'pontoeletrônico@tjgo.jus.br':('pontoeletronico@tjgo.jus.br','o mapa do TJGO traz o local-part acentuado'),
 'dema.pcgo@pc.goiss.gov.br':  ('dema.pcgo@pc.goias.gov.br','o portal da Polícia Civil traz "pc.goiss.gov.br"'),
 'camaraitaruma@gmailcom.br':  ('camaraitaruma@gmail.com', 'o cadastro traz "gmailcom.br"'),
 'pmpalminopolis@hotmal.com':  ('pmpalminopolis@hotmail.com','o cadastro traz "hotmal.com"'),
 'contatoheylerleao@gmaiil.com':('contatoheylerleao@gmail.com','o cadastro traz "gmaiil.com"'),
 'gabinete.economia@.goias.gov.br':('gabinete.economia@goias.gov.br','o cadastro traz um ponto sobrando'),
 'prefeituracorregodoouro@hotmaill.com':('prefeituracorregodoouro@hotmail.com','o cadastro traz "hotmaill.com"'),
}

def pdf_texto(nome):
    """Texto de um PDF de fontes/, com o layout preservado."""
    caminho = os.path.join(FONTES, nome)
    saida = subprocess.run(['pdftotext', '-layout', caminho, '-'],
                           capture_output=True, text=True, check=True)
    return saida.stdout.split('\n')

def texto(nome):
    with open(os.path.join(FONTES, nome), encoding='utf-8') as f:
        return f.read().split('\n')

def chave(s):
    """Forma comparável: sem acento, sem pontuação, minúscula."""
    s = unicodedata.normalize('NFD', s or '').encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]', '', s.lower())

MINUSCULAS = {'de','do','da','das','dos','e','a','o','em','no','na'}

def titulo(s):
    partes = re.sub(r'\s+', ' ', (s or '').strip().lower()).split(' ')
    saida = []
    for i, p in enumerate(partes):
        if i and p in MINUSCULAS:
            saida.append(p)
        elif '-' in p:
            saida.append('-'.join(x[:1].upper() + x[1:] for x in p.split('-')))
        else:
            saida.append(p[:1].upper() + p[1:])
    return ' '.join(saida)

# E-mails publicados pela fonte que ficam fora de propósito: endereço pessoal no lugar do
# institucional. A planilha de contatos traz o canal certo.
RETIRADOS = {
 'agenda.presidentejuceg@gmail.com', # Juceg: Gmail da agenda da presidência; ofícios vão a protocolo@juceg.go.gov.br (planilha)
}

def emails(txt, ddd_dono=None):
    """E-mails de um trecho, em minúscula, sem repetir, já corrigidos."""
    achados, notas = [], []
    for e in RE_EMAIL.findall(txt or ''):
        e = e.strip(' .,;').lower()
        if e in CORRECOES:
            novo, nota = CORRECOES[e]
            if nota not in notas: notas.append(nota)
            e = novo
        if e in RETIRADOS: continue
        if e not in achados: achados.append(e)
    return achados, notas

def telefones(txt, ddd=''):
    """Telefones no padrão (DD) NNNN-NNNN, sem repetir. 0800 fica como está."""
    if not txt: return []
    t = re.sub(r'\s+', ' ', txt)
    t = re.sub(r'\b9\s+(\d{4})\s*-\s*(\d{4})\b', r' 9\1-\2 ', t)   # celular partido
    t = re.sub(r'\b(\d{4,5})\s*-+\s*(\d{4})\b', r' \1-\2 ', t)
    saida = []
    for z in re.findall(r'0800\s?\d{3}\s?\d{3,4}', t):
        z = re.sub(r'\s+', ' ', z).strip()
        if z not in saida: saida.append(z)
    t = re.sub(r'0800\s?\d{3}\s?\d{3,4}', ' ', t)
    for m in re.finditer(r'(?:\((\d{2})\)|\b(\d{2})\s)?\s*(\d{4,5}-\d{4})\b', t):
        d = m.group(1) or m.group(2) or ddd
        n = m.group(3)
        if len(n.split('-')[0]) == 4 and n.startswith('9') and d is None: continue
        f = f'({d}) {n}' if d else n
        if f not in saida: saida.append(f)
    return saida

def completar_ramais(txt):
    """"(62) 3216-7926 / 7927" vira "(62) 3216-7926 / (62) 3216-7927"."""
    partes = [p.strip() for p in (txt or '').split('/') if p.strip()]
    saida, ddd, prefixo = [], '', ''
    for p in partes:
        m = re.match(r'^\((\d{2})\)\s*(\d)(\d{3})-(\d{4})$', p)
        if m:
            ddd, prefixo = m.group(1), m.group(2) + m.group(3)
            saida.append(p); continue
        if re.match(r'^\d{4}$', p) and ddd:
            saida.append(f'({ddd}) {prefixo}-{p}'); continue
        saida.append(p)
    return ' / '.join(dict.fromkeys(saida))

def endereco(s):
    """Endereço arrumado: espaços, abreviaturas e CEP no fim."""
    if not s: return ''
    e = re.sub(r'\s+', ' ', s).strip()
    e = re.sub(r'\bS/\s?N[ºo°]?\b', 's/nº', e, flags=re.I)
    e = re.sub(r'\bN[ºo°]\s*\.?\s*(\d)', r'nº \1', e)
    e = re.sub(r'\bPça\.?\b', 'Praça', e)
    e = re.sub(r'\bQd\.?\s*', 'Qd. ', e)
    e = re.sub(r'\bLt\.?\s*', 'Lt. ', e)
    e = re.sub(r'(\d{2})\.(\d{3})\s?-\s?(\d{3})', r'\1\2-\3', e)   # CEP com ponto
    e = re.sub(r'\bCEP:?\s*', 'CEP ', e, flags=re.I)
    m = re.search(r'(?:CEP )?(\d{5}-\d{3})', e)
    if m:                                    # CEP sempre no fim
        e = (e[:m.start()] + e[m.end():]).strip(' ,-–') + ', CEP ' + m.group(1)
    e = re.sub(r'\s*[,–-]\s*$', '', e)
    e = re.sub(r',\s*,', ',', e)
    return e.strip(' ,-–')

APELIDOS = {   # como a fonte escreve -> nome oficial
 'cidadedegoias':'Goiás', 'cidadegoias':'Goiás',
 'aparecidagoiania':'Aparecida de Goiânia', 'aguaslindas':'Águas Lindas de Goiás',
 'aguaslindadegoias':'Águas Lindas de Goiás', 'saoluis':'São Luís de Montes Belos',
 'cocalzinho':'Cocalzinho de Goiás', 'planaltinadegoias':'Planaltina',
 'santahelena':'Santa Helena de Goiás', 'campinas':'Goiânia',
 'pirancajuba':'Piracanjuba', 'valparaiso':'Valparaíso de Goiás',
 'campoalegre':'Campo Alegre de Goiás', 'terezopolis':'Terezópolis de Goiás',
 'saoluizdemontesbelos':'São Luís de Montes Belos', 'saoluisdosmontesbelos':'São Luís de Montes Belos',
 'floresdgoias':'Flores de Goiás', 'saojoaodparuna':'São João da Paraúna',
}

# A lista de comarcas do TJGO escreve sem o acento; o IBGE registra
# "São Luís de Montes Belos" (código 5220108). Sem isto o município aparece
# duas vezes no seletor do site.
MUN_CORRECOES = {'saoluisdemontesbelos': 'São Luís de Montes Belos'}

def municipios_oficiais():
    """Os 246 municípios de Goiás, extraídos do Cadastro de Autoridades."""
    from p_autoridades import municipios
    d = {chave(m): m for m in municipios()}
    d.update(MUN_CORRECOES)
    return d

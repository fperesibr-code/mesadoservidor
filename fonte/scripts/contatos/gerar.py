# -*- coding: utf-8 -*-
"""Gera ../../ct/goias.csv a partir das fontes oficiais.

    cd fonte/scripts/contatos && python3 gerar.py

Só escreve o CSV se a validação passar. O que ficou duvidoso sai em
revisar.csv, ao lado deste script, em vez de entrar calado na base.
"""
import csv, os, re, sys, collections
import p_autoridades, p_tjgo, p_pm, p_pc, p_redes, p_caixa, p_ses, p_grupos, p_pids, p_bb
from comum import municipios_oficiais, chave, APELIDOS, RE_EMAIL

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.normpath(os.path.join(AQUI, '..', '..', 'ct', 'goias.csv'))
REVISAR = os.path.join(AQUI, 'revisar.csv')
CONFERIDO = '08/12/2026'
COLUNAS = ['grupo','nome','municipio','uf','emails','telefone','endereco','portal','cnpj','observacao']

MODULOS = [(p_autoridades, p_autoridades.FONTE), (p_tjgo, p_tjgo.FONTE),
           (p_pm, p_pm.FONTE), (p_pc, p_pc.FONTE),
           (p_redes, None), (p_caixa, p_caixa.FONTE), (p_ses, p_ses.FONTE),
           (p_grupos, p_grupos.FONTE), (p_pids, p_pids.FONTE),
           (p_bb, p_bb.FONTE)]
FONTE_REDES = {'Conselhos Tutelares de Goiás': p_redes.FONTE_CT,
               'CREAS de Goiás': p_redes.FONTE_CR,
               'CAPS e Rede de Atenção Psicossocial': p_redes.FONTE_CA}

EMAIL_OK = re.compile(r'^[a-z0-9][a-z0-9._%+\-]*@[a-z0-9][a-z0-9.\-]*\.[a-z]{2,}$')
TEL_OK   = re.compile(r'^(\(\d{2}\) \d{4,5}-\d{4}|0800 \d{3} \d{3,4}|\d{4,5}-\d{4}|'
                      r'Disque [^/]+)( ?\(?[^)/]*\)?)?$')
# cara de e-mail de pessoa: iniciais + sobrenome, sem palavra de unidade
# E-mail de pessoa tem cara de "nome.sobrenome"; o de unidade traz palavra de unidade.
PALAVRA_DE_UNIDADE = re.compile(
    r'camara|prefeitura|gabinete|secretaria|administra|contato|atendimento|protocolo|ouvidoria|'
    r'juridico|legislativo|conselho|creas|cras|caps|social|assistencia|comando|batalhao|'
    r'delegacia|pcgo|cartorio|diretoria|coordena|nucleo|divisao|central|setor|superint|'
    r'financeir|licitacao|tesouraria|recepcao|geral|oficial|municipal|presidencia|vice|'
    r'governo|executivo|planejamento|comunicacao|educacao|saude|cultura|esporte|turismo|'
    r'ses|lacen|cremic|cara|cemac|coeg|ceesmi|regulacao|splan|spais|subcic|supcic|superre|'
    r'procset|escritorioprojetos|bipartite|escoladesaude|asstec|dirgeral|sede|infra|obras|'
    r'^pref$|^cam$|^cmr$|^cm$|^adm$|^smas$|^sms$|^sec$|^cmd$|^leg$|^pm$|^pmi$|^ct$|'
    r'^coord$|^psicologia$|^gr$|^semuf$|^promsocial$|^pavan$|^pav$|^pa$|posto', re.I)
PESSOAL = re.compile(r'^[a-z]{3,}\.[a-z]{3,}$')

def coletar():
    for mod, fonte in MODULOS:
        for r in mod.extrair():
            f = fonte or FONTE_REDES[r['grupo']]
            obs = ' '.join(['Fonte: ' + f] +
                           [n[0].upper() + n[1:] + '.' for n in r.get('notas', [])])
            mun = r.get('municipio', '')
            mun = APELIDOS.get(chave(mun), mun)
            yield dict(grupo=r['grupo'], nome=re.sub(r'\s+', ' ', r['nome']).strip(),
                       municipio=mun, uf='GO',
                       emails=' / '.join(r.get('emails', [])),
                       telefone=r.get('telefone', ''), endereco=r.get('endereco', ''),
                       portal=r.get('portal', ''), cnpj=r.get('cnpj', ''), observacao=obs,
                       sem_contato=r.get('sem_contato', ''))

def validar(linhas, oficiais):
    municipios_chave = set(oficiais)
    erros, avisos = [], []
    vistos = collections.Counter()
    por_email = collections.defaultdict(list)
    for i, r in enumerate(linhas, 1):
        onde = f"{r['grupo']} / {r['nome']}"
        if not r['nome']: erros.append((i, onde, 'linha sem nome'))
        if not (r['emails'] or r['telefone']) and not r.get('sem_contato'):
            avisos.append((i, onde, 'sem e-mail e sem telefone'))
        for e in filter(None, r['emails'].split(' / ')):
            if not EMAIL_OK.match(e): erros.append((i, onde, f'e-mail inválido: {e}'))
            if re.search(r'\.gov\.go\.br$|\.go\.br\.gov$|\.gov\.br\.go$', e):
                avisos.append((i, onde, f'domínio fora do padrão .go.gov.br, conferir na fonte: {e}'))
            por_email[e].append(onde)
            local = e.split('@')[0]
            partes = local.split('.')
            nome_k = chave(r['nome'])
            institucional = any(len(p) < 4 or PALAVRA_DE_UNIDADE.search(p)
                                or chave(p) in municipios_chave or chave(p) in nome_k
                                for p in partes)
            if PESSOAL.match(local) and not institucional:
                avisos.append((i, onde, f'e-mail com cara de pessoal: {e}'))
        for t in filter(None, r['telefone'].split(' / ')):
            if not TEL_OK.match(t.strip()): avisos.append((i, onde, f'telefone fora do padrão: {t}'))
        if r['municipio'] and chave(r['municipio']) not in oficiais \
           and chave(r['municipio']) not in APELIDOS:
            avisos.append((i, onde, f"município fora da lista oficial: {r['municipio']}"))
        if r['uf'] != 'GO': erros.append((i, onde, 'UF diferente de GO'))
        if r['endereco'] and re.search(r'\d{5}-\d{3}.+\d', r['endereco']):
            avisos.append((i, onde, 'CEP no meio do endereço'))
        vistos[(chave(r['grupo']), chave(r['nome']), r['emails'])] += 1
    for k, n in vistos.items():
        if n > 1: erros.append((0, k[1], f'linha repetida {n} vezes'))
    for e, onde in por_email.items():
        if len(onde) > 3:
            avisos.append((0, e, f'mesmo e-mail em {len(onde)} unidades: ' + '; '.join(onde[:3]) + '...'))
    return erros, avisos

def main():
    oficiais = {chave(m) for m in p_autoridades.municipios()}
    if len(oficiais) != 246:
        print(f'ERRO: {len(oficiais)} municípios no Cadastro de Autoridades, esperados 246'); return 1
    linhas = [r for r in coletar() if r['emails'] or r['telefone'] or r['endereco']]
    fora = p_tjgo.conferir()
    if fora:
        print('ERRO: e-mail do TJGO que não existe na página:', fora); return 1
    fora = p_grupos.conferir()
    if fora:
        print('ERRO: contato dos Grupos Reflexivos fora da conferência:', fora); return 1
    fora = p_pids.conferir()
    if fora:
        print('ERRO: contato dos PIDs fora da conferência:', fora); return 1
    # Uma grafia só por município. Cada fonte escreve do seu jeito (o Banco
    # Central manda em caixa alta e sem acento, o Cadastro de Autoridades
    # escreve "São Luis"), e grafia dobrada vira município repetido no seletor.
    canon = municipios_oficiais()
    for r in linhas:
        bom = canon.get(chave(r['municipio'] or ''))
        if bom: r['municipio'] = bom
    erros, avisos = validar(linhas, oficiais)
    print(f'{len(linhas)} linhas | {len(erros)} erros | {len(avisos)} para revisar')
    for g, n in collections.Counter(r['grupo'] for r in linhas).most_common():
        print(f'  {n:4d}  {g}')
    with open(REVISAR, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(['linha', 'onde', 'aviso'])
        w.writerows(avisos)
    if erros:
        print('\nNÃO GRAVEI. Erros:')
        for e in erros[:30]: print('   ', e)
        return 1
    linhas.sort(key=lambda r: (r['grupo'], chave(r['municipio']), chave(r['nome'])))
    for r in linhas: r.pop('sem_contato', None)
    with open(SAIDA, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, COLUNAS); w.writeheader(); w.writerows(linhas)
    with open(SAIDA, encoding='utf-8') as f:
        if list(csv.DictReader(f)) != [{k: r[k] for k in COLUNAS} for r in linhas]:
            print('ERRO: o CSV não relê igual ao que foi gerado'); return 1
    print(f'\ngravado: {SAIDA}')
    print(f'revisar: {REVISAR} ({len(avisos)} linhas)')
    return 0

if __name__ == '__main__':
    sys.exit(main())

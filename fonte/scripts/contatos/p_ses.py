# -*- coding: utf-8 -*-
"""Unidades da Secretaria de Estado da Saúde de Goiás (saude.go.gov.br).

O portal lista a caixa da unidade e, em muitas, o e-mail pessoal de quem
responde por ela. Entram só as caixas institucionais; quando a unidade não
tem nenhuma, ela fica com endereço e telefone.
"""
import re
from comum import texto, emails, telefones, endereco

FONTE = 'Portal da Secretaria de Estado da Saúde de Goiás (consulta de 08/12/2026).'
# nome.sobrenome@ é de pessoa; o resto é caixa de unidade
PESSOAL = re.compile(r'^[a-z]{3,}\.[a-z]{3,}@')
UNIDADE = re.compile(r'saude|ses|lacen|cremic|cara|cemac|coeg|ceesmi|bipartite|conselho|'
                     r'regulacao|splan|spais|subcic|supcic|superre|procset|escritorio|'
                     r'gabinete|escoladesaude|asstec|dirgeral|ccfsesgo|super', re.I)

def extrair():
    bloco, nome = [], ''
    def fechar(nome, bloco):
        if not nome: return None
        txt = '\n'.join(bloco)
        ems, nt = emails(txt)
        ems = [e for e in ems if UNIDADE.search(e.split('@')[0]) or not PESSOAL.match(e)]
        end, tel = '', []
        for l in bloco:
            if re.match(r'^\s*(E-?mail|Telefone|Fone|Recep|Diretoria|Secretaria|Pedagogia|'
                        r'Equipe|SEI|Hor[áa]rio|Segunda)', l, re.I):
                m = re.match(r'^\s*(?:Telefone|Fone|Recep[çc][ãa]o|Diretoria|Secretaria|'
                             r'Pedagogia|Equipe[^:]*)\s*:\s*(.+)$', l, re.I)
                if m: tel += [t for t in telefones(m.group(1), ddd='62') if t not in tel]
                continue
            if not end and re.search(r'\bCEP\b|\d{5}\s?-\s?\d{3}', l): end = l.strip()
        # sem caixa institucional, só entra equipamento com nome próprio
        EQUIPAMENTO = re.compile(r'LACEN|CEMAC|CREMIC|C\.?A\.?RA|COEG|CEESMI|SIATE|Creche|'
                                 r'Conselho|Escola de Sa[úu]de|Laborat[óo]rio|Centro Estadual', re.I)
        if not ems and not EQUIPAMENTO.search(nome): return None
        if not (ems or tel): return None
        return dict(grupo='Órgãos do Estado de Goiás',
                    nome='Secretaria de Estado da Saúde - ' + nome, municipio='Goiânia',
                    emails=ems, telefone=' / '.join(tel),
                    endereco=endereco(re.sub(r'\s*[-–]\s*GO\b.*$', '', end)),
                    portal='www.saude.go.gov.br', notas=nt)
    for bruto in texto('ses-unidades.txt'):
        l = bruto.rstrip()
        if not l.strip():
            r = fechar(nome, bloco)
            if r: yield r
            nome, bloco = '', []
            continue
        if not nome and not re.match(r'^\s*(E-?mail|Telefone|Fone|Av|Rua|R\.|Pra|SEI|Hor[áa]rio|Segunda)', l, re.I):
            nome = re.sub(r'\s*\(não está ativo\)\s*$', '', l.strip())
        else:
            bloco.append(l)
    r = fechar(nome, bloco)
    if r: yield r

if __name__ == '__main__':
    r = list(extrair()); print(len(r), 'unidades da SES')
    print('sem e-mail:', sum(1 for x in r if not x['emails']))
    for x in r[:4]: print('  ', x['nome'][:56], '|', (x['emails'] or ['(só telefone)'])[0])

import pandas as pd, json, re, unicodedata
F="Calendário de feriados do TJGO de {y} (art. 123 do RITJGO e art. 91 do COJEG)"
def E(d,desc,kind="feriado",fund=None,only=None,y=None):
    y=y or d[:4]; return dict(d=d,desc=desc,kind=kind,fund=fund or F.format(y=y),only=only)
AUX=["Goiânia","Iporá","Leopoldo de Bulhões","Senador Canedo"]
T=[]
# 2024
T+= [E("2024-01-01","Ano Novo"),E("2024-02-12","Carnaval"),E("2024-02-13","Carnaval"),E("2024-02-14","Carnaval (expediente a partir das 12h)","reduzido"),
 E("2024-03-27","Semana Santa"),E("2024-03-28","Semana Santa"),E("2024-03-29","Semana Santa"),E("2024-05-01","Dia do Trabalho"),
 E("2024-05-24","Dia de Nossa Senhora Auxiliadora (restrito ao Tribunal e às comarcas de Goiânia, Iporá, Leopoldo de Bulhões e Senador Canedo)",only=AUX),
 E("2024-05-30","Corpus Christi"),E("2024-05-31","Ponto facultativo em todo o Poder Judiciário estadual"),
 E("2024-07-22","Fundação da Cidade de Goiás (transferido de 26/7)",fund="Calendário de feriados do TJGO de 2024 e Decreto Judiciário nº 2.663/2024"),
 E("2024-10-24","Aniversário de Goiânia (feriado no Tribunal e em todas as comarcas)"),
 E("2024-11-01","Dia do Servidor Público (transferido de 28/10)",fund="Lei estadual nº 20.756/2020 e Decreto Judiciário nº 4.407/2024"),
 E("2024-11-15","Proclamação da República"),E("2024-11-20","Dia da Consciência Negra"),E("2024-12-25","Natal")]
# 2025
T+= [E("2025-01-01","Ano Novo"),E("2025-03-03","Carnaval"),E("2025-03-04","Carnaval"),E("2025-03-05","Carnaval (expediente a partir das 12h)","reduzido"),
 E("2025-04-16","Semana Santa"),E("2025-04-17","Semana Santa"),E("2025-04-18","Semana Santa"),E("2025-04-21","Tiradentes"),E("2025-05-01","Dia do Trabalho"),
 E("2025-05-02","Ponto facultativo em todo o Poder Judiciário estadual (após o Dia do Trabalho)",fund="Decreto Judiciário nº 2.163/2025"),
 E("2025-05-24","Dia de Nossa Senhora Auxiliadora (restrito ao Tribunal e às comarcas de Goiânia, Iporá, Leopoldo de Bulhões e Senador Canedo)",only=AUX),
 E("2025-06-19","Corpus Christi"),E("2025-06-20","Ponto facultativo em todo o Poder Judiciário estadual (após Corpus Christi)",fund="Decreto Judiciário nº 2.947/2025"),
 E("2025-07-26","Fundação da Cidade de Goiás"),E("2025-09-07","Independência do Brasil"),E("2025-10-12","Nossa Senhora Aparecida"),
 E("2025-10-24","Aniversário de Goiânia (feriado no Tribunal e em todas as comarcas)"),E("2025-10-27","Ponto facultativo em todo o Poder Judiciário estadual (véspera do Dia do Servidor)",fund="Decreto Judiciário nº 4.733/2025"),
 E("2025-10-28","Dia do Servidor Público",fund="Lei estadual nº 20.756/2020 (calendário de feriados do TJGO de 2025)"),
 E("2025-11-02","Finados"),E("2025-11-15","Proclamação da República"),E("2025-11-20","Dia da Consciência Negra"),E("2025-11-21","Ponto facultativo em todo o Poder Judiciário estadual (após a Consciência Negra)",fund="Decreto Judiciário nº 5.222/2025"),
 E("2025-12-08","Dia da Justiça",fund="Art. 123 do RITJGO (calendário de feriados do TJGO de 2025)"),E("2025-12-25","Natal")]
# 2026
T+= [E("2026-01-01","Ano Novo"),E("2026-02-16","Carnaval"),E("2026-02-17","Carnaval"),E("2026-02-18","Carnaval (expediente a partir das 12h)","reduzido"),
 E("2026-03-20","Ponto facultativo em todo o Poder Judiciário do Estado de Goiás (MotoGP em Goiânia)",fund="Decreto Judiciário nº 1.130/2026"),
 E("2026-04-01","Semana Santa"),E("2026-04-02","Semana Santa"),E("2026-04-03","Semana Santa"),E("2026-04-20","Ponto facultativo em todo o Poder Judiciário estadual (véspera de Tiradentes)",fund="Decreto Judiciário nº 1.738/2026"),
 E("2026-04-21","Tiradentes"),E("2026-05-01","Dia do Trabalho"),
 E("2026-05-24","Dia de Nossa Senhora Auxiliadora (restrito ao Tribunal e às comarcas de Goiânia, Iporá, Leopoldo de Bulhões e Senador Canedo)",only=AUX),
 E("2026-06-04","Corpus Christi"),E("2026-06-05","Ponto facultativo em todo o Poder Judiciário estadual (após Corpus Christi)",fund="Decreto Judiciário nº 2.558/2026"),E("2026-07-26","Fundação da Cidade de Goiás"),
 E("2026-09-07","Independência do Brasil"),E("2026-10-12","Nossa Senhora Aparecida"),E("2026-10-24","Aniversário de Goiânia (feriado no Tribunal e em todas as comarcas)"),
 E("2026-10-30","Dia do Servidor Público (transferido de 28/10)",fund="Lei estadual nº 20.756/2020 e Decreto Judiciário nº 5.123/2026"),
 E("2026-11-02","Finados"),E("2026-11-15","Proclamação da República"),E("2026-11-20","Dia da Consciência Negra"),
 E("2026-12-07","Ponto facultativo em todo o Poder Judiciário estadual (véspera do Dia da Justiça)",fund="Decreto Judiciário nº 5.998/2026"),E("2026-12-08","Dia da Justiça",fund="Art. 123 do RITJGO (calendário de feriados do TJGO de 2026)"),E("2026-12-25","Natal")]
T+= [E("2024-03-18","Ponto facultativo municipal: suspensão do expediente forense e dos prazos","suspensao",fund="Decreto Judiciário nº 1.160/2024",only=["Inhumas"]),
 E("2024-03-19","Aniversário de Inhumas: suspensão do expediente forense e dos prazos","suspensao",fund="Decreto Judiciário nº 1.160/2024",only=["Inhumas"]),
 E("2026-08-14","Dia do Evangélico: suspensas as atividades presenciais (o decreto não menciona prazos)","aviso",fund="Decreto Judiciário nº 4.229/2026",only=["Estrela do Norte"]),
 E("2026-08-31","Padroeiro São José: suspensão do expediente e dos prazos","suspensao",fund="Decreto Judiciário nº 4.704/2026",only=["Mossâmedes"]),
 E("2026-09-08","Padroeira Santa Maria Eterna: suspensão do expediente forense e dos prazos","suspensao",fund="Decreto Judiciário nº 4.584/2026",only=["Petrolina de Goiás"]),
 E("2026-09-15","Aniversário da cidade: suspensão do expediente forense e dos prazos","suspensao",fund="Decreto Judiciário nº 4.577/2026",only=["Orizona"])]
REC=[dict(a="2024-12-20",b="2025-01-06",fund="Art. 123 do RITJGO (calendário de feriados do TJGO de 2024)"),
     dict(a="2025-12-20",b="2026-01-06",fund="Art. 123 do RITJGO (calendário de feriados do TJGO de 2025)"),
     dict(a="2026-12-20",b="2027-01-06",fund="Art. 123 do RITJGO (calendário de feriados do TJGO de 2026)")]
SUS=[dict(a="2026-11-12",b="2026-11-13",desc="Suspensão nacional dos prazos (instabilidade do Microsoft 365); prazos voltam a fluir em 16/11/2026",fund="Portaria CNJ nº 551, de 13/11/2026 (DJe/CNJ nº 272/2026)")]
# municipais
v=pd.read_excel('src/municipais.ods',engine='odf',header=None).iloc[3:]
MES={m:i+1 for i,m in enumerate("janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro".split())}
nrm=lambda s:unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()
MUN={};MOV={}
for _,r in v.iterrows():
    c=str(r[0]).strip();dd=r[1];desc=str(r[2]).strip() if str(r[2])!='nan' else '';lei=str(r[3]).strip() if str(r[3])!='nan' else ''
    if c=='nan':continue
    fund=("Feriado municipal: "+lei) if lei else "Feriado municipal (lista de feriados municipais nas comarcas do TJGO)"
    if hasattr(dd,'month'):
        MUN.setdefault(c,[]).append(dict(md=f"{dd.month:02d}-{dd.day:02d}",desc=desc,fund=fund));continue
    t=nrm(str(dd));m=re.match(r'^(\d{1,2})(?:\s*e\s*(\d{1,2}))?\s*(?:/|de)\s*([a-z]+)',t)
    if m and m.group(3) in MES and not re.search(r'segunda|domingo|sabado|movel|semana',t):
        for d in [m.group(1),m.group(2)]:
            if d:MUN.setdefault(c,[]).append(dict(md=f"{MES[m.group(3)]:02d}-{int(d):02d}",desc=desc,fund=fund))
    else: MOV.setdefault(c,[]).append(dict(txt=str(dd).strip(),desc=desc,fund=fund))
com=sorted(set(MUN)|set(MOV),key=lambda s:nrm(s))
json.dump(dict(T=T,REC=REC,SUS=SUS,MUN=MUN,MOV=MOV,COM=com,MUNUPD="16/11/2026"),open('data.json','w'),ensure_ascii=False)
print(len(T),len(com),sum(len(x) for x in MUN.values()),sum(len(x) for x in MOV.values()))
print(MUN['Hidrolândia'],MUN.get('Goiatuba'),MUN.get('Panamá'),MUN.get('Paranaiguara'),MOV.get('Panamá'))

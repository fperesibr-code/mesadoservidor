import sys,json,re
from bs4 import BeautifulSoup
s=open(sys.argv[1],encoding='latin-1').read()
soup=BeautifulSoup(s,'html.parser')
rows=[]
for tr in soup.find_all('tr'):
    tds=tr.find_all('td',recursive=False)
    if len(tds)<18: continue
    txt=[t.get_text(' ',strip=True) for t in tds]
    if not re.fullmatch(r'\d+',txt[5] or ''): continue
    lvl=next((i for i in range(5) if txt[i]),None)
    rows.append(dict(level=lvl,name=txt[lvl] if lvl is not None else '',code=int(txt[5]),parent=txt[6],compl=txt[7],mov=txt[8],gloss=txt[13],inat=txt[16]))
json.dump(rows,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
print(len(rows))
for r in rows[:8]: print(r)

import sys,re,json
lines=open(sys.argv[1],encoding='utf-8').read().splitlines()
out={}
for l in lines:
    l=l.rstrip('\r')
    m=re.match(r'^\s*(\d+)\t(\d+)\t(.+?)\s*\(CNJ:(\d+)\)\s*$',l)
    if m: out[int(m.group(2))]=dict(id=int(m.group(2)),nome=m.group(3).strip(),cnj=int(m.group(4)))
print(len(out))
json.dump(sorted(out.values(),key=lambda x:x['nome']),open(sys.argv[2],'w'),ensure_ascii=False,indent=0)

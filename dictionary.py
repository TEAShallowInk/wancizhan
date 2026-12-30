import csv,json,re,collections
D={}
for w,p,_,t,_,_,_,tags,b,f,*rest in csv.reader(open('.cache/ecdict.csv',encoding='utf8')):
 if f=="frq" or not re.fullmatch("[a-z][a-z'-]+",w) or not t or not(tags or f.isdigit() and 0<int(f)<=20000):continue
 D[w]=[p,t.replace('\\n','\n').split('[网络]')[0][:240],tags,int(f or 0) or int(b or 0) or 999999]
print(len(D),collections.Counter(x for v in D.values() for x in v[2].split()))
open('words.js','w',encoding='utf8').write('window.lex='+json.dumps(dict(sorted(D.items(),key=lambda i:i[1][-1])),ensure_ascii=False))


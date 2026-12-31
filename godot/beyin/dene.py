# ek parçaların mantık sınaması
import sys
s=open('sor.py').read();i=s.index('JS=sys.argv[1]') if 'JS=sys.argv[1]' in s else s.index('import sys');exec(s[:i].replace("scratchpad/kayit_sina'","scratchpad/kayit_dene'"))
def js(k):
    for t,d in kare([['js',k]]):
        if t==41:
            r=json.loads(d);return r
def ilerle(n):
    for i in range(n):kare()
for l in open(sys.argv[1]).read().split('\n'):
    if not l.strip() or l.startswith('#'):continue
    a,_,b=l.partition('@@');n=int(b or 1);r=js(a) if a.strip() else None;ilerle(n)
    if r is not None and r!=0:print(str(r)[:700],flush=True)
p.kill()

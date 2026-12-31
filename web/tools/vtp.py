import re,numpy as np,base64,struct,zlib
def vtp(n,G='r/osim/Geometry/'):
    t=open(G+n+'.vtp',errors='ignore').read()
    p=re.search(r'<Points>.*?<DataArray[^>]*format="(\w+)"[^>]*>(.*?)</DataArray>',t,re.S);v=np.array(p[2].split(),float).reshape(-1,3)
    s=re.search(r'<Polys>(.*?)</Polys>',t,re.S)[1];D=re.findall(r'<DataArray[^>]*Name="(\w+)"[^>]*>(.*?)</DataArray>',s,re.S);D={a:np.array(b.split(),int) for a,b in D};F=[];o=0
    for e in D['offsets']:
        q=D['connectivity'][o:e];o=e
        for i in range(1,len(q)-1):F.append((q[0],q[i],q[i+1]))
    return v,np.array(F)

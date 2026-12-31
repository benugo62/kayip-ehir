import gzip,json,struct,numpy as np
A='npm/ara/package/assets/'
T={'Uint32Array':np.uint32,'Uint8Array':np.uint8,'Float32Array':np.float32,'Int16Array':np.int16,'Uint16Array':np.uint16,'Int8Array':np.int8}
def pack(f):
    d=gzip.open(A+f).read(); n=struct.unpack('<I',d[4:8])[0]; j=json.loads(d[8:8+n]); o=8+n
    while o%4:o+=1
    r={a['name']:np.frombuffer(d,T[a['type']],a['length'],o+a['offset']) for a in j['arrays']}
    return j['meta'],r

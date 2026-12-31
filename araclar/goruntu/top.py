import sys,os
from PIL import Image
S='/tmp/claude-0/s/255383401355/scratchpad/';c=int(sys.argv[1]);w=int(sys.argv[2]);L=sys.argv[3:];h=w*9//16;W=Image.new('RGB',(c*w,-(-len(L)//c)*h))
for i,n in enumerate(L):
    p=S+'gd/'+n+'.png'
    if os.path.exists(p):W.paste(Image.open(p).convert('RGB').resize((w,h)),(i%c*w,i//c*h))
W.save(S+'out/z.png')

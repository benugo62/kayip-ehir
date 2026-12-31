import sys,os
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/255383401355/scratchpad/';d=sys.argv[1];L=[a for a in sys.argv[2:] if os.path.exists(S+f'gd/{d}/{a}.png')]
I=[Image.open(S+f'gd/{d}/{a}.png').convert('RGB') for a in L];h=I[0].height;c=1 if len(L)<8 else 1
W=Image.new('RGB',(I[0].width,h*len(L)));D=ImageDraw.Draw(W)
for i,(a,m) in enumerate(zip(L,I)):W.paste(m,(0,i*h));D.text((6,i*h+4),a,fill=(255,0,0))
W.save(S+'out/z.png');print(W.size)

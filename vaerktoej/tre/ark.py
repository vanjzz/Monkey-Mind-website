from PIL import Image;import sys,os
N=sys.argv[1:];A=Image.new('RGB',(1920,540*((len(N)+1)//2)))
for i,n in enumerate(N):
    if os.path.exists(f'/tmp/s-{n}.png'):A.paste(Image.open(f'/tmp/s-{n}.png').convert('RGB').resize((960,540)),(i%2*960,i//2*540))
A.save('/tmp/ark.png')

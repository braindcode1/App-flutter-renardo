import sys,numpy as np,colorsys
from PIL import Image,ImageDraw,ImageFont
import os; F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/fonts/Baloo2-800.ttf')
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)])/255
def peindre(src,dst,poil,pull,texte=None):
    a=np.array(Image.open(src).convert('RGB')).astype(float)/255
    if texte is not None: # efface l'ancien texte : la zone du pull redevient unie
        im=Image.fromarray((a*255).astype('uint8')); d=ImageDraw.Draw(im); n=im.width/1100
        # zone du texte (texture couchée) : x 352-462, y 940-1072 sur 1100
        z=[int(v*n) for v in (346,930,466,1081)]
        b=a[z[1]:z[3],z[0]:z[2]]; m=(b.max(2)-b.min(2)<.25)&(b.max(2)>.5); jaune=(b[...,0]>.6)&(b[...,2]<.4)&(b[...,1]>.45); cl=(b[...,0]>.17)
        fond=np.median(b[~(m|jaune|cl)],axis=0); orange=(b[...,0]>.75)&(b[...,1]<.55)
        noir=b.max(2)<.1; b[~orange&~noir]=fond
        a[z[1]:z[3],z[0]:z[2]]=b
    if texte is not None: # morceaux de lettres restés sur les pièces voisines du devant du pull
        M=np.array(Image.open('masque.png'))>0; cl=(a.min(2)>.35)|((a[...,0]>.55)&(a[...,2]<.45)&(a[...,1]>.42)); cl|=(a[...,0]>.17)&(a[...,2]>.3)
        a[M&cl]=fond
    mx,mn=a.max(2),a.min(2);c=mx-mn;s=np.where(mx>0,c/np.maximum(mx,1e-6),0)
    r,g,b=a[...,0],a[...,1],a[...,2]
    h=np.where(mx==r,((g-b)/np.maximum(c,1e-6))%6,np.where(mx==g,(b-r)/np.maximum(c,1e-6)+2,(r-g)/np.maximum(c,1e-6)+4))*60
    o=a.copy()
    k=np.clip((s-.12)/.7,0,1)*(((h<48)|(h>350))&(c>.04)); nv=hx(poil)[None,None]*np.minimum(1.12,mx/.93)[...,None]
    o=o*(1-k[...,None])+nv*k[...,None]
    k=np.clip((s-.5)/.2,0,1)*((h>195)&(h<240)); nv=hx(pull)[None,None]*np.clip(mx/.49,.35,1.35)[...,None]
    o=o*(1-k[...,None])+nv*k[...,None]
    im=Image.fromarray((np.clip(o,0,1)*255).astype('uint8')).resize((2048,2048) if texte is not None else (512,512),Image.LANCZOS)
    if texte:
        n=2048/1100; L=Image.new('RGBA',(int(128*n),int(96*n)),(0,0,0,0)); d=ImageDraw.Draw(L); mots=texte.split('\n')
        for i,t in enumerate(mots):
            t_=33 if i==len(mots)-1 else 24
            while True:
                f=ImageFont.truetype(F,int(t_*n)); w=d.textlength(t,font=f)
                if w<104*n: break
                t_-=1
            d.text((L.width/2,(24 if i==0 and len(mots)>1 else 56)*n),t,font=f,fill='white',anchor='mm')
        # livre dessiné dessous
        cx,y=L.width/2,76*n; e=11*n
        for q in(-1,1): d.line([(cx,y+3*n),(cx+q*e*.6,y),(cx+q*e*1.5,y+1.5*n),(cx+q*e*1.5,y+13*n),(cx+q*e*.6,y+12*n),(cx,y+15*n),(cx,y+3*n)],fill='white',width=int(2.2*n),joint='curve')
        L=L.rotate(90,expand=True); im.paste(L,(int(357*n),int(943*n)),L)
    im.save(dst)

def rugosite(src,dst):
    im=Image.open(src).convert('RGB'); n=im.width/1100; z=tuple(int(v*n) for v in (346,930,466,1081)); a=np.array(im.crop(z)); im.paste(tuple(int(x) for x in np.median(a.reshape(-1,3),axis=0)),z); im.save(dst)
def relief(src,dst):
    im=Image.open(src).convert('RGB'); n=im.width/1100; im.paste((128,128,255),tuple(int(v*n) for v in (346,930,466,1081))); im.save(dst)

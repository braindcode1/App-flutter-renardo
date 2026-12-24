from PIL import Image; import glob,os
O='/tmp/claude-0/s/853853883817/scratchpad/payant/assets/eleves/accessoires/'; os.makedirs(O,exist_ok=True); L=sorted(glob.glob('vig/*.png')); w=Image.new('RGB',(200*7,600),'white')
for i,f in enumerate(L):
    im=Image.open(f).convert('RGBA'); 
    if 'jambes_jean' in f: im=im.crop(im.getchannel('A').point(lambda a:255*(a>40)).getbbox()); im=im.crop((0,int(im.height*.0),im.width,int(im.height*.76)))
    im=im.crop(im.getchannel('A').point(lambda a:255*(a>40)).getbbox()); im.thumbnail((200,200)); c=Image.new('RGBA',(200,200)); c.paste(im,((200-im.width)//2,(200-im.height)//2)); c.save(O+os.path.basename(f)[:-4]+'.webp',quality=86); w.paste(c,(i%7*200,i//7*200),c)
w.save('vig.png')

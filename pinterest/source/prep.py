from PIL import Image, ImageFilter
import numpy as np, json
R='/home/claude/gameflation'
b=np.asarray(Image.open(R+'/art/banner-desktop.webp').convert('RGB')).astype(float)[120:292,48:956]
bg=b[2,2]; red=np.array([238,58,36.]); ink=np.array([26,16,48.])
isred=(b[...,0]>150)&(b[...,2]<120)
a=np.where(isred,np.clip((bg[2]-b[...,2])/(bg[2]-red[2]),0,1),np.clip((bg[0]-b[...,0])/(bg[0]-ink[0]),0,1))
xs=np.arange(b.shape[1])
# red letters start where the F begins; edge pixels inherit side by hue
redside=isred|((b[...,0]-b[...,2])>70)
for name,dark in(('dark',ink),('light',np.array([255,240,208.]))):
    o=np.zeros(b.shape[:2]+(4,)); o[...,:3]=np.where(redside[...,None],red,dark); o[...,3]=a*255
    im=Image.fromarray(o.astype('uint8'),'RGBA'); im.save(f'a/wm-{name}.png'); print(im.size,bg)
h=json.load(open(R+'/data/hardware.json')); h=h if isinstance(h,list) else next(v for v in h.values() if isinstance(v,list))
for x in h:
    if (x.get('imgCredit') or {}).get('licence','').lower() in('public domain','cc0'):
        im=Image.open(R+x['img']).convert('RGBA'); im=im.resize((im.width*2,im.height*2),Image.LANCZOS); im=im.crop(im.getbbox())
        im.filter(ImageFilter.UnsharpMask(1.6,70,2)).save(f"a/{x['id']}.png")

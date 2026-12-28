"""Готовит картины старых мастеров (общественное достояние) для теста One Night at Hogwarts.
python3 prepare.py <папка с исходниками *.png> <папка themed>. Источники и авторы — в README."""
import sys,cv2,numpy as np
src,out=sys.argv[1:3]
# имя: (обрезка x0,y0,x1,y1, гамма, яркость, насыщенность, оттенок BGR)
P={'boats':(12,10,2496,1880,1.0,.92,.95,(1,1,1)),
 'school':(4,4,2588,1560,1.45,.80,1,None),
 'library':(8,8,1326,2100,1.25,.80,.72,(.92,.95,1.04)),
 'glasshouse':(640,0,1840,1190,1.2,.84,.62,(1.06,1.0,.86)),
 'bottles':(10,60,1524,1970,.72,1.0,1,(1,1,1)),
 'observatory':(78,60,1272,1830,.86,1.02,1,(1,1,1)),
 'forest':(12,60,2720,1735,1.15,.92,.9,(1,1,1)),
 'sunrise':(12,30,2496,1900,1.0,.95,1,(1,1,1))}
for k,(x0,y0,x1,y1,g,b,s,t) in P.items():
    im=cv2.imread(f'{src}/{k}.png')[y0:y1,x0:x1]
    if k=='observatory': # панель с аркой: светлые углы за аркой закрываем тёмным
        h,ww=im.shape[:2]; m=np.zeros((h,ww),np.uint8); cv2.ellipse(m,(ww//2,560),(ww//2-22,520),0,180,360,255,-1); m[560:]=255
        m=cv2.GaussianBlur(m,(0,0),14)[:,:,None]/255.; im=(im*m+np.float32([14,17,20])*(1-m)).astype(np.uint8)
    if k=='library': # запас потолка сверху, чтобы заголовок не ложился на лицо
        n=760; top=cv2.GaussianBlur(im[:n][::-1],(0,0),7)*np.linspace(.35,1,n)[:,None,None]
        im=np.vstack([top.astype(np.uint8),im])
    w=1650 if im.shape[1]>1650 else im.shape[1]
    im=cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    if t is None: # чёрно-белая репродукция: тонируем в ночной синий с тёплым светом
        l=cv2.GaussianBlur(im.mean(2),(0,0),.8); l=np.clip((l-.07)/.91,0,1)**g
        xs=[0,.35,.7,1]; im=np.dstack([np.interp(l,xs,c) for c in ([.105,.30,.48,.68],[.078,.25,.49,.82],[.066,.21,.50,.92])]).astype(np.float32)*b
        yy=np.linspace(0,1,im.shape[0],dtype=np.float32)[:,None,None]; warm=np.exp(-((yy-.72)/.24)**2)*.55*np.clip(l[:,:,None]*1.8,0,1)
        im=im*(1-warm)+im*np.float32([.50,.98,1.42])*warm*1.15
    else:
        l=im.mean(2,keepdims=True); im=np.clip((l+(im-l)*s)*np.float32(t),0,1)**g*b
    cv2.imwrite(f'{out}/lantern-{k}.webp',(np.clip(im,0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,72])

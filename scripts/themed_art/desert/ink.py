"""Фото из общественного достояния -> комиксовые фоны темы desert (тушь, плоские тона, растр, палитра главы).
python3 ink.py <папка с исходниками *.png> <папка themed>. Источники — в README."""
import sys,cv2,numpy as np
src,out=sys.argv[1:3]
H=lambda s:np.array([int(s[i:i+2],16) for i in (4,2,0)],np.float32)
# имя: (палитра от тени к свету, гамма, доля собственного цвета фото)
P={'road':(['0d0f14','3a2a1c','8a5a22','d79a2e','f4d98a'],1.0,.42),
 'motel':(['08090f','1d1830','6b1d2c','e0452f','ffe2a8'],.62,.62),
 'city':(['070a10','0f1e26','1f4a4a','e09a2c','ffe9a6'],.45,.35),
 'noon':(['14130f','4b3a22','a87a34','e6c164','fbeec2'],.95,.40),
 'night':(['070c12','12282c','1f5550','5fa283','d9e3a0'],.95,.35),
 'storm':(['0c0e10','2c3230','68705a','b9ab6a','e6d592'],1.5,.30),
 'snow':(['0b0f16','27394a','6a8797','b7cbd0','f1f3e8'],1.25,.18),
 'sunset':(['0a0a10','2a1a26','7c2f2a','e07a2c','ffd98a'],.85,.35)}
for k,(pal,g,own) in P.items():
    im=cv2.imread(f'{src}/{k}.png'); W=1650 if k!='motel' else 1100
    im=cv2.resize(im,(W,round(im.shape[0]*W/im.shape[1])),interpolation=cv2.INTER_AREA if im.shape[1]>W else cv2.INTER_CUBIC)
    if k=='city': im=cv2.addWeighted(cv2.dilate(im,np.ones((3,3))),1.5,cv2.GaussianBlur(im,(0,0),26),3.2,0)
    h,w=im.shape[:2]; soft=cv2.pyrMeanShiftFiltering(im,9,26,maxLevel=2)
    L=cv2.cvtColor(soft,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    lo,hi=np.percentile(L,1),np.percentile(L,99.3); L=np.clip((L-lo)/(hi-lo),0,1)**g
    if k=='city': # тёмное небо с заревом над огнями
        y=np.linspace(0,1,h,dtype=np.float32)[:,None]; L=np.maximum(L,.42*np.exp(-((y-.45)/.16)**2)*(y<.46)+.10)
    N=6; q=L*N; f=np.floor(q); L2=(f+np.clip((q-f-.5)*7+.5,0,1))/N        # плоские тона с узким переходом
    xs=np.linspace(0,1,len(pal)); C=np.stack([H(c) for c in pal])
    tone=np.dstack([np.interp(L2,xs,C[:,i]) for i in range(3)]).astype(np.float32)
    hsv=cv2.cvtColor(soft,cv2.COLOR_BGR2HSV); hsv[...,1]=cv2.convertScaleAbs(hsv[...,1],alpha=1.25)
    col=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR).astype(np.float32); col*= (np.maximum(L2,.03)/np.maximum(col.mean(2)/255,.06)).clip(.4,1.6)[...,None]
    img=tone*(1-own)+np.clip(col,0,255)*own
    # растр в полутенях
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); s=7.5; a=np.pi/4; u=(xx*np.cos(a)+yy*np.sin(a))/s; v=(-xx*np.sin(a)+yy*np.cos(a))/s
    d=np.hypot(u-np.round(u),v-np.round(v)); r=np.clip(.62-L*1.05,0,.44)*(L>.07); dots=np.clip((r-d)*s/1.2+.5,0,1)*(r>.02)
    img*=1-.38*dots[...,None]
    # тушь: разность гауссиан
    G=cv2.cvtColor(cv2.bilateralFilter(im,9,40,7),cv2.COLOR_BGR2GRAY).astype(np.float32)/255
    e=cv2.GaussianBlur(G,(0,0),1.1)-.985*cv2.GaussianBlur(G,(0,0),2.6)
    ink=np.clip((-e-.004)*48,0,1)*(0 if k=='city' else 1); ink=cv2.GaussianBlur(ink.astype(np.float32),(0,0),.6)
    img=img*(1-ink[...,None]*.92)+H(pal[0])*ink[...,None]*.92
    vg=1-.30*np.clip(np.hypot((xx/w-.5)*1.5,(yy/h-.55)*1.4)-.35,0,1); img*=vg[...,None]
    cv2.imwrite(f'{out}/desert-{k}.webp',np.clip(img,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,68])

"""Para reproduzir, execute python3 -B arte/logo/pintar.py 1 ou 2 a partir da raiz."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageChops
import numpy as np
import sys
pasta=Path('arte/logo')
n=int(sys.argv[1])
def arr(im):
    return np.array(im,dtype=np.float32)
def img(a):
    return Image.fromarray(np.clip(a+.5,0,255).astype('uint8'))
def blur(a,r):
    return arr(img(a).filter(ImageFilter.GaussianBlur(r)))
def lim(a):
    return np.clip(a,0,1)
def mistura(a,b,f):
    return a+(np.array(b,np.float32)-a)*lim(f)[...,None]
orig=Image.open('web/marca.png')
r,g,b=arr(orig).transpose(2,0,1)
y,x=np.indices(r.shape)
textura=Image.open(pasta/['guache.png','impressao.png'][n-1])
if n==2:
    # Redistribuir as falhas do rolo em cada letra, pelos vazios da marca.
    limite_a=553+np.maximum(0,y-238)*.314
    limite_m=np.where(y<500,962,1007)
    escala=np.where(x<limite_a,.86,np.where(x<np.where(y>611,1330,limite_m),.94,np.where(x<np.maximum(1531,1680-.24*y),.8,1)))
    linhas=escala*y
    i=linhas.astype(int)
    matriz=np.array(textura)
    textura=img(mistura(matriz[i,x].astype('f'),matriz[np.minimum(723,i+1),x],linhas-i))
t=arr(textura)
tr,tg,tb=t.transpose(2,0,1)
tom=arr(textura.convert('L'))
# O canal vermelho retém a aliança. Remover grãos soltos na silhueta sem fechar o fio da lâmina.
base=lim((r-45)/145)
zona=(x>804)&(x<884)&(y>150)&(y<286)
fio=(x>710)&(x<732)&(y>187)
mascara=img(base*255)
suave=arr(mascara.filter(ImageFilter.MedianFilter(3)))/255
base=np.where(fio|zona,base,np.maximum(base,suave))
anel=zona & ((b<r*.51)&(r-g>17) | (y>=200))
anel=arr(img(anel*255).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.55)))/255
# Expandir ou retrair a tinta só junto à borda conforme as cerdas e a porosidade da própria matriz.
media=blur(tom,8)
fibra=tom-blur(tom,2)
traco=blur(tom,1)-media
delta=np.clip((traco*.105+fibra*.074) if n==1 else (traco*.086+fibra*.061),-2.65,2.65)
delta*=.67 if n==1 else .64
delta*=np.where(fio|zona|((x>670)&(x<770)&(y<187)),.48,1)
a=base.copy()
for sinal,op in [(1,ImageFilter.MaxFilter),(-1,ImageFilter.MinFilter)]:
    borda=img(base*255)
    for i in range(3):
        prox=borda.filter(op(3))
        a+=lim(delta*sinal-i)*(arr(prox)-arr(borda))/255
        borda=prox
a=blur(a*255,.36)/255
# Veladuras internas onde a tinta deixa aparecer o fundo ou a aresta foge da luz.
def falta(dx,dy,raio):
    return 1-np.roll(blur(a*255,raio),(-dy,-dx),axis=(0,1))/255
azul=(33,42,69)
terra=(143,69,44)
baixo=falta(6,10,6)
direita=falta(3,4,1.5)
esquerda=falta(-3,2,2)
if n==1:
    tinta=t+[4,7,16]
    frio=lim((226-media)/65)*lim((30-(tr-tg))/18)
    quente=lim(((tr-tg)-28)/30)*lim((229-tom)/36)
    tinta=mistura(tinta,azul,.38*frio+.16*lim((205-tom)/32))
    tinta=mistura(tinta,terra,.39*quente)
    tinta=mistura(tinta,azul,baixo*(.08+.29*lim((230-tom)/39)) + direita*(.09+.23*frio))
    tinta=mistura(tinta,terra,esquerda*(.055+.31*lim((225-tom)/38)))
    tinta=mistura(tinta,t+[5,6,12],lim((y-570)/80)*.43+.08)
else:
    tinta=t+[1,5,8]
    desgastado=lim((216-tom)/80)
    tinta=mistura(tinta,azul,.32*desgastado+.09*baixo)
    tinta=mistura(tinta,terra,lim((224-media)/28)*.27+.33*direita*(.42+desgastado))
    tinta=mistura(tinta,terra,lim((tr-tg-20)/20)*.42)
# Separações originais no cabo e no pomo.
junta=((x>677)&(x<759)&(((y>64)&(y<75))|((y>148)&(y<159))))
tinta=mistura(tinta,azul,junta*lim((200-r)/144)*.75)
# Ouro fosco segundo as faces e o encaixe do anel original.
luz=lim((blur(g,1)-85)/120+.20*(tom-media)/32+.12*(media-210)/48)
ouro=mistura(np.array([135,78,43]),[246,199,116],luz)
ouro=mistura(ouro,azul,.14*direita+.06*baixo)
tinta=mistura(tinta,ouro,anel)
res=img(tinta*a[...,None])
res.save(pasta/f'prova-{n}.png',optimize=True)
print('bytes',(pasta/f'prova-{n}.png').stat().st_size)
prev=Image.new('RGB',(900,520),'#0b0f1d')
vale=Image.open('web/vale.png').convert('RGB').resize((900,507))
prev.paste(vale.crop((0,0,900,400)))
for alt,px,py in [(267,49,33),(46,80,420),(30,310,428)]:
    prev.paste(ImageChops.screen(prev.crop((px,py,px+alt*3,py+alt)),res.resize((alt*3,alt),Image.Resampling.LANCZOS)),(px,py))
prev.save(pasta/f'previa-{n}.png')

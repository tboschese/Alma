import {regentes,menores} from './cartas.js'
// As pinturas da direção Após a batalha, usadas pela vitrine, pela partida e pelo Oráculo.
// Chaves: número do Regente ou 'm' + ID do Menor.
// Cada carta de proprias tem a pintura dela, inteira, em cartas/: r04.webp, m15.webp.
// Para acrescentar uma, grave o arquivo e inclua a chave em proprias.
// As demais ainda vêm das pranchas (livro0.png a livro3.png), recortadas pela grade de ids e bounds.
export const album=[15,33,5,43,21]
const ids=[[2,4,'m15','m33','m43','m21'],[0,1,3,5,6,7],[8,9,10,11,12,13],[14,15,16,17,18,19,20,21]]
const bounds=[
 [[0,1/3,2/3,1],[0,.5,1]],
 [[0,1/3,2/3,1],[0,.5,1]],
 [[0,1/3,2/3,1],[0,.5,1]],
 [[0,.25,.5,.75,1],[0,.5,1]]
]
export function book(key){
 const index=ids.findIndex(arr=>arr.includes(key)),group=ids[index],pos=group.indexOf(key)
 const cols=group.length/2, line=Number(pos>=cols),col=pos%cols
 const [cx,cy]=bounds[index]
 const dx=cx[col+1]-cx[col]-.003,dy=cy[line+1]-cy[line]-.004
 const major=typeof key==='number'
 const card=major?regentes[key]:menores[+key.slice(1)]
 return {src:'livro'+index+'.png',ratio:'9/16',label:card.nome,slot:(cx[col]+.0015)/dx,total:1/dx,top:-(cy[line]+.002)/dy,height:1/dy,quiet:true,number:major?card.valor:null}
}
const proprias=new Set([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,'m0','m1','m2','m3','m4','m5','m6','m7','m8','m9','m10','m11','m12','m13','m14','m15','m16','m17','m18','m19','m20','m21','m22','m23','m24','m25','m26','m27','m28','m29','m30','m31','m32','m33','m34','m35','m36','m37','m38','m39','m40','m41','m42','m43','m44','m45','m46','m47','m48','m49','m50','m51','m52','m53','m54','m55'])
export function pintura(key){
 if(proprias.has(key)){
  const major=typeof key==='number',n=major?key:+key.slice(1)
  const card=major?regentes[n]:menores[n]
  return {src:'cartas/'+(major?'r':'m')+String(n).padStart(2,'0')+'.webp',slot:0,total:1,ratio:'941/1672',label:card.nome,quiet:true,number:major?card.valor:null}
 }
 return ids.some(arr=>arr.includes(key))?book(key):null
}
// Monta a face da carta em 9/16, no desenho de moldura.css. Devolve null quando a carta ainda não tem arte.
// Com rodapé, a moldura traz a faixa do nome. O Regente só com o número usa a moldura dele.
// Sem letreiro nenhum, a face é miniatura e fica sem moldura.
export function quadro(key,{alto=null,rodape=null}={}){
 const g=pintura(key)
 if(!g)return null
 const maior=typeof key==='number'
 const box=document.createElement('div')
 box.className='painting'+(!alto&&!rodape?' mini':maior&&!rodape?' maior':'')
 if(!maior)box.dataset.naipe=Math.floor(key.slice(1)/14)
 const tela=document.createElement('div')
 tela.className='tela'
 const strip=document.createElement('img')
 strip.src=g.src;strip.alt=g.label;strip.draggable=false
 strip.style.width=g.total*100+'%';strip.style.left=-g.slot*100+'%'
 strip.style.height=(g.height||1)*100+'%';strip.style.top=(g.top||0)*100+'%'
 tela.append(strip)
 box.append(tela)
 if(alto){const n=document.createElement('div');n.className=maior?'roman':'rank';n.textContent=alto;box.append(n)}
 if(rodape){const t=document.createElement('span');t.className='quiet';t.textContent=rodape;box.append(t)}
 return box
}

import {regentes,menores} from './cartas.js'
// Pranchas da direção Após a batalha, usadas pela vitrine e pela partida.
// Para acrescentar uma pintura, inclua a chave em ids e confira a grade em bounds.
// Chaves: número do Regente ou 'm' + ID do Menor. A Lâmina (m5) tem pintura integral própria.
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
export function pintura(key){
 if(key==='m5')return {src:'silencio.png',slot:0,total:1,ratio:'941/1672',label:menores[5].nome,quiet:true}
 return ids.some(arr=>arr.includes(key))?book(key):null
}
// Monta a pintura enquadrada em 9/16. Devolve null quando a carta ainda não tem arte.
export function quadro(key,{alto=null,rodape=null}={}){
 const g=pintura(key)
 if(!g)return null
 const box=document.createElement('div')
 box.className='painting';box.style.setProperty('--size','9/16')
 const strip=document.createElement('img')
 strip.src=g.src;strip.alt=g.label;strip.draggable=false
 strip.style.width=g.total*100+'%';strip.style.left=-g.slot*100+'%'
 strip.style.height=(g.height||1)*100+'%';strip.style.top=(g.top||0)*100+'%'
 box.append(strip)
 if(alto){const n=document.createElement('div');n.className=typeof key==='number'?'roman':'rank';n.textContent=alto;box.append(n)}
 if(rodape){const t=document.createElement('span');t.className='quiet';t.textContent=rodape;box.append(t)}
 return box
}

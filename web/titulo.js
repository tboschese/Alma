// Tela de título. A pintura do fundo é um dos cenários da mesa (web/cenarios.js): o que a pessoa fixou em
// Opções do duelo ou, sem isso, um sorteado a cada visita, diferente do da visita anterior.
import {cenarios,cenario,sortearCenario} from './cenarios.js'
const raiz=document.documentElement
let fixo=null,anterior=null
try{fixo=localStorage.getItem('alma-cenario');anterior=sessionStorage.getItem('alma-cenario-titulo')}catch{}
const escolhido=cenario(fixo)||sortearCenario(anterior)
try{sessionStorage.setItem('alma-cenario-titulo',escolhido.id)}catch{}
// A pintura só aparece depois de carregada, para o fundo não trocar à vista. Se ela falhar, fica o vale.
function mostrar(c,reserva){
 const pintura=new Image()
 pintura.src=c.arquivo
 const por=()=>{
  raiz.style.setProperty('--cenario','url("'+pintura.src+'")')
  raiz.classList.add('comCenario')
 }
 pintura.decode().then(por,()=>reserva?mostrar(reserva):por())
}
mostrar(escolhido,escolhido===cenarios[0]?null:cenarios[0])

// Diário de partidas. Cada duelo jogado vira uma sequência de eventos: o início, uma linha por rodada e o fim
// (ou a saída, quando o duelo fica pelo meio). A página manda os eventos ao servidor local, que os guarda em
// dados/partidas.jsonl, fora do Git. Nada sai do computador. Serve para estudar o jogo depois: o que se escolhe,
// quanto se pensa, onde os duelos se decidem e o que muda de uma versão das regras para a outra (npm run partidas).
// A parte de cima não usa o navegador e serve aos testes. O envio fica no fim do arquivo.
export const FORMATO=1
const jogada=m=>({now:m.now,fore:m.fore,set:m.set,...(m.swap?{swap:true}:{})})
// cartas é o que novoDuelo recebeu: {monte} ou {ids,jds}, na ordem de compra. Com elas e as jogadas, o duelo pode ser repetido.
export function eventoInicio(cfg,s,cartas,extra={}){
 return {t:'inicio',formato:FORMATO,modo:cfg.modo,reg:s.a.reg,rival:s.b.reg,meu:cfg.meu,deles:cfg.deles,plano:s.plano,ruido:s.ruido,
  mao:cfg.mao,eclipse:!!s.eclipse,r:s.r,hp:[s.a.hp,s.b.hp],cartas:cartas.monte?{monte:[...cartas.monte]}:{ids:[...cartas.ids],jds:[...cartas.jds]},...extra}
}
// O que só existe antes de a jogada ser aplicada: as duas mãos e a carta que cada um comprou.
export const antesDaJogada=s=>({mao:[...s.d.hand],maoRival:[...s.e.hand],compra:[...s.compra]})
// entrada é o que jogar devolve (duelo.js). Os nomes dos números são os do motor.
// A jogada guardada é a pedida, para o duelo poder ser repetido. adiado é o Presságio que a Emboscada do outro lado
// segurou: ele estava na jogada, mas não resolveu.
export function eventoRodada(antes,entrada,medidas={}){
 const lado=l=>({jogada:jogada(l.pedida||l.jogada),omen:l.pressagioAntes,hp0:l.hp0,hp1:l.hp1,
  attack:l.res.attack,damage:l.res.damage,block:l.res.block,heal:l.res.heal,loss:l.res.loss,...(l.adiado>=0?{adiado:l.adiado}:{})})
 const [a,b]=entrada.lados
 return {t:'rodada',r:entrada.r,extra:!!entrada.extra,...antes,eu:lado(a),ele:lado(b),eclipse:a.res.fatigue||0,
  ...(entrada.novaExtra?{novaExtra:true}:{}),...medidas}
}
export function eventoFim(s,medidas={}){
 const f=s.fim
 return {t:'fim',res:f.res,tipo:f.tipo,hp:[...f.hp],rodadas:f.rodadas,eclipse:f.eclipse||0,sobrou:[...s.d.hand],...medidas}
}
// O coletor de um navegador: guarda o que a pessoa fez na rodada em curso e entrega os eventos prontos a enviar.
// relogio e novoId entram de fora para os testes repetirem o resultado.
export function criarDiario({enviar,relogio=()=>Date.now(),novoId=()=>Math.random().toString(36).slice(2,12)+Date.now().toString(36)}){
 let d=null
 const mandar=ev=>enviar({id:d.id,n:d.n++,quando:new Date(relogio()).toISOString(),...ev})
 const ms=()=>relogio()-d.t0
 const uso=()=>{const u=d.uso;d.uso={};return Object.keys(u).length?{uso:u}:{}}
 // A rodada só é mandada quando a encenação termina, para levar junto se a pessoa a pulou.
 const soltar=()=>{
  if(!d?.pendente)return
  const ev=d.pendente
  d.pendente=null
  mandar({...ev,ms:{...ev.ms,saldo:ms()},...uso()})
 }
 const vivo=()=>d&&!d.acabou
 return {
  emCurso:vivo,
  inicio(cfg,s,cartas,extra={}){
   this.saiu('outro duelo')
   d={id:novoId(),n:0,t0:relogio(),uso:{},vez:null,pendente:null,acabou:false,fase:'abertura'}
   mandar(eventoInicio(cfg,s,cartas,extra))
  },
  // A fase em que a mesa está: abertura, escolha, revelacao ou saldo. Diz o que a pessoa pulou ou onde largou o duelo.
  fase(nome){if(vivo())d.fase=nome},
  // A escolha abriu: o relógio da rodada começa aqui.
  escolha(){if(vivo()){d.fase='escolha';d.vez={t0:ms(),abriu:[],armou:0,oculto:0}}},
  abriu(id){if(vivo()&&d.vez&&d.fase==='escolha')d.vez.abriu.push(id)},
  armou(){if(vivo()&&d.vez)d.vez.armou++},
  // Tempo com a aba escondida não conta como tempo pensando.
  oculto(tempo){if(vivo()&&d.vez&&d.fase==='escolha'&&d.vez.t1==null)d.vez.oculto+=tempo},
  fechou(rivalPronto){if(vivo()&&d.vez&&d.vez.t1==null){d.vez.t1=ms();d.vez.antesDoRival=!rivalPronto}},
  usou(chave){if(vivo())d.uso[chave]=(d.uso[chave]||0)+1},
  pulou(){this.usou('pulou:'+d?.fase)},
  rodada(antes,entrada){
   if(!vivo())return
   soltar()
   const v=d.vez||{t0:ms(),abriu:[],armou:0,oculto:0}
   const t1=v.t1??ms()
   d.vez=null
   d.fase='revelacao'
   d.pendente=eventoRodada(antes,entrada,{pensou:Math.max(0,Math.round(t1-v.t0-v.oculto)),abriu:v.abriu,armou:v.armou,
    antesDoRival:!!v.antesDoRival,ms:{escolha:Math.round(v.t0),fechou:Math.round(t1),revelou:Math.round(ms())}})
  },
  // A encenação da rodada terminou (ou foi pulada) e o saldo está na tela.
  saldo(s){
   if(!vivo())return
   d.fase='saldo'
   soltar()
   if(s.fim)this.fim(s)
  },
  fim(s){
   if(!vivo())return
   const fase=d.fase
   soltar()
   mandar(eventoFim(s,{durou:Math.round(ms()),...(s.fim.tipo==='destino'?{fase}:{}),...uso()}))
   d.acabou=true
  },
  // O duelo ficou pelo meio: a página fechou, a pessoa pediu Nova partida ou começou outro duelo.
  saiu(motivo,s){
   if(!vivo())return
   const fase=d.fase
   soltar()
   mandar({t:'saiu',motivo,fase,r:s?.r??null,durou:Math.round(ms()),...uso()})
   // A página pode voltar do histórico com o duelo no ponto em que ficou: aí ele segue sendo registrado,
   // e a leitura só conta a saída que for o último evento do duelo.
   if(motivo!=='pagina')d.acabou=true
  }
 }
}
// Daqui para baixo, o navegador. Os eventos esperam numa fila guardada no navegador e saem em lotes. Se o servidor
// estiver fora do ar, ficam na fila até a próxima vez. A leitura ignora o evento que chegar repetido.
const FILA='alma-diario',ROTA='/diario/partidas',LOTE=40,TETO=600
function ligado(){
 if(typeof window==='undefined')return false
 // Não registra dentro de outra página (as bancadas de conferência) nem com partida.html?diario=nao.
 try{if(window.top!==window)return false}catch{return false}
 return new URLSearchParams(location.search).get('diario')!=='nao'
}
const lerFila=()=>{try{const f=JSON.parse(localStorage.getItem(FILA));return Array.isArray(f)?f:[]}catch{return []}}
const gravarFila=f=>{try{f.length?localStorage.setItem(FILA,JSON.stringify(f.slice(-TETO))):localStorage.removeItem(FILA)}catch{}}
let enviando=false,semServidor=false
async function escoar(){
 if(enviando||semServidor)return
 enviando=true
 try{
  for(;;){
   const lote=lerFila().slice(0,LOTE)
   if(!lote.length)break
   const r=await fetch(ROTA,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(lote),keepalive:true})
   // Página servida sem o servidor do jogo (ou com o diário desligado nele): não há onde guardar.
   if(r.status===404||r.status===405||r.status===410){semServidor=true;gravarFila([]);break}
   if(!r.ok)break
   gravarFila(lerFila().slice(lote.length))
  }
 }catch{}
 enviando=false
}
function enviar(evento){
 if(semServidor)return
 gravarFila([...lerFila(),evento])
 escoar()
}
const mudo={emCurso:()=>false,inicio(){},fase(){},escolha(){},abriu(){},armou(){},oculto(){},fechou(){},usou(){},pulou(){},rodada(){},saldo(){},fim(){},saiu(){}}
// partida.js chama isto uma vez. duelo devolve o estado do duelo em curso, para a saída dizer em que rodada foi.
export function diarioDaPagina(duelo){
 if(!ligado())return mudo
 const sessao=crypto.randomUUID?.()||Math.random().toString(36).slice(2)
 const diario=criarDiario({enviar,novoId:()=>crypto.randomUUID?.()||Math.random().toString(36).slice(2,12)+Date.now().toString(36)})
 let escondeu=0
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)escondeu=Date.now()
  else if(escondeu){diario.oculto(Date.now()-escondeu);escondeu=0}
 })
 // Fechar a página no meio do duelo também fica registrado. O envio (keepalive) termina com a página já fechada;
 // se não der tempo, o evento espera na fila e vai na próxima visita.
 window.addEventListener('pagehide',()=>diario.saiu('pagina',duelo()))
 escoar()
 const inicio=diario.inicio.bind(diario)
 diario.inicio=(cfg,s,cartas,extra={})=>inicio(cfg,s,cartas,{sessao,tela:[innerWidth,innerHeight],toque:matchMedia('(pointer:coarse)').matches,...extra})
 return diario
}

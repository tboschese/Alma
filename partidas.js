// Relatório do diário de partidas: o que os duelos jogados nesta máquina dizem sobre o jogo.
// npm run partidas            resumo de tudo o que foi jogado
// npm run partidas -- --lista um duelo por linha
// npm run partidas -- --tudo  inclui os duelos abertos por atalho de conferência (?rodada=, ?vida=)
import {pathToFileURL} from 'node:url'
import {ler,montar,pasta} from './diario-partidas.js'
import {menores,regentes} from './web/cartas.js'

const mediana=v=>{if(!v.length)return null;const o=[...v].sort((a,b)=>a-b),m=o.length>>1;return o.length%2?o[m]:(o[m-1]+o[m])/2}
const quantil=(v,q)=>{if(!v.length)return null;const o=[...v].sort((a,b)=>a-b);return o[Math.min(o.length-1,Math.floor(q*o.length))]}
const media=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:null
const niveis={'4:1.5':'Aprendiz','4:0.6':'Adepto','4:0':'Mestre','0:0':'Imediato (treino)','2:0':'Sempre preparar (treino)','3:0':'Sorteio (treino)'}
const modos={livro:'Baralhos do livro',sorteado:'Baralho sorteado',comum:'Monte comum'}
const placar=()=>({n:0,v:0,d:0,e:0,largados:0,rodadas:[]})
function contar(mapa,chave,d){
 if(!mapa.has(chave))mapa.set(chave,placar())
 const p=mapa.get(chave)
 p.n++
 if(d.estado!=='fim'){p.largados++;return}
 p[d.fim.res>0?'v':d.fim.res<0?'d':'e']++
 p.rodadas.push(d.fim.rodadas)
}
// Tudo o que o relatório mostra, em números. O texto vem depois, em texto().
export function resumir(duelos){
 const fechados=duelos.filter(d=>d.estado==='fim')
 const geral={duelos:duelos.length,terminados:fechados.length,vitorias:fechados.filter(d=>d.fim.res>0).length,
  derrotas:fechados.filter(d=>d.fim.res<0).length,empates:fechados.filter(d=>d.fim.res===0).length,
  entregues:fechados.filter(d=>d.fim.tipo==='destino').length,largados:duelos.filter(d=>d.estado==='saiu').length,
  abertos:duelos.filter(d=>d.estado==='aberto').length,peloEclipse:fechados.filter(d=>d.fim.eclipse>0).length,
  rodadas:fechados.map(d=>d.fim.rodadas),duracao:fechados.filter(d=>d.fim.durou>0).map(d=>d.fim.durou),
  de:duelos[0]?.inicio.quando||null,ate:duelos.at(-1)?.inicio.quando||null,
  // Onde os duelos largados pararam: a rodada e a fase da mesa.
  largadosEm:duelos.filter(d=>d.estado==='saiu').map(d=>({r:d.saiu.r,fase:d.saiu.fase,motivo:d.saiu.motivo})),
  entreguesEm:fechados.filter(d=>d.fim.tipo==='destino').map(d=>({r:d.fim.rodadas,fase:d.fim.fase,hp:d.fim.hp}))}
 const porModo=new Map(),porNivel=new Map(),porRegente=new Map(),porRival=new Map(),porMao=new Map(),versoes=new Map()
 const dec={rodadas:0,pensou:[],podia:0,preparou:0,comAviso:0,preparouComAviso:0,abertas:[],mudou:0,antesDoRival:0,saltos:0}
 const golpes={sofridos:[],causados:[],maior:null,sofridos12Preparando:0}
 const cartas=new Map()
 const carta=id=>{if(!cartas.has(id))cartas.set(id,{id,naMao:0,agora:0,preparada:0,abriu:0,sobrou:0,duelos:0,vitorias:0});return cartas.get(id)}
 const uso={}
 for(const d of duelos){
  const i=d.inicio
  contar(porModo,i.modo,d);contar(porNivel,i.plano+':'+i.ruido,d);contar(porRegente,i.reg,d);contar(porRival,i.rival,d);contar(porMao,i.mao,d)
  const chave=i.versao?.regras||'sem versão'
  if(!versoes.has(chave))versoes.set(chave,{regras:chave,commit:i.versao?.commit||null,de:i.quando,ate:i.quando,placar:placar(),podia:0,preparou:0,pensou:[]})
  const v=versoes.get(chave)
  v.ate=i.quando
  contar(new Map([[0,v.placar]]),0,d)
  for(const [k,n] of Object.entries(d.uso))uso[k]=(uso[k]||0)+n
  const jogadas=new Set()
  for(const r of d.rodadas){
   dec.rodadas++
   if(Number.isFinite(r.pensou)){dec.pensou.push(r.pensou);v.pensou.push(r.pensou)}
   const podia=!r.extra&&r.eu.omen<0&&r.mao.length>0,preparou=r.eu.jogada.set>=0
   if(podia){
    dec.podia++;v.podia++
    if(preparou){dec.preparou++;v.preparou++}
    // O Presságio do rival estava à vista: a mesa avisa que vêm duas cartas dele.
    if(r.ele.omen>=0){dec.comAviso++;if(preparou)dec.preparouComAviso++}
   }
   dec.abertas.push(new Set(r.abriu||[]).size)
   if(r.armou>1)dec.mudou++
   if(r.antesDoRival)dec.antesDoRival++
   if(r.eu.jogada.swap)dec.saltos++
   golpes.sofridos.push(r.eu.damage);golpes.causados.push(r.ele.damage)
   if(r.eu.damage>=12&&preparou)golpes.sofridos12Preparando++
   if(!golpes.maior||r.eu.damage>golpes.maior.dano)golpes.maior={dano:r.eu.damage,r:r.r,quando:i.quando,preparando:preparou,cartas:[r.ele.adiado>=0?-1:r.ele.jogada.fore,r.ele.jogada.now].filter(k=>k>=0)}
   for(const id of r.mao)carta(id).naMao++
   for(const id of r.abriu||[])carta(id).abriu++
   if(r.eu.jogada.now>=0&&!r.eu.jogada.swap){carta(r.eu.jogada.now).agora++;jogadas.add(r.eu.jogada.now)}
   if(preparou){carta(r.eu.jogada.set).preparada++;jogadas.add(r.eu.jogada.set)}
   // No Salto de fé, a carta que sai da mão vira o Presságio e o antigo Presságio é jogado agora.
   if(r.eu.jogada.swap){carta(r.eu.jogada.fore).agora++;jogadas.add(r.eu.jogada.fore)}
  }
  if(d.fim){
   for(const id of d.fim.sobrou||[])carta(id).sobrou++
   for(const id of jogadas){carta(id).duelos++;if(d.fim.res>0)carta(id).vitorias++}
  }
 }
 return {geral,porModo,porNivel,porRegente,porRival,porMao,dec,golpes,cartas:[...cartas.values()],versoes:[...versoes.values()],uso}
}
const pct=(a,b)=>b?Math.round(100*a/b)+'%':'–'
const um=n=>n==null?'–':n.toFixed(1).replace(/\.0$/,'').replace('.',',')
const seg=ms=>ms==null?'–':um(ms/1000)+' s'
const tempo=ms=>{if(ms==null)return '–';const s=Math.round(ms/1000);return s<60?s+' s':Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s'}
const dia=q=>q?new Date(q).toLocaleDateString('pt-BR'):'–'
const nome=id=>menores[id]?.nome||'carta '+id
// No saldo, a rodada em curso já é a seguinte: o duelo parou depois da anterior.
const onde=(r,fase)=>r==null?'rodada ?':fase==='saldo'&&r>1?'depois da rodada '+(r-1):'na rodada '+r
function tabela(titulo,mapa,rotulo){
 if(!mapa.size)return []
 const linhas=[...mapa].sort((a,b)=>b[1].n-a[1].n).map(([k,p])=>{
  const t=p.v+p.d+p.e
  return '  '+rotulo(k).padEnd(28)+String(p.n).padStart(3)+(p.n>1?' duelos · ':' duelo · ')+(t?p.v+' vitórias em '+t+' ('+pct(p.v,t)+')':'nenhum terminado')+
   (p.rodadas.length?' · '+um(media(p.rodadas))+' rodadas':'')+(p.largados?' · '+p.largados+' pelo meio':'')
 })
 return ['',titulo,...linhas]
}
export function texto(r,{arquivo='dados/partidas.jsonl'}={}){
 const g=r.geral,L=[]
 L.push('ALMA · Diário de partidas','Arquivo: '+arquivo)
 if(!g.duelos){L.push('','Nenhum duelo registrado ainda. Jogue em http://127.0.0.1:4173/ com o servidor do jogo (npm start).');return L.join('\n')}
 L.push(g.duelos+(g.duelos>1?' duelos, ':' duelo, ')+(dia(g.de)===dia(g.ate)?'em '+dia(g.de):'de '+dia(g.de)+' a '+dia(g.ate))+'.')
 if(g.terminados<20)L.push('Poucos duelos terminados ('+g.terminados+'): leia as porcentagens como pista, não como medida.')
 L.push('','RESULTADO',
  '  Terminados '+g.terminados+' · Vitórias '+g.vitorias+' ('+pct(g.vitorias,g.terminados)+') · Derrotas '+g.derrotas+' · Empates '+g.empates,
  '  Entregues com Aceitar destino '+g.entregues+' · Largados pelo meio '+g.largados+' · Sem fim registrado '+g.abertos)
 if(g.rodadas.length)L.push('  Rodadas por duelo: mediana '+um(mediana(g.rodadas))+' (de '+Math.min(...g.rodadas)+' a '+Math.max(...g.rodadas)+') · decididos com o Eclipse caindo: '+g.peloEclipse,
  '  Duração: mediana '+tempo(mediana(g.duracao)))
 if(g.entreguesEm.length)L.push('  Entregas: '+g.entreguesEm.map(e=>onde(e.r,e.fase)+', com '+e.hp[0]+' × '+e.hp[1]).join(' · '))
 if(g.largadosEm.length)L.push('  Largados: '+g.largadosEm.map(e=>onde(e.r,e.fase)+' ('+(e.motivo==='pagina'?'fechou a página':e.motivo)+')').join(' · '))
 L.push(...tabela('POR MODO',r.porModo,k=>modos[k]||String(k)),...tabela('POR NÍVEL DO RIVAL',r.porNivel,k=>niveis[k]||'plano '+k),
  ...tabela('SEUS REGENTES',r.porRegente,k=>regentes[k]?.nome||'Regente '+k),...tabela('REGENTES RIVAIS',r.porRival,k=>regentes[k]?.nome||'Regente '+k),
  // A mão de 3 ou 4 cartas é experiência (partida.html?mao=3): só aparece quando houve duelo com mais de um tamanho.
  ...(r.porMao.size>1?tabela('POR TAMANHO DA MÃO',r.porMao,k=>k+' cartas'):[]))
 const d=r.dec
 if(d.rodadas){
  L.push('','DECISÕES ('+d.rodadas+' rodadas)',
   '  Tempo de escolha: mediana '+seg(mediana(d.pensou))+' · uma em cada dez passa de '+seg(quantil(d.pensou,.9)),
   '  Preparou Presságio em '+d.preparou+' das '+d.podia+' vezes em que podia ('+pct(d.preparou,d.podia)+')',
   '  Com o Presságio do rival à vista: preparou em '+d.preparouComAviso+' de '+d.comAviso+' ('+pct(d.preparouComAviso,d.comAviso)+')',
   '  Cartas abertas antes de decidir: '+um(media(d.abertas))+' por rodada · mudou de ideia em '+pct(d.mudou,d.rodadas)+' das rodadas',
   '  Fechou a jogada antes de o rival jogar: '+pct(d.antesDoRival,d.rodadas)+' · Salto de fé: '+d.saltos+' vezes',
   '  Pulou a encenação da rodada: '+(r.uso['pulou:revelacao']||0)+' vezes ('+pct(r.uso['pulou:revelacao']||0,d.rodadas)+') · pulou a abertura: '+(r.uso['pulou:abertura']||0))
  const outros=Object.entries(r.uso).filter(([k])=>!k.startsWith('pulou:')).map(([k,n])=>k+' '+n)
  if(outros.length)L.push('  Abriu: '+outros.join(' · '))
  const s=r.golpes.sofridos,c=r.golpes.causados,quantos=(v,n)=>v.filter(x=>x>=n).length
  L.push('','GOLPES (dano sofrido numa única rodada)',
   '  Você sofreu 10 ou mais em '+quantos(s,10)+(quantos(s,10)===1?' rodada (':' rodadas (')+pct(quantos(s,10),s.length)+') e 12 ou mais em '+quantos(s,12)+' ('+pct(quantos(s,12),s.length)+'), '+r.golpes.sofridos12Preparando+' delas preparando',
   '  O rival sofreu 10 ou mais em '+quantos(c,10)+' ('+pct(quantos(c,10),c.length)+') e 12 ou mais em '+quantos(c,12)+' ('+pct(quantos(c,12),c.length)+')')
  const m=r.golpes.maior
  if(m?.dano>0)L.push('  Maior golpe que você sofreu: '+m.dano+', na rodada '+m.r+' do duelo de '+dia(m.quando)+(m.cartas.length?', de '+m.cartas.map(nome).join(' com '):'')+(m.preparando?' (você preparava)':''))
  // Quanto cada carta é escolhida quando está na mão. Só entra quem passou pela mão vezes suficientes para dizer algo.
  const vistas=r.cartas.filter(k=>k.naMao>=5).map(k=>({...k,taxa:(k.agora+k.preparada)/k.naMao}))
  const linha=k=>nome(k.id)+' '+pct(k.agora+k.preparada,k.naMao)+' ('+(k.agora+k.preparada)+' de '+k.naMao+')'
  if(vistas.length>=6){
   const ordem=[...vistas].sort((a,b)=>b.taxa-a.taxa)
   L.push('','CARTAS (vezes escolhida ÷ rodadas em que estava na mão)',
    '  Mais escolhidas: '+ordem.slice(0,6).map(linha).join(' · '),
    '  Menos escolhidas: '+ordem.slice(-6).reverse().map(linha).join(' · '))
   const paradas=r.cartas.filter(k=>k.abriu>=3&&k.agora+k.preparada===0).sort((a,b)=>b.abriu-a.abriu).slice(0,6)
   if(paradas.length)L.push('  Abertas e nunca jogadas: '+paradas.map(k=>nome(k.id)+' ('+k.abriu+' vezes)').join(' · '))
   const sobras=r.cartas.filter(k=>k.sobrou>=2).sort((a,b)=>b.sobrou-a.sobrou).slice(0,6)
   if(sobras.length)L.push('  Sobraram na mão no fim: '+sobras.map(k=>nome(k.id)+' ('+k.sobrou+')').join(' · '))
  }
 }
 if(r.versoes.length>1||r.versoes[0]?.regras!=='sem versão'){
  L.push('','EVOLUÇÃO POR VERSÃO DAS REGRAS')
  for(const v of r.versoes){
   const p=v.placar,t=p.v+p.d+p.e
   L.push('  '+v.regras+(v.commit?' (commit '+v.commit+')':'')+' · '+dia(v.de)+(dia(v.ate)!==dia(v.de)?' a '+dia(v.ate):'')+' · '+p.n+(p.n>1?' duelos · ':' duelo · ')+
    (t?pct(p.v,t)+' de vitórias':'nenhum terminado')+(p.rodadas.length?' · '+um(media(p.rodadas))+' rodadas':'')+' · preparou '+pct(v.preparou,v.podia)+' · escolha '+seg(mediana(v.pensou)))
  }
 }
 return L.join('\n')
}
function lista(duelos){
 return duelos.map(d=>{
  const i=d.inicio,f=d.fim
  return new Date(i.quando).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})+' · '+(modos[i.modo]||i.modo)+' · '+regentes[i.reg]?.nome+' × '+regentes[i.rival]?.nome+
   ' ('+(niveis[i.plano+':'+i.ruido]||i.plano+':'+i.ruido)+') · '+
   (f?(f.tipo==='destino'?'Entregue '+onde(f.rodadas,f.fase):(f.res>0?'Vitória':f.res<0?'Derrota':'Empate')+' na rodada '+f.rodadas)+', '+f.hp[0]+' × '+f.hp[1]:
    d.saiu?'Largado '+onde(d.saiu.r,d.saiu.fase):'Sem fim registrado, '+d.rodadas.length+' rodadas')
 }).join('\n')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2)
 let duelos=montar(await ler())
 // Os atalhos de conferência começam o duelo no meio: não contam como partida de verdade.
 if(!args.includes('--tudo'))duelos=duelos.filter(d=>!d.inicio.atalho)
 console.log(args.includes('--lista')?(lista(duelos)||'Nenhum duelo registrado ainda.'):texto(resumir(duelos),{arquivo:decodeURIComponent(new URL('partidas.jsonl',pasta()).pathname)}))
}

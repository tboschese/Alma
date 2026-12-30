// Diário de partidas, do lado do servidor: guarda os eventos que a página manda (web/diario.js) e os lê de volta.
// Fica tudo num arquivo de texto, uma linha por evento, em dados/partidas.jsonl. A pasta dados/ não vai para o Git.
import {appendFile,mkdir,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {execFile} from 'node:child_process'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

const raiz=new URL('./',import.meta.url)
const ARQUIVO='partidas.jsonl'
const TIPOS=new Set(['inicio','rodada','fim','saiu'])
// ALMA_DADOS troca a pasta (os testes usam). ALMA_DIARIO=nao desliga a coleta neste servidor.
export const pasta=()=>process.env.ALMA_DADOS?pathToFileURL(resolve(process.env.ALMA_DADOS)+'/'):new URL('./dados/',raiz)
export const ligado=()=>process.env.ALMA_DIARIO!=='nao'
const recusa=(msg,status=400)=>Object.assign(Error(msg),{status})
// Aceita um evento ou um lote. Só confere a forma: o conteúdo é da própria página do jogo.
export function validar(corpo){
 const lista=Array.isArray(corpo)?corpo:[corpo]
 if(!lista.length||lista.length>60)throw recusa('Lote inválido.')
 for(const e of lista){
  if(!e||typeof e!=='object'||Array.isArray(e)||typeof e.id!=='string'||!/^[A-Za-z0-9-]{8,40}$/.test(e.id)||!TIPOS.has(e.t)||
   !Number.isInteger(e.n)||e.n<0||e.n>500||typeof e.quando!=='string'||JSON.stringify(e).length>6000)throw recusa('Evento inválido.')
 }
 return lista
}
// A versão do jogo em uso: o commit e uma impressão digital dos arquivos que decidem as regras e o rival.
// É ela que permite comparar os duelos de antes e de depois de uma mudança.
const REGRAS=['motor.js','cartas.js','baralhos.js','duelo.js','bot.js']
const git=(...args)=>new Promise(ok=>execFile('git',args,{cwd:fileURLToPath(raiz),timeout:3000},(erro,saida)=>ok(erro?null:saida.trim()||null)))
export async function versao(){
 const marca=createHash('sha1')
 for(const nome of REGRAS)marca.update(await readFile(new URL('./web/'+nome,raiz)))
 return {regras:marca.digest('hex').slice(0,10),commit:await git('rev-parse','--short','HEAD')}
}
export async function gravar(eventos,{em=pasta(),versaoDe=versao}={}){
 let v=null
 const linhas=[]
 for(const e of eventos){
  if(e.t==='inicio'&&!v)v=await versaoDe()
  linhas.push(JSON.stringify(e.t==='inicio'?{...e,versao:v}:e))
 }
 await mkdir(em,{recursive:true})
 await appendFile(new URL(ARQUIVO,em),linhas.join('\n')+'\n')
 return linhas.length
}
// Todos os eventos guardados, na ordem em que chegaram. Linha estragada é pulada.
export async function ler(em=pasta()){
 let texto=''
 try{texto=await readFile(new URL(ARQUIVO,em),'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
 const eventos=[]
 for(const linha of texto.split('\n')){
  if(!linha.trim())continue
  try{eventos.push(JSON.parse(linha))}catch{}
 }
 return eventos
}
// Junta os eventos de cada duelo. O evento que chegou repetido (reenvio da fila) conta uma vez.
// estado: 'fim' (terminou), 'saiu' (ficou pelo meio) ou 'aberto' (sem fim nem saída: em curso, ou a página caiu).
export function montar(eventos){
 const porId=new Map()
 for(const e of eventos){
  if(!e||typeof e.id!=='string')continue
  if(!porId.has(e.id))porId.set(e.id,new Map())
  if(!porId.get(e.id).has(e.n))porId.get(e.id).set(e.n,e)
 }
 const duelos=[]
 for(const [id,mapa] of porId){
  const lista=[...mapa.values()].sort((a,b)=>a.n-b.n)
  const inicio=lista.find(e=>e.t==='inicio')
  if(!inicio)continue
  const fim=lista.find(e=>e.t==='fim')||null,ultimo=lista.at(-1)
  const saiu=!fim&&ultimo.t==='saiu'?ultimo:null
  duelos.push({id,inicio,rodadas:lista.filter(e=>e.t==='rodada'),fim,saiu,estado:fim?'fim':saiu?'saiu':'aberto',
   uso:lista.reduce((u,e)=>{for(const [k,n] of Object.entries(e.uso||{}))u[k]=(u[k]||0)+n;return u},{})})
 }
 return duelos.sort((a,b)=>a.inicio.quando<b.inicio.quando?-1:a.inicio.quando>b.inicio.quando?1:0)
}

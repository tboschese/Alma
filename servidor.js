import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {validar,ler} from './oraculo-ia.js'
import {validar as validarDiario,gravar,ligado as diarioLigado} from './diario-partidas.js'
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.ogg':'audio/ogg','.mp3':'audio/mpeg'}
const port=Number(process.env.PORT||4173)
const responder=(res,status,erro)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify({erro}))}
async function corpo(req,limite=4096){
 let texto=''
 for await(const parte of req){texto+=parte;if(texto.length>limite)throw Object.assign(Error('Pedido grande demais.'),{status:413})}
 try{return JSON.parse(texto)}catch{throw Object.assign(Error('Pedido inválido.'),{status:400})}
}
// Leitura do Oráculo com IA. Só aceita pedidos da própria página, para outra aba não gastar a sua credencial.
async function leitura(req,res){
 const ctrl=new AbortController()
 res.on('close',()=>ctrl.abort())
 let aberta=false
 try{
  const origem=req.headers.origin
  if(origem&&origem!=='http://'+req.headers.host||!/^application\/json\b/.test(req.headers['content-type']||''))throw Object.assign(Error('Pedido recusado.'),{status:403})
  const dados=validar(await corpo(req))
  await ler(dados,{sinal:ctrl.signal,aoTexto:trecho=>{
   // O cabeçalho só sai com o primeiro trecho, para um erro anterior ainda chegar com o código certo.
   if(!aberta){res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});aberta=true}
   res.write(trecho)
  }})
  if(aberta)res.end()
  else responder(res,502,'A IA não devolveu texto. Tente de novo.')
 }catch(e){
  if(ctrl.signal.aborted)return
  if(aberta)return res.destroy()
  if(!e.status)console.error(e)
  responder(res,e.status||500,e.status?e.message:'Erro inesperado no servidor.')
 }
}
// Diário de partidas: a página do duelo manda o que aconteceu em cada rodada (web/diario.js) e o servidor guarda em
// dados/partidas.jsonl, nesta máquina. Só aceita pedidos da própria página, vindos deste computador.
async function diario(req,res){
 try{
  const origem=req.headers.origin,casa=/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(req.headers.host||'')
  if(!casa||origem&&origem!=='http://'+req.headers.host||!/^application\/json\b/.test(req.headers['content-type']||''))throw Object.assign(Error('Pedido recusado.'),{status:403})
  // 410 diz à página que este servidor não guarda diário: ela para de mandar.
  if(!diarioLigado())return responder(res,410,'Diário desligado.')
  await gravar(validarDiario(await corpo(req,200000)))
  res.writeHead(204,{'Cache-Control':'no-store'})
  res.end()
 }catch(e){
  if(!e.status)console.error(e)
  responder(res,e.status||500,e.status?e.message:'Erro inesperado no servidor.')
 }
}
const server=createServer(async(req,res)=>{
 try{
 const path=req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]
 if(req.method==='POST'&&path==='/oraculo/leitura')return await leitura(req,res)
 if(req.method==='POST'&&path==='/diario/partidas')return await diario(req,res)
 if(!/^\/((fonts|maiores|cartas|sons)\/)?[A-Za-z0-9_-]+\.(html|woff2?|js|css|png|webp|svg|txt|ogg|mp3)$/.test(path))throw Error()
 const body=await readFile(new URL('./web'+path,import.meta.url))
 res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-store'})
 res.end(body)
 }catch{res.writeHead(404);res.end('Arquivo não encontrado')}
})
server.listen(port,'127.0.0.1',()=>console.log('Abra http://127.0.0.1:'+port+'/'))

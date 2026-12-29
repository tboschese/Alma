import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.txt':'text/plain; charset=utf-8'}
const server=createServer(async(req,res)=>{
 try{
 const path=req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]
 if(!/^\/((fonts|maiores)\/)?[A-Za-z0-9_-]+\.(html|woff|js|css|png|svg|txt)$/.test(path))throw Error()
 const body=await readFile(new URL('./web'+path,import.meta.url))
 res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-store'})
 res.end(body)
 }catch{res.writeHead(404);res.end('Arquivo não encontrado')}
})
const port=Number(process.env.PORT||4173)
server.listen(port,'127.0.0.1',()=>console.log('Abra http://127.0.0.1:'+port+'/'))

// Imita a saída do Claude Code em stream-json, para testar a leitura com IA sem chamar ninguém.
// Uso: node claude-falso.js <ok|erro|lento> ...argumentos que o servidor passaria ao claude
const modo=process.argv[2]
let entrada=''
process.stdin.setEncoding('utf8')
process.stdin.on('data',d=>entrada+=d)
process.stdin.on('end',()=>{
 const diz=o=>process.stdout.write(JSON.stringify(o)+'\n')
 const args=process.argv.slice(3)
 diz({type:'system',subtype:'init'})
 if(modo==='erro')return diz({type:'result',subtype:'success',is_error:true,result:'Not logged in · Please run /login\nmais detalhes'})
 if(modo==='lento')return setTimeout(()=>{},60000)
 // Devolve o que recebeu, para o teste conferir argumentos e mensagem.
 const eco=JSON.stringify({args,entrada})
 for(const text of ['Primeiro parágrafo.\n\n','Segundo ',eco])diz({type:'stream_event',event:{type:'content_block_delta',delta:{type:'text_delta',text}}})
 diz({type:'stream_event',event:{type:'content_block_delta',delta:{type:'thinking_delta',thinking:'não deve aparecer'}}})
 process.stdout.write('linha que não é JSON\n')
 diz({type:'result',subtype:'success',is_error:false,result:'ignorado'})
})

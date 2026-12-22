import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {execFile} from 'node:child_process'
const mime={'.hdr':'application/octet-stream','.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf','.woff2':'font/woff2','.woff':'font/woff','.html':'text/html','.glb':'model/gltf-binary'}
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost').pathname
 const path=extname(url)?url:'/index.html'
 try{
 if(!/^\/[a-z0-9_.\/-]+$/i.test(path)||path.includes('..')||!mime[extname(path)])throw Error()
 const bytes=await readFile(new URL('./demo'+path,import.meta.url))
 res.writeHead(200,{'Content-Type':mime[extname(path)]});res.end(bytes)
 }catch{res.writeHead(404);res.end()}
})
server.listen(0,'127.0.0.1',()=>{
 const url='http://127.0.0.1:'+server.address().port
 console.log(url)
 if(process.platform==='win32'&&!process.argv.includes('--quiet'))execFile('explorer.exe',[url])
})


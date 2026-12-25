import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import {once} from 'node:events'
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.mp4':'video/mp4','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2'}
export async function serve(dir,port=0){
  const root=fs.realpathSync(dir)
  if(!fs.statSync(root).isDirectory())throw Error('Serve a build folder')
  const server=http.createServer((req,res)=>{
    const fail=n=>{res.writeHead(n);res.end()}
    try{
      if(req.headers.host!=='127.0.0.1:'+server.address().port)return fail(403)
      if(!['GET','HEAD'].includes(req.method))return fail(405)
      const parts=decodeURIComponent(req.url.split('?')[0]).split('/')
      if(parts.some(p=>p.startsWith('.')||/[\\:\0]/.test(p)))return fail(403)
      const file=fs.realpathSync(path.join(root,...parts,parts.at(-1)?'':'index.html'))
      const type=mime[path.extname(file)]
      if(!file.startsWith(root+path.sep)||!type||!fs.statSync(file).isFile())return fail(404)
      const size=fs.statSync(file).size
      res.setHeader('Content-Type',type)
      res.setHeader('Accept-Ranges','bytes')
      res.setHeader('X-Content-Type-Options','nosniff')
      res.setHeader('Cache-Control','no-cache')
      let start=0,end=size-1
      if(req.headers.range){
        const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
        if(!m||(!m[1]&&!m[2]))return fail(416)
        start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]))
        if(m[1]&&m[2])end=Math.min(end,Number(m[2]))
        if(start>end){res.setHeader('Content-Range','bytes */'+size);return fail(416)}
        res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
        res.statusCode=206
      }
      res.setHeader('Content-Length',end-start+1)
      if(req.method==='HEAD'||!size)return res.end()
      const stream=fs.createReadStream(file,{start,end})
      res.on('close',()=>stream.destroy())
      stream.on('error',()=>res.destroy()).pipe(res)
    }catch{fail(404)}
  })
  server.listen(port,'127.0.0.1')
  await once(server,'listening')
  return {url:'http://127.0.0.1:'+server.address().port+'/',close(){server.close();server.closeAllConnections()}}
}

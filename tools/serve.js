/* Static local preview server for the stage-one magic show. Node.js >= 18. */
'use strict';
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg',
  '.svg':'image/svg+xml','.json':'application/json; charset=utf-8','.wav':'audio/wav'};
function problem(status, message) { return Object.assign(new Error(message), {status}); }
function json(res, code, body) {
  res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}
async function createServer(options={}) {
  const root=path.resolve(options.root || ROOT);
  const server=http.createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','same-origin');
    try {
      let pathname;
      try { pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname); }
      catch(e) { throw problem(400,'Đường dẫn chưa đúng.'); }
      if(!['GET','HEAD'].includes(req.method)) {res.setHeader('Allow','GET, HEAD');throw problem(405,'Phương thức chưa được hỗ trợ.');}
      if(pathname==='/') pathname='/index.html';
      // Explicit public files only. Tooling, logs and configuration stay private.
      const publicFile=pathname==='/index.html' ||
        /^\/(?:css|js|assets)\/[a-zA-Z0-9_./-]+\.(?:js|css|json|png|jpg|svg|wav)$/.test(pathname);
      if(!publicFile || pathname.split('/').some(p=>p.startsWith('.') || p.includes('\\'))) throw problem(404,'Không tìm thấy trang.');
      const file=path.resolve(root,'.'+pathname);
      const real=await fs.realpath(file);
      const relative=path.relative(root,real);
      if(relative.startsWith('..') || path.isAbsolute(relative)) throw problem(404,'Không tìm thấy trang.');
      const buffer=await fs.readFile(real);
      res.writeHead(200,{'Content-Type':TYPES[path.extname(real).toLowerCase()]||'application/octet-stream',
        'Content-Length':buffer.length,'Cache-Control':'no-cache'});
      res.end(req.method==='HEAD'?undefined:buffer);
    } catch(error) {
      if(res.headersSent) return res.end();
      const status=error.status || (['ENOENT','EISDIR','ENOTDIR'].includes(error.code)?404:500);
      if(status===500) console.error('Request failed:',error.code || error.message);
      json(res,status,{ok:false,error:status===500?'Trang xem thử đang gặp lỗi.':error.message});
    }
  });
  server.requestTimeout=15000;
  server.headersTimeout=10000;
  server.keepAliveTimeout=5000;
  return server;
}

if(require.main===module) {
  const port=Number(process.argv[2] || process.env.PORT || 8123), host=process.env.HOST || '127.0.0.1';
  createServer().then(server=>{
    server.on('error',error=>{console.error(error.message);process.exitCode=1;});
    server.listen(port,host,()=>{
      console.log(`Lâu đài phép thuật: http://${host}:${port}/`);
    });
    // Let in-flight fsync/receipts finish before a normal service restart.
    const shutdown=()=>{server.close(error=>{if(error){console.error(error.message);process.exitCode=1;}});};
    process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
  }).catch(error=>{console.error(error.message);process.exitCode=1;});
}
module.exports={createServer};

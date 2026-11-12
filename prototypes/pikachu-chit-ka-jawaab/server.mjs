import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const files = new Map([
 ['/',['index.html','text/html; charset=utf-8']], ['/index.html',['index.html','text/html; charset=utf-8']],
 ['/app.mjs',['app.mjs','text/javascript']], ['/engine.mjs',['../../src/game/reply/engine.mjs','text/javascript']], ['/board.mjs',['board.mjs','text/javascript']], ['/boards.mjs',['../../src/game/reply/boards.mjs','text/javascript']], ['/session.mjs',['../../src/game/reply/session.mjs','text/javascript']], ['/style.css',['style.css','text/css']],
 ['/pikachu.png',['../../src/assets/pikachu-courier.png','image/png']],
]);
const server=createServer(async(req,res)=>{
 const entry=files.get(new URL(req.url,'http://localhost').pathname);
 if(!entry){res.writeHead(404);res.end('Not found');return;}
 try{const body=await readFile(new URL(entry[0],import.meta.url));res.writeHead(200,{'Content-Type':entry[1],'Cache-Control':'no-store'});res.end(body);}
 catch{res.writeHead(500);res.end('Could not load local prototype asset');}
});
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
server.listen(Number(process.env.PORT)||4182,'127.0.0.1',()=>console.log(`Standalone playtest: http://127.0.0.1:${server.address().port}/ (SPOILERS files are not served)`));

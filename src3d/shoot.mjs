import {chromium} from 'playwright-core';import fs from 'fs';import http from 'http';import {spawn} from 'child_process';
const [,,mode,...a]=process.argv;const srv=http.createServer((q,s)=>{const f='.'+q.url.split('?')[0].replace(/\/$/,'/index.html');fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end()}else{s.writeHead(200,{'Content-Type':f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':'application/octet-stream'});s.end(d)}})}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))});await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction('window.ready||window.err',null,{timeout:90000});const er=await p.evaluate('window.err');if(er){console.log(er);process.exit(1)}
const F=await p.evaluate('window.FRAMES');
if(mode==='info'){fs.writeFileSync('ev.json',JSON.stringify({dur:await p.evaluate('window.DUR'),F,ev:await p.evaluate('window.EV')}));console.log(F)}
if(mode==='still'){for(const f of a){const t0=Date.now();fs.writeFileSync(`s_${f}.jpg`,Buffer.from(await p.evaluate(`render(${f})`),'base64'));console.log(f,Date.now()-t0,'ms')}}
if(mode==='seg'){const [s,e,o]=[+a[0],Math.min(+a[1],F),a[2]];const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','tmp_'+o]);
 for(let f=s;f<e;f++){const d=Buffer.from(await p.evaluate(`render(${f})`),'base64');if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',c=>{if(c===0)fs.renameSync('tmp_'+o,o);r()}));console.log('done',o)}
await b.close();srv.close();

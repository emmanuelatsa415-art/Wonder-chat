const {WebSocketServer}=require('ws'),http=require('http'),fs=require('fs');
const F='queue.json';let Q={};try{Q=JSON.parse(fs.readFileSync(F))}catch{}
Q['#k']=Q['#k']||{};const save=()=>fs.writeFile(F,JSON.stringify(Q),()=>{});
const T={'/':['index.html','text/html;charset=utf-8'],'/index.html':['index.html','text/html;charset=utf-8'],'/manifest.json':['manifest.json','application/manifest+json'],'/sw.js':['sw.js','text/javascript'],'/icon-192.png':['icon-192.png','image/png'],'/icon-512.png':['icon-512.png','image/png']};
const srv=http.createServer((q,r)=>{const p=q.url.split('?')[0];if(p=='/ping')return r.end('ok');const t=T[p];if(!t){r.statusCode=404;return r.end('404')}r.setHeader('content-type',t[1]);r.end(fs.readFileSync(t[0]))});
const wss=new WebSocketServer({server:srv}),on=new Map();
const send=(w,o)=>w.readyState==1&&w.send(JSON.stringify(o));
wss.on('connection',w=>{let me;w.isAlive=true;w.on('pong',()=>w.isAlive=true);
w.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}
if(m.t=='hi'){if(!/^WC-[A-Z0-9]{6}$/.test(m.id)||!m.k)return;if(Q['#k'][m.id]&&Q['#k'][m.id]!=m.k)return;
Q['#k'][m.id]=m.k;me=m.id;on.set(me,w);(Q[me]||[]).forEach(x=>send(w,x));delete Q[me];save();return}
if(!me||!m.to)return;m.from=me;const d=on.get(m.to);
if(m.t=='s'){d&&send(d,m);return}
if(d)send(d,m);else{Q[m.to]=(Q[m.to]||[]).concat(m).slice(-500);save()}
if(m.t=='m')send(w,{t:'sent',mid:m.mid})});
w.on('close',()=>{if(me&&on.get(me)==w)on.delete(me)})});
setInterval(()=>wss.clients.forEach(w=>{if(!w.isAlive)return w.terminate();w.isAlive=false;w.ping()}),30000);
srv.listen(process.env.PORT||8080);
const U=process.env.RENDER_EXTERNAL_URL;if(U)setInterval(()=>fetch(U+'/ping').catch(()=>{}),600000);

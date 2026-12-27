// Serve o jogo guardado quando não há internet. Quem enche a caixa é o arranque.js.
const CAIXA='roma-armata';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(self.registration.scope))return;
  e.respondWith(q.mode==='navigate'?pagina(q):ficheiro(q))});
async function pagina(q){const cx=await caches.open(CAIXA),c=new AbortController(),t=setTimeout(()=>c.abort(),4000);
  try{const r=await fetch(q.url,{signal:c.signal,cache:'no-cache'});if(r.ok)return r;throw new Error(r.status)}catch(e){return await cx.match('./')||fetch(q)}finally{clearTimeout(t)}}
async function ficheiro(q){const cx=await caches.open(CAIXA),r=await cx.match(q.url);if(!r)return fetch(q);
  // o Safari pede a música aos bocados e só aceita respostas 206
  const m=/^bytes=(\d*)-(\d*)$/.exec(q.headers.get('range')||'');if(!m||!m[1]&&!m[2])return r;
  const b=await r.blob(),n=b.size,a=m[1]?+m[1]:Math.max(0,n-m[2]),z=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;
  if(a>z||a>=n)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${n}`}});
  return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream','Content-Range':`bytes ${a}-${z}/${n}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})}

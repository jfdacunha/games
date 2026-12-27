const VERSAO="0c54689f37",IMAGENS="a3.5cff5fb1.json",JOGO="jogo.ea6a4858.js",LISTA=[["a3.5cff5fb1.json",25930344],["musica-barcos.fa7cd0ea.mp3",1709325],["musica-cerco.8a60f699.mp3",1067949],["musica-legiao.d30de638.mp3",1478349],["musica-mercado.b4cb47f3.mp3",2039373],["musica-muralhas.9aa91744.mp3",1522413],["musica-noite.5b5e4dd1.mp3",1905453],["musica-oliveiras.6ac15e3e.mp3",1889901],["musica-tarde.b7e7ad6a.mp3",1741581],["musica-via.51f60937.mp3",1723149],["musica-vitoria.08f1509f.mp3",451917],["jogo.ea6a4858.js",1512887],["icone-180.83f06a69.png",53335],["icone-192.0a1eaa8a.png",59296],["icone-512.23249fa0.png",336531],["manifest.2aa78d68.json",393]];
// Arranque da versão web: instruções no iPhone, imagens com barra de progresso e cópia para jogar sem internet.
(()=>{
const $=s=>document.querySelector(s),corpo=$('#carcorpo'),CAIXA='roma-armata';
const iphone=/iP(hone|od|ad)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const instalado=navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
// a mesma regra de língua do jogo: a escolha do Menu ou, sem ela, a língua do telefone
let ING=!/^pt/i.test(navigator.language||'pt');try{const l=JSON.parse(localStorage.getItem('roma.meta')||'{}').lin;if(l)ING=l==='en'}catch(e){}
document.documentElement.lang=ING?'en-GB':'pt-PT';const L=(pt,en)=>ING?en:pt;
let quadro=false;try{quadro=self!==top}catch(e){quadro=true}
document.addEventListener('gesturestart',e=>e.preventDefault());
const abreCaixa=async()=>{try{return self.caches?await caches.open(CAIXA):null}catch(e){return null}};

async function imagens(barra){const cx=await abreCaixa();let r=cx&&await cx.match(IMAGENS);if(r)return r.text();
  r=await fetch(IMAGENS);if(!r.ok)throw new Error('HTTP '+r.status);
  const total=LISTA.find(q=>q[0]===IMAGENS)[1],partes=[];let n=0;
  if(r.body&&r.body.getReader){const l=r.body.getReader();for(;;){const{done,value}=await l.read();if(done)break;partes.push(value);n+=value.length;barra(Math.min(1,n/total))}}else partes.push(await r.blob());
  const b=new Blob(partes,{type:'application/json'});if(b.size!==total)throw new Error('descarga incompleta');
  if(cx)try{await cx.put(IMAGENS,new Response(b,{headers:{'Content-Type':'application/json','Content-Length':String(b.size)}}))}catch(e){}
  return b.text()}

async function abre(){corpo.innerHTML=`<p>${L('A abrir o jogo…','Opening the game…')}</p><div class="barra"><i></i></div>`;const i=corpo.querySelector('i');
  try{window.__A3=await imagens(v=>i.style.width=Math.round(v*100)+'%');i.style.width='100%';
    await new Promise((ok,no)=>{const s=document.createElement('script');s.src=JOGO;s.onload=ok;s.onerror=()=>no(new Error('jogo'));document.body.appendChild(s)});
    $('#carrega').hidden=true;guarda()}
  catch(e){console.error(e);corpo.innerHTML=`<p>${L('Não foi possível descarregar o jogo. Verifica a internet e tenta outra vez.','The game could not be downloaded. Check your internet connection and try again.')}</p><button class="bt r">${L('Tentar outra vez','Try again')}</button>`;corpo.querySelector('button').onclick=()=>location.reload()}}

// guarda todos os ficheiros. A página entra em último lugar, para nunca ficar uma versão a meio
async function guarda(){if(quadro||!('serviceWorker'in navigator)||!self.isSecureContext)return;const av=$('#guarda');
  try{await navigator.serviceWorker.register('sw.js');const cx=await abreCaixa();if(!cx)return;
    const velha=await cx.match('./'),pronta=velha&&(await velha.text()).includes(`data-versao="${VERSAO}"`);if(pronta)return;
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
    const F=[...LISTA.map(q=>q[0]),document.querySelector('script[data-versao]').getAttribute('src')],total=LISTA.reduce((a,q)=>a+q[1],0);let n=0;
    for(const f of F){av.hidden=false;av.textContent=L('A guardar para jogar sem internet: ','Saving for offline play: ')+Math.floor(n/total*100)+'%';
      if(!await cx.match(f)){const r=await fetch(f);if(!r.ok)throw new Error(f+' '+r.status);await cx.put(f,r)}
      n+=(LISTA.find(q=>q[0]===f)||[0,0])[1]}
    // com ?v= o pedido passa pela cópia guardada da versão anterior e vai mesmo ao site
    const p=await fetch('./?v='+VERSAO,{cache:'no-store'}),t=await p.text();if(!p.ok||!t.includes(`data-versao="${VERSAO}"`))throw new Error('saiu outra versão');
    await cx.put('./',new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    const bons=new Set([...F,'./'].map(f=>new URL(f,location.href.split(/[?#]/)[0]).href));for(const k of await cx.keys())if(!bons.has(k.url))await cx.delete(k);
    av.textContent=L('Já podes jogar sem internet.','You can now play offline.');setTimeout(()=>av.hidden=true,6000)}
  catch(e){console.warn(e);av.textContent=L('O jogo ainda não está guardado. Precisa de internet para acabar.','The game is not saved yet. It needs the internet to finish.');setTimeout(()=>av.hidden=true,6000);addEventListener('online',guarda,{once:true})}}

let mudou=null;try{mudou=sessionStorage.getItem('roma.lin');sessionStorage.removeItem('roma.lin')}catch(e){}
if(iphone&&!instalado&&!quadro&&!mudou){
  const mb=Math.round(LISTA.reduce((a,q)=>a+q[1],0)/1e6);
  corpo.innerHTML=L(`<p>Põe o jogo no ecrã principal. Assim abre em ecrã inteiro e funciona sem internet.</p><ol><li>Toca em <b>Partilhar</b> no Safari. Se não o vires, toca primeiro nos três pontos.</li><li>Escolhe <b>Adicionar ao ecrã principal</b>.</li><li>Abre o jogo pelo ícone, com internet da primeira vez.</li></ol><button class="bt">Jogar aqui no Safari</button><small>As cidades que gravares aqui não passam para o ícone. O jogo descarrega cerca de ${mb} MB.</small>`,
    `<p>Add the game to your Home Screen. It then opens full screen and works offline.</p><ol><li>Tap <b>Share</b> in Safari. If you don't see it, tap the three dots first.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Open the game from its icon, with internet the first time.</li></ol><button class="bt">Play here in Safari</button><small>Cities you save here do not move to the icon. The game downloads about ${mb} MB.</small>`);
  corpo.querySelector('button').onclick=abre}
else abre();
})();

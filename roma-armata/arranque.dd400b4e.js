const VERSAO="aa87c146da",IMAGENS="a3.699d9ddf.json",FIGURAS="figuras.b6542e76.bin",JOGO="jogo.786d00ea.js",LISTA=[["a3.699d9ddf.json",7076667],["figuras.b6542e76.bin",47190334],["musica-barcos.fa7cd0ea.mp3",1709325],["musica-cerco.8a60f699.mp3",1067949],["musica-legiao.d30de638.mp3",1478349],["musica-mercado.b4cb47f3.mp3",2039373],["musica-muralhas.9aa91744.mp3",1522413],["musica-noite.5b5e4dd1.mp3",1905453],["musica-oliveiras.6ac15e3e.mp3",1889901],["musica-tarde.b7e7ad6a.mp3",1741581],["musica-via.51f60937.mp3",1723149],["musica-vitoria.08f1509f.mp3",451917],["vozes.a4930a88.bin",3619386],["jogo.786d00ea.js",1609250],["icone-180.83f06a69.png",53335],["icone-192.0a1eaa8a.png",59296],["icone-512.23249fa0.png",336531],["manifest.2aa78d68.json",393]];
// Arranque da versão web: instruções no iPhone, imagens com barra de progresso e cópia para jogar sem internet.
(()=>{
const $=s=>document.querySelector(s),corpo=$('#carcorpo'),CAIXA='roma-armata';
const iphone=/iP(hone|od|ad)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const instalado=navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
// a mesma regra de língua do jogo: a escolha do Menu ou, sem ela, a língua do telefone
let ING=!/^pt/i.test(navigator.language||'pt');try{const l=JSON.parse(localStorage.getItem('roma.meta')||'{}').lin;if(l)ING=l==='en'}catch(e){}
document.documentElement.lang=ING?'en-GB':'pt-PT';const L=(pt,en)=>/^en/.test(document.documentElement.lang)?en:pt;
// o Menu muda a língua sem recarregar: o aviso que está à vista muda também
let aviso=null;const avisa=f=>{aviso=f;const a=$('#guarda');a.hidden=!f;if(f)a.textContent=f()};
new MutationObserver(()=>{if(aviso)avisa(aviso)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
// segurar o dedo não seleciona texto nem abre menus, exceto nas caixas de texto
for(const k of['selectstart','contextmenu','dragstart'])document.addEventListener(k,e=>{const t=e.target,q=t.nodeType===1?t:t.parentElement;if(!q||!q.closest('textarea,input'))e.preventDefault()});
let quadro=false;try{quadro=self!==top}catch(e){quadro=true}
document.addEventListener('gesturestart',e=>e.preventDefault());
const abreCaixa=async()=>{try{return self.caches?await caches.open(CAIXA):null}catch(e){return null}};

const peso=f=>LISTA.find(q=>q[0]===f)[1];
// a descarga vai direta para a cópia guardada, bocado a bocado: juntá-la primeiro na memória quase dobrava o pico
async function busca(f,tipo,passo){const cx=await abreCaixa(),n=peso(f);let r=cx&&await cx.match(f),b=r&&await r.blob();if(b&&b.size===n){passo(n);return b}
  const pede=async()=>{r=await fetch(f);if(!r.ok)throw new Error('HTTP '+r.status);return r};let feito=0;
  if(cx)try{await pede();const l=r.body.getReader();
    await cx.put(f,new Response(new ReadableStream({async pull(c){const{done,value}=await l.read();if(done)return c.close();feito+=value.length;passo(value.length);c.enqueue(value)}}),{headers:{'Content-Type':tipo}}));
    b=await(await cx.match(f)).blob();if(b.size===n)return b;await cx.delete(f)}catch(e){console.warn(e)}
  passo(-feito);b=await(await pede()).blob();if(b.size!==n)throw new Error('descarga incompleta');passo(n);return b}
async function imagens(barra){const total=peso(IMAGENS)+peso(FIGURAS);let n=0;const passo=q=>barra(Math.min(1,(n+=q)/total));
  const a=await busca(IMAGENS,'application/json',passo);window.__FIG=await busca(FIGURAS,'application/octet-stream',passo);return a.text()}

async function abre(){corpo.innerHTML=`<p>${L('A abrir o jogo…','Opening the game…')}</p><div class="barra"><i></i></div>`;const i=corpo.querySelector('i');
  try{window.__A3=await imagens(v=>i.style.width=Math.round(v*100)+'%');i.style.width='100%';
    await new Promise((ok,no)=>{const s=document.createElement('script');s.src=JOGO;s.onload=ok;s.onerror=()=>no(new Error('jogo'));document.body.appendChild(s)});
    $('#carrega').hidden=true;guarda()}
  catch(e){console.error(e);corpo.innerHTML=`<p>${L('Não foi possível descarregar o jogo. Verifica a internet e tenta outra vez.','The game could not be downloaded. Check your internet connection and try again.')}</p><button class="bt r">${L('Tentar outra vez','Try again')}</button>`;corpo.querySelector('button').onclick=()=>location.reload()}}

// guarda todos os ficheiros. A página entra em último lugar, para nunca ficar uma versão a meio
async function guarda(){if(quadro||!('serviceWorker'in navigator)||!self.isSecureContext)return;
  try{await navigator.serviceWorker.register('sw.js');const cx=await abreCaixa();if(!cx)return;
    const velha=await cx.match('./'),pronta=velha&&(await velha.text()).includes(`data-versao="${VERSAO}"`);if(pronta)return;
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
    const F=[...LISTA.map(q=>q[0]),document.querySelector('script[data-versao]').getAttribute('src')],total=LISTA.reduce((a,q)=>a+q[1],0);let n=0;
    for(const f of F){const v=Math.floor(n/total*100);avisa(()=>L('A guardar para jogar sem internet: ','Saving for offline play: ')+v+'%');
      if(!await cx.match(f)){const r=await fetch(f);if(!r.ok)throw new Error(f+' '+r.status);await cx.put(f,r)}
      n+=(LISTA.find(q=>q[0]===f)||[0,0])[1]}
    // com ?v= o pedido passa pela cópia guardada da versão anterior e vai mesmo ao site
    const p=await fetch('./?v='+VERSAO,{cache:'no-store'}),t=await p.text();if(!p.ok||!t.includes(`data-versao="${VERSAO}"`))throw new Error('saiu outra versão');
    await cx.put('./',new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    const bons=new Set([...F,'./'].map(f=>new URL(f,location.href.split(/[?#]/)[0]).href));for(const k of await cx.keys())if(!bons.has(k.url))await cx.delete(k);
    avisa(()=>L('Já podes jogar sem internet.','You can now play offline.'));setTimeout(()=>avisa(null),6000)}
  catch(e){console.warn(e);avisa(()=>L('O jogo ainda não está guardado. Precisa de internet para acabar.','The game is not saved yet. It needs the internet to finish.'));setTimeout(()=>avisa(null),6000);addEventListener('online',guarda,{once:true})}}

if(iphone&&!instalado&&!quadro){
  const mb=Math.round(LISTA.reduce((a,q)=>a+q[1],0)/1e6);
  corpo.innerHTML=L(`<p>Põe o jogo no ecrã principal. Assim abre em ecrã inteiro e funciona sem internet.</p><ol><li>Toca em <b>Partilhar</b> no Safari. Se não o vires, toca primeiro nos três pontos.</li><li>Escolhe <b>Adicionar ao ecrã principal</b>.</li><li>Abre o jogo pelo ícone, com internet da primeira vez.</li></ol><button class="bt">Jogar aqui no Safari</button><small>As cidades que gravares aqui não passam para o ícone. O jogo descarrega cerca de ${mb} MB.</small>`,
    `<p>Add the game to your Home Screen. It then opens full screen and works offline.</p><ol><li>Tap <b>Share</b> in Safari. If you don't see it, tap the three dots first.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Open the game from its icon, with internet the first time.</li></ol><button class="bt">Play here in Safari</button><small>Cities you save here do not move to the icon. The game downloads about ${mb} MB.</small>`);
  corpo.querySelector('button').onclick=abre}
else abre();
})();

// ==UserScript==
// @name         YouPub
// @namespace    https://pxel-studio.github.io/youpub/
// @version      1.1.1
// @description  Filtre les annonces sur YouTube et BTBF, et passe les collaborations signalées sur YouTube.
// @match        https://fr.borntobefuck.com/*
// @match        https://m.youtube.com/*
// @match        https://www.youtube.com/*
// @match        https://pxel-studio.github.io/youpub/*
// @updateURL    https://pxel-studio.github.io/youpub/YouPub.user.js
// @downloadURL  https://pxel-studio.github.io/youpub/YouPub.user.js
// @inject-into  auto
// @run-at       document-start
// @grant        none
// @noframes
// ==/UserScript==

// Safari sur iPhone • Menu de la page → Userscripts → Installer
(()=>{
'use strict';
if(self!==top || location.hostname!=='fr.borntobefuck.com')return;
let enabled=false;
const key='youpub.btbf.enabled';
let host,control,style,observer;
function mount(){
  if(!document.body)return;
  if(!host){
    host=document.createElement('div');
    host.id='youpub-controls';
    host.style.cssText='position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147483646';
    const root=host.attachShadow({mode:'open'});
    const css=document.createElement('style');
    css.textContent='button{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 12px;border:1px solid #fff5;border-radius:28px;background:#161622ba;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);color:white;font:600 13px system-ui;box-shadow:0 3px 14px #0003;cursor:pointer;touch-action:manipulation}svg{width:18px;height:18px;fill:white;padding:3px 5px;border-radius:16px;background:linear-gradient(150deg,#46bbff,#0069f8 65%,#2353ee)}button[aria-pressed=false] svg{filter:grayscale(1)}button:active{transform:scale(.96)}';
    control=document.createElement('button');
    control.type='button';
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 24 24');
    const path=document.createElementNS(icon.namespaceURI,'path');
    path.setAttribute('d','M3 6Q3 4 5 5L13 11Q14 12 13 13L5 19Q3 20 3 18ZM13 6Q13 4 15 5L22 11Q23 12 22 13L15 19Q13 20 13 18Z');
    icon.append(path);control.append(icon,document.createElement('span'));
    control.addEventListener('click',()=>save(!enabled));
    root.append(css,control);
    style=document.createElement('style');
    style.textContent=`
    .player-wrapper .player-container > [data-yp-ad]{display:none!important}
    html:not(.age-adult) .player-wrapper:has([data-yp-ad]) .age-verif-player-overlay--deferred{display:flex}`;
  }
  if(!host.isConnected)document.body.append(host);
  if(enabled&&!style.isConnected)document.body.append(style);
  if(control.getAttribute('aria-pressed')!==String(enabled)){
    control.setAttribute('aria-pressed',String(enabled));
    control.lastChild.textContent=enabled?'YouPub actif':'YouPub désactivé';
  }
}
const paused=new Map();
function tick(){
  mount();
  const blocked=new Set();
  const videos=new Set();
  if(enabled && location.pathname.startsWith('/watch/')){
    for(const frame of document.querySelectorAll('.player-wrapper .player-container > iframe.active-video-player[src]')){
      if(!frame.src.startsWith(location.origin+'/videos/'))continue;
      for(const el of frame.parentElement.children){
        if(el.matches('button.gate-layer')){
          const label=el.querySelector('.overlay-counter')?.textContent.trim()||'';
          if(/^(?:[1-9]\d?\s+clics?\s+restants?|[1-9]\d?\s+clicks?\s+left)$/i.test(label))blocked.add(el);
        }
        if(!el.matches('.pi-container')||!el.querySelector('button.pi-skip-btn'))continue;
        const ad=el.querySelector('video');
        if(!ad)continue;
        blocked.add(el);videos.add(ad);
        if(!paused.has(ad))paused.set(ad,{auto:ad.autoplay,muted:ad.muted,resume:!ad.paused||ad.autoplay});
        if(ad.autoplay)ad.autoplay=false;
        if(!ad.muted)ad.muted=true;
        if(!ad.paused)ad.pause();
      }
    }
  }
  for(const node of document.querySelectorAll('[data-yp-ad]')){
    if(!blocked.has(node))node.removeAttribute('data-yp-ad');
  }
  for(const node of blocked)node.toggleAttribute('data-yp-ad',true);
  for(const [video,state] of paused){
    if(videos.has(video))continue;
    paused.delete(video);
    if(video.isConnected && video.closest('.pi-container')){
      video.autoplay=state.auto;video.muted=state.muted;
      if(!enabled && state.resume)video.play().catch(()=>{});
    }
  }
}
function activate(on){
  enabled=on;
  observer?.disconnect();
  tick();
  if(!on){style?.remove();return}
  observer=new MutationObserver(tick);
  observer.observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['src','class']});
}
document.addEventListener('DOMContentLoaded',tick);
window.addEventListener('pageshow',tick);
for(const type of ['play','playing','loadedmetadata'])document.addEventListener(type,event=>{if(enabled&&event.target.closest?.('.pi-container'))tick()},true);
function save(value){
  try{localStorage.setItem(key,String(value))}catch{}
  activate(value);
}
let initial=true;
try{initial=localStorage.getItem(key)!=='false'}catch{}
activate(initial);
})();

// Repères SponsorBlock, CC BY-NC-SA 4.0 • https://sponsor.ajay.app/
(()=>{
'use strict';
if(self!==top)return;
if(location.hostname==='pxel-studio.github.io'){
  const ready=()=>document.documentElement?.setAttribute('data-youpub-installed','1.1.1');
  ready();document.addEventListener('DOMContentLoaded',ready,{once:true});
  return;
}
if(!['www.youtube.com','m.youtube.com'].includes(location.hostname))return;
const key='youpub.preferences.v1';
function settings(){
  let saved;
  try{saved=JSON.parse(localStorage.getItem(key))}catch{}
  return {enabled:saved?.enabled!==false,ads:saved?.ads!==false,sponsors:saved?.sponsors!==false};
}
// Exécution dans la page, sur le site de YouTube et filtre actif.
function enableAds(){
  const marker = Symbol.for('youpub.player.filter');
  if (window[marker]) return;
  const parse = JSON.parse;
  const json = Response.prototype.json;
  const key = 'ytInitialPlayerResponse';
  const fields = ['adPlacements','playerAds','adSlots','adBreakHeartbeatParams'];
  let active = true;

  function prune(player) {
    if (!active || player?.playabilityStatus?.status !== 'OK' || !player.videoDetails?.videoId) return;
    for (const field of fields) {
      if (Object.hasOwn(player,field)) Reflect.deleteProperty(player,field);
    }
  }
  function clean(value) {
    if (!active || !value || typeof value !== 'object') return value;
    try {
      if (Array.isArray(value)) {
        for (const item of value.slice(0,12)) prune(item?.playerResponse);
      } else {
        prune(value);
        prune(value.playerResponse);
        prune(value.response?.playerResponse);
      }
    } catch { /* Ne pas interrompre le lecteur en cas de réponse inhabituelle. */ }
    return value;
  }
  function receive(value) {
    Object.defineProperty(window,key,{value:clean(value),writable:true,configurable:true,enumerable:true});
  }
  function clearSetter() {
    if (Object.getOwnPropertyDescriptor(window,key)?.set === receive) delete window[key];
  }
  if (!Object.hasOwn(window,key) && document.readyState==='loading') {
    Object.defineProperty(window,key,{set:receive,configurable:true,enumerable:true});
    document.addEventListener('DOMContentLoaded',clearSetter,{once:true});
  } else clean(window[key]);

  // YouTube lit certaines réponses sous forme de texte, d’autres avec Response.json.
  function readText(text,reviver) {
    const value=Reflect.apply(parse,this,arguments);
    if (!active || reviver != null || typeof text!=='string' || !text.includes('"playabilityStatus"')) return value;
    return clean(value);
  }
  function readResponse() {
    const result=Reflect.apply(json,this,arguments);
    return active && /^https:\/\/(?:www|m)\.youtube\.com\/(?:youtubei\/v1\/(?:player|next|reel\/reel_item_watch)|watch)(?:[?#]|$)/.test(this.url)
      ? result.then(clean) : result;
  }
  function disable() {
    active=false;
    if (JSON.parse===readText) JSON.parse=parse;
    if (Response.prototype.json===readResponse) Response.prototype.json=json;
    clearSetter();
    delete window[marker];
  }
  window[marker]=true;
  JSON.parse=readText;
  Response.prototype.json=readResponse;
  document.addEventListener('youpub-filter-off',disable,{once:true});
}

if(settings().enabled && settings().ads)enableAds();
// Régression logistique FR/EN, exemples synthétiques. Aucun service d’inférence.
const youpubDetect=(()=>{
// Les indices sont calculés localement, sur des phrases accentuées ou transcrites automatiquement.
function normalize(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9%]+/g,' ').trim();
}
const cues=[
 /\b(?:sponsorise[ers]? (?:cette video|la video|cet episode|ce contenu|une partie de cette|notre (?:video|episode|chaine))|(?:video|contenu|episode|sequence|emission) (?:[a-z]{2,16} est |vous )?(?:est |a ete )?(?:en partie )?sponsorisee? par|sponsor de (?:cette video|la video|l episode|cet episode)|sponsor du jour|sponsor de la video|notre partenariat avec|partenaire de (?:cette video|cet episode|la video)|collaboration commerciale (?:avec|pour)|(?:video|episode|sequence) (?:est en |est |en |realise en |realisee en )?(?:partenariat|collaboration) avec|merci a .{1,40} (?:de |d avoir |qui )?(?:sponsorise|sponsoriser|soutenir la chaine|financer cette video)|(?:episode|video|show|channel) (?:is |was )?(?:generously )?sponsored by|(?:sponsor|sponsoring|sponsors|sponsored) (?:a portion of|part of|this video|this portion|this episode|today|the video|a part of|our channel)|(?:today s|our|my) sponsor|sponsor of (?:this|today)|brought to you by|paid partnership with)\b/,
 /\b(?:mon code|le code promo|code de reduction|avec le code|utilisez le code|promo code|my code|use code|use the code|discount code|code de parrainage)\b/,
 /\b(?:lien|link|links)\b.{0,45}\b(?:description|dessous|epingle|below|bio)|\b(?:en description|dans la description|down below|lien affilie|affiliate link)\b/,
 /\b(?:reduction|remise|de reduc|pour cent de moins|offre exclusive|mois offert|jours offerts|essai gratuit|de rabais|discount|free trial|percent off|months free|first order|first purchase|off your|free shipping)\b|\d+\s*%\s*(?:off|de reduc|de remise)/,
 /\b(?:profitez|profiter de|beneficiez|rendez vous sur|foncez|inscrivez vous|telechargez|essayez|commandez|scannez|vous offre|cliquez sur|check out|check the|sign up|head to|go to|get started|try it|scan the|download now)\b/,
 /\b(?:sponsor|sponsoring|sponsorise|sponsorisee|sponsors|partenariat|collaboration commerciale|placement de produit|sponsored|partenaire|sponsorship|shout out to)\b/,
 /\b(?:pas sponsorisee?|pas une (?:pub|collaboration)|aucun (?:sponsor|partenariat)|sans (?:sponsor|partenariat)|not (?:a |being )?sponsored|no sponsor|isn t sponsored|not a sponsor|aucune collaboration|pas de partenariat|ne suis pas paye|pas paye pour|pas le sponsor|not paid|ne sponsorise pas|not an ad|n est pas en partenariat|pas en collaboration|ne s agit pas d une collaboration|n est pas une collaboration)\b/,
 /\b(?:comparatif|test independant|mon avis|arnaque|denonce|analyse des|enquete sur|avis honnete|documentaire|critique|scam|honest review|unbiased|investigation|comparaison|tutoriel|source de|exemple de|comment reconnaitre|how to spot|how to get a sponsor)\b/,
 /\b(?:merci a|grand merci|thanks to|thank you to|huge thanks|big thanks|shout out to)\b/,
 /\b(?:abonnement|votre commande|votre achat|offre|livraison|votre premiere|subscription|your order|your purchase|they offer|offer ends|your first|you can save)\b/
];
function features(t) {
 const x=cues.map(r=>Number(r.test(t)));
 return [1,...x,x[1]*x[3],x[2]*x[3],x[2]*x[4],x[5]*x[8],x[3]*x[4],x[1]*x[4],x[3]*x[9],x[2]*x[9]];
}

const weights=[-4.545431,7.879584,2.12022,-1.235417,1.401113,-0.109479,0.501373,-9.281723,-8.262276,0.323982,0.404203,3.230195,2.441504,3.118009,0.016797,0.75425,4.351313,0.248253,2.462579];
const explicitBoundary=t=>/\b(?:ensuite on|deuxieme partie|premiere etape|on va commencer|let s start|first thing|next tip|next up)\b/.test(t);
const transition=/\b(?:retour (?:a|au|sur)|reprenons|on reprend|revenons|place a la suite|bref passons|fin de la pub|fin de la parenthese|maintenant la suite|back to (?:the|our)|let s get back|on with the video|moving on|anyway back)\b/;
const closer=/\b(?:merci (?:encore |a nouveau )?a|thanks (?:again )?to|thank you|shout out to|again huge|liens? .{0,26}description|down below|link in)\b/;
function score(t) {
 const x=features(t);
 return 1/(1+Math.exp(-x.reduce((n,a,i)=>n+a*weights[i],0)));
}
function detect(rows,duration) {
 if(!Array.isArray(rows)||!Number.isFinite(duration)||duration<10)return [];
 const lines=rows.filter(r=>Number.isFinite(r?.t)&&r.t>=0&&r.t<duration&&typeof r.text==='string')
   .map(r=>({t:r.t,text:normalize(r.text.slice(0,800))})).sort((a,b)=>a.t-b.t);
 // Mémoire limitée à cette vidéo. Une marque seule ne justifie jamais un saut.
 const brands=new Set();
 const named=/\b(?:sponsorisee? par|sponsored by|partenariat avec|collaboration commerciale avec|merci a|thanks to|brought to you by|paid partnership with) ([a-z0-9]{4,30})\b/g;
 for(const {text} of lines){
   if(!cues[0].test(text)||cues[6].test(text)||cues[7].test(text))continue;
   for(const [,name] of text.matchAll(/\b([a-z0-9]{5,}) (?:qui (?:nous|m) accompagne|who (?:was |is )?(?:[a-z]+ ){0,5}sponsors?)\b/g)){
     brands.add(name);
     if(name.length>=7 && name.endsWith('e'))brands.add(name.slice(0,-1));
   }
   for(const [,brand] of text.matchAll(named)){
     if(!/^(?:cette|tous|tout|notre|vous|votre|the|this|today|mon|pour|leur|toutes|toute|everyone|celles|those|mes|sponsor|partenaire|application|marque)$/.test(brand))brands.add(brand);
   }
 }
 const callback=text=>text.split(' ').some(word=>brands.has(word)) &&
    (cues.slice(1,5).some(r=>r.test(text))||closer.test(text)||/\bmerci (?:encore )?[a-z0-9]+/.test(text)||/\b(?:nous accompagne|nous soutient|grace a|partenaire du jour|rappel du code|supports this channel)\b/.test(text));
 const product=/\b(?:banque|abonnement|compte|application|offre|carte|client|fonctionnalite|services?|paiement|livraison|tarif|commande|gratuit|telecharger|subscription|account|trial|shipping|order|app|plan|features|service|purchase)\b/;
 const out=[];
 let open=null;
 for(let i=0;i<lines.length;i++){
   const {t,text}=lines[i],next=lines[i+1];
   if(!text||cues[6].test(text)||transition.test(text)||cues[7].test(text)){
     open=null;continue;
   }
   if(open && (t-open.start>90 || (explicitBoundary(text))))open=null;
   const single=score(text);
   let count=1,phrase=text;
   if(single<.84 && next && next.t-t<=10 && !transition.test(next.text) &&
       !cues[6].test(next.text) && !cues[7].test(next.text) &&
       (cues.slice(1,6).some(r=>r.test(text))||/sponsor|partenariat|collaboration|code promo/.test(text)) &&
       score(next.text)<.84 && score(text+' '+next.text)>=.9){
     count=2;phrase+=' '+next.text;
   }
   const explicit=cues[0].test(phrase);
   const ending=(closer.test(phrase) && (!explicit || !!open || /again|encore|a nouveau/.test(phrase))) || cues[1].test(phrase) || cues[3].test(phrase);
   const offer=/\b(?:nouveau client|ouverture d un compte|premiere commande|new customers|first purchase)\b/.test(text) &&
     /\b(?:gagner|offert|recevez|save|claim|profitez)\b/.test(text) && /\d+/.test(text) &&
     next && next.t-t<10 && callback(next.text) && !cues[6].test(next.text);
   if(!offer && !callback(phrase) && !(open && cues[2].test(phrase) && cues[3].test(phrase)) && score(phrase)<.84 && !(open && ending && cues[2].test(phrase)&&cues[4].test(phrase)))continue;
   const last=lines[i+count-1];
   let end=Math.min(duration,lines[i+count]?.t??duration,last.t+10);
   // Une phrase peut déjà contenir le retour au programme.
   const boundary=last.text.search(/\b(?:but if you|mais maintenant|et maintenant on|now let s|and now let|but now|mais revenons)\b/);
   if(boundary>12)end=last.t+(end-last.t)*boundary/last.text.length;
   let start=t;
   const bridge=text.search(/\b(?:and speaking of|before we continue|avant de continuer|mais avant|petite pause|et en parlant de)\b/);
   if(bridge>12&&explicit)start+=(end-t)*bridge/text.length;
   if(end-start<.5)continue;
   const previous=out.at(-1);
   const between=open?lines.slice(open.index+1,i):[];
   // Ne pas relier deux rappels en traversant une séquence éditoriale.
   const continuous=between.every((r,j)=>r.t-lines[open.index+j].t<=12 &&
      (product.test(r.text)||cues[9].test(r.text)||(between.length>=3 && lines[open.index+j+2].t-r.t<3)||r.text.split(' ').some(w=>brands.has(w))||
       cues.slice(1,6).some(c=>c.test(r.text))));
   if(open && ending && open===previous && continuous && t-lines[i-1].t<=12){
     open.end=end;open=null;
   } else {
     const hit={start,end,duration,source:'local',index:i};
     out.push(hit);
     open=explicit && !ending ? hit : null;
   }
   i+=count-1;
 }
 const merged=[];
 for(const {index,...hit} of out) {
   const last=merged.at(-1);
   if(last && hit.start<=last.end+.05)last.end=Math.max(last.end,hit.end);
   else merged.push(hit);
 }
 return merged;
}
return {detect,score:s=>score(normalize(s))};

})();

async function readTranscript(id) {
  const pageId=()=>new URL(location.href).searchParams.get('v');
  if (pageId()!==id)return [];
  const player=document.getElementById('movie_player');
  if (!player || (player.getVideoData?.()?.video_id && player.getVideoData().video_id!==id)) return [];
  let config=window.ytcfg?.get?.('INNERTUBE_CONTEXT');
  if(!config?.client){
    const source=Array.from(document.scripts).find(t=>!t.src && t.textContent.includes('"INNERTUBE_CLIENT_VERSION"'))?.textContent;
    const clientVersion=source?.match(/"INNERTUBE_CLIENT_VERSION"\s*:\s*"([0-9.]+)"/)?.[1];
    if(clientVersion)config={client:{clientName:location.hostname.startsWith('m.')?'MWEB':'WEB',clientVersion,hl:document.documentElement.lang||'fr'}};
  }
  if (!config?.client) return [];
  const tracks=player.getPlayerResponse?.()?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
  const selected=tracks.find(t=>t.kind==='asr') || tracks[0];
  const parseTime=s=>String(s).split(':').reduce((n,k)=>60*n+Number(k),0);
  const rows=[];
  try {
    // Paramètres du panneau de transcription de YouTube pour l’ID à 11 caractères.
    const params=btoa(String.fromCharCode(170,9,15,10,11)+id+String.fromCharCode(24,4));
    const result=await fetch('/youtubei/v1/get_panel?prettyPrint=false',{
      method:'POST',mode:'same-origin',redirect:'error',headers:{'Content-Type':'application/json'},
      signal:AbortSignal.timeout(6000),
      body:JSON.stringify({context:config,panelId:'PAmodern_transcript_view',params})
    });
    if(result.ok){
      const pending=[await result.json()];
      while(pending.length && rows.length<6000){
        const node=pending.pop();
        if(!node || typeof node!=='object')continue;
        const cue=node.transcriptSegmentViewModel || node.transcriptSegmentRenderer;
        if(cue){
          const t=cue.startMs!=null ? Number(cue.startMs)/1000 : parseTime(cue.timestamp);
          const text=cue.simpleText || cue.snippet?.runs?.map(r=>r.text).join('');
          if (text && Number.isFinite(t))rows.push({t,text});
        } else for(const child of Object.values(node))if(child && typeof child==='object')pending.push(child);
      }
    }
  } catch {}
  if(!rows.length&&selected?.baseUrl){
    try{
      const url=new URL(selected.baseUrl,location.origin);
      if(url.origin!==location.origin||url.pathname!=='/api/timedtext'||url.searchParams.get('v')!==id)return [];
      url.searchParams.set('fmt','json3');
      const response=await fetch(url,{mode:'same-origin',redirect:'error',signal:AbortSignal.timeout(4000)});
      const {events}=await response.json();
      for(const event of events.slice(0,6000)){
        const text=event.segs?.map(s=>s.utf8).join('').trim();
        if(text)rows.push({t:event.tStartMs/1000,text});
      }
    }catch{}
  }
  return pageId()===id ? rows : [];
}

// La requête ne contient que les quatre premiers caractères de l’empreinte.
// Les résultats bruts restent quelques minutes en mémoire.
const cache = new Map();
async function requestGroup(prefix) {
  const response = await fetch('https://sponsor.ajay.app/api/skipSegments/' + prefix + '?category=sponsor', {
    credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
    cache: 'no-store', signal: AbortSignal.timeout(4500)
  });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error('SponsorBlock indisponible');
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Réponse invalide');
  return data;
}

async function lookup(id) {
  const {enabled, sponsors} = settings();
  if (!enabled || !sponsors) return {state: 'off'};
  const fingerprint = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id));
  const prefix = [...new Uint8Array(fingerprint, 0, 2)].map(b => b.toString(16).padStart(2, '0')).join('');
  let item = cache.get(prefix);
  if (!item || item.until < Date.now()) {
    if (cache.size >= 24) cache.delete(cache.keys().next().value);
    item = {until: Date.now() + 300000, results: requestGroup(prefix)};
    cache.set(prefix, item);
  }
  let group;
  try { group = await item.results; }
  catch { cache.delete(prefix); return {state: 'error'}; }
  const found = group.find(row => row?.videoID === id)?.segments;
  const segments = [];
  if (Array.isArray(found)) {
    for (const entry of found) {
      if (entry?.category !== 'sponsor' || entry.actionType !== 'skip' || !Array.isArray(entry.segment)) continue;
      const [start, end] = entry.segment;
      if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) continue;
      const duration = Number.isFinite(entry.videoDuration) ? entry.videoDuration : 0;
      segments.push({start, end, duration});
    }
  }
  return {state: 'ready', segments: segments.sort((a,b) => a.start - b.start)};
}


function boot(){
  if(document.getElementById('youpub-controls'))return;
  const prefs=settings();
  let id = '', player, video, ad, requestNo = 0, lookupState = 'off';
  let segments = [], replay = null, lastSkip = null, noticeTimer, retryTimer;
  const root = document.documentElement;
  const make = (name, text) => {
    const node = document.createElement(name);
    if (text) node.textContent = text;
    return node;
  };
  const sheet = css => {
    const style = make('style');
    style.textContent = css;
    return style;
  };

  // Utiliser un DOM fantôme pour éviter les conflits avec les styles de YouTube.
  const toolbar=make('div');
  toolbar.id='youpub-controls';
  const shadow=toolbar.attachShadow({mode:'open'});
  const toggle=make('button');
  toggle.type='button';
  toggle.setAttribute('aria-label','Réglages YouPub');
  toggle.setAttribute('aria-haspopup','dialog');
  toggle.append(symbol('M3 6Q3 4 5 5L13 11Q14 12 13 13L5 19Q3 20 3 18ZM13 6Q13 4 15 5L22 11Q23 12 22 13L15 19Q13 20 13 18Z'));
  shadow.append(sheet(`
    :host{display:inline-flex;flex:0 0 40px;align-items:center;margin:0 1px}
    button{display:grid;place-items:center;width:40px;height:40px;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}
    svg{height:20px;width:20px;padding:4px 6px;border-radius:20px;fill:white;background:linear-gradient(150deg,#46bbff,#0069f8 65%,#2353ee);box-shadow:inset 0 1px 2px #fff9,0 2px 6px #006bf82b}
    button:active{transform:scale(.92)}
    button.off svg{filter:grayscale(1);opacity:.66}
  `),toggle);
  const panel=make('div');
  const box=panel.attachShadow({mode:'open'});
  const dialog=make('dialog');
  dialog.setAttribute('aria-label','YouPub');
  const heading=make('header','YouPub'), close=make('button','OK');
  close.onclick=()=>dialog.close();
  heading.append(close);dialog.append(heading);
  const switches={};
  for(const [name,title] of [['enabled','Activer YouPub'],['ads','Annonces YouTube'],['sponsors','Passages sponsorisés']]){
    const label=make('label',title);
    const input=make('input');
    input.type='checkbox';input.setAttribute('role','switch');
    input.onchange=()=>{
      const next={...prefs,[name]:input.checked};
      try{localStorage.setItem(key,JSON.stringify(next))}catch{}
      apply(next);
    };
    switches[name]=input;label.append(input);dialog.append(label);
  }
  const link=make('a','Partager YouPub');
  link.href='https://pxel-studio.github.io/youpub/';link.target='_blank';link.rel='noreferrer';
  link.onclick=async e=>{
    if(!navigator.share)return;
    e.preventDefault();
    try{await navigator.share({title:'YouPub',url:link.href})}catch{}
  };
  dialog.append(link);
  box.append(sheet(`
    dialog{color-scheme:light dark;position:fixed;inset:auto 0 0;margin:0 auto max(12px,env(safe-area-inset-bottom));box-sizing:border-box;width:min(410px,94vw);padding:10px 22px 4px;color:#101927;border:1px solid #fff9;background:#f6f9ffed;-webkit-backdrop-filter:blur(28px);backdrop-filter:blur(28px);border-radius:29px;font:500 16px -apple-system,system-ui}
    dialog::backdrop{background:#010a184d}header,label{display:flex;align-items:center;justify-content:space-between;min-height:54px}
    header{font-size:21px;font-weight:700;letter-spacing:-.7px}label,a{border-top:1px solid #919aa732}
    a,button{color:#0065dc;font:600 16px/50px -apple-system,system-ui;text-decoration:none;background:none;border:0;padding:0;display:block;text-align:center}
    input{appearance:none;width:48px;height:29px;border-radius:20px;background:#848c984d;position:relative;margin:0;transition:.18s}
    input:after{content:'';position:absolute;inset:2px auto auto 2px;width:25px;height:25px;border-radius:50%;background:white;box-shadow:0 1px 3px #0003;transition:.2s}
    input:checked{background:#087bf8}input:checked:after{transform:translateX(19px)}input:disabled{opacity:.42}
    @media(prefers-color-scheme:dark){dialog{color:white;background:#151921ed;border-color:#fff3}a,button{color:#71baff}}
  `),dialog);
  toggle.onclick=()=>dialog.showModal();
  dialog.onclick=e=>{if(e.target===dialog && e.clientY<dialog.getBoundingClientRect().top)dialog.close()};
  function refreshUI(){
    if(!document.body)return;
    const nav=document.querySelector('ytm-mobile-topbar-renderer .mobile-topbar-header-content.non-search-mode, ytd-masthead #end');
    if(nav && toolbar.parentNode!==nav)nav.append(toolbar);
    if(!panel.isConnected)document.body.append(panel);
    toggle.classList.toggle('off',!prefs.enabled);
    for(const name of Object.keys(switches)){
      switches[name].checked=prefs[name];
      switches[name].disabled=name!=='enabled'&&!prefs.enabled;
    }
  }
  const toast = make('div');
  toast.id = 'youpub-notice';
  const message = make('span');
  message.setAttribute('role','status');
  const undo = make('button');
  undo.title='Revoir le passage';
  undo.setAttribute('aria-label',undo.title);
  undo.type = 'button';
  function symbol(path) {
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg'), shape=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    shape.setAttribute('d',path);
    svg.append(shape);
    return svg;
  }
  undo.append(symbol('M4 5v6h6 M4.5 10a8 8 0 1 1 .8 6'));
  toast.attachShadow({mode:'open'}).append(sheet(`
    :host{position:absolute;left:20px;bottom:clamp(68px,16%,104px);max-width:85%;z-index:90;display:flex;
      color:white;font:500 13px/1.35 -apple-system,system-ui,sans-serif}
    span,button{background:linear-gradient(135deg,#ffffff26,transparent 65%),#0a142895;color:white;
      border:1px solid #ffffff50;box-shadow:inset 0 1px 1px #fff3,0 4px 14px #0002;
      backdrop-filter:blur(22px) saturate(170%);border-radius:26px;padding:10px 15px}
    button{cursor:pointer;width:38px;height:38px;padding:8px;transition:opacity .25s,transform .28s}
    button:hover,button:focus-visible{opacity:1!important;transform:scale(1.1)}
    button:active{transform:scale(.92)}
    button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    :host-context(.ytp-autohide) button{opacity:0}
    button:focus-visible{outline:2px solid white;outline-offset:2px}
    @media(prefers-reduced-motion:reduce){button{transition:none}}
  `),message,undo);

  function dismiss() {
    clearTimeout(noticeTimer);
    toast.remove();
  }
  function notify(text, offerReplay = false) {
    if (!player) return;
    dismiss();
    message.textContent = text;
    undo.hidden = !offerReplay;
    message.hidden = offerReplay;
    player.append(toast);
    noticeTimer = setTimeout(dismiss, offerReplay ? 4500 : 3600);
  }

  function currentID() {
    const url = new URL(location.href);
    const value = url.pathname === '/watch' ? url.searchParams.get('v') :
      url.pathname.match(/^\/live\/([\w-]{11})(?:\/|$)/)?.[1];
    return value && /^[\w-]{11}$/.test(value) ? value : '';
  }
  function inAd() {
    return player?.classList.contains('ad-showing') || player?.classList.contains('ad-interrupting');
  }
  // Les annonces du lecteur et les segments du créateur ont des horloges différentes.
  const skipButtons = [
    'button.ytp-skip-ad-button', 'button.ytp-ad-skip-button-modern',
    'button.ytp-ad-skip-button', '.ytp-ad-skip-button-container button',
    '.ytp-skip-ad button', 'button.ytp-ad-skip-button-slot'
  ].join(',');
  let nextCut, flashTimer;
  const flash = make('div');
  flash.id = 'youpub-cut';
  flash.setAttribute('role','status');
  flash.setAttribute('aria-label','Pub passée');
  const pulse=make('div');
  pulse.append(symbol('M4 6.7Q4 4.7 5.7 5.8L13.5 11Q15 12 13.5 13L5.7 18.2Q4 19.3 4 17.3ZM16 6Q16 5 17 5H18Q19 5 19 6V18Q19 19 18 19H17Q16 19 16 18Z'));
  flash.attachShadow({mode:'open'}).append(sheet(`
    :host{position:absolute;top:clamp(16px,6%,42px);left:50%;transform:translateX(-50%);z-index:100;pointer-events:none}
    div{box-sizing:border-box;display:grid;place-items:center;width:60px;height:36px;border-radius:24px;
      background:linear-gradient(160deg,#ffffff38,transparent 54%),#07102180;
      border:1px solid #ffffff52;box-shadow:inset 0 1px 1px #fff4,inset 0 -1px 3px #fff2,0 4px 14px #0003;
      backdrop-filter:blur(22px) saturate(180%);animation:appear .4s both}
    div svg{width:24px;height:24px;fill:white;filter:drop-shadow(0 1px 2px #0002);animation:slide .38s both}
    @keyframes appear{0%{opacity:0;transform:scale(.7) translateY(-6px)}25%{opacity:1;transform:scale(1.04)}45%,70%{opacity:1;transform:none}100%{opacity:0;transform:scale(.9) translateY(-3px)}}
    @keyframes slide{from{transform:translateX(-5px)}45%{transform:translateX(1px)}to{transform:none}}
    @media(prefers-reduced-motion:reduce){div,svg{animation:none}}
  `),pulse);
  function signal() {
    if (!player) return;
    clearTimeout(flashTimer);
    flash.remove();
    player.append(flash);
    flashTimer=setTimeout(()=>flash.remove(),400);
  }
  function releaseAd() {
    if (!ad) return;
    const {media, muted, speed, changedSpeed} = ad;
    if (changedSpeed && media.playbackRate === 16) media.playbackRate = speed;
    if (!muted && media.muted) media.muted = false;
    if (prefs.enabled && prefs.ads && player?.isConnected && !inAd() && id===currentID()) signal();
    ad = null;
  }
  function handleAd() {
    if (!prefs.enabled || !prefs.ads || !id || !inAd() || !video) {
      releaseAd();
      return;
    }
    const media = [...player.querySelectorAll('video')].find(v => !v.paused && !v.ended && v.readyState >= 1) || video;
    if (ad && ad.media !== media) releaseAd();
    if (!ad) {
      ad = {media, speed: media.playbackRate, muted: media.muted, changedSpeed:false, clickTime:0};
      dismiss();
    }
    // Ne jamais avancer la tête de lecture du programme pour passer une annonce.
    if (!media.paused && !media.ended && media.readyState >= 1) {
      if (!media.muted) media.muted = true;
      if (media.playbackRate !== 16 && Number.isFinite(media.duration)) {
        try { media.playbackRate = 16; ad.changedSpeed = true; } catch {}
      }
    }
    if (Date.now() - ad.clickTime < 650) return;
    for (const button of player.querySelectorAll(skipButtons)) {
      if (button.disabled || button.getAttribute('aria-disabled') === 'true' || !button.getClientRects().length ||
          getComputedStyle(button).visibility !== 'visible') continue;
      ad.clickTime = Date.now();
      button.click();
      break;
    }
  }

  function skipSponsor() {
    clearTimeout(nextCut);
    if (!prefs.enabled || !prefs.sponsors || !segments.length || !video || !player || inAd() ||
        video.paused || video.ended || video.readyState < 1 ||
        !Number.isFinite(video.duration) || !id || id !== currentID() ||
        player.classList.contains('ytp-live') || player.classList.contains('ytp-live-broadcast')) return;
    const active = document.querySelector('ytd-watch-flexy:not([hidden])')?.getAttribute('video-id');
    if (active && active !== id) return;
    const playing=player.getVideoData?.()?.video_id;
    if(playing && playing!==id)return;
    const time = video.currentTime;
    if (replay && time >= replay.start - .5 && time < replay.end) return;
    replay = null;
    const segment = segments.find(item => time >= item.start && time < item.end - .08 &&
      item.end <= video.duration + 1 && (!item.duration || Math.abs(item.duration - video.duration) <= 1.5));
    if (!segment) {
      const next = segments.find(item=>item.start>time);
      if (next && video.playbackRate>0) {
        const ms=(next.start-time)*1000/video.playbackRate;
        if(ms<1200) nextCut=setTimeout(skipSponsor,Math.max(12,ms));
      }
      return;
    }
    if (lastSkip === segment && toast.isConnected && segment.source!=='visual') return;
    try {
      video.currentTime = Math.min(video.duration, segment.end);
      lastSkip = segment;
      signal();
      notify('Passage sponsorisé sauté', true);
    } catch {}
  }
  undo.addEventListener('click', event => {
    if (!event.isTrusted || !lastSkip || !video || inAd() || id !== currentID()) return;
    replay = lastSkip;
    lastSkip = null;
    video.currentTime = replay.start;
    dismiss();
  });

  // Le composant statique possède son propre worker. Les images passent par un
  // MessageChannel dans le navigateur, sans requête réseau vers un serveur d’analyse.
  let vision, cancelVision, visionPending, frame;
  function stopVision(){
    cancelVision?.();
    vision?.close();frame?.remove();
    vision=null;visionPending=null;frame=null;
  }
  function dispatchFrame(blob,timeout){
    return new Promise((ok,fail)=>{
      const timer=setTimeout(()=>finish(null),timeout);
      function finish(value){
        clearTimeout(timer);
        cancelVision=null;
        if(!value||value.error)fail(new Error('OCR indisponible'));else ok(value);
      }
      cancelVision=()=>finish(null);
      vision.onmessage=e=>finish(e.data);
      vision.onmessageerror=()=>finish(null);
      if(blob)vision.postMessage(blob);
    });
  }
  function prepareVision(epoch){
    const channel=new MessageChannel();
    vision=channel.port1;
    const ready=dispatchFrame(null,30000);
    const origin='https://pxel-studio.github.io';
    frame=make('iframe');
    frame.hidden=true;frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
    frame.referrerPolicy='no-referrer';
    frame.setAttribute('sandbox','allow-scripts allow-same-origin');
    frame.onload=()=>{
      if(epoch===localEpoch && useLocal && vision===channel.port1){
        frame.onload=null;
        frame.contentWindow.postMessage({type:'youpub-init',digest:'8269c184a4fb19941854a34bc9edce9e254f916ba8a090cc251daaef6d461c40'},origin,[channel.port2]);
      }
    };
    frame.src=origin+'/youpub/ocr/index.html';
    document.body.append(frame);
    return ready;
  }
  let community=[],local=[],localState='off',attempts=0,after=0,localEpoch=0,useLocal=false;
  // Un seul échantillon en vol. Ne jamais bloquer le démarrage ou stocker les pixels.
  let frameBusy=false, frameAfter=0, seen=null, visualCount=0, frameCount=0, frameErrors=0;
  let visual=[], blockedSource=null;
  function canScan(v){
    return useLocal &&  prefs.enabled && prefs.sponsors && v && v===video && v.isConnected &&
      id && id===currentID() && !document.hidden && !v.paused && !v.seeking && !inAd() && !ad &&
      !replay && v.readyState>=2 && v.videoWidth && Number.isFinite(v.duration) && v.duration>=10 &&
      !player?.matches('.ytp-live,.ytp-live-broadcast') &&
      (!document.querySelector('ytd-watch-flexy:not([hidden])[video-id]') ||
       document.querySelector('ytd-watch-flexy:not([hidden])[video-id]').getAttribute('video-id')===id);
  }
  async function scan(v){
    if(frameBusy || performance.now()<frameAfter || !canScan(v) || blockedSource===v.currentSrc)return;
    const started=performance.now(), epoch=localEpoch, at=v.currentTime, src=v.currentSrc;
    frameBusy=true;
    frameAfter=performance.now()+2600;
    try{
      if(!visionPending)visionPending=prepareVision(epoch);
      await visionPending;
      if(epoch!==localEpoch||!canScan(v)||v.currentTime-at>1)return;
      const width=800,height=Math.min(480,Math.round(width*v.videoHeight/v.videoWidth));
      const surface=new OffscreenCanvas(width,height);
      surface.getContext('2d').drawImage(v,0,0,width,height);
      const blob=await surface.convertToBlob({type:'image/jpeg',quality:.85});
      if(epoch!==localEpoch||!canScan(v))return;
      const result=await dispatchFrame(blob,4000);
      if(epoch!==localEpoch || !canScan(v) || v.currentSrc!==src || v.currentTime<at || v.currentTime-at>1.3)return;
      if(!result||result.error){frameErrors++;frameAfter=performance.now()+8000;return}
      frameCount++;
      if(!result.match){seen=null;frameAfter=Math.max(frameAfter,started+Math.min(5000,6*(performance.now()-started)));return}
      visualCount++;
      frameAfter=performance.now()+350;
      const prior=seen;
      seen=at;
      // Deux lectures positives. Sans fin connue, avancer par petits pas et revérifier.
      if(prior===null||at-prior>3||at-prior<.2)return;
      const end=Math.min(v.currentTime+1.15,v.duration);
      const last=visual.at(-1);
      if(last && at>=last.end-.1 && at-last.end<1.6)last.end=end;
      else visual.push({start:prior,end,duration:v.duration,source:'visual'});
      selectSource();
      skipSponsor();
    }catch(error){
      if(epoch===localEpoch){
        frameErrors++;
        blockedSource=src;stopVision();
        frameAfter=performance.now()+10000;
      }
    }finally{frameBusy=false}
  }
  function clearLocal(){
    stopVision();useLocal=false;
    visual=[];seen=null;blockedSource=null;frameAfter=visualCount=frameCount=frameErrors=0;
    localEpoch++;attempts=0;after=0;localState='off';local=[];
  }
  // Une seule source par vidéo. Ne pas lancer le modèle pendant la première requête.
  function selectSource(){
    if(lookupState!=='ready' && lookupState!=='error')return;
    const duration=video?.duration;
    const known=Number.isFinite(duration) && duration>0 && !inAd();
    const valid=community.filter(s=>!known || (s.start<duration && s.end<=duration+1 &&
      (!s.duration || Math.abs(s.duration-duration)<=1.5)));
    if(valid.length){
      if(useLocal)clearLocal();
      segments=valid;
    }else{
      useLocal=true;
      segments=local.concat(visual).sort((a,b)=>a.start-b.start);
    }
  }
  async function analyze() {
    selectSource();
    if(!useLocal)return;
    if (!prefs.enabled || !prefs.sponsors || !id || !video?.isConnected || !player || inAd() ||
        location.pathname!=='/watch' || currentID()!==id || player.classList.contains('ytp-live') ||
        !Number.isFinite(video.duration) || video.duration<10 || localState==='ready' ||
        localState==='loading' || attempts>=3 || Date.now()<after)return;
    const displayed=document.querySelector('ytd-watch-flexy:not([hidden])')?.getAttribute('video-id');
    if(displayed && displayed!==id)return;
    const token=localEpoch, duration=video.duration;
    localState='loading';
    attempts++;
    let result;
    try{ const rows=await readTranscript(id);
      if(token!==localEpoch || currentID()!==id)return;
      if(rows.length)result={state:'ready',segments:youpubDetect.detect(rows,duration)}; }catch{}
    if(token!==localEpoch || currentID()!==id)return;
    localState=result?.state || 'empty';
    after=Date.now()+(attempts===1?4500:20000);
    local=result?.segments||[];
    selectSource();
    skipSponsor();
  }
  function resetSegments() {
    clearTimeout(retryTimer);
    clearTimeout(nextCut);
    flash.remove();
    clearLocal();
    community=[];
    segments=[];
    replay = lastSkip = null;
    lookupState = 'off';
    dismiss();
    requestNo++;
  }
  async function loadSegments(retry = false) {
    if (!retry) resetSegments();
    if (!id || !prefs.enabled || !prefs.sponsors) return;
    const stamp = requestNo;
    if (!retry) lookupState = 'loading';
    let response;
    try { response = await lookup(id); } catch {}
    if (stamp !== requestNo) return;
    lookupState = response?.state ?? 'error';
    community = response?.segments ?? [];
    analyze();
    if (!retry && lookupState === 'error') retryTimer = setTimeout(() => loadSegments(true), 30000);
    skipSponsor();
  }
  const adObserver = new MutationObserver(handleAd);
  function sync(force = false) {
    const next = currentID();
    const target = next ? document.getElementById('movie_player') : null;
    const media = target?.querySelector('video.html5-main-video') || target?.querySelector('video') || null;
    const changed = next !== id;
    if (changed || target !== player || media !== video) {
      releaseAd();
      dismiss();
      adObserver.disconnect();
      id = next;
      player = target;
      video = media;
      if (player) adObserver.observe(player,{attributes:true,attributeFilter:['class']});
    }
    if (changed || force) loadSegments();
    analyze();
    refreshUI();
    handleAd();
    skipSponsor();
  }
  function apply(settings) {
    const reload = prefs.enabled !== settings.enabled || prefs.sponsors !== settings.sponsors;
    Object.assign(prefs,settings);
    if(prefs.enabled && prefs.ads)enableAds();
    root.toggleAttribute('data-youpub-ads', prefs.enabled && prefs.ads);
    if (!prefs.enabled || !prefs.ads) document.dispatchEvent(new Event('youpub-filter-off'));
    sync(reload);
  }
  window.addEventListener('storage',e=>{if(e.key===key)apply(settings())});
  window.addEventListener('pagehide',()=>{stopVision();releaseAd()});
  window.addEventListener('popstate',()=>sync());
  // Navigation interne de YouTube, changements de lecteur et lecture en arrière-plan.
  for (const name of ['yt-navigate-finish','yt-page-data-updated','yt-player-updated','popstate','pageshow']) {
    window.addEventListener(name, () => sync(), true);
  }
  for (const name of ['timeupdate', 'playing', 'durationchange', 'loadedmetadata', 'seeking', 'seeked']) {
    document.addEventListener(name, event => {
      if (event.target !== video) {
        if (event.type !== 'timeupdate' && event.target instanceof HTMLVideoElement &&
            event.target.closest('#movie_player')) sync();
        return;
      }
      if(event.type==='timeupdate' && useLocal && !frameBusy && performance.now()>=frameAfter && prefs.enabled && prefs.sponsors) {
        frameAfter=performance.now()+40;
        const target=video;
        setTimeout(()=>scan(target),50);
      }
      if(event.type==='seeking' && (!lastSkip || Math.abs(lastSkip.end-video.currentTime)>.18))seen=null;
      if(event.type==='playing' || event.type==='durationchange' || event.type==='loadedmetadata')analyze();
      if (inAd() || ad) handleAd();
      else skipSponsor();
    }, true);
  }
  document.addEventListener('visibilitychange', () => sync());
  setInterval(()=>{if(!document.hidden)sync()},1100);
  root.append(sheet(`html[data-youpub-ads] :is(
  #masthead-ad, ytm-promoted-sparkles-web-renderer,ytm-ad-slot-renderer,ytm-display-ad-renderer,ytm-promoted-video-renderer, ytd-ad-slot-renderer, ytd-display-ad-renderer,
  ytd-promoted-sparkles-web-renderer, ytd-in-feed-ad-layout-renderer,
  ytd-promoted-video-renderer, ytd-player-legacy-desktop-watch-ads-renderer,
  ytd-companion-slot-renderer, ytd-action-companion-ad-renderer,
  ytd-engagement-panel-section-list-renderer[target-id^="engagement-panel-ads"],
  ytd-rich-item-renderer:has(ytd-ad-slot-renderer), #player-ads, #panels #ads,
  .ytp-ad-overlay-container, .ytp-ad-image-overlay
) { display: none !important; }

html[data-youpub-ads] #movie_player:is(.ad-showing,.ad-interrupting) video { opacity:0!important }
html[data-youpub-ads] #movie_player:is(.ad-showing,.ad-interrupting)::after {
 content:"";position:absolute;inset:0;pointer-events:none;z-index:20;
 background:radial-gradient(ellipse at center,#1d2b42,#070910 75%);
}
html[data-youpub-ads] #movie_player:is(.ad-showing,.ad-interrupting)::before{
 content:"";position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-11px;
 border:2px solid #ffffff40;border-top-color:white;border-radius:50%;pointer-events:none;z-index:21;
 animation:youpub-wait .8s linear infinite;
}
@keyframes youpub-wait{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){html[data-youpub-ads] #movie_player:is(.ad-showing,.ad-interrupting)::before{animation:none}}
`));
  apply(prefs);
}
if(document.documentElement)boot();else document.addEventListener('DOMContentLoaded',boot,{once:true});
})();

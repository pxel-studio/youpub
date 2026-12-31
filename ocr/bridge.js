'use strict';
// Composant local du lecteur. Seulement quatre fichiers statiques à charger.
async function connect(e){
  if(window===parent || e.source!==parent || !['https://m.youtube.com','https://www.youtube.com'].includes(e.origin)
    ||e.data?.type!=='youpub-init'||!e.ports[0])return;
  removeEventListener('message',connect);
  const channel=e.ports[0];
  const fail=()=>channel.postMessage({error:true});
  try{
    const reply=await fetch('vision.js',{referrerPolicy:'no-referrer',credentials:'omit',redirect:'error'});
    const bytes=await reply.arrayBuffer();
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    if(!reply.ok||digest!==e.data.digest)return fail();
    const path=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}));
    const worker=new Worker(path);
    worker.onerror=fail;
    worker.onmessage=({data})=>{
      if(data.ready)URL.revokeObjectURL(path);
      channel.postMessage(data);
    };
    channel.onmessage=({data})=>{
      if(data instanceof Blob && data.type==='image/jpeg' && data.size<500000)worker.postMessage(data);
    };
    worker.postMessage(null);
  }catch{fail()}
}
addEventListener('message',connect);

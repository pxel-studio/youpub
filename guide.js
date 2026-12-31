'use strict';
const byId=id=>document.getElementById(id);
const steps=Array.from(document.querySelectorAll('.step'));
const url='https://pxel-studio.github.io/youpub/';
const statusLine=byId('status');
let hide;
function announce(text){
  clearTimeout(hide);
  statusLine.textContent=text;
  statusLine.classList.add('show');
  hide=setTimeout(()=>statusLine.classList.remove('show'),2100);
}
async function copy(){
  try{
    await navigator.clipboard.writeText(url);
    announce('Lien copié');
  }catch{window.prompt('Copie ce lien pour ouvrir YouPub dans Safari.',url)}
}
byId('send').onclick=async()=>{
  if(!navigator.share)return copy();
  try{await navigator.share({title:'YouPub pour iPhone',url})}
  catch(err){if(err.name!=='AbortError')copy()}
};
byId('copy').onclick=copy;
const mobile=/iPhone|iPod|iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
if(mobile&&(!/Safari\//.test(navigator.userAgent)||/CriOS|FxiOS|EdgiOS|Instagram|FBAV|GSA\//.test(navigator.userAgent)))byId('browser').hidden=false;
const faq=byId('faq');
byId('help').onclick=()=>faq.showModal();
byId('close').onclick=()=>faq.close();
faq.onclick=e=>{if(e.target===faq&&e.target.getBoundingClientRect().top>e.clientY)faq.close()};
const key='youpub.guide';
function openStep(idx,move=false){
  if(!steps[idx])idx=0;
  try{localStorage.setItem(key,String(idx))}catch{}
  steps.forEach((head,i)=>{
    const selected=i===idx;
    head.setAttribute('aria-expanded',String(selected));
    byId(head.getAttribute('aria-controls')).hidden=!selected;
    head.classList.toggle('done',i<idx);
    const number=head.querySelector('span');
    number.textContent=String(i+1);
    if(i<idx)number.innerHTML='<svg><use href="#ok"/></svg>';
  });
  if(move){
    steps[idx].focus({preventScroll:true});
    const guide=document.querySelector('.guide');
    const bounds=guide.getBoundingClientRect();
    if(bounds.bottom>innerHeight||bounds.top<0)guide.scrollIntoView({block:'nearest'});
  }
}
steps.forEach((head,i)=>head.onclick=()=>openStep(i,true));
document.querySelectorAll('.next:not(a)').forEach((btn,i)=>btn.onclick=()=>openStep(i+1,true));
let savedStep=0;
try{savedStep=Number(localStorage.getItem(key))}catch{}
openStep(savedStep);
function installed(){
  if(!document.documentElement.hasAttribute('data-youpub-installed'))return;
  const current=document.documentElement.getAttribute('data-youpub-installed');
  const latest='1.1.1';
  byId('mode').textContent=/^\d+\.\d+\.\d+$/.test(current)?'YouPub '+current:'Script détecté';
  if(current!==latest)byId('install').firstChild.textContent='Mettre à jour vers '+latest;
  openStep(current===latest?2:1);
  watch.disconnect();
}
const watch=new MutationObserver(installed);
watch.observe(document.documentElement,{attributes:true,attributeFilter:['data-youpub-installed']});
installed();

// Version autonome : tout est gardé sur l'iPad, sans passer par Claude.
{
const K='accueil:',L=new Set();
const lit=p=>{const s=localStorage.getItem(K+p);return s?JSON.parse(s):undefined};
const ecrit=(p,d)=>{localStorage.setItem(K+p,JSON.stringify(d));L.forEach(f=>f())};
const cles=()=>Object.keys(localStorage).filter(k=>k.startsWith(K)).map(k=>k.slice(K.length));
const snap=p=>({id:p.split('/').pop(),exists:lit(p)!==undefined,data:()=>lit(p),metadata:{fromCache:false}});
const mele=(a,b)=>{for(const k in b)a[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])?mele({...a[k]},b[k]):b[k];return a};
const ecoute=f=>{L.add(f);f();return()=>L.delete(f)};
const doc=p=>({set:async d=>ecrit(p,d),update:async d=>ecrit(p,mele(lit(p),d)),delete:async()=>{localStorage.removeItem(K+p);L.forEach(f=>f())},onSnapshot:n=>ecoute(()=>n(snap(p)))});
const db={doc,collection:c=>({onSnapshot:n=>ecoute(()=>n({docs:cles().filter(k=>k.startsWith(c+'/')).map(snap)}))})};
// L'iPad ouvre son menu de partage, qui contient « Imprimer »
async function save({filename,data}){
 const pdf=/\.pdf$/.test(filename),f=new File([data],filename,{type:pdf?'application/pdf':'text/plain'});
 if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return{status:'saved'}}catch(e){if(e.name==='AbortError')throw{code:'declined'};if(e.name==='InvalidStateError')throw{code:'rate_limited'}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return{status:'saved'}}
window.claude={use:async n=>n==='db'?db:n==='downloads'?{save}:null};
if(navigator.share)window.envoyerTexte=t=>navigator.share({text:t}).catch(()=>{});
navigator.storage?.persist?.();
const pied=document.querySelector('#pied .in'),d=document.createElement('div');d.className='row';
d.innerHTML='<button id="sauve">Copie de sauvegarde</button><button id="reprend">Reprendre une copie</button><input type="file" id="fcopie" accept=".txt" hidden>';pied.append(d);
const dire=t=>{const a=document.getElementById('avis');a.textContent=t;a.hidden=false;setTimeout(()=>a.hidden=true,7000)};
document.getElementById('sauve').onclick=()=>{const o={};for(const k of cles())o[k]=lit(k);save({filename:'Sauvegarde accueil '+new Date().toLocaleDateString('fr-CA')+'.txt',data:JSON.stringify({accueil:1,donnees:o})}).catch(()=>{})};
document.getElementById('reprend').onclick=()=>document.getElementById('fcopie').click();
document.getElementById('fcopie').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(j.accueil!==1)throw 0;let n=0;for(const[k,v]of Object.entries(j.donnees))if(/^(demandes|messes|guide)\/[\w-]+$/.test(k)&&lit(k)===undefined){ecrit(k,v);n++}dire(n+' élément(s) repris. Rien n’a été remplacé.')}catch(x){dire('Ce fichier n’est pas une sauvegarde de l’accueil.')}};
// Mise à jour automatique, seulement quand l'écran de départ est affiché
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const voir=async()=>{if(document.hidden||!document.getElementById('retour').hidden)return;try{const v=(await(await fetch('version.txt',{cache:'no-store'})).text()).trim();if(v&&v!==window.VERSION&&Date.now()-(+sessionStorage.essai||0)>6e4){sessionStorage.essai=Date.now();location.reload()}}catch(e){}};
document.addEventListener('visibilitychange',voir);setInterval(voir,6e4);setTimeout(voir,3000);
const V=window.VERSION||'',num=document.createElement('span');num.className='mut';num.textContent='Version du '+V.slice(6,8)+'/'+V.slice(4,6)+' à '+(+V.slice(8,10))+' h '+V.slice(10,12);d.append(num);
}

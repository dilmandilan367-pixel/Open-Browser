const $=id=>document.getElementById(id);
const invoke=(cmd,args={})=>window.__TAURI__.core.invoke(cmd,args);
const paths={
 back:'<path d="m14.5 5.5-7 6.5 7 6.5"/>',forward:'<path d="m9.5 5.5 7 6.5-7 6.5"/>',
 reload:'<path d="M20 7v5h-5"/><path d="M19.2 11a7.5 7.5 0 1 0-1.7 6.2"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.2"/><path d="m15.2 15.2 4.8 4.8"/>',
 star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
 home:'<path d="m3.5 10.5 8.5-7 8.5 7v9H15v-6H9v6H3.5z"/>',
 globe:'<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5"/><path d="M3.5 12h17"/>',
 bookmark:'<path d="M6.5 4h11v16l-5.5-3.6-5.5 3.6z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 settings:'<path d="m9.6 3-.6 2.3-2 .9-2.1-.9-2.2 3.8 1.8 1.6v2.6l-1.8 1.6 2.2 3.8 2.1-.9 2 .9.6 2.3h4.8l.6-2.3 2-.9 2.1.9 2.2-3.8-1.8-1.6v-2.6l1.8-1.6-2.2-3.8-2.1.9-2-.9-.6-2.3z"/><circle cx="12" cy="12" r="3"/>',
 external:'<path d="M13 5h6v6M19 5l-9 9"/><path d="M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4"/>'
};
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+paths[k]+'</svg>';
for(const k of ['back','forward','reload','star','settings'])$(k).innerHTML=icon(k);
$('new').innerHTML=$('addBookmark').innerHTML=icon('plus');
$('bookmarksButton').innerHTML=icon('bookmark');$('bookmarksIcon').innerHTML=icon('bookmark');
$('openExternal').innerHTML=icon('external');$('settingsIcon').innerHTML=icon('settings');
$('homeSearchIcon').innerHTML=icon('search');
// Static vector layers are moved by CSS transforms. No animation frame loop is needed.
$('ambientArt').innerHTML='<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
 '<defs><linearGradient id="ambientBase" x2=".15" y2="1"><stop stop-color="var(--ambient-a)"/><stop offset=".55" stop-color="var(--ambient-b)"/><stop offset="1" stop-color="var(--ambient-c)"/></linearGradient>'+
 '<linearGradient id="ambientRibbon" x2=".2" y2="1"><stop stop-color="var(--ambient-light)" stop-opacity=".7"/><stop offset="1" stop-color="var(--ambient-deep)" stop-opacity=".35"/></linearGradient></defs>'+
 '<path d="M0 0h1600v900H0z" fill="url(#ambientBase)"/>'+
 '<g class="scene scene-ocean"><g class="ambient-drift drift-back"><path d="M-180 480C100 250 310 340 560 445S970 530 1220 355 1590 270 1780 390V1060H-180Z" fill="url(#ambientRibbon)"/>'+
 '<path d="M-180 505C100 275 310 365 560 470S970 555 1220 380 1590 295 1780 415M-180 525C100 295 310 385 560 490S970 575 1220 400 1590 315 1780 435" class="contour"/></g>'+
 '<g class="ambient-drift drift-front"><path d="M-180 650C90 505 325 530 590 655S1030 745 1280 570 1620 500 1780 590V1060H-180Z" fill="var(--ambient-deep)" opacity=".36"/>'+
 '<path d="M-180 671C90 526 325 551 590 676S1030 766 1280 591 1620 521 1780 611M-180 691C90 546 325 571 590 696S1030 786 1280 611 1620 541 1780 631" class="contour"/></g></g>'+
 '<g class="scene scene-aurora"><g class="ambient-drift drift-back"><path d="M-180 500C160 40 380 620 690 230S1100 30 1320 290 1600 300 1780 90V1060H-180Z" fill="url(#ambientRibbon)" opacity=".8"/>'+
 '<path d="M-180 535C160 75 380 655 690 265S1100 65 1320 325 1600 335 1780 125M-180 560C160 100 380 680 690 290S1100 90 1320 350 1600 360 1780 150" class="contour"/></g>'+
 '<g class="ambient-drift drift-front"><path d="M-180 720C130 460 420 730 760 515S1250 430 1780 550V1060H-180Z" fill="var(--ambient-deep)" opacity=".3"/></g></g>'+
 '<g class="scene scene-dusk"><g class="ambient-drift drift-back"><path d="M-180 530C80 405 260 425 510 515S900 605 1190 440 1570 390 1780 465V1060H-180Z" fill="url(#ambientRibbon)"/>'+
 '<path d="M-180 550C80 425 260 445 510 535S900 625 1190 460 1570 410 1780 485M-180 570C80 445 260 465 510 555S900 645 1190 480 1570 430 1780 505" class="contour"/></g>'+
 '<g class="ambient-drift drift-front"><path d="M-180 690C80 570 300 630 550 710S1000 780 1290 620 1580 590 1780 650V1060H-180Z" fill="var(--ambient-deep)" opacity=".4"/></g></g>'+
 '<g class="scene scene-forest"><g class="ambient-drift drift-back"><path d="M-180 500C60 360 180 430 400 385S720 490 930 395 1270 440 1470 355 1680 390 1780 365V1060H-180Z" fill="url(#ambientRibbon)"/>'+
 '<path d="M-180 524C60 384 180 454 400 409S720 514 930 419 1270 464 1470 379 1680 414 1780 389" class="contour"/></g>'+
 '<g class="ambient-drift drift-front"><path d="M-180 690C60 560 260 635 460 560S800 680 1040 580 1450 640 1780 530V1060H-180Z" fill="var(--ambient-deep)" opacity=".38"/>'+
 '<path d="M-180 713C60 583 260 658 460 583S800 703 1040 603 1450 663 1780 553" class="contour"/></g></g></svg>';
const shortcuts=[
 {name:'DuckDuckGo',url:'https://duckduckgo.com',brand:'duckduckgo'},
 {name:'YouTube',url:'https://www.youtube.com',brand:'youtube'},
 {name:'GitHub',url:'https://github.com',brand:'github'},
 {name:'Wikipedia',url:'https://www.wikipedia.org',brand:'wikipedia'}
];
const brands={'duckduckgo.com':'duckduckgo','google.com':'google','youtube.com':'youtube','github.com':'github','wikipedia.org':'wikipedia'};
const favicons=new Map();
const defaultPrefs=()=>({theme:'system',motion:true,background:'ocean',glass:true,speed:1,intensity:.85});
let prefs=defaultPrefs();
try{
 let saved=JSON.parse(localStorage.getItem('browserPreferences')||'{}');
 prefs={...prefs,...saved};
 if(!saved.background&&saved.waves===false)prefs.background='none';
}catch{}
const themeList=[
 {id:'system',name:'System',swatch:'linear-gradient(135deg,#e7edf1 50%,#303943 50%)'},
 {id:'light',name:'Light',swatch:'linear-gradient(135deg,#f4f6f7,#bacbd6)'},
 {id:'dark',name:'Dark',swatch:'linear-gradient(135deg,#46535e,#222930)'},
 {id:'ocean',name:'Ocean',swatch:'linear-gradient(135deg,#4da6ac,#173e52)'},
 {id:'dusk',name:'Dusk',swatch:'linear-gradient(135deg,#aa7899,#45334e)'}
];

const backgrounds=[
 {id:'ocean',name:'Ocean',swatch:'linear-gradient(145deg,#dcecf2,#76a9bf 65%,#477f9e)'},
 {id:'aurora',name:'Aurora',swatch:'linear-gradient(145deg,#e6dcf5,#82c6bc 58%,#6961a6)'},
 {id:'dusk',name:'Dusk',swatch:'linear-gradient(145deg,#f2d9d1,#b796b8 60%,#725a85)'},
 {id:'forest',name:'Forest',swatch:'linear-gradient(145deg,#e1eadb,#91b6a2 60%,#527966)'},
 {id:'none',name:'Plain',swatch:'linear-gradient(145deg,#e9edf0,#bfcbd4)'}
];
if(!themeList.some(t=>t.id===prefs.theme))prefs.theme='system';
if(!backgrounds.some(t=>t.id===prefs.background))prefs.background='ocean';
function applyPrefs(){
 let root=document.documentElement;
 root.dataset.theme=prefs.theme;root.dataset.motion=prefs.motion?'on':'off';root.dataset.background=prefs.background;
 root.dataset.waves=prefs.background==='none'?'off':'on';root.dataset.glass=prefs.glass?'on':'off';
 let speed=Math.max(.5,Math.min(2,Number(prefs.speed)||1)),intensity=Math.max(.25,Math.min(1,Number(prefs.intensity)||.85));
 root.style.setProperty('--ambient-duration',(32/speed)+'s');root.style.setProperty('--ambient-opacity',String(intensity));
 try{localStorage.setItem('browserPreferences',JSON.stringify(prefs))}catch{}
 for(const b of $('themeChoices').children)b.setAttribute('aria-pressed',String(b.dataset.theme===prefs.theme));
 for(const b of $('backgroundChoices').children)b.setAttribute('aria-pressed',String(b.dataset.background===prefs.background));
 $('motionSetting').checked=!!prefs.motion;$('glassSetting').checked=!!prefs.glass;
 $('speedSetting').value=speed;$('intensitySetting').value=intensity
}
function choice(parent,item,key){
 let b=document.createElement('button');b.type='button';b.className='theme-choice';b.dataset[key]=item.id;
 let sw=document.createElement('span');sw.className='swatch';sw.style.setProperty('--swatch',item.swatch);
 b.append(sw,document.createTextNode(item.name));b.onclick=()=>{prefs[key]=item.id;applyPrefs()};$(parent).append(b)
}
for(const t of themeList)choice('themeChoices',t,'theme');
for(const b of backgrounds)choice('backgroundChoices',b,'background');
$('motionSetting').onchange=e=>{prefs.motion=e.target.checked;applyPrefs()};
$('glassSetting').onchange=e=>{prefs.glass=e.target.checked;applyPrefs()};
$('speedSetting').oninput=e=>{prefs.speed=Number(e.target.value);applyPrefs()};
$('intensitySetting').oninput=e=>{prefs.intensity=Number(e.target.value);applyPrefs()};
$('settingsReset').onclick=()=>{prefs=defaultPrefs();applyPrefs()};
applyPrefs();
document.addEventListener('visibilitychange',()=>{document.documentElement.dataset.paused=document.hidden?'on':'off'});

let seq=1,active=1,tabs=[{id:1,entries:[{kind:'home'}],index:0}],saved=[],overlay=null,busy=false,secretMemory='',timer,chain=Promise.resolve();
try{let v=JSON.parse(localStorage.getItem('bookmarks')||'[]');if(Array.isArray(v))saved=v.filter(b=>b&&typeof b.url==='string'&&typeof b.name==='string')}catch{}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),3500)}
function tab(){return tabs.find(t=>t.id===active)}
function entry(t=tab()){return t.entries[t.index]}
function labelTab(label){let m=/^page-(\d+)$/.exec(label||'');return m?tabs.find(t=>t.id===Number(m[1])):null}
function siteIcon(url){
 let el=document.createElement('span');el.className='site-icon';el.innerHTML=icon(url?'globe':'home');
 if(!url)return el;
 let u;try{u=new URL(url)}catch{return el}
 function image(src){let img=document.createElement('img');img.alt='';img.src=src;img.onerror=()=>{el.innerHTML=icon('globe')};el.replaceChildren(img)}
 let brand=Object.entries(brands).find(([d])=>u.hostname===d||u.hostname.endsWith('.'+d))?.[1];
 if(brand){image('icons/'+brand+'.svg');return el}
 if(!favicons.has(u.origin))favicons.set(u.origin,invoke('site_icon',{url:u.origin}).catch(()=>null));
 favicons.get(u.origin).then(src=>{if(src)image(src)});return el
}
function persist(){try{localStorage.setItem('bookmarks',JSON.stringify(saved))}catch{}}
function titleOf(e){return e.kind==='home'?'New tab':e.kind==='search'?e.query:(e.title||new URL(e.url).hostname.replace(/^www\./,''))}
let chromeSignature='',addressIconKey='';
function renderChrome(){
 let signature=JSON.stringify([active,tabs.map(t=>[t.id,titleOf(entry(t)),entry(t).kind,entry(t).url]),saved]);
 if(signature!==chromeSignature){
 chromeSignature=signature;
 $('tabs').replaceChildren();
 for(const t of tabs){
  let e=entry(t),row=document.createElement('div');row.className='tab'+(t.id===active?' active':'')+(t.fresh?' enter':'');t.fresh=false;row.tabIndex=0;row.setAttribute('role','tab');row.setAttribute('aria-selected',String(t.id===active));
  row.append(e.kind==='page'?siteIcon(e.url):(()=>{let n=document.createElement('span');n.className='site-icon';n.innerHTML=icon(e.kind==='search'?'search':'home');return n})());
  let label=document.createElement('span');label.className='label';label.textContent=titleOf(e);row.append(label);
  row.onclick=()=>switchTab(t.id);row.onkeydown=ev=>{if(ev.key==='Enter'&&ev.target===row)switchTab(t.id)};
  let close=document.createElement('button');close.className='close';close.textContent='×';close.setAttribute('aria-label','Close tab');close.onclick=ev=>{ev.stopPropagation();closeTab(t.id)};row.append(close);$('tabs').append(row)
 }
 $('bookmarks').replaceChildren();
 for(const b of saved){
  let row=document.createElement('button');row.className='bookmark';row.append(siteIcon(b.url));
  let label=document.createElement('span');label.className='label';label.textContent=b.name;row.append(label);
  row.onclick=()=>{if(overlay==='bookmarks')$('bookmarksDialog').close();goPage(b.url)};row.oncontextmenu=ev=>{ev.preventDefault();saved=saved.filter(x=>x.url!==b.url);persist();renderChrome()};row.title='Open bookmark · Right-click to remove';$('bookmarks').append(row)
 }
 }
 let t=tab(),e=entry();
 if(document.activeElement!==$('address'))$('address').value=e.kind==='page'?e.url:e.kind==='search'?e.query:'';
 let iconKey=e.kind==='page'?e.url:'search';
 if(iconKey!==addressIconKey){
  addressIconKey=iconKey;
  $('addressIcon').replaceChildren(e.kind==='page'?siteIcon(e.url):(()=>{let n=document.createElement('span');n.innerHTML=icon('search');return n})())
 }
 $('back').disabled=t.index===0;$('forward').disabled=t.index>=t.entries.length-1;$('reload').disabled=e.kind==='home';
 $('star').classList.toggle('selected',e.kind==='page'&&saved.some(b=>b.url===e.url));$('star').disabled=e.kind!=='page';
 $('openExternal').disabled=e.kind==='home';
 document.querySelector('.toolbar').classList.toggle('loading',!!t.loading)
}
function renderView(){
 let e=entry(),search=e.kind==='search';
 $('home').hidden=e.kind!=='home';$('results').hidden=!search;$('pageError').hidden=e.kind!=='page'||!e.error;
 $('viewport').classList.toggle('search-mode',search);
 if(search){
  $('resultQuery').textContent=e.query;
  $('searchFallback').hidden=!e.error;
  if(e.error)$('searchErrorText').textContent=e.error
 }
 if(e.kind==='page'&&e.error)$('pageErrorText').textContent=e.error;
 $('viewport').scrollTop=0
}
function render(){renderChrome();renderView()}
function bounds(e=entry()){
 let r=$(e.kind==='search'?'searchWebSlot':'viewport').getBoundingClientRect();
 return {x:r.x,y:r.y,w:r.width,h:r.height}
}
function display(navigate=false){
 let t=tab(),e=entry(t);render();
 chain=chain.catch(()=>{}).then(async()=>{
  if(overlay||active!==t.id||entry(t)!==e)return;
  try{
   if(e.kind==='page'||e.kind==='search'){
    if(navigate){t.pendingUntil=Date.now()+1800;startLoading(t)}
    await invoke('show_page',{tabId:t.id,url:e.kind==='search'?searchUrl(e.query):e.url,navigate,...bounds(e)})
   }else await invoke('hide_page')
  }catch(err){
   if(e.kind==='page'||e.kind==='search'){
    e.error='Could not open the page. Retry or open it in your system browser. '+String(err);
    stopLoading(t);if(active===t.id&&entry(t)===e)render()
   }else toast(String(err))
  }
 });
 return chain
}
function startLoading(t){
 t.loading=true;clearTimeout(t.loadTimer);
 t.loadTimer=setTimeout(()=>{t.loading=false;if(active===t.id){renderChrome();toast('Page is taking longer than expected. Try opening it in your system browser.')}},25000)
}
function stopLoading(t){t.loading=false;clearTimeout(t.loadTimer)}
function switchTab(id){if(!overlay&&active!==id){active=id;display(false)}}
function newTab(e={kind:'home'}){
 if(overlay)return;let id=++seq;tabs.push({id,entries:[e],index:0,fresh:true});active=id;display(e.kind==='page');
 if(e.kind==='home')$('address').focus()
}
function closeTab(id){
 if(overlay)return;let i=tabs.findIndex(t=>t.id===id);if(i<0)return;let t=tabs[i];stopLoading(t);tabs.splice(i,1);
 chain=chain.catch(()=>{}).then(()=>invoke('close_page',{tabId:id})).catch(e=>toast(String(e)));
 if(!tabs.length){newTab();return}
 if(active===id){active=tabs[Math.max(0,i-1)].id;display(false)}else renderChrome()
}
function push(e){
 let t=tab();t.entries.splice(t.index+1);t.entries.push(e);t.index=t.entries.length-1;
 stopLoading(t);display(e.kind!=='home')
}
function validUrl(s){
 try{let u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}
}
function pageEntry(url){let u=new URL(url);return {kind:'page',url,title:u.hostname.replace(/^www\./,'')}}
function goPage(url,newWindow=false){
 let u=validUrl(url);if(!u){toast('This address cannot be opened.');return}
 if(newWindow)newTab(pageEntry(u));else push(pageEntry(u))
}
function searchUrl(q){return 'https://duckduckgo.com/?q='+encodeURIComponent(q)}
function navigate(input){
 if(overlay)return;let s=input.trim();if(!s)return;
 let explicit=/^https?:\/\//i.test(s),local=/^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(s);
 let domain=/^[^\s/]+\.[^\s/]+/.test(s);
 let u=!/\s/.test(s)&&(explicit||local||domain)?validUrl(explicit?s:(local?'http://':'https://')+s):null;
 $('address').blur();
 if(u){goPage(u);return}
 let q=Array.from(s).slice(0,300).join('');push({kind:'search',query:q})
}
function move(delta){
 let t=tab(),i=t.index+delta;if(i<0||i>=t.entries.length)return;
 t.index=i;stopLoading(t);let e=entry(t);display(e.kind!=='home')
}
function currentExternal(){let e=entry();return e.kind==='page'?e.url:e.kind==='search'?searchUrl(e.query):null}
function openExternal(){let url=currentExternal();if(url)invoke('open_external',{url}).catch(e=>toast(String(e)))}
$('addressForm').onsubmit=ev=>{ev.preventDefault();navigate($('address').value)};
$('homeSearch').onsubmit=ev=>{ev.preventDefault();let q=$('homeQuery').value;$('homeQuery').value='';navigate(q)};
$('new').onclick=()=>newTab();$('back').onclick=()=>move(-1);$('forward').onclick=()=>move(1);
$('reload').onclick=()=>{
 let e=entry();if(e.kind==='home')return;
 if(e.error){delete e.error;display(true);return}
 startLoading(tab());renderChrome();
 invoke('reload_page',{tabId:active}).catch(err=>{stopLoading(tab());toast(String(err));renderChrome()})
};
$('openExternal').onclick=$('pageExternal').onclick=$('ddgDirect').onclick=$('searchExternal').onclick=openExternal;
$('pageRetry').onclick=$('searchRetry').onclick=()=>{delete entry().error;display(true)};
function bookmark(){
 let e=entry();if(e.kind!=='page'){toast('Open a page to bookmark it.');return}
 let i=saved.findIndex(b=>b.url===e.url);
 if(i>=0){saved.splice(i,1);toast('Bookmark removed')}else{saved.push({name:titleOf(e),url:e.url});toast('Bookmark added')}
 persist();renderChrome()
}
$('star').onclick=$('addBookmark').onclick=bookmark;
for(const s of shortcuts){
 let b=document.createElement('button');b.className='card';let tile=document.createElement('span');tile.className='tile';
 let img=document.createElement('img');img.src='icons/'+s.brand+'.svg';img.alt='';tile.append(img);
 let text=document.createElement('span'),name=document.createElement('b'),sub=document.createElement('small');
 name.textContent=s.name;sub.textContent=new URL(s.url).hostname.replace(/^www\./,'');text.append(name,sub);b.append(tile,text);
 b.onclick=()=>goPage(s.url);$('quick').append(b)
}
async function openDialog(kind){
 if(overlay)return;overlay=kind;
 try{await chain;await invoke('hide_page');$(kind+'Dialog').showModal()}
 catch(err){overlay=null;toast(String(err));display(false)}
}
function afterDialog(){overlay=null;display(false)}
$('settings').onclick=()=>openDialog('settings');
$('bookmarksButton').onclick=()=>openDialog('bookmarks');
$('bookmarksClose').onclick=()=>$('bookmarksDialog').close();
$('bookmarksDialog').addEventListener('close',afterDialog);
$('settingsClose').onclick=$('settingsDone').onclick=()=>$('settingsDialog').close();
$('settingsDialog').addEventListener('close',afterDialog);
$('settingsForm').onsubmit=e=>e.preventDefault();
$('signin').onclick=async()=>{
 $('clientId').value=localStorage.getItem('googleClientId')||'';$('clientSecret').value=secretMemory;$('authError').textContent='';
 await openDialog('auth');if(overlay==='auth')$('clientId').focus()
};
$('authClose').onclick=$('authCancel').onclick=()=>{if(!busy)$('authDialog').close()};
$('authDialog').addEventListener('cancel',ev=>{if(busy)ev.preventDefault()});
$('authDialog').addEventListener('close',()=>{$('clientSecret').value='';afterDialog()});
$('authForm').onsubmit=async ev=>{
 ev.preventDefault();if(busy)return;let clientId=$('clientId').value.trim(),clientSecret=$('clientSecret').value.trim();
 if(!/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(clientId)){$('authError').textContent='Enter a Desktop OAuth client ID ending in .apps.googleusercontent.com.';return}
 busy=true;$('authError').textContent='';$('authSubmit').disabled=true;$('authSubmit').textContent='Waiting for Google…';$('authClose').disabled=$('authCancel').disabled=true;
 try{
  let p=await invoke('google_sign_in',{clientId,clientSecret:clientSecret||null});secretMemory=clientSecret;
  if($('rememberId').checked)localStorage.setItem('googleClientId',clientId);else localStorage.removeItem('googleClientId');
  $('profileName').textContent=p.name;$('profileEmail').textContent=p.email;profileInitial=(p.name[0]||'G').toUpperCase();renderAvatar();
  $('signinText').textContent=p.name.split(' ')[0];busy=false;$('authDialog').close();toast('Google profile connected')
 }catch(err){$('authError').textContent=String(err)}
 finally{busy=false;$('authSubmit').disabled=false;$('authSubmit').textContent='Continue with Google';$('authClose').disabled=$('authCancel').disabled=false}
};
document.addEventListener('keydown',ev=>{
 if((ev.ctrlKey||ev.metaKey)&&ev.shiftKey&&ev.code==='Digit0'){
  ev.preventDefault();resetCustomCss();toast('Custom CSS reset');return
 }
 if(overlay||!(ev.ctrlKey||ev.metaKey))return;
 let k=ev.key.toLowerCase();
 if(k==='l'){ev.preventDefault();$('address').focus();$('address').select()}
 if(k==='t'){ev.preventDefault();newTab()}
 if(k==='w'){ev.preventDefault();closeTab(active)}
 if(k===','){ev.preventDefault();openDialog('settings')}
});
window.__TAURI__.event.listen('page-url',ev=>{
 let t=labelTab(ev.payload.label);if(!t)return;let e=entry(t),url=validUrl(ev.payload.url);if(!url)return;
 if(e.kind==='search'){
  let u=new URL(url),ddg=u.hostname==='duckduckgo.com'||u.hostname.endsWith('.duckduckgo.com');
  if(ddg){
   let q=u.searchParams.get('q');if(q&&q!==e.query)e.query=q;
   if(t.id===active){renderChrome();renderView()}return
  }
  // A result has opened in the existing native view. Expand it to the full viewport.
  t.entries.splice(t.index+1);t.entries.push(pageEntry(url));t.index=t.entries.length-1;t.pendingUntil=0;
  if(t.id===active){
   render();
   invoke('resize_page',{tabId:t.id,...bounds()}).catch(err=>toast(String(err)))
  }
  return
 }
 if(e.kind!=='page')return;
 if(e.url!==url){
  if(Date.now()<t.pendingUntil){e.url=url;e.title=new URL(url).hostname.replace(/^www\./,'')}
  else{t.entries.splice(t.index+1);t.entries.push(pageEntry(url));t.index=t.entries.length-1}
 }
 t.pendingUntil=0;if(t.id===active)renderChrome()
});
window.__TAURI__.event.listen('page-title',ev=>{
 let t=labelTab(ev.payload.label);if(!t||entry(t).kind!=='page')return;
 let title=String(ev.payload.title||'').trim().slice(0,90);if(title)entry(t).title=title;if(t.id===active)renderChrome()
});
window.__TAURI__.event.listen('page-load',ev=>{
 let t=labelTab(ev.payload.label);if(!t)return;
 if(ev.payload.loading)startLoading(t);else stopLoading(t);if(t.id===active)renderChrome()
});
window.__TAURI__.event.listen('open-tab',ev=>{if(labelTab(ev.payload.label)&&!overlay)goPage(ev.payload.url,true)});
let resizeTimer;new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
 if(entry().kind!=='home'&&!entry().error&&!overlay)invoke('resize_page',{tabId:active,...bounds()}).catch(()=>{})
},60)}).observe($('viewport'));
render();

// Window controls are handled by the local Rust shell.
for(const [id,action] of [['winClose','close'],['winMin','minimize'],['winMax','maximize']]){
 $(id).onclick=()=>invoke('window_action',{action}).catch(err=>toast(String(err)))
}
let profileInitial='O',picture='';
try{let p=localStorage.getItem('profilePicture')||'';if(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(p)&&p.length<180000)picture=p}catch{}
function renderAvatar(){
 for(const id of ['avatar','profilePreview']){
  let el=$(id);
  if(picture){let img=document.createElement('img');img.alt='';img.src=picture;el.replaceChildren(img)}
  else el.textContent=profileInitial
 }
 $('removePicture').disabled=!picture
}
$('avatar').onclick=()=>{selectSettings('appearance');openDialog('settings')};
$('pictureFile').onchange=async ev=>{
 let file=ev.target.files?.[0];ev.target.value='';if(!file)return;
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){toast('Choose a PNG, JPEG or WebP under 5 MB.');return}
 try{
  let data=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
  let img=await new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=data});
  if(!img.width||!img.height||img.width*img.height>40000000)throw Error('Image dimensions are too large.');
  let canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  let side=Math.min(img.width,img.height);
  canvas.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,128,128);
  let next=canvas.toDataURL('image/png');localStorage.setItem('profilePicture',next);picture=next;renderAvatar();toast('Profile picture updated')
 }catch(err){toast('Could not save that picture. Try a smaller image.')}
};
$('removePicture').onclick=()=>{picture='';localStorage.removeItem('profilePicture');renderAvatar();toast('Profile picture removed')};
renderAvatar();

function selectSettings(name){
 for(const n of ['appearance','css']){
  $(n+'Panel').hidden=n!==name;$(n+'Tab').setAttribute('aria-selected',String(n===name))
 }
}
$('appearanceTab').onclick=()=>selectSettings('appearance');
$('cssTab').onclick=()=>selectSettings('css');
selectSettings('appearance');
let savedCss='',previewCss=null,previewTimer=0,previewDeadline=0;
function validCss(css){
 if(css.length>30000||/@import|@font-face|@namespace|url\s*\(|(?:-webkit-)?image-set\s*\(|expression\s*\(/i.test(css))return false;
 if(!css.trim())return true;
 try{if(typeof CSSStyleSheet!=='undefined'){let sheet=new CSSStyleSheet();sheet.replaceSync(css);return sheet.cssRules.length>0}}catch{return false}
 return true
}
function setCss(css){$('customTheme').textContent=css}
try{let value=localStorage.getItem('customCss')||'';if(validCss(value))savedCss=value}catch{}
setCss(savedCss);$('cssEditor').value=savedCss;
function endPreview(){
 clearInterval(previewTimer);previewTimer=0;previewCss=null;$('cssConfirm').hidden=true
}
function revertCss(message='Preview reverted.'){
 if(previewCss===null)return;
 endPreview();setCss(savedCss);$('cssMessage').textContent=message
}
function resetCustomCss(){
 endPreview();savedCss='';localStorage.removeItem('customCss');setCss('');$('cssEditor').value='';$('cssMessage').textContent='Custom CSS removed.'
}
$('cssPreview').onclick=()=>{
 let css=$('cssEditor').value;
 if(!validCss(css)){$('cssMessage').textContent='Use valid CSS without imports, external URLs or font faces.';return}
 endPreview();previewCss=css;setCss(css);previewDeadline=Date.now()+15000;$('cssConfirm').hidden=false;$('cssMessage').textContent='';
 function tick(){
  let left=Math.ceil((previewDeadline-Date.now())/1000);
  if(left<=0){revertCss('Preview expired and was reverted.');return}
  $('cssCountdown').textContent='Keep these changes? '+left+'s'
 }
 tick();previewTimer=setInterval(tick,250)
};
$('cssKeep').onclick=()=>{
 if(previewCss===null)return;
 try{localStorage.setItem('customCss',previewCss);savedCss=previewCss;endPreview();setCss(savedCss);$('cssMessage').textContent='Custom CSS saved.'}
 catch{revertCss('Could not save CSS.')}
};
$('cssRevert').onclick=()=>revertCss();
$('cssReset').onclick=resetCustomCss;
$('settingsDialog').addEventListener('close',()=>{revertCss();$('cssEditor').value=savedCss});


// Weather is fetched by Rust only after a city is selected.
const weatherPaths={
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
 cloud:'<path d="M6.5 18a4.5 4.5 0 0 1-.7-8.9A6.2 6.2 0 0 1 17.7 8a5 5 0 0 1-.2 10z"/>',
 partly:'<path d="M5 11a5 5 0 0 1 7-7m-4-2v2m-6 4 2 1m1-6 2 2"/><path d="M9 19a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 1 3.5 3.5 0 0 1-.5 7z"/>',
 rain:'<path d="M5 14a4 4 0 0 1 .7-7.8 6 6 0 0 1 11.5.6A3.8 3.8 0 0 1 19 14zM8 17l-1 3m6-3-1 3m6-3-1 3"/>',
 snow:'<path d="M5 13a4 4 0 0 1 .7-7.8 6 6 0 0 1 11.5.6A3.8 3.8 0 0 1 19 13zM8 17v4m-2-2h4m7-2v4m-2-2h4"/>',
 storm:'<path d="M5 14a4 4 0 0 1 .7-7.8 6 6 0 0 1 11.5.6A3.8 3.8 0 0 1 19 14h-4l-3 7 1-6H9"/>',
 fog:'<path d="M4 10a5 5 0 0 1 5-5 6 6 0 0 1 11 5M3 14h18M5 18h14"/>',
 moon:'<path d="M19 15A8 8 0 0 1 9 4a8.5 8.5 0 1 0 10 11z"/>'
};
function weatherType(code,day){
 if(code===0)return day?'sun':'moon';
 if(code<=2)return day?'partly':'cloud';
 if(code===3)return 'cloud';
 if(code===45||code===48)return 'fog';
 if(code>=95)return 'storm';
 if([71,73,75,77,85,86].includes(code))return 'snow';
 return 'rain'
}
function weatherGlyph(type){return '<svg class="weather-glyph" viewBox="0 0 24 24" aria-hidden="true">'+(weatherPaths[type]||weatherPaths.partly)+'</svg>'}
let locationChoice=null,conditions=null,weatherUnit='C',weatherTimer=0,weatherRequest=0,cityRequest=0,lastWeather=0;
try{
 let loc=JSON.parse(localStorage.getItem('weatherLocation')||'null');
 if(loc&&typeof loc.name==='string'&&Number.isFinite(loc.latitude)&&Number.isFinite(loc.longitude)&&Math.abs(loc.latitude)<=90&&Math.abs(loc.longitude)<=180)locationChoice=loc;
 weatherUnit=localStorage.getItem('weatherUnit')==='F'?'F':'C'
}catch{}
function saveWeather(){
 try{
  if(locationChoice)localStorage.setItem('weatherLocation',JSON.stringify(locationChoice));else localStorage.removeItem('weatherLocation');
  localStorage.setItem('weatherUnit',weatherUnit)
 }catch{}
}
function paintWeather(){
 let type=conditions?weatherType(conditions.weather_code,!!conditions.is_day):'partly';
 $('weatherIcon').innerHTML=weatherGlyph(type);
 let label='Set weather',detail='Choose a city for weather';
 if(locationChoice){
  detail=locationChoice.name;
  if(conditions){
   let t=weatherUnit==='F'?conditions.temperature_2m*9/5+32:conditions.temperature_2m;
   label=locationChoice.name+' · '+Math.round(t)+'°'+weatherUnit;detail=label
  }else label=locationChoice.name+' · —'
 }
 $('weatherLabel').textContent=label;$('weatherWidget').title=detail;
 $('weatherWidget').setAttribute('aria-label',detail+' · Weather settings');
 $('weatherUnit').value=weatherUnit;$('weatherClear').disabled=!locationChoice;$('weatherRefresh').disabled=!locationChoice
}
async function fetchWeather(force=false){
 clearTimeout(weatherTimer);
 if(!locationChoice||document.hidden)return;
 if(!force&&Date.now()-lastWeather<600000){
  weatherTimer=setTimeout(()=>fetchWeather(),900000);return
 }
 const loc=locationChoice,request=++weatherRequest;lastWeather=Date.now();
 try{
  let result=await invoke('weather_current',{latitude:loc.latitude,longitude:loc.longitude});
  if(request!==weatherRequest)return;
  conditions=result;paintWeather();$('weatherStatus').textContent='Current conditions for '+loc.name+'.'
 }catch{
  if(request!==weatherRequest)return;
  $('weatherStatus').textContent='Weather is unavailable. Try refreshing later.';
  if(!conditions)$('weatherLabel').textContent=loc.name+' · —'
 }finally{
  if(request===weatherRequest&&locationChoice)weatherTimer=setTimeout(()=>fetchWeather(),900000)
 }
}
$('weatherWidget').onclick=()=>{paintWeather();openDialog('weather')};
$('weatherDialog').addEventListener('close',afterDialog);
$('weatherClose').onclick=()=>$('weatherDialog').close();
$('weatherSearchForm').onsubmit=async ev=>{
 ev.preventDefault();let q=$('cityQuery').value.trim();if(q.length<2)return;
 let request=++cityRequest;$('cityResults').replaceChildren();$('weatherStatus').textContent='Searching cities…';
 try{
  let places=await invoke('weather_lookup',{query:q});if(request!==cityRequest)return;
  $('weatherStatus').textContent=places.length?'Select a location.':'No matching cities found.';
  for(const p of places){
   let b=document.createElement('button');b.type='button';b.className='city-option';
   b.textContent=[p.name,p.admin1,p.country].filter((v,i,a)=>v&&a.indexOf(v)===i).join(', ');
   b.onclick=()=>{
    locationChoice=p;conditions=null;lastWeather=0;++weatherRequest;saveWeather();paintWeather();
    $('cityResults').replaceChildren();$('cityQuery').value='';$('weatherDialog').close();fetchWeather(true)
   };
   $('cityResults').append(b)
  }
 }catch{if(request===cityRequest)$('weatherStatus').textContent='City search is unavailable. Try again.'}
};
$('weatherUnit').onchange=e=>{weatherUnit=e.target.value==='F'?'F':'C';saveWeather();paintWeather()};
$('weatherClear').onclick=()=>{
 locationChoice=null;conditions=null;lastWeather=0;++weatherRequest;clearTimeout(weatherTimer);saveWeather();paintWeather();
 $('weatherStatus').textContent='Location cleared.';$('cityResults').replaceChildren()
};
$('weatherRefresh').onclick=()=>fetchWeather(true);
$('weatherCredit').onclick=ev=>{ev.preventDefault();invoke('open_external',{url:'https://open-meteo.com'}).catch(err=>toast(String(err)))};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&locationChoice)fetchWeather()});
paintWeather();if(locationChoice)fetchWeather();

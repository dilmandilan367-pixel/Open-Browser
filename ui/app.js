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
$('openExternal').innerHTML=icon('external');$('settingsIcon').innerHTML=icon('settings');
$('homeSearchIcon').innerHTML=icon('search');
for(const el of document.querySelectorAll('[data-wave]')){
 let id=el.dataset.wave;
 el.innerHTML='<svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
 '<defs><linearGradient id="sky-'+id+'" x2="0" y2="1"><stop stop-color="var(--wave-top)"/><stop offset="1" stop-color="var(--wave-mid)"/></linearGradient>'+
 '<pattern id="grid-'+id+'" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="var(--wave-line)" opacity=".28"/></pattern></defs>'+
 '<path d="M0 0h1200v220H0z" fill="url(#sky-'+id+')"/><path d="M0 0h1200v220H0z" fill="url(#grid-'+id+')"/>'+
 '<g class="wave-back"><path d="M-80 130C90 32 213 54 370 107S650 172 828 86 1090 39 1280 112V240H-80Z" fill="var(--wave-back)"/>'+
 '<path d="M-80 145C90 47 213 69 370 122S650 187 828 101 1090 54 1280 127M-80 156C90 58 213 80 370 133S650 198 828 112 1090 65 1280 138" fill="none" stroke="var(--wave-line)" stroke-opacity=".45" stroke-width="1.2"/></g>'+
 '<g class="wave-front"><path d="M-80 158C100 104 223 131 386 167S658 190 833 131 1110 105 1280 156V240H-80Z" fill="var(--wave-front)"/>'+
 '<path d="M-80 171C100 117 223 144 386 180S658 203 833 144 1110 118 1280 169M-80 183C100 129 223 156 386 192S658 215 833 156 1110 130 1280 181" fill="none" stroke="var(--wave-line)" stroke-opacity=".35" stroke-width="1.2"/></g></svg>'
}
const shortcuts=[
 {name:'DuckDuckGo',url:'https://duckduckgo.com',brand:'duckduckgo'},
 {name:'YouTube',url:'https://www.youtube.com',brand:'youtube'},
 {name:'GitHub',url:'https://github.com',brand:'github'},
 {name:'Wikipedia',url:'https://www.wikipedia.org',brand:'wikipedia'}
];
const brands={'duckduckgo.com':'duckduckgo','google.com':'google','youtube.com':'youtube','github.com':'github','wikipedia.org':'wikipedia'};
const favicons=new Map();
let prefs={theme:'system',motion:true,waves:true};
try{prefs={...prefs,...JSON.parse(localStorage.getItem('browserPreferences')||'{}')}}catch{}
const themeList=[
 {id:'system',name:'System',swatch:'linear-gradient(135deg,#e7edf1 50%,#303943 50%)'},
 {id:'light',name:'Light',swatch:'linear-gradient(135deg,#f4f6f7,#bacbd6)'},
 {id:'dark',name:'Dark',swatch:'linear-gradient(135deg,#46535e,#222930)'},
 {id:'ocean',name:'Ocean',swatch:'linear-gradient(135deg,#4da6ac,#173e52)'},
 {id:'dusk',name:'Dusk',swatch:'linear-gradient(135deg,#aa7899,#45334e)'}
];
if(!themeList.some(t=>t.id===prefs.theme))prefs.theme='system';
function applyPrefs(){
 let root=document.documentElement;root.dataset.theme=prefs.theme;root.dataset.motion=prefs.motion?'on':'off';root.dataset.waves=prefs.waves?'on':'off';
 try{localStorage.setItem('browserPreferences',JSON.stringify(prefs))}catch{}
 for(const b of $('themeChoices').children)b.setAttribute('aria-pressed',String(b.dataset.theme===prefs.theme));
 $('motionSetting').checked=!!prefs.motion;$('wavesSetting').checked=!!prefs.waves
}
for(const t of themeList){
 let b=document.createElement('button');b.type='button';b.className='theme-choice';b.dataset.theme=t.id;
 let sw=document.createElement('span');sw.className='swatch';sw.style.setProperty('--swatch',t.swatch);
 b.append(sw,document.createTextNode(t.name));b.onclick=()=>{prefs.theme=t.id;applyPrefs()};$('themeChoices').append(b)
}
$('motionSetting').onchange=e=>{prefs.motion=e.target.checked;applyPrefs()};
$('wavesSetting').onchange=e=>{prefs.waves=e.target.checked;applyPrefs()};
$('settingsReset').onclick=()=>{prefs={theme:'system',motion:true,waves:true};applyPrefs()};
applyPrefs();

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
function renderChrome(){
 $('tabs').replaceChildren();
 for(const t of tabs){
  let e=entry(t),row=document.createElement('div');row.className='tab'+(t.id===active?' active':'')+(t.fresh?' enter':'');t.fresh=false;row.tabIndex=0;
  row.append(e.kind==='page'?siteIcon(e.url):(()=>{let n=document.createElement('span');n.className='site-icon';n.innerHTML=icon(e.kind==='search'?'search':'home');return n})());
  let label=document.createElement('span');label.className='label';label.textContent=titleOf(e);row.append(label);
  row.onclick=()=>switchTab(t.id);row.onkeydown=ev=>{if(ev.key==='Enter'&&ev.target===row)switchTab(t.id)};
  let close=document.createElement('button');close.className='close';close.textContent='×';close.setAttribute('aria-label','Close tab');close.onclick=ev=>{ev.stopPropagation();closeTab(t.id)};row.append(close);$('tabs').append(row)
 }
 $('bookmarks').replaceChildren();
 for(const b of saved){
  let row=document.createElement('button');row.className='bookmark';row.append(siteIcon(b.url));
  let label=document.createElement('span');label.className='label';label.textContent=b.name;row.append(label);
  row.onclick=()=>goPage(b.url);row.oncontextmenu=ev=>{ev.preventDefault();saved=saved.filter(x=>x.url!==b.url);persist();renderChrome()};row.title='Open bookmark · Right-click to remove';$('bookmarks').append(row)
 }
 let t=tab(),e=entry();
 if(document.activeElement!==$('address'))$('address').value=e.kind==='page'?e.url:e.kind==='search'?e.query:'';
 $('addressIcon').replaceChildren(e.kind==='page'?siteIcon(e.url):(()=>{let n=document.createElement('span');n.innerHTML=icon('search');return n})());
 $('back').disabled=t.index===0;$('forward').disabled=t.index>=t.entries.length-1;$('reload').disabled=e.kind==='home';
 $('star').classList.toggle('selected',e.kind==='page'&&saved.some(b=>b.url===e.url));$('star').disabled=e.kind!=='page';
 $('openExternal').disabled=e.kind==='home';
 document.querySelector('.toolbar').classList.toggle('loading',e.kind==='search'?e.status==='loading':!!t.loading)
}
function renderView(){
 let e=entry();$('home').hidden=e.kind!=='home';$('results').hidden=e.kind!=='search';$('pageError').hidden=e.kind!=='page'||!e.error;
 if(e.kind==='search')renderResults(e);
 if(e.kind==='page'&&e.error)$('pageErrorText').textContent=e.error;
 $('viewport').scrollTop=0
}
function render(){renderChrome();renderView()}
function bounds(){let r=$('viewport').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}
function display(navigate=false){
 let t=tab(),e=entry(t);render();
 chain=chain.catch(()=>{}).then(async()=>{
  if(overlay||active!==t.id||entry(t)!==e)return;
  try{
   if(e.kind==='page'){
    if(navigate){t.pendingUntil=Date.now()+1800;startLoading(t)}
    await invoke('show_page',{tabId:t.id,url:e.url,navigate,...bounds()})
   }else await invoke('hide_page')
  }catch(err){
   if(e.kind==='page'){e.error=String(err);stopLoading(t);if(active===t.id&&entry(t)===e)render()}
   else toast(String(err))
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
 stopLoading(t);display(e.kind==='page')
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
 let q=Array.from(s).slice(0,300).join(''),e={kind:'search',query:q,status:'loading',results:[]};push(e);runSearch(e)
}
async function runSearch(e){
 e.status='loading';e.error='';
 if(entry()===e){renderResults(e);renderChrome()}
 try{e.results=await invoke('search_web',{query:e.query});e.status='done'}
 catch(err){e.status='error';e.error=String(err)}
 if(entry()===e){renderResults(e);renderChrome()}
}
function renderResults(e){
 $('resultQuery').textContent=e.query;
 let list=$('resultList');list.replaceChildren();
 if(e.status==='loading'){
  let status=document.createElement('div');status.className='search-status';status.textContent='Searching DuckDuckGo…';list.append(status);
  for(let i=0;i<3;i++){let sk=document.createElement('div');sk.className='skeleton';list.append(sk)}return
 }
 if(e.status==='error'){
  let box=document.createElement('div');box.className='search-status';box.textContent=e.error||'Search unavailable.';
  let actions=document.createElement('div');actions.className='search-actions';
  let retry=document.createElement('button');retry.textContent='Retry';retry.onclick=()=>runSearch(e);
  let direct=document.createElement('button');direct.textContent='Open DuckDuckGo';direct.onclick=()=>goPage(searchUrl(e.query));
  actions.append(retry,direct);box.append(actions);list.append(box);return
 }
 for(const r of e.results){
  let url=validUrl(r.url);if(!url)continue;
  let card=document.createElement('article');card.className='result-card';
  let host=document.createElement('div');host.className='result-url';host.textContent=new URL(url).hostname;
  let link=document.createElement('a');link.href=url;link.textContent=r.title;
  link.onclick=ev=>{ev.preventDefault();goPage(url,ev.ctrlKey||ev.metaKey||ev.shiftKey)};
  let p=document.createElement('p');p.textContent=r.snippet;card.append(host,link,p);list.append(card)
 }
}
function move(delta){
 let t=tab(),i=t.index+delta;if(i<0||i>=t.entries.length)return;
 t.index=i;stopLoading(t);let e=entry(t);display(e.kind==='page')
}
function currentExternal(){let e=entry();return e.kind==='page'?e.url:e.kind==='search'?searchUrl(e.query):null}
function openExternal(){let url=currentExternal();if(url)invoke('open_external',{url}).catch(e=>toast(String(e)))}
$('addressForm').onsubmit=ev=>{ev.preventDefault();navigate($('address').value)};
$('homeSearch').onsubmit=ev=>{ev.preventDefault();let q=$('homeQuery').value;$('homeQuery').value='';navigate(q)};
$('new').onclick=()=>newTab();$('back').onclick=()=>move(-1);$('forward').onclick=()=>move(1);
$('reload').onclick=()=>{let e=entry();if(e.kind==='search')runSearch(e);else if(e.kind==='page'){
 if(e.error){delete e.error;display(true)}else{startLoading(tab());renderChrome();invoke('reload_page',{tabId:active}).catch(err=>{stopLoading(tab());toast(String(err));renderChrome()})}
}};
$('openExternal').onclick=$('pageExternal').onclick=openExternal;
$('pageRetry').onclick=()=>{delete entry().error;display(true)};
$('ddgDirect').onclick=()=>{let e=entry();if(e.kind==='search')goPage(searchUrl(e.query))};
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
  $('profileName').textContent=p.name;$('profileEmail').textContent=p.email;$('avatar').textContent=(p.name[0]||'G').toUpperCase();
  $('signinText').textContent=p.name.split(' ')[0];busy=false;$('authDialog').close();toast('Google profile connected')
 }catch(err){$('authError').textContent=String(err)}
 finally{busy=false;$('authSubmit').disabled=false;$('authSubmit').textContent='Continue with Google';$('authClose').disabled=$('authCancel').disabled=false}
};
document.addEventListener('keydown',ev=>{
 if(overlay||!(ev.ctrlKey||ev.metaKey))return;
 let k=ev.key.toLowerCase();
 if(k==='l'){ev.preventDefault();$('address').focus();$('address').select()}
 if(k==='t'){ev.preventDefault();newTab()}
 if(k==='w'){ev.preventDefault();closeTab(active)}
 if(k===','){ev.preventDefault();openDialog('settings')}
});
window.__TAURI__.event.listen('page-url',ev=>{
 let t=labelTab(ev.payload.label);if(!t)return;let e=entry(t),url=validUrl(ev.payload.url);if(e.kind!=='page'||!url)return;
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
 if(entry().kind==='page'&&!overlay)invoke('resize_page',{tabId:active,...bounds()}).catch(()=>{})
},60)}).observe($('viewport'));
render();

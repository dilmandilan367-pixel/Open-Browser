const $=id=>document.getElementById(id);
const paths={
 back:'<path d="m14.5 5.5-7 6.5 7 6.5"/>',
 forward:'<path d="m9.5 5.5 7 6.5-7 6.5"/>',
 reload:'<path d="M20 7v5h-5"/><path d="M19.2 11a7.5 7.5 0 1 0-1.7 6.2"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.2"/><path d="m15.2 15.2 4.8 4.8"/>',
 star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
 home:'<path d="m3.5 10.5 8.5-7 8.5 7v9H15v-6H9v6H3.5z"/>',
 globe:'<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5"/><path d="M3.5 12h17"/>',
 bookmark:'<path d="M6.5 4h11v16l-5.5-3.6-5.5 3.6z"/>'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[k]+'</svg>';
for(const k of ['back','forward','reload','star']) $(k).innerHTML=icon(k);
$('homeSearchIcon').innerHTML=icon('search');
const invoke=(cmd,args={})=>window.__TAURI__.core.invoke(cmd,args);
const shortcuts=[
 {name:'DuckDuckGo',url:'https://duckduckgo.com',brand:'duckduckgo'},
 {name:'YouTube',url:'https://www.youtube.com',brand:'youtube'},
 {name:'GitHub',url:'https://github.com',brand:'github'},
 {name:'Wikipedia',url:'https://www.wikipedia.org',brand:'wikipedia'}
];
const brands={'duckduckgo.com':'duckduckgo','google.com':'google','youtube.com':'youtube','github.com':'github','wikipedia.org':'wikipedia'};
const favicons=new Map();
let seq=1,active=1,tabs=[{id:1,url:'',title:'New tab'}],saved=[],authOpen=false,busy=false,secretMemory='',timer,chain=Promise.resolve();
try{saved=JSON.parse(localStorage.getItem('bookmarks')||'[]')}catch{}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),3500)}
function current(){return tabs.find(t=>t.id===active)}
function brandFor(host){return Object.entries(brands).find(([domain])=>host===domain||host.endsWith('.'+domain))?.[1]}
function siteIcon(url){
 const el=document.createElement('span');el.className='site-icon';el.innerHTML=icon(url?'globe':'home');
 if(!url)return el;
 let u;try{u=new URL(url)}catch{return el}
 const brand=brandFor(u.hostname);
 function image(src){let img=document.createElement('img');img.alt='';img.src=src;img.onerror=()=>{el.innerHTML=icon('globe')};el.replaceChildren(img)}
 if(brand){image('icons/'+brand+'.svg');return el}
 if(!favicons.has(u.origin))favicons.set(u.origin,invoke('site_icon',{url:u.origin}).catch(()=>null));
 favicons.get(u.origin).then(src=>{if(src)image(src)});
 return el
}
function persist(){localStorage.setItem('bookmarks',JSON.stringify(saved))}
function render(forceAddress=false){
 $('tabs').replaceChildren();
 for(const t of tabs){
  let row=document.createElement('div');row.className='tab'+(t.id===active?' active':'')+(t.fresh?' enter':'');t.fresh=false;row.tabIndex=0;
  row.append(siteIcon(t.url));let label=document.createElement('span');label.className='label';label.textContent=t.title;row.append(label);
  row.onclick=()=>switchTab(t.id);row.onkeydown=e=>{if(e.key==='Enter'&&e.target===row)switchTab(t.id)};
  let close=document.createElement('button');close.className='close';close.textContent='×';close.title='Close tab';close.setAttribute('aria-label','Close '+t.title);
  close.onclick=e=>{e.stopPropagation();closeTab(t.id)};row.append(close);$('tabs').append(row)
 }
 $('bookmarks').replaceChildren();
 for(const b of saved){
  let row=document.createElement('button');row.className='bookmark';row.append(siteIcon(b.url));let label=document.createElement('span');label.className='label';label.textContent=b.name;row.append(label);
  row.onclick=()=>navigate(b.url);row.oncontextmenu=e=>{e.preventDefault();saved=saved.filter(x=>x.url!==b.url);persist();render()};row.title='Open bookmark · Right-click to remove';$('bookmarks').append(row)
 }
 let t=current();if(forceAddress||document.activeElement!==$('address'))$('address').value=t.url||'';
 $('addressIcon').replaceChildren(t.url?siteIcon(t.url):(()=>{let el=document.createElement('span');el.innerHTML=icon('search');return el})());
 $('home').style.display=t.url?'none':'';
 $('star').classList.toggle('selected',saved.some(b=>b.url===t.url));
 $('back').disabled=$('forward').disabled=$('reload').disabled=!t.url
}
function bounds(){let r=$('viewport').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}
function display(){
 let t=current();render(true);let url=t.url;
 chain=chain.catch(()=>{}).then(()=>authOpen?null:url?invoke('show_page',{url,...bounds()}):invoke('hide_page')).catch(e=>toast(String(e)));
 return chain
}
function switchTab(id){if(!authOpen&&active!==id){active=id;display()}}
function newTab(){if(authOpen)return;let id=++seq;tabs.push({id,url:'',title:'New tab',fresh:true});active=id;display();$('address').focus()}
function closeTab(id){
 if(authOpen)return;
 let i=tabs.findIndex(t=>t.id===id);if(i<0)return;tabs.splice(i,1);
 if(!tabs.length){newTab();return}
 if(active===id){active=tabs[Math.max(0,i-1)].id;display()}else render()
}
function navigate(input){
 if(authOpen)return;
 let s=input.trim();if(!s)return;
 let u=null;
 try{
  let explicit=/^https?:\/\//i.test(s), local=/^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(s);
  if(!/\s/.test(s)&&(explicit||local||/^[^/]+\.[^/]+/.test(s))){
   u=new URL(explicit?s:(local?'http://':'https://')+s);
   if(!['http:','https:'].includes(u.protocol))u=null
  }
 }catch{u=null}
 if(!u)u=new URL('https://duckduckgo.com/?q='+encodeURIComponent(s));
 let t=current();t.url=u.href;t.title=u.hostname.replace(/^www\./,'');display();$('address').blur()
}
$('addressForm').onsubmit=e=>{e.preventDefault();navigate($('address').value)};
$('homeSearch').onsubmit=e=>{e.preventDefault();navigate($('homeQuery').value);$('homeQuery').value=''};
$('new').onclick=newTab;
for(const k of ['back','forward','reload'])$(k).onclick=()=>invoke('history',{action:k}).catch(e=>toast(String(e)));
function bookmark(){
 let t=current();if(!t.url){toast('Open a page to bookmark it.');return}
 let i=saved.findIndex(b=>b.url===t.url);
 if(i>=0){saved.splice(i,1);toast('Bookmark removed')}else{saved.push({name:t.title,url:t.url});toast('Bookmark added')}
 persist();render()
}
$('star').onclick=$('addBookmark').onclick=bookmark;
for(const s of shortcuts){
 let b=document.createElement('button');b.className='card';
 let tile=document.createElement('span');tile.className='tile';let img=document.createElement('img');img.src='icons/'+s.brand+'.svg';img.alt='';tile.append(img);
 let text=document.createElement('span'),name=document.createElement('b'),sub=document.createElement('small');
 name.textContent=s.name;sub.textContent=new URL(s.url).hostname.replace(/^www\./,'');text.append(name,sub);b.append(tile,text);b.onclick=()=>navigate(s.url);$('quick').append(b)
}
$('signin').onclick=async()=>{
 if(authOpen)return;authOpen=true;
 try{
  await chain;await invoke('hide_page');
  $('clientId').value=localStorage.getItem('googleClientId')||'';
  $('clientSecret').value=secretMemory;$('authError').textContent='';
  $('authDialog').showModal();$('clientId').focus()
 }catch(e){authOpen=false;toast(String(e))}
};
function closeAuth(){if(!busy)$('authDialog').close()}
$('authClose').onclick=$('authCancel').onclick=closeAuth;
$('authDialog').addEventListener('cancel',e=>{if(busy)e.preventDefault()});
$('authDialog').addEventListener('close',()=>{authOpen=false;$('clientSecret').value='';if(current().url)display();else render(true)});
$('authForm').onsubmit=async e=>{
 e.preventDefault();if(busy)return;
 let clientId=$('clientId').value.trim(),clientSecret=$('clientSecret').value.trim();
 if(!/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(clientId)){
  $('authError').textContent='Enter a Desktop OAuth client ID ending in .apps.googleusercontent.com.';return
 }
 busy=true;$('authError').textContent='';$('authSubmit').disabled=true;$('authSubmit').textContent='Waiting for Google…';
 $('authClose').disabled=$('authCancel').disabled=true;
 try{
  let p=await invoke('google_sign_in',{clientId,clientSecret:clientSecret||null});
  secretMemory=clientSecret;
  if($('rememberId').checked)localStorage.setItem('googleClientId',clientId);else localStorage.removeItem('googleClientId');
  $('profileName').textContent=p.name;$('profileEmail').textContent=p.email;$('avatar').textContent=(p.name[0]||'G').toUpperCase();
  $('signinText').textContent=p.name.split(' ')[0];busy=false;$('authDialog').close();toast('Google profile connected')
 }catch(err){$('authError').textContent=String(err)}
 finally{busy=false;$('authSubmit').disabled=false;$('authSubmit').textContent='Continue with Google';$('authClose').disabled=$('authCancel').disabled=false}
};
document.addEventListener('keydown',e=>{
 if(authOpen)return;
 if(e.ctrlKey||e.metaKey){
  if(e.key.toLowerCase()==='l'){e.preventDefault();$('address').focus();$('address').select()}
  if(e.key.toLowerCase()==='t'){e.preventDefault();newTab()}
  if(e.key.toLowerCase()==='w'){e.preventDefault();closeTab(active)}
 }
});
window.__TAURI__.event.listen('page-url',e=>{
 let t=current();if(authOpen||!t.url)return;t.url=e.payload;
 try{t.title=new URL(t.url).hostname.replace(/^www\./,'')}catch{}
 render()
});
let resizeTimer;new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
 if(current().url&&!authOpen)invoke('resize_page',bounds()).catch(()=>{})
},60)}).observe($('viewport'));
render(true);

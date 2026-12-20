const $=id=>document.getElementById(id);
const icons={back:'<path d="m15 5-7 7 7 7"/>',forward:'<path d="m9 5 7 7-7 7"/>',reload:'<path d="M20 8a8 8 0 1 0 0 8M20 3v5h-5"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',home:'<path d="m3 11 9-8 9 8v10H6V11"/><path d="M10 21v-7h4v7"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
for(const k of ['back','forward','reload','star']) $(k).innerHTML=icon(k);
$('addressIcon').innerHTML=icon('search');
const invoke=(cmd,args={})=>window.__TAURI__.core.invoke(cmd,args);
let seq=1, active=1, tabs=[{id:1,url:'',title:'New tab'}], saved=[];
try{saved=JSON.parse(localStorage.getItem('bookmarks')||'[]')}catch{}
const shortcuts=[{name:'Google',url:'https://www.google.com',letter:'G',color:'#4285f4'},{name:'YouTube',url:'https://www.youtube.com',letter:'▶',color:'#d84545'},{name:'GitHub',url:'https://github.com',letter:'⌘',color:'#394554'},{name:'Wikipedia',url:'https://www.wikipedia.org',letter:'W',color:'#65788c'}];
let timer, chain=Promise.resolve();
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),3500)}
function current(){return tabs.find(t=>t.id===active)}
function render(){
 $('tabs').replaceChildren();
 for(const t of tabs){let row=document.createElement('div');row.className='tab'+(t.id===active?' active':'');row.tabIndex=0;row.innerHTML=icon(t.url?'globe':'home');let label=document.createElement('span');label.className='label';label.textContent=t.title;row.append(label);row.onclick=()=>switchTab(t.id);row.onkeydown=e=>{if(e.key==='Enter')switchTab(t.id)};let close=document.createElement('button');close.className='close';close.textContent='×';close.title='Close tab';close.onclick=e=>{e.stopPropagation();closeTab(t.id)};row.append(close);$('tabs').append(row)}
 $('bookmarks').replaceChildren();
 for(const b of saved){let row=document.createElement('button');row.className='bookmark';row.innerHTML=icon('bookmark');let label=document.createElement('span');label.className='label';label.textContent=b.name;row.append(label);row.onclick=()=>navigate(b.url);row.oncontextmenu=e=>{e.preventDefault();saved=saved.filter(x=>x.url!==b.url);persist();render()};row.title='Open bookmark · Right-click to remove';$('bookmarks').append(row)}
 let t=current();$('address').value=t.url||'';$('home').style.display=t.url?'none':'';
 $('star').classList.toggle('selected',saved.some(b=>b.url===t.url));
 $('back').disabled=$('forward').disabled=$('reload').disabled=!t.url;
}
function persist(){localStorage.setItem('bookmarks',JSON.stringify(saved))}
function bounds(){let r=$('viewport').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}
function display(){let t=current();render();let url=t.url;chain=chain.catch(()=>{}).then(()=>url?invoke('show_page',{url,...bounds()}):invoke('hide_page')).catch(e=>toast(String(e)));return chain}
function switchTab(id){if(active!==id){active=id;display()}}
function newTab(){let id=++seq;tabs.push({id,url:'',title:'New tab'});active=id;display();$('address').focus()}
function closeTab(id){let i=tabs.findIndex(t=>t.id===id);tabs.splice(i,1);if(!tabs.length){newTab();return}if(active===id){active=tabs[Math.max(0,i-1)].id;display()}else render()}
function navigate(input){let s=input.trim();if(!s)return;let u;try{u=new URL(s.includes('://')?s:'https://'+s);if(!['http:','https:'].includes(u.protocol))throw Error()}catch{u=null}if(!u||(!s.includes('.')&&!s.includes('://'))||/\s/.test(s))u=new URL('https://www.google.com/search?q='+encodeURIComponent(s));let t=current();t.url=u.href;t.title=u.hostname.replace(/^www\./,'');display();$('address').blur()}
$('addressForm').onsubmit=e=>{e.preventDefault();navigate($('address').value)};
$('new').onclick=newTab;
for(const k of ['back','forward','reload']) $(k).onclick=()=>invoke('history',{action:k}).catch(e=>toast(String(e)));
function bookmark(){let t=current();if(!t.url){toast('Open a page to bookmark it.');return}let i=saved.findIndex(b=>b.url===t.url);if(i>=0){saved.splice(i,1);toast('Bookmark removed')}else{saved.push({name:t.title,url:t.url});toast('Bookmark added')}persist();render()}
$('star').onclick=$('addBookmark').onclick=bookmark;
$('signin').onclick=async()=>{try{$('signin').disabled=true;$('signinText').textContent='Signing in…';let p=await invoke('google_sign_in');$('profileName').textContent=p.name;$('profileEmail').textContent=p.email;$('avatar').textContent=p.name[0].toUpperCase();$('signinText').textContent=p.name.split(' ')[0];toast('Google profile connected')}catch(e){$('signinText').textContent='Sign in';toast(String(e))}finally{$('signin').disabled=false}};
for(const s of shortcuts){let b=document.createElement('button');b.className='card';let tile=document.createElement('span');tile.className='tile';tile.style.background=s.color;tile.textContent=s.letter;let text=document.createElement('span');let name=document.createElement('b');name.textContent=s.name;let sub=document.createElement('small');sub.textContent=new URL(s.url).hostname.replace('www.','');text.append(name,sub);b.append(tile,text);b.onclick=()=>navigate(s.url);$('quick').append(b)}
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey){if(e.key.toLowerCase()==='l'){e.preventDefault();$('address').focus();$('address').select()}if(e.key.toLowerCase()==='t'){e.preventDefault();newTab()}if(e.key.toLowerCase()==='w'){e.preventDefault();closeTab(active)}}});
window.__TAURI__.event.listen('page-url',e=>{let t=current();if(!t.url)return;t.url=e.payload;try{t.title=new URL(t.url).hostname.replace(/^www\./,'')}catch{};if(document.activeElement!==$('address'))render()});
let resizeTimer;new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(current().url)invoke('resize_page',bounds()).catch(()=>{})},60)}).observe($('viewport'));
render();
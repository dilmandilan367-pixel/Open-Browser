const assert=require('node:assert/strict');

function createHarness(source){
 const elements=new Map(),calls=[],listeners=new Map(),storage=new Map();
 let failPage=false;
 class Element{
  constructor(id=''){this.id=id;this.children=[];this.dataset={};this.style={setProperty(){}};this.events={};this.attrs={};this.value='';this.textContent='';this.classList={add(){},remove(){},toggle(){}}}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(...nodes){this.children=[...nodes]}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
  focus(){document.activeElement=this}
  blur(){if(document.activeElement===this)document.activeElement=null}
  select(){}
  showModal(){this.open=true}
  close(){this.open=false;for(const f of this.events.close||[])f({})}
  getBoundingClientRect(){return {x:226,y:64,width:900,height:700}}
 }
 const document={
  documentElement:new Element('root'),activeElement:null,
  getElementById(id){if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id)},
  createElement(){return new Element()},createTextNode(s){return {textContent:s}},
  querySelectorAll(){return []},querySelector(){return this.getElementById('toolbar')},addEventListener(){}
 };
 const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const window={__TAURI__:{core:{invoke:async(cmd,args)=>{
  calls.push({cmd,args});
  if(cmd==='weather_lookup')return [{name:'Baghdad',latitude:33.3,longitude:44.4,country:'Iraq'}];
  if(cmd==='weather_current')return {temperature_2m:30,weather_code:0,is_day:1};
  if(cmd==='show_page'&&failPage)throw Error('View failed');
  return null
 }},event:{listen:(name,fn)=>{listeners.set(name,fn);return Promise.resolve(()=>{})}}}};
 class ResizeObserver{observe(){}}
 const api=new Function('document','window','localStorage','ResizeObserver','setTimeout','clearTimeout',
  source+'\nreturn {navigate,goPage,newTab,switchTab,closeTab,move,openDialog,applyPrefs,prefs,entry,tab,validUrl,flush:()=>chain};'
 )(document,window,localStorage,ResizeObserver,()=>0,()=>{});
 return {api,document,calls,listeners,storage,fail:()=>{failPage=true}}
}

async function run(source){
 let h=createHarness(source),a=h.api;
 assert.equal(a.entry().kind,'home');
 a.navigate('cats playing piano');await a.flush();
 assert.equal(a.entry().kind,'search');
 assert(h.calls.some(c=>c.cmd==='show_page'&&c.args.url==='https://duckduckgo.com/?q=cats%20playing%20piano'&&c.args.navigate));
 h.listeners.get('page-url')({payload:{label:'page-1',url:'https://example.org/cats'}});
 assert.equal(a.entry().kind,'page');assert.equal(a.entry().url,'https://example.org/cats');
 assert(h.calls.some(c=>c.cmd==='resize_page'));
 a.move(-1);await a.flush();assert.equal(a.entry().kind,'search');
 a.move(1);await a.flush();assert.equal(a.entry().kind,'page');
 await a.openDialog('settings');assert(h.document.getElementById('settingsDialog').open);
 h.document.getElementById('settingsDialog').close();await a.flush();
 assert(h.calls.some(c=>c.cmd==='show_page'&&c.args.navigate===false));
 a.prefs.theme='ocean';a.applyPrefs();assert.equal(h.document.documentElement.dataset.theme,'ocean');
 assert.equal(JSON.parse(h.storage.get('browserPreferences')).theme,'ocean');
 let el=id=>h.document.getElementById(id);
 a.prefs.background='aurora';a.prefs.glass=false;a.applyPrefs();
 assert.equal(h.document.documentElement.dataset.background,'aurora');
 assert.equal(h.document.documentElement.dataset.glass,'off');
 el('cityQuery').value='Baghdad';
 await el('weatherSearchForm').onsubmit({preventDefault(){}});
 assert.equal(el('cityResults').children.length,1);
 el('cityResults').children[0].onclick();await Promise.resolve();await Promise.resolve();
 assert(h.calls.some(c=>c.cmd==='weather_current'&&c.args.latitude===33.3));
 assert.match(el('weatherLabel').textContent,/Baghdad.*30/);
 el('weatherUnit').onchange({target:{value:'F'}});
 assert.match(el('weatherLabel').textContent,/86/);
 el('weatherClear').onclick();assert.equal(el('weatherLabel').textContent,'Set weather');
 el('cssEditor').value=':root { --accent: #5685aa; }';
 el('cssPreview').onclick();assert.equal(el('customTheme').textContent,el('cssEditor').value);
 el('cssKeep').onclick();assert.equal(h.storage.get('customCss'),el('cssEditor').value);
 el('cssReset').onclick();assert.equal(h.storage.get('customCss'),undefined);
 el('winMin').onclick();assert(h.calls.some(c=>c.cmd==='window_action'&&c.args.action==='minimize'));
 a.newTab();await a.flush();assert.equal(a.entry().kind,'home');
 a.switchTab(1);await a.flush();assert.equal(a.entry().kind,'page');
 assert.equal(a.validUrl('javascript:alert(1)'),null);
 h.fail();a.goPage('https://www.youtube.com/');await a.flush();
 assert.match(a.entry().error,/View failed/);
}

module.exports=run;
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path');
 run(fs.readFileSync(path.join(__dirname,'../ui/app.js'),'utf8'))
  .then(()=>console.log('UI smoke tests passed'))
  .catch(err=>{console.error(err);process.exitCode=1});
}

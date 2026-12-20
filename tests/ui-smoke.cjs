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
  if(cmd==='show_page'&&failPage)throw Error('View failed');
  if(cmd==='search_web')return [{title:'Cats',url:'https://example.org/cats',snippet:'A result'}];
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
 a.navigate('cats playing piano');await a.flush();await Promise.resolve();
 assert.equal(a.entry().kind,'search');assert.equal(a.entry().status,'done');
 assert.equal(a.entry().results[0].title,'Cats');
 assert(h.calls.some(c=>c.cmd==='search_web'&&c.args.query==='cats playing piano'));
 a.goPage('https://www.youtube.com/');await a.flush();
 assert.equal(a.entry().kind,'page');
 assert(h.calls.some(c=>c.cmd==='show_page'&&c.args.url==='https://www.youtube.com/'&&c.args.navigate));
 a.move(-1);await a.flush();assert.equal(a.entry().kind,'search');
 a.move(1);await a.flush();assert.equal(a.entry().kind,'page');
 await a.openDialog('settings');assert(h.document.getElementById('settingsDialog').open);
 h.document.getElementById('settingsDialog').close();await a.flush();
 assert(h.calls.some(c=>c.cmd==='show_page'&&c.args.navigate===false));
 a.prefs.theme='ocean';a.applyPrefs();assert.equal(h.document.documentElement.dataset.theme,'ocean');
 assert.equal(JSON.parse(h.storage.get('browserPreferences')).theme,'ocean');
 a.newTab();await a.flush();assert.equal(a.entry().kind,'home');
 a.switchTab(1);await a.flush();assert.equal(a.entry().kind,'page');
 h.listeners.get('page-url')({payload:{label:'page-1',url:'https://www.youtube.com/watch?v=123'}});
 assert.equal(a.entry().url,'https://www.youtube.com/watch?v=123');
 assert.equal(a.validUrl('javascript:alert(1)'),null);
 h.fail();a.goPage('https://example.com/');await a.flush();
 assert.match(a.entry().error,/View failed/);
}

module.exports=run;
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path');
 run(fs.readFileSync(path.join(__dirname,'../ui/app.js'),'utf8'))
  .then(()=>console.log('UI smoke tests passed'))
  .catch(err=>{console.error(err);process.exitCode=1});
}

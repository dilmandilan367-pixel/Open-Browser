const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/video-bridge.js'),'utf8');
const calls=[],docEvents={},winEvents={};
const document={fullscreenElement:null,addEventListener:(n,f)=>docEvents[n]=f};
const window={__TAURI_INTERNALS__:{invoke:(cmd,args)=>{calls.push({cmd,args});return Promise.resolve()}},
 addEventListener:(n,f)=>winEvents[n]=f};
window.top=window.self=window;
new Function('window','document',source)(window,document);
document.fullscreenElement={};docEvents.fullscreenchange();docEvents.fullscreenchange();
assert.equal(calls.length,1);assert.equal(calls[0].cmd,'video_fullscreen');assert.equal(calls[0].args.active,true);
winEvents.keydown({key:'Escape'});assert.equal(calls[1].args.active,false);
document.fullscreenElement=null;docEvents.fullscreenchange();assert.equal(calls.length,2);
document.fullscreenElement={};docEvents.fullscreenchange();winEvents.pagehide();
assert.equal(calls[3].args.active,false);
console.log('Video bridge smoke tests passed');

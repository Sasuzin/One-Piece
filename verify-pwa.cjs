const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const base = "https://example.org/One-Piece/";
const url = path => new URL(path.url || path,base).href;
const handlers = {}, storage = new Map();
const caches = {
  async open(name) {
    if (!storage.has(name)) {
      const items = new Map();
      storage.set(name, {
        async addAll(paths) {
          for(const path of paths) items.set(url(path),new Response(fs.readFileSync(url(path).slice(base.length))));
        },
        async put(key,res){items.set(url(key),res)},
        async match(key){return items.get(url(key))?.clone()}
      });
    }
    return storage.get(name);
  },
  async delete(name){return storage.delete(name)},
  async keys(){return [...storage.keys()]}
};
let activations = 0;
const self = {skipWaiting(){activations++},registration:{scope:base},clients:{claim(){}},addEventListener(type,fn){handlers[type]=fn}};
let online=true;
async function fetch(req) {
  if (!online) throw Error("offline");
  return new Response(fs.readFileSync(req.url.slice(base.length)),{headers:{"Content-Type":"image/png"}});
}
function version(id) {
  vm.runInNewContext(fs.readFileSync("sw.js","utf8").replace("LOCAL_BUILD",id.repeat(40)),
    {caches,self,Response,Request,Headers,URL,fetch});
}
version("a");
const fire = (type,path="") => new Promise(resolve=>handlers[type]({request:new Request(url(path)),waitUntil:resolve,respondWith:resolve}));
(async()=>{
  await fire("install");
  await fire("activate");
  const img = "Imagens/zoro.png";
  const bytes = await (await fire("fetch",img)).arrayBuffer();
  version("b");
  await fire("install");
  assert.equal(activations,2);
  assert.equal(storage.size,3);
  await fire("activate");
  assert.equal(storage.size,2);
  online=false;
  assert.match(await (await fire("fetch")).text(),/id="crew-up"/);
  assert.deepEqual(await (await fire("fetch",img)).arrayBuffer(),bytes);
  assert.match(await (await fire("fetch","Imagens/nami.png")).text(),/<svg/);
  console.log("Simulação offline OK");
})().catch(e=>{console.error(e);process.exitCode=1});

// Simula um app aberto com o editor em uso durante a troca de versão.
const listeners = {};
const events = {addEventListener(name,fn){(listeners[name] ??= []).push(fn)}};
const emit = name => listeners[name].forEach(fn => fn());
const dummy = {...events, matches:false};
let editing = true, reloads = 0, resume, restored;
const context = {
  window:{...events,isSecureContext:true,matchMedia:()=>dummy},
  document:{...events,querySelector:key=>key==="dialog[open]" ? editing : dummy},
  navigator:{serviceWorker:{...events,controller:{},register:async()=>({update:async()=>{}})},onLine:true},
  location:{protocol:"https:",reload(){reloads++}},
  sessionStorage:{
    setItem(key,value){resume=value}, getItem(){return resume}, removeItem(){resume=null}
  },
  crew:{name:"Donquixote",members:[{name:"Doflamingo"},{name:"Corazón"}]}, index:1,
  chooseCrew(group,i){restored=[group.name,i]}, setInterval(){},console
};
context.crews=[context.crew];
vm.runInNewContext(fs.readFileSync("JS/app.js","utf8"),context);
emit("controllerchange");
assert.equal(reloads,0);
editing=false;
emit("close");
emit("controllerchange");
assert.equal(reloads,1);
emit("DOMContentLoaded");
assert.deepEqual(restored,["Donquixote",1]);
console.log("Atualização e retomada da ficha OK");

const seen = new Map();
let announcements = 0;
function loadRelease(version) {
  const button = {};
  const element = () => ({children:[],append(...items){this.children.push(...items)}});
  const archive = element();
  archive.append(element());
  const nodes = {
    "#updates-title": {}, "#release-body": {}, "#release-history": archive, "#release-date": {},
    "#version": button, "#release-number": {}, "#release-notes": {append(){}},
    "#updates": {showModal(){announcements++}}
  };
  const source = fs.readFileSync("JS/updates.js","utf8").replace('"local"', JSON.stringify(version));
  vm.runInNewContext(source,{
    document:{querySelector:key=>nodes[key], createElement:element,addEventListener(){},removeEventListener(){}},
    window:{addEventListener(event,fn){fn()}},
    localStorage:{getItem:key=>seen.get(key),setItem:(key,value)=>seen.set(key,value)}
  });
  assert.ok(button.textContent.includes(version));
  return {button,archive};
}
const first = loadRelease("1.0.3");
assert.equal(first.archive.hidden,true);
assert.equal(announcements,1);
const {button:footerButton,archive} = loadRelease("1.0.3");
assert.equal(announcements,1);
footerButton.onclick();
assert.equal(announcements,2);
assert.equal(archive.hidden,false);
assert.equal(archive.children.length,6);
assert.equal(archive.children[1].children[0].children[0].textContent,"Versão 1.0.2");
assert.equal(archive.children.at(-1).children[0].children[1].textContent,"09/08/2022");
assert.ok(archive.children.slice(1).every(entry => entry.children[1].children.length));
loadRelease("1.0.4");
assert.equal(announcements,3);
console.log("Avisos de versão OK");

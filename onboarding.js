/* Beta-only onboarding. No network access, no sample inventory, no telemetry. */
(() => {
"use strict";
const $=id=>document.getElementById(id);
const COMPLETE="beta-onboarded-v1", DRAFT="hs-beta-onboarding-draft-v1", TIPS="hs-beta-tips-v1";
const defaults=["Pantry","Refrigerator","Freezer","Kitchen","Bathroom","Other"];
const clean=(value,max=100)=>String(value??"").trim().slice(0,max);
const unique=values=>{const seen=new Set();return values.map(v=>clean(v)).filter(v=>{const key=v.toLocaleLowerCase();if(!v||seen.has(key))return false;seen.add(key);return true;});};
function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function writeLocal(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
function clearLocal(key){try{localStorage.removeItem(key);}catch{}}
function normalizeDraft(value={}){return {step:Math.max(0,Math.min(7,Number.isInteger(value?.step)?value.step:0)),name:clean(value?.name,60),store:clean(value?.store),locations:unique(Array.isArray(value?.locations)?value.locations:defaults)};}
// Run writes synchronously in the final IndexedDB request callback, so all setup writes commit together.
function transaction(names,reads,apply){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(names,"readwrite"), stores=Object.fromEntries(names.map(n=>[n,tx.objectStore(n)]));
  const result={};let pending=reads.length,output;
  tx.oncomplete=()=>resolve(output);
  tx.onabort=()=>reject(tx.error||new Error("Could not save your changes."));
  tx.onerror=()=>reject(tx.error||new Error("Could not save your changes."));
  for(const [key,store,id] of reads){
   const req=id===undefined?stores[store].getAll():stores[store].get(id);
   req.onsuccess=()=>{result[key]=req.result;if(--pending===0){try{output=apply(stores,result);}catch(error){reject(error);tx.abort();}}};
  }
 });
}
function saveSetup(draft,skip=false){
 const data=normalizeDraft(draft);
 return transaction(["settings","stores","storageLocations","items","leftovers"],[
  ["done","settings",COMPLETE],["preferred","settings","defaultStoreId"],["stores","stores"],["locations","storageLocations"],["items","items"],["leftovers","leftovers"]
 ],(s,r)=>{
  if(r.done?.value)return false;
  if(!skip){
   if(data.name)s.settings.put({id:"userName",value:data.name});
   const current=r.stores.find(x=>x.id===r.preferred?.value);
   if(data.store&&current)s.stores.put({...current,name:data.store,updatedAt:new Date().toISOString()});
   const selected=new Set(data.locations.map(v=>v.toLocaleLowerCase()));
   const existing=new Set(r.locations.map(v=>v.name.toLocaleLowerCase()));
   const used=new Set([...r.items,...r.leftovers].map(v=>clean(v.storage||v.location).toLocaleLowerCase()));
   // Only remove unused, original default locations; preserve custom data.
   for(const location of r.locations)if(defaults.includes(location.name)&&!selected.has(location.name.toLocaleLowerCase())&&!used.has(location.name.toLocaleLowerCase()))s.storageLocations.delete(location.id);
   for(const name of data.locations)if(!existing.has(name.toLocaleLowerCase()))s.storageLocations.put({id:createId(),name,createdAt:new Date().toISOString()});
  }
  s.settings.put({id:COMPLETE,value:true});
  return true;
 });
}
function saveProfile(name,id,storeName,add=false){
 const label=clean(storeName);
 if(!label) return Promise.reject(new Error("Enter a store name."));
 return transaction(["settings","stores"],[["stores","stores"]],(s,r)=>{
  const existing=r.stores.find(x=>x.id===id);
  if(!add&&!existing)throw new Error("This store no longer exists.");
  if(add&&r.stores.some(x=>x.name.toLocaleLowerCase()===label.toLocaleLowerCase()))throw new Error("A store with this name already exists.");
  const store=add?{id:createId(),name:label,location:"",city:"",state:"",zip:"",aisleOrder:[],createdAt:new Date().toISOString()}:{...existing,name:label,updatedAt:new Date().toISOString()};
  s.stores.put(store);s.settings.put({id:"defaultStoreId",value:store.id});
  if(!add)s.settings.put({id:"userName",value:clean(name,60)});
  return store.id;
 });
}
const pages=[
 {icon:"🏠",title:"Welcome to Home Shopping",body:"Know what you have, shop for what you need, and cook with less guesswork. Let’s get your home set up. You can skip this and explore anytime."},
 {icon:"👋",title:"What should we call you?",body:"A first name is all you need. This is optional and stays on this device."},
 {icon:"🛒",title:"Where do you usually shop?",body:"Choose a name for your preferred store. You can add other stores and customize aisles later in Settings."},
 {icon:"📦",title:"Where do you keep things?",body:"Choose the places you use at home. Add your own, too. You can change these later."},
 {icon:"📋",title:"Know what you have",body:"Use + Add to enter an item, or scan a barcode. Set its quantity and stock status: Good, Low, Out or ?. Organize items by category and location."},
 {icon:"🛍️",title:"Shop without guessing",body:"Add items to your list from Inventory or Recipes. Adjust quantities, leave notes, check off purchases, or share a few items. Checkout lets you review what to add back into inventory."},
 {icon:"🍳",title:"Make something good",body:"Create or import a recipe. Review ingredient choices and equipment, then tap Cook for steps and timers. Log leftovers after the meal. Always review imported instructions and cooking times."},
 {icon:"✓",title:"You're ready!",body:"Start with a few items from your kitchen or scan something nearby. Your data is stored on this device. Save a backup in Settings, and replay this guide anytime."}
];
let draft=normalizeDraft(), replay=false, index=0, busy=false, stores=[], profileSeq=0, started=false;
const replayPages=[0,4,5,6,7];
const node=(tag,content,cls)=>{const n=document.createElement(tag);if(content)n.textContent=content;if(cls)n.className=cls;return n;};
function saveDraft(){if(!replay){draft.step=index;writeLocal(DRAFT,draft);}}
function field(body,id,label,val,max,placeholder,callback){
 const l=node("label",label);l.htmlFor=id;const input=node("input");input.id=id;input.maxLength=max;input.value=val;input.placeholder=placeholder;
 input.addEventListener("input",()=>{callback(input.value);saveDraft();});body.append(l,input);return input;
}
function renderTour(){
 const i=replay?replayPages[index]:index,page=pages[i],length=replay?replayPages.length:pages.length,body=$("beta-tour-body");
 $("beta-tour-progress").textContent=(index+1)+" of "+length;
 $("beta-tour-bar").max=length;$("beta-tour-bar").value=index+1;
 $("beta-tour-icon").textContent=page.icon;$("beta-tour-title").textContent=page.title;
 $("beta-tour-skip").textContent=replay?"Close guide":"Skip setup";
 $("beta-tour-back").disabled=index===0;
 $("beta-tour-next").textContent=index===length-1?(replay?"Done":"Get started"):"Continue";
 $("beta-tour-status").textContent="";
 body.replaceChildren(node("p",replay&&i===0?"A quick refresher on how to make the most of the app. Your saved information will not change.":page.body));
 if(!replay&&i===1)field(body,"beta-tour-name","First name",draft.name,60,"Your name",v=>draft.name=v);
 if(!replay&&i===2)field(body,"beta-tour-store","Store name",draft.store,100,"e.g. Your local grocery store",v=>draft.store=v);
 if(!replay&&i===3){
  const grid=node("div",null,"beta-location-grid");
  for(const name of unique([...defaults,...draft.locations])){
   const label=node("label",null,"beta-check"),check=node("input");check.type="checkbox";check.checked=draft.locations.includes(name);
   check.addEventListener("change",()=>{draft.locations=check.checked?unique([...draft.locations,name]):draft.locations.filter(x=>x!==name);saveDraft();});
   label.append(check,node("span",name));grid.append(label);
  }
  body.append(grid);
  const input=field(body,"beta-tour-location","Another location","",100,"e.g. Garage",()=>{});
  const add=node("button","Add location","secondary-button");add.type="button";
  const addLocation=()=>{const val=clean(input.value);if(!val)return;draft.locations=unique([...draft.locations,val]);saveDraft();renderTour();$("beta-tour-location")?.focus();};
  add.addEventListener("click",addLocation);input.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();addLocation();}});body.append(add);
 }
 saveDraft();$("beta-tour-title").focus();
}
function openTour(isReplay=false){
 if(window.betaCookingActive?.()){if(isReplay)alert("Finish the current cooking session before opening the tutorial.");return;}
 replay=isReplay;draft=normalizeDraft(isReplay?{}:readLocal(DRAFT,{}));index=isReplay?0:draft.step;
 const dialog=$("beta-tour");if(!dialog.open)dialog.showModal();renderTour();
}
async function closeTour(skip=false){
 if(busy)return;
 if(replay){$("beta-tour").close();return;}
 busy=true;for(const id of ["beta-tour-next","beta-tour-back","beta-tour-skip"])$(id).disabled=true;
 try{await saveSetup(draft,skip);clearLocal(DRAFT);await refreshApp();$("beta-tour").close();}
 catch(error){$("beta-tour-status").textContent=error.message||"Could not save setup. Try again.";}
 finally{busy=false;$("beta-tour-next").disabled=false;$("beta-tour-skip").disabled=false;$("beta-tour-back").disabled=index===0;}
}
function prefs(){const v=readLocal(TIPS,{});return {enabled:v?.enabled!==false,seen:Array.isArray(v?.seen)?v.seen:[]};}
const tips={
 inventory:"Tap + or − to track quantities, or use Good, Low, Out and ? if you don't need an exact count.",
 shopping:"Tap an item's note icon for a brand or shopping instruction. Check off purchases, then review Checkout before updating inventory.",
 "import-recipe":"Paste a recipe, review the ingredient matches and equipment, and confirm the original instructions and suggested timers.",
 barcode:"Hold the barcode inside the camera guide. Confirm the product match before saving; online lookup may not recognize every product.",
 checkout:"Review what you actually bought. Checkout updates inventory only after you confirm.",
 leftover:"Log what is left and where it is stored. Find it later in Home's Use Up section.",
 finished:"Have food left? Log leftovers now to make them easy to find on Home."
};
function removeTips(){document.querySelectorAll(".beta-tip").forEach(x=>x.remove());}
function showTip(name,target){
 if(!started||window.betaCookingActive?.()||!target||!tips[name])return;
 const p=prefs();if(!p.enabled||p.seen.includes(name))return;
 p.seen.push(name);writeLocal(TIPS,p);
 const card=node("aside",null,"beta-tip"),para=node("p",tips[name]),actions=node("div",null,"beta-tip-actions");
 const dismiss=node("button","Got it","secondary-button"),off=node("button","Turn off tips","secondary-button");dismiss.type=off.type="button";
 dismiss.addEventListener("click",()=>card.remove());off.addEventListener("click",()=>{writeLocal(TIPS,{...prefs(),enabled:false});$("beta-tips").checked=false;removeTips();});
 actions.append(dismiss,off);card.append(para,actions);target.prepend(card);
}
async function renderProfile(){
 const current=++profileSeq;
 const [name,selected,records]=await Promise.all([getSetting("userName"),getSetting("defaultStoreId"),getAllRecords("stores")]);
 if(current!==profileSeq)return;
 stores=records;$("beta-name").value=name||"";
 const select=$("beta-store");select.replaceChildren();
 for(const store of records){const option=node("option",store.name);option.value=store.id;select.append(option);}
 select.value=selected||records[0]?.id||"";$("beta-store-name").value=records.find(x=>x.id===select.value)?.name||"";
 $("beta-tips").checked=prefs().enabled;
}
window.betaScreenChanged=name=>{
 removeTips();
 if(!started)return;
 if(name==="settings")renderProfile().catch(e=>{$("beta-profile-status").textContent=e.message;});
 else showTip(name,$(name+"-screen"));
};
window.betaFinishedTip=()=>showTip("finished",$("kitchen-content"));
function feedbackText(){const message=clean($("beta-feedback").value,4000);return message?"Home Shopping Beta 0.6.16 feedback\n\n"+message:"";}
async function shareFeedback(share){
 const status=$("beta-feedback-status"),fallback=$("beta-feedback-fallback"),text=feedbackText();fallback.hidden=true;
 if(!text){status.textContent="Write a little feedback first.";return;}
 try{
  if(share&&navigator.share){await navigator.share({title:"Home Shopping Beta feedback",text});status.textContent="Share sheet closed.";return;}
  if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);status.textContent="Copied. Paste it into a message to your tester contact.";return;}
 }catch(error){if(error.name==="AbortError"){status.textContent="Sharing canceled.";return;}}
 fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();status.textContent="Copy the text below and send it to your tester contact.";
}
window.addEventListener("home-shopping-ready",async()=>{
 started=true;
 $("beta-tour-next").addEventListener("click",()=>{if(busy)return;const max=replay?replayPages.length-1:pages.length-1;if(index===max)closeTour();else{index++;renderTour();}});
 $("beta-tour-back").addEventListener("click",()=>{if(!busy&&index>0){index--;renderTour();}});
 $("beta-tour-skip").addEventListener("click",()=>closeTour(true));
 $("beta-tour").addEventListener("cancel",e=>{e.preventDefault();if(replay)closeTour();else $("beta-tour-status").textContent="Use Skip setup to leave the tutorial.";});
 $("beta-replay").addEventListener("click",()=>openTour(true));
 $("beta-tips").addEventListener("change",()=>{writeLocal(TIPS,{...prefs(),enabled:$("beta-tips").checked});if(!$("beta-tips").checked)removeTips();});
 $("beta-reset-tips").addEventListener("click",()=>{writeLocal(TIPS,{enabled:true,seen:[]});$("beta-tips").checked=true;});
 $("beta-store").addEventListener("change",()=>{$("beta-store-name").value=stores.find(s=>s.id===$("beta-store").value)?.name||"";});
 for(const [id,add] of [["beta-profile-form",false],["beta-add-store-form",true]])$(id).addEventListener("submit",async e=>{
  e.preventDefault();const button=e.currentTarget.querySelector("button[type=submit]");button.disabled=true;
  try{await saveProfile($("beta-name").value,$("beta-store").value,add?$("beta-new-store").value:$("beta-store-name").value,add);if(add)$("beta-new-store").value="";await refreshApp();await renderProfile();$("beta-profile-status").textContent="Saved.";}catch(error){$("beta-profile-status").textContent=error.message;}finally{button.disabled=false;}
 });
 $("beta-send").addEventListener("click",()=>shareFeedback(true));$("beta-copy").addEventListener("click",()=>shareFeedback(false));
 try{if(!await getSetting(COMPLETE))openTour();}catch(error){console.warn("Tutorial could not start",error);}
});
})();

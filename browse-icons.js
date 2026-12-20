/* Local icon directory and inventory navigation. All artwork is bundled; no requests. */
(() => {
"use strict";
const $=id=>document.getElementById(id);
const catalog=[
 ["box","Box / other","Storage","<rect x='3' y='5' width='18' height='15' rx='2'/><path d='M3 10h18M9 5v5m6-5v5m-6 5h6'/>"],
 ["home","Home","Rooms","<path d='M3 10 12 3l9 7v11H3zM9 21v-7h6v7'/>"],
 ["stove","Kitchen / stove","Rooms","<rect x='3' y='3' width='18' height='18' rx='2'/><path d='M3 10h18m-14 4h10v4H7z'/><circle cx='7' cy='6.5' r='1'/><circle cx='17' cy='6.5' r='1'/>"],
 ["toilet","Bathroom / toilet","Rooms","<path d='M4 3h8v10H4zM4 13h17c0 5-3 7-7 7h-2v2H7v-2c-2-2-3-4-3-7zM7 6h2'/>"],
 ["fridge","Refrigerator","Storage","<rect x='5' y='2' width='14' height='20' rx='2'/><path d='M5 10h14M8 5v2m0 6v4'/>"],
 ["snow","Freezer / frozen","Storage","<path d='M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 5l3 3 3-3M9 19l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4'/>"],
 ["shelf","Pantry / cabinet / shelf","Storage","<rect x='3' y='3' width='18' height='18' rx='1'/><path d='M3 12h18M8 7v3m4-4v4m4-3v3M7 16h4v3H7zm8-1h3v4h-3z'/>"],
 ["washer","Laundry / washer","Rooms","<rect x='4' y='2' width='16' height='20' rx='2'/><path d='M4 7h16M7 4h2m2 0h1'/><circle cx='12' cy='14' r='5'/><path d='M8 14c3-3 5 3 8 0'/>"],
 ["car","Garage / car / vehicle","Rooms","<path d='m4 11 2-6h12l2 6v7H4zM4 11h16M7 18v2m10-2v2M7 14h2m6 0h2'/>"],
 ["shirt","Closet / clothing","Storage","<path d='m8 3-5 3 2 6 4-2v11h6V10l4 2 2-6-5-3c0 4-8 4-8 0z'/>"],
 ["bed","Bedroom","Rooms","<path d='M3 18V5m18 13v-7H3m0 4h18M6 11V7h5v4M3 18v3m18-3v3'/>"],
 ["sofa","Living room","Rooms","<path d='M5 12V7q0-3 3-3h8q3 0 3 3v5M3 10q2-2 4 0v4h10v-4q2-2 4 0v8H3zM5 18v2m14-2v2'/>"],
 ["desk","Office / desk","Rooms","<path d='M3 10h18v4H3zm2 4v7m14-7v7M8 3h8v5H8zM12 8v2'/>"],
 ["tool","Tools / wrench","Household","<path d='M20 3c-3-1-6 1-6 4l1 2L4 18l2 3L17 10c4 1 6-3 4-6l-3 3-2-2z'/>"],
 ["pill","Medicine / health","Household","<path d='M7 4a5 5 0 0 1 7 0l6 6a5 5 0 0 1-7 7l-6-6a5 5 0 0 1 0-7zM10 14l7-7'/>"],
 ["spray","Cleaning / spray","Household","<path d='M8 4h10v4h-5l-2 3v2h5v9H5v-9l4-4V8H8zM18 6h3m-1-3 2-1m-2 7 2 1'/>"],
 ["soap","Personal care / soap","Household","<rect x='3' y='12' width='18' height='9' rx='4'/><circle cx='8' cy='6' r='2'/><circle cx='15' cy='5' r='3'/>"],
 ["plug","Electronics / electrical","Household","<path d='M8 3v6m8-6v6M6 9h12v3a6 6 0 0 1-12 0zM12 18v4'/>"],
 ["music","Music / instruments","Household","<path d='M9 19V5l12-3v14M9 10l12-3'/><ellipse cx='6' cy='19' rx='3' ry='2'/><ellipse cx='18' cy='16' rx='3' ry='2'/>"],
 ["paw","Pets / animals","Household","<circle cx='5' cy='8' r='2'/><circle cx='10' cy='5' r='2'/><circle cx='15' cy='5' r='2'/><circle cx='20' cy='8' r='2'/><path d='M6 16c0-4 4-6 6-6s6 2 6 6c0 4-4 4-6 2-2 2-6 2-6-2z'/>"],
 ["leaf","Garden / vegetables / produce","Food","<path d='M20 3C9 2 3 7 4 15s13 7 16-12zM3 21 15 9'/>"],
 ["apple","Fruit / apple","Food","<path d='M12 8c-3-4-9-1-9 4s3 9 6 9l3-1 3 1c3 0 6-4 6-9s-6-8-9-4zM12 8c0-3 1-5 4-6'/>"],
 ["bread","Bread / bakery / baking","Food","<path d='M3 11a9 7 0 0 1 18 0l-2 2v7H5v-7zM8 7l2 3m3-4 2 3'/>"],
 ["pasta","Pasta / noodles / grains","Food","<path d='M3 12h18c0 6-4 9-9 9s-9-3-9-9zM7 9c-3-3 4-3 1-6m4 6c-3-3 4-3 1-6m4 6c-3-3 4-3 1-6'/>"],
 ["bottle","Beverages / bottle / oil","Food","<path d='M9 3h6v5l3 4v9H6v-9l3-4zM9 3h6M6 15h12'/>"],
 ["cup","Coffee / tea / cup","Food","<path d='M3 9h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM17 10h2a3 3 0 0 1 0 6h-2M7 3v3m5-3v3'/>"],
 ["can","Canned goods / jar","Food","<ellipse cx='12' cy='5' rx='7' ry='3'/><path d='M5 5v14c0 4 14 4 14 0V5M5 10h14m-14 6h14'/>"],
 ["fish","Fish / seafood","Food","<path d='M3 12c6-8 12-8 16 0-4 8-10 8-16 0zm16 0 3-5v10z'/><circle cx='8' cy='11' r='.7'/>"],
 ["meat","Meat / protein","Food","<path d='M15 3c6 0 8 8 4 12-3 3-7 1-9 2l-3 3c-3 3-6-1-3-3l3-3c1-2-1-5 2-8 2-2 4-3 6-3z'/>"],
 ["egg","Eggs","Food","<path d='M12 3c4 0 8 8 8 12a8 7 0 0 1-16 0c0-4 4-12 8-12z'/>"],
 ["cheese","Cheese / dairy","Food","<path d='m3 11 13-8 5 8v10H3zM3 11h18'/><circle cx='8' cy='15' r='1.5'/><circle cx='16' cy='17' r='1.5'/>"],
 ["pot","Cookware / equipment / meals","Food","<path d='M5 9h14v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM2 11h3m14 0h3M4 7h16M10 7V4h4v3'/>"],
 ["jar","Spices / seasonings / condiments","Food","<rect x='7' y='3' width='10' height='4' rx='1'/><rect x='5' y='7' width='14' height='14' rx='3'/><path d='M5 12h14M5 17h14'/>"],
 ["cookie","Snacks / sweets / desserts","Food","<path d='M20 11a9 9 0 1 1-8-8c0 4 4 4 4 6 0 2 2 3 4 2z'/><circle cx='8' cy='13' r='1'/><circle cx='13' cy='17' r='1'/><circle cx='9' cy='8' r='1'/>"],
 ["paper","Paper / office supplies","Household","<path d='M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6'/>"],
 ["basket","Basket / shopping / supplies","Storage","<path d='M3 10h18l-3 11H6zM7 10l5-7 5 7m-8 4v4m6-4v4'/>"],
 ["bike","Bike / sports","Household","<circle cx='5' cy='17' r='4'/><circle cx='19' cy='17' r='4'/><path d='m5 17 5-9 4 9H5m9 0 4-11h-4M8 8h4'/>"],
 ["bulb","Lighting / candles","Household","<path d='M8 17c0-4-3-4-3-8a7 7 0 0 1 14 0c0 4-3 4-3 8zm1 3h6m-4 2h2'/>"],
 ["baby","Baby supplies","Household","<circle cx='12' cy='12' r='9'/><path d='M9 4c0 3 4 4 5 1M8 10h.1m8 0h.1M8 15q4 4 8 0'/>"]
];
const byId=new Map(catalog.map(x=>[x[0],x]));
const valid=id=>typeof id==="string"&&byId.has(id);
const icon=(id)=>{const row=byId.get(id)||byId.get("box");return "<svg class='household-icon' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>"+row[3]+"</svg>";};
const suggest=(name)=>{
 const s=String(name||"").toLowerCase();
 const rules=[
 ["pill",/medicine|medication|health|first aid|pharmacy/],["toilet",/bathroom|restroom|toilet/],["stove",/^kitchen$|stove/],["fridge",/refrigerator|fridge/],["snow",/freezer|frozen/],["shelf",/pantry|cabinet|cupboard|shelf/],["washer",/laundry|washer/],["car",/garage|^car$|vehicle/],["shirt",/closet|clothing|wardrobe/],["bed",/bedroom/],["sofa",/living room|family room/],["desk",/^office$|desk/],["tool",/tool|hardware/],["spray",/cleaning|cleaner/],["soap",/personal care|hair care|dental|soap/],["plug",/electronic|electric|batter/],["music",/music|instrument/],["paw",/pet|animal/],["leaf",/vegetable|garden|produce|homegrown/],["apple",/fruit/],["bread",/bread|bakery|baking/],["pasta",/pasta|noodle|grain|rice/],["cup",/coffee|tea/],["bottle",/beverage|drink|oil|vinegar/],["can",/canned/],["fish",/fish|seafood/],["meat",/meat|deli/],["egg",/egg/],["cheese",/cheese|dairy/],["pot",/equipment|cookware|kitchen supplies|meal|soup/],["jar",/spice|seasoning|condiment|spread/],["cookie",/snack|sweet|dessert|cereal|breakfast|nuts/],["paper",/paper|office supplies/],["bike",/bike|sport/],["bulb",/light|candle/],["baby",/baby/],["basket",/household|supplies/]
 ];return rules.find(x=>x[1].test(s))?.[0]||"box";
};
let locations=[],categoryIcons=[],mode="locations",drafts={location:"",category:""},target=null,selected="",busy=false;
const key=v=>categoryKey(v);
const pairs=raw=>Array.isArray(raw)?raw.filter(x=>Array.isArray(x)&&typeof x[0]==="string"&&valid(x[1])):[];
window.browseCategoryIcons=record=>{categoryIcons=pairs(record?.icons);};
window.browseLocationRecords=records=>{locations=Array.isArray(records)?records:[];};
function categoryIcon(name){return categoryIcons.find(x=>x[0]===key(name))?.[1]||suggest(name);}
function locationIcon(name){return locations.find(x=>String(x.name||"").trim()===name&&valid(x.icon))?.icon||suggest(name);}
window.browseIconHtml=(kind,name)=>icon(kind==="location"?locationIcon(name):categoryIcon(name));
window.browseDraftIcon=kind=>drafts[kind]||undefined;
window.browseResetDraft=kind=>{drafts[kind]="";renderDrafts();};
window.browseCategoryMutation=(record,operation,result)=>{
 let list=pairs(record?.icons).filter(x=>operation.kind==="add"||x[0]!==operation.source);
 if(operation.kind==="rename"){
  const previous=pairs(record?.icons).find(x=>x[0]===operation.source);
  if(previous)list.push([key(result.destination),previous[1]]);
 }
 if(operation.kind==="add"&&valid(operation.icon)){list=list.filter(x=>x[0]!==key(result.destination));list.push([key(result.destination),operation.icon]);}
 return record?.icons!==undefined||list.length?{icons:list}:{};
};
function directoryRows(items,known,kind){
 const counts=new Map();
 for(const item of items){const name=kind==="location"?String(item.storage||"").trim():categoryLabel(item),k=kind==="location"?name:key(name);counts.set(k,(counts.get(k)||0)+1);}
 const names=kind==="location"?[...new Set([...known,...items.map(x=>String(x.storage||"").trim())].filter(Boolean))]:categoryDirectory(items,savedItemCategories,false);
 const rows=names.sort((a,b)=>a.localeCompare(b)).map(name=>({label:name,value:kind==="location"?name:categoryChoiceValue(name),count:counts.get(kind==="location"?name:key(name))||0,icon:kind==="location"?locationIcon(name):categoryIcon(name)}));
 if(kind==="location"&&counts.get(""))rows.push({label:"Unassigned",value:"unassigned",count:counts.get(""),icon:"box"});
 return rows;
}
window.renderInventoryBrowse=()=>{
 const grid=$("inventory-browse-grid");if(!grid)return;
 const kind=mode==="locations"?"location":"category",filter=$(kind==="location"?"inventory-location-filter":"inventory-category-filter");
 const rows=directoryRows(appItems,cachedStorageLocations,kind),active=filter.value;
 const loc=$("inventory-location-filter"),cat=$("inventory-category-filter"),labels=[loc,cat].filter(x=>x.value!=="all").map(x=>x.selectedOptions[0]?.textContent||"");
 const filters=[$("inventory-status-filter"),$("inventory-meal-filter")].filter(x=>x.value!=="all").length+labels.length+($("inventory-sort").value!=="name"?1:0);
 $("inventory-filter-panel").querySelector("summary").textContent="Filters & sorting"+(filters?" ("+filters+" active)":"");
 $("clear-inventory-filters").hidden=!filters&&!$("inventory-search").value.trim();
 $("inventory-browse-label").textContent="Browse inventory"+(labels.length?" · "+labels.join(" · "):"");
 $("browse-locations").setAttribute("aria-pressed",String(kind==="location"));
 $("browse-categories").setAttribute("aria-pressed",String(kind==="category"));
 grid.innerHTML=[{label:kind==="location"?"All locations":"All categories",value:"all",count:appItems.length,icon:"home"},...rows].map(r=>'<button type="button" class="browse-tile" data-browse-value="'+escapeHTML(r.value)+'" aria-pressed="'+String(r.value===active)+'">'+icon(r.icon)+'<span class="browse-name">'+escapeHTML(r.label)+'</span><small>'+r.count+' '+(r.count===1?'item':'items')+'</small></button>').join("");
};
function renderDrafts(){
 for(const kind of ["location","category"]){const b=$("new-"+kind+"-icon");if(b)b.innerHTML=icon(drafts[kind]||suggest($(kind==="location"?"new-storage-location-name":"category-manager-new")?.value))+"<span>"+(drafts[kind]?byId.get(drafts[kind])[1].split(" / ")[0]:"Choose icon (optional)")+"</span>";}
}
window.browseCategoryManagerSelection=()=>{
 const b=$("category-icon-edit");if(!b)return;const name=categoryManagerRows().find(r=>"category:"+r.key===$("category-manager-existing").value)?.name||"";
 b.innerHTML=icon(categoryIcon(name))+"<span>Change icon</span>";
};
function saveIcon(kind,name,id){
 if(id&&!valid(id))return Promise.reject(Error("Unknown icon."));
 return new Promise((resolve,reject)=>{
  const scope=kind==="location"?["storageLocations","items"]:["settings","items"],tx=db.transaction(scope,"readwrite"),store=tx.objectStore(scope[0]);
  const a=kind==="location"?store.getAll():store.get("itemCategories"),b=tx.objectStore("items").getAll();let ready=0,error;
  function apply(){if(++ready!==2)return;try{
   if(kind==="location"){
    const matching=a.result.filter(v=>String(v.name||"").trim()===name);
    if(!matching.length&&!b.result.some(v=>String(v.storage||"").trim()===name))throw Error("This location no longer exists.");
    const record=matching[0]||{id:createId(),name};
    const next={...record,updatedAt:new Date().toISOString()};if(id)next.icon=id;else delete next.icon;store.put(next);
    for(const extra of matching.slice(1)){const next={...extra,updatedAt:new Date().toISOString()};if(id)next.icon=id;else delete next.icon;store.put(next);}
   }else{
    const record=a.result;
    if(!categoryNamesFromRecord(b.result,record).some(v=>key(v)===key(name)))throw Error("This category no longer exists.");
    const list=pairs(record?.icons).filter(v=>v[0]!==key(name));if(id)list.push([key(name),id]);
    // Preserve whether the directory is managed; icons must not hide default categories.
    store.put({...record,id:"itemCategories",value:Array.isArray(record?.value)?record.value:[],icons:list,updatedAt:new Date().toISOString()});
   }
  }catch(e){error=e;tx.abort();}}
  a.onsuccess=apply;b.onsuccess=apply;tx.oncomplete=()=>{window.cloudLocalChanged?.();resolve();};tx.onerror=()=>reject(error||tx.error);tx.onabort=()=>reject(error||tx.error||Error("Unable to save icon."));
 });
}
function renderPicker(){
 const search=$("icon-search").value.trim().toLowerCase(),grid=$("icon-options");
 const matches=catalog.filter(x=>[x[1],x[2],x[0]].join(" ").toLowerCase().includes(search));
 grid.innerHTML=["Rooms","Storage","Food","Household"].map(group=>{const entries=matches.filter(x=>x[2]===group);return entries.length?'<h4>'+group+'</h4><div class="icon-picker-grid">'+entries.map(x=>'<button type="button" class="icon-choice" data-icon-choice="'+x[0]+'" aria-pressed="'+String(selected===x[0])+'">'+icon(x[0])+'<span>'+escapeHTML(x[1].split(" / ")[0])+'</span></button>').join("")+'</div>':"";}).join("")||'<p class="muted">No matching icons.</p>';
 const auto=$("icon-auto");auto.setAttribute("aria-pressed",String(!selected));auto.innerHTML=icon(suggest(target.name))+"<span>Automatic · "+escapeHTML(byId.get(suggest(target.name))[1].split(" / ")[0])+"</span>";
}
function openPicker(kind,name,isDraft=false){
 target={kind,name,isDraft};selected=isDraft?drafts[kind]:kind==="location"?locations.find(x=>String(x.name||"").trim()===name&&valid(x.icon))?.icon||"":categoryIcons.find(x=>x[0]===key(name))?.[1]||"";
 $("icon-picker-title").textContent=name?"Icon for "+name:"Choose an icon";$("icon-search").value="";$("icon-picker-status").textContent="";renderPicker();$("household-icon-dialog").showModal();
}
document.addEventListener("DOMContentLoaded",()=>{
 $("browse-locations").addEventListener("click",()=>{mode="locations";window.renderInventoryBrowse();});
 $("browse-categories").addEventListener("click",()=>{mode="categories";window.renderInventoryBrowse();});
 $("inventory-browse-grid").addEventListener("click",e=>{
  const button=e.target.closest("[data-browse-value]");if(!button)return;
  // One visual browse dimension at a time; leave search, status, meal and sort intact.
  const loc=$("inventory-location-filter"),cat=$("inventory-category-filter");
  if(mode==="locations"){loc.value=button.dataset.browseValue;cat.value="all";}else{cat.value=button.dataset.browseValue;loc.value="all";}
  renderInventory();$("inventory-browse").open=false;$("inventory-browse").querySelector("summary").focus();
 });
 $("new-location-icon").addEventListener("click",()=>openPicker("location",$("new-storage-location-name").value,true));
 $("new-category-icon").addEventListener("click",()=>openPicker("category",$("category-manager-new").value,true));
 $("new-storage-location-name").addEventListener("input",renderDrafts);$("category-manager-new").addEventListener("input",renderDrafts);
 $("category-icon-edit").addEventListener("click",()=>{const row=categoryManagerRows().find(r=>"category:"+r.key===$("category-manager-existing").value);if(row)openPicker("category",row.name);});
 $("storage-location-list").addEventListener("click",e=>{const b=e.target.closest("[data-change-location-icon]");if(b)openPicker("location",b.dataset.changeLocationIcon);});
 $("icon-search").addEventListener("input",renderPicker);
 $("icon-options").addEventListener("click",e=>{const b=e.target.closest("[data-icon-choice]");if(b){selected=b.dataset.iconChoice;for(const el of $("icon-options").querySelectorAll("[data-icon-choice]"))el.setAttribute("aria-pressed",String(el.dataset.iconChoice===selected));$("icon-auto").setAttribute("aria-pressed","false");}});
 $("icon-auto").addEventListener("click",()=>{selected="";renderPicker();$("icon-auto").focus();});
 $("icon-picker-cancel").addEventListener("click",()=>{if(!busy)$("household-icon-dialog").close();});
 $("household-icon-dialog").addEventListener("cancel",e=>{if(busy)e.preventDefault();});
 $("icon-picker-save").addEventListener("click",async()=>{
  if(busy||!target)return;busy=true;$("icon-picker-save").disabled=true;
  try{if(target.isDraft){drafts[target.kind]=selected;renderDrafts();}else{await saveIcon(target.kind,target.name,selected);await refreshApp();if(target.kind==="location")await renderStorageLocations();else window.browseCategoryManagerSelection();}
   $("household-icon-dialog").close();
  }catch(e){$("icon-picker-status").textContent=e.message||"Unable to save.";}finally{busy=false;$("icon-picker-save").disabled=false;}
 });
 renderDrafts();
});
})();

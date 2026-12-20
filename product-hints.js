/* Local, editable product setup hints. No network or AI here. */
(() => {
"use strict";
const $=id=>document.getElementById(id);
const words=v=>String(v||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const rules=[
 // id, pattern, directory aliases, unit, location aliases, recipe use
 ["medicine",/\b(?:advil|tylenol|motrin|ibuprofen|acetaminophen|paracetamol|aspirin|naproxen|aleve|benadryl|claritin|zyrtec|antacid|cough syrup|medicine|medication|pharmacy|pain reliever|cold medicine|melatonin|vitamin supplements?)\b/,["Medicine","Medications","Health & First Aid","Health"],"",["Medicine Cabinet","Bathroom Cabinet","Bathroom"],"medicine"],
 ["cleaner",/\b(?:windex|glass cleaner|all purpose cleaner|disinfectant|bleach|toilet cleaner|surface cleaner|cleaning spray|lysol|clorox)\b/,["Cleaning Supplies"],"bottle",["Cleaning Cabinet","Utility Closet","Laundry Room"],"nonfood"],
 ["dishsoap",/\b(?:dish soap|dishwashing liquid|dawn dish|dawn ultra|dawn platinum|dawn powerwash|palmolive)\b|^dawn$/,["Dishwashing Supplies","Cleaning Supplies","Kitchen Supplies"],"bottle",["Under Sink","Cleaning Cabinet","Kitchen"],"nonfood"],
 ["laundry",/\b(?:laundry detergent|fabric softener|dryer sheets|laundry pods|tide pods|tide detergent)\b/,["Laundry Supplies","Cleaning Supplies"],"",["Laundry Room","Laundry"],"nonfood"],
 ["batteries",/\b(?:batteries|battery|duracell|energizer)\b/,["Batteries","Household Supplies"],"pack",["Utility Closet","Garage","Storage Closet"],"nonfood"],
 ["paper",/\b(?:paper towels|toilet paper|bath tissue)\b/,["Paper Products","Household Supplies"],"roll",["Linen Closet","Utility Closet","Storage Closet"],"nonfood"],
 ["dental",/\b(?:toothpaste|toothbrush|mouthwash|dental floss)\b/,["Dental Care","Personal Care"],"",["Bathroom","Bathroom Cabinet"],"nonfood"],
 ["hair",/\b(?:shampoo|hair conditioner|hair spray|hair gel)\b/,["Hair Care","Personal Care"],"bottle",["Bathroom","Shower"],"nonfood"],
 ["body",/\b(?:body wash|deodorant|hand soap|bar soap|body lotion|body butter|sunscreen|nail polish|razor|shaving cream)\b/,["Personal Care","Toiletries"],"",["Bathroom","Bathroom Cabinet"],"nonfood"],
 ["pet",/\b(?:dog food|cat food|cat litter|pet food|dog treats|cat treats)\b/,["Pet Supplies"],"",["Pet Supplies","Utility Closet"],"nonfood"],
 ["equipment",/\b(?:air fryer|saucepan|sauce pan|frying pan|skillet|baking sheet|baking pan|mixing bowl|stockpot|stock pot|blender|slow cooker|colander|measuring cups|kitchen scale)\b/,["Equipment","Kitchen Supplies"],"unit",["Kitchen","Kitchen Cabinet"],"reusable"],
 ["consumable",/\b(?:disposable (?:pan|baking pan|foil pan)|aluminum foil|aluminium foil|parchment paper|plastic wrap)\b/,["Kitchen Supplies","Household Supplies"],"",["Kitchen","Kitchen Cabinet"],"consumable"],
 ["cereal",/\b(?:special k|cheerios|chex cereal|rice krispies|frosted flakes|raisin bran|cereal|corn flakes|froot loops|fruit loops|cinnamon toast crunch)\b/,["Cereal","Breakfast Foods","Pantry Food"],"box",["Pantry","Cabinet"],"ingredient"],
 ["sauce",/\b(?:pasta sauce|marinara|pizza sauce|tomato sauce|soy sauce|barbecue sauce|hot sauce|ketchup|mustard|mayonnaise|salad dressing)\b/,["Sauces","Condiments","Pantry Food"],"",["Pantry","Cabinet"],"ingredient"],
 ["frozen",/\b(?:frozen (?:peas|corn|vegetables|broccoli|berries|fruit|pizza|meals?|fish|chicken)|ice cream)\b/,["Frozen Foods","Frozen Vegetables"],"",["Freezer"],"ingredient"],
 ["pasta",/\b(?:spaghetti|linguine|fettuccine|angel hair|penne|rigatoni|macaroni|ravioli|tortellini|lasagna|lasagne|dry pasta|pasta)\b/,["Pasta","Pantry Food"],"box",["Pantry","Cabinet"],"ingredient"],
 ["creamcheese",/\b(?:cream cheese|sour cream|yogurt|yoghurt)\b/,["Dairy","Cheese"],"tub",["Refrigerator","Fridge"],"ingredient"],
 ["cheese",/\b(?:cheese|mozzarella|parmesan|cheddar|feta)\b/,["Cheese","Dairy"],"",["Refrigerator","Fridge"],"ingredient"],
 ["dairy",/\b(?:milk|buttermilk|heavy cream|half and half|butter)\b/,["Dairy"],"",["Refrigerator","Fridge"],"ingredient"],
 ["eggs",/\beggs?\b/,["Eggs","Dairy"],"carton",["Refrigerator","Fridge"],"ingredient"],
 ["fruit",/\b(?:bananas?|apples?|oranges?|grapes?|peaches?|strawberries|blueberries|lemons?|limes?|pears?|avocados?)\b/,["Fruit","Produce"],"",[],"ingredient"],
 ["vegetables",/\b(?:carrots?|celery|broccoli|spinach|lettuce|onions?|potatoes|tomatoes|cucumbers?|peppers?|peas|vegetables)\b/,["Vegetables","Produce"],"",[],"ingredient"],
 ["bread",/\b(?:bread|bagels?|english muffins?|buns|rolls|tortillas)\b/,["Bread","Bakery"],"",[],"ingredient"],
 ["seafood",/\b(?:salmon|tuna|cod|tilapia|shrimp|fish|crab|seafood)\b/,["Fish","Seafood"],"",[],"ingredient"],
 ["meat",/\b(?:chicken|turkey|ground beef|beef|pork|steak|sausage|bacon|ham)\b/,["Meat","Meat & Poultry","Deli"],"",[],"ingredient"],
 ["canned",/\b(?:canned|tinned)\b/,["Canned Goods","Pantry Food"],"can",["Pantry","Cabinet"],"ingredient"],
 ["oil",/\b(?:olive oil|vegetable oil|canola oil|vinegar|avocado oil)\b/,["Cooking Oils & Vinegars","Condiments"],"bottle",["Pantry","Cabinet"],"ingredient"],
 ["baking",/\b(?:bread flour|all purpose flour|flour|baking powder|baking soda|yeast|granulated sugar|brown sugar|vanilla extract)\b/,["Baking","Pantry Food"],"",["Pantry","Cabinet"],"ingredient"],
 ["spices",/\b(?:kosher salt|sea salt|salt|black pepper|italian seasoning|paprika|cinnamon|red pepper flakes|garlic powder|onion powder|seasoning)\b/,["Seasonings & Spices","Seasoning","Spices"],"",["Spice Cabinet","Pantry","Cabinet"],"ingredient"],
 ["grains",/\b(?:rice|quinoa|oats|oatmeal|barley|couscous)\b/,["Grains & Rice","Grains","Pantry Food"],"",["Pantry","Cabinet"],"ingredient"],
 ["beans",/\b(?:beans|lentils|chickpeas)\b/,["Beans & Lentils","Pantry Food"],"",["Pantry","Cabinet"],"ingredient"],
 ["snacks",/\b(?:potato chips|tortilla chips|crackers|pretzels|popcorn|trail mix)\b/,["Snacks"],"",["Pantry","Cabinet"],"ingredient"],
 ["drinks",/\b(?:coca cola|coke|pepsi|soda|seltzer|sparkling water|juice|lemonade|beverage)\b/,["Beverages","Drinks"],"",[],"ingredient"],
 ["coffee",/\b(?:coffee|tea bags|tea leaves)\b/,["Coffee & Tea","Beverages"],"",["Pantry","Cabinet"],"ingredient"],
 ["soup",/\b(?:soup|broth|stock cubes)\b/,["Soups & Broths","Pantry Food"],"",["Pantry","Cabinet"],"ingredient"]
];
function ruleFor(item,product=null){
 const name=words(item?.name),generic=words(product?.generic),source=product?.sourceType;
 if(!name)return null;
 if(/\b(?:apple watch|iphone|ipad|car charger|phone charger|toy|air freshener)\b/.test(name))return null;
 // Nonfood catalog results must never be classified as food just from a flavor name.
 const text=[name,generic].filter(Boolean).join(" ");
 const nonFood=rules.find(r=>["medicine","nonfood"].includes(r[5])&&r[1].test(text));
 const found=nonFood||rules.find(r=>r[0]==="consumable"&&r[1].test(text))||rules.find(r=>["frozen","canned","sauce","baking","soup"].includes(r[0])&&r[1].test(text))||rules.find(r=>r[1].test(text));
 if(source==="beauty"||source==="petfood"){
  if(found&&["medicine","nonfood"].includes(found[5]))return found;
  return source==="beauty"?["beauty",null,["Personal Care","Toiletries"],"",["Bathroom"],"nonfood"]:["pet",null,["Pet Supplies"],"",["Pet Supplies"],"nonfood"];
 }
 if(found&&found[5]==="ingredient"&&source==="product")return null;
 return found||null;
}
function lookup(values,aliases){for(const a of aliases||[]){const found=values.find(v=>words(v)===words(a));if(found)return found;}return "";}
function consensus(items,read,allowed,min=2){
 const vals=items.map(read).filter(Boolean),valid=vals.map(v=>lookup(allowed,[v]));
 return valid.length>=min&&valid.every(v=>v&&v===valid[0])?valid[0]:"";
}
function hints(item,product,items,categories,units,locations,baseUnit=""){
 const r=ruleFor(item,product);
 if(!r)return {category:"",unit:lookup(units,[baseUnit]),storage:"",usage:"",learned:false};
 const peers=items.filter(x=>words(x.name)!==words(item.name)&&ruleFor(x)?.[0]===r[0]);
 const category=consensus(peers,x=>x.category,categories.filter(c=>!["other","uncategorized"].includes(words(c)))),unit=consensus(peers,x=>x.quantityTracking?.unit,units),storage=consensus(peers,x=>x.storage,locations);
 // An explicit package takes priority over patterns in other products.
 const explicit=words(item.name).match(/^(?:\d+ )?(bag|bar|bottle|box|bunch|can|carton|container|jar|loaf|pack|roll|stick|tube|tub)s? of\b/)?.[1]||words(product?.size).match(/^1 (bag|bar|bottle|box|bunch|can|carton|container|jar|loaf|pack|roll|stick|tube|tub)$/)?.[1]||words(item.name).match(/\b(can|bottle|box|carton|jar|bag|pack)$/)?.[1];
 const fallbackUnit=r[0]==="pasta"&&/\b(?:fresh|cooked|refrigerated|frozen)\b/.test(words(item.name))?"":r[0]==="sauce"&&/\b(?:soy sauce|hot sauce|barbecue sauce)\b/.test(words(item.name))?"bottle":r[3];
 const medicineUnit=r[0]==="medicine"&&/\b(?:advil|tylenol|motrin|ibuprofen|acetaminophen|aspirin|aleve)\b/.test(words(item.name))?"bottle":"";
 return {category:category||lookup(categories,r[2]),unit:lookup(units,[explicit])||unit||lookup(units,[baseUnit,fallbackUnit,medicineUnit].filter(Boolean)),storage:storage||lookup(locations,r[4]),usage:r[5],learned:!!(category||unit||storage)};
}
function blocked(item){
 if(!item)return false;
 if(["medicine","nonfood","reusable"].includes(item.usageType))return true;
 if(ruleFor(item)?.[5]==="medicine")return true;
 if(item.usageType==="ingredient"||item.usageType==="consumable")return false;
 return ["nonfood","reusable"].includes(ruleFor(item)?.[5])||/^(medicine|medications|health and first aid|health first aid|cleaning supplies|dishwashing supplies|laundry supplies|personal care|hair care|dental care|pet supplies|batteries|paper products|tools|office supplies|baby supplies)$/.test(words(item.category));
}
let productInfo=null,touched=new Set(),auto={};
const fields={category:"add-item-category",storage:"add-item-storage",usage:"add-usage-type"};
function reset(){productInfo=null;touched.clear();auto={};const notice=$("product-hint-status");if(notice)notice.textContent="";}
function apply(product=null){
 const input=$("item-name");if(!input)return;
 const name=input.value.trim();
 if(product&&name)productInfo={name,product};
 if(productInfo&&productInfo.name!==name)productInfo=null;
 const existing=appItems.find(x=>words(x.name)===words(name));
 const locations=Array.from($("add-item-storage").options||[]).map(o=>o.value).filter(Boolean);
 const source=productInfo?.product;
 const base=allowedQuantitySuggestion({name,category:touched.has("category")?$(fields.category).value:""},source);
 const h=existing||!name?{category:"",storage:"",usage:"",unit:""}:hints({name},source,appItems,categoryDirectory(),activeQuantityUnits.map(u=>u.singular),locations,base);
 for(const [kind,id] of Object.entries(fields)){
  const el=$(id);if(touched.has(kind)||kind==="storage"&&$("add-new-storage").value.trim())continue;
  if(el.value&&el.value!==auto[kind])continue; // pre-existing draft value
  el.value=h[kind]||"";auto[kind]=el.value;
  if(kind==="category")populateCategoryPicker("add",true);
 }
 const unit=$("add-unit");
 if(unit.dataset.userEdited!=="true"){
  const v=existing?existing.quantityTracking?.unit||"":h.unit;
  unitPickerValue("add",v,!existing&&!!v);
 }
 $("product-hint-status").textContent=existing?"Existing item found. Saved assignments stay unchanged unless you edit them.":name?(Object.values(fields).some(id=>$(id).value)||h.unit?"Suggestions filled in — review or change them before saving.":"No confident match. Choose the fields you want."):"";
 if(!existing&&h.usage&&!touched.has("usage"))$("product-hint-status").textContent+=" Suggested type: "+({"ingredient":"food","medicine":"medicine / health product","nonfood":"non-food","reusable":"reusable equipment","consumable":"consumable supply"}[h.usage]||"review")+".";
 if(typeof refreshMealEditor==="function")refreshMealEditor("add");
}
function fillMissing(){
 const item=appItems.find(x=>x.id===$("edit-item-id").value);if(!item)return;
 const name=$("edit-item-name").value.trim(),loc=$("edit-item-storage"),cat=$("edit-item-category"),usage=$("edit-usage-type"),unit=$("edit-unit");
 const h=hints({name},null,appItems,categoryDirectory(),activeQuantityUnits.map(u=>u.singular),Array.from(loc.options).map(o=>o.value).filter(Boolean),allowedQuantitySuggestion({name,category:cat.value}));
 const applied=[];
 if(!cat.value||words(cat.value)==="uncategorized"){if(h.category&&(!item.category||words(item.category)==="uncategorized")&&$("edit-category-picker").value!=="__new__"){cat.value=h.category;populateCategoryPicker("edit",true);applied.push("category");}}
 if(!loc.value&&!item.storage&&!$("edit-new-storage").value.trim()&&h.storage){loc.value=h.storage;applied.push("location");}
 if(!unit.value&&!item.quantityTracking?.unit&&$("edit-count").value===""&&h.unit&&$("edit-unit-picker").value!=="__custom__"){unitPickerValue("edit",h.unit,true);applied.push("unit");}
 if(!usage.value&&!item.usageType&&h.usage){usage.value=h.usage;applied.push("item type");}
 if(typeof refreshMealEditor==="function")refreshMealEditor("edit");
 $("edit-product-hint-status").textContent=applied.length?"Suggested "+applied.join(", ")+". Review, then Save.":"No missing details could be confidently suggested. Counted items keep their units.";
}
window.productHints={ruleFor,hints,blocked,reset,apply,fillMissing,isAuto:kind=>!touched.has(kind)&&!!auto[kind]};
document.addEventListener("DOMContentLoaded",()=>{
 $("edit-suggest-details").addEventListener("click",fillMissing);
 const mark=(kind,id)=>$(id).addEventListener("change",()=>{touched.add(kind);apply();});
 mark("category","add-category-picker");mark("storage","add-item-storage");mark("usage","add-usage-type");
 $("add-item-category").addEventListener("input",()=>{touched.add("category");apply();});
 $("add-new-storage").addEventListener("input",()=>{touched.add("storage");apply();});
 $("item-name").addEventListener("input",()=>apply());
});
})();

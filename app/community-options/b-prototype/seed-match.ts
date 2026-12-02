export function matchesSeed(value:unknown,seed:unknown) {
 const canonical=(input:unknown)=>JSON.stringify(input,(_field,item)=>
  item&&typeof item==='object'&&!Array.isArray(item)
   ? Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]]))
   : item,
 );
 return canonical(value)===canonical(seed);
}

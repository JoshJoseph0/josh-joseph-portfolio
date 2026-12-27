'use strict';
(()=>{
 const oldIds=new Set(["push", "send", "light", "reaction", "counter", "segments", "hello", "password", "search", "mood", "checklist", "brief", "colour", "type", "timer", "ideas", "undo", "order", "accordion", "beat", "volume", "sunrise", "appearance", "notification", "connection", "breathe", "spring", "dock", "stack", "island", "forecast", "week", "spotlight", "palette", "gradient", "type-weight", "split", "photo-frame", "decision", "orbit"]);
 const oldHash=()=>{
  let id;
  try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
  if(!id||document.getElementById(id))return;
  // The former all-experiment homepage has split into selected work and a complete archive.
  // Generated cards retain their original IDs there.
  const isArchive=/^(study-|crft-\d+$|al-\d+$)/.test(id)||['camera-mirror','little-interactions','new-experiments'].includes(id);
  if(isArchive||oldIds.has(id))location.replace(new URL('playground/'+location.hash,location.href).href);
 };
 addEventListener('DOMContentLoaded',oldHash,{once:true});
 addEventListener('hashchange',oldHash);
})();

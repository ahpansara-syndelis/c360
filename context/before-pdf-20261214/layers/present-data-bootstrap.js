/* Local mock data only. Omit this bootstrap and workbook when integrating with real production data. */
(() => {
 'use strict';
 // Standalone reference files open directly into the demo account without requiring a typed URL.
 // Explicit query/hash choices are preserved; remove this launcher with the mock bootstrap in a real host.
 if(/\/present-(dev|prod)\.html$/.test(location.pathname)&&!location.search&&!location.hash){
  const start=new URL(location.href);start.search='?quick';start.hash='#a/P-002';
  try{history.replaceState(null,'',start.href);}catch(e){location.replace(start.href);}
 }
 const encoded='__WORKBOOK_BASE64__';
 const original=window.fetch.bind(window); let bytes=null;
 window.fetch=function(input,init){
  let u; try{u=new URL(typeof input==='string'?input:input.url,document.baseURI);}catch(e){return original(input,init);}
  const method=String((init&&init.method)||(input&&input.method)||'GET').toUpperCase();
  if(method==='GET'&&u.pathname.endsWith('/c360-registers.xlsx')&&(u.protocol==='file:'||u.origin===location.origin)){
   if(init&&init.signal&&init.signal.aborted)return Promise.reject(new DOMException('Aborted','AbortError'));
   if(!bytes){const raw=atob(encoded);bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);}
   return Promise.resolve(new Response(bytes,{status:200,headers:{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}}));
  }
  return original(input,init);
 };
 window.__presentEmbeddedWorkbook=true;
})();
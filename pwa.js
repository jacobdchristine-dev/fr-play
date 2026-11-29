// Fallen Runes PWA shim: local-only saves, first-run seed, persistent storage, save transfer, service worker.
(function(){
  var of=window.fetch;window.fetch=function(u,o){var s=typeof u==='string'?u:(u&&u.url)||'';
    if(/_api\//.test(s))return Promise.reject(new Error('offline build: no backend'));return of.apply(this,arguments);};
  var KEYS=['fallenrunes.save','fallenrunes.autosave','fallenrunes.options.v1'];
  try{var seed=window.WB_SEED||{};var empty=!Object.keys(localStorage).some(function(k){return /^fallenrunes\.(save|autosave)$/.test(k);});
    if(empty&&!localStorage.getItem('fallenrunes.pwa.seeded')){for(var k in seed)localStorage.setItem(k,seed[k]);localStorage.setItem('fallenrunes.pwa.seeded','1');}}catch(e){}
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}
  if('serviceWorker' in navigator)addEventListener('load',function(){setTimeout(function(){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){r.update();});},12000);});
  function code(){var o={};KEYS.forEach(function(k){var v=localStorage.getItem(k);if(v!==null)o[k]=v;});return 'FR1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o))));}
  function load(c){c=(c||'').trim().replace(/^FR1\./,'');var o=JSON.parse(decodeURIComponent(escape(atob(c))));
    if(!o['fallenrunes.save']&&!o['fallenrunes.autosave'])throw new Error('no save in code');for(var k in o)if(KEYS.indexOf(k)>=0)localStorage.setItem(k,o[k]);}
  window.WBTransfer={code:code,load:load};

})();

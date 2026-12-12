// Fallen Runes PWA shim: local-only saves, first-run seed, persistent storage, save transfer, service worker.
(function(){
  var of=window.fetch;window.fetch=function(u,o){var s=typeof u==='string'?u:(u&&u.url)||'';
    if(/_api\//.test(s))return Promise.reject(new Error('offline build: no backend'));return of.apply(this,arguments);};
  var KEYS=['fallenrunes.save','fallenrunes.autosave','fallenrunes.options.v1'];
  try{var seed=window.WB_SEED||{};var empty=!Object.keys(localStorage).some(function(k){return /^fallenrunes\.(save|autosave)$/.test(k);});
    if(empty&&!localStorage.getItem('fallenrunes.pwa.seeded')){for(var k in seed)localStorage.setItem(k,seed[k]);localStorage.setItem('fallenrunes.pwa.seeded','1');}}catch(e){}
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}
  /* s1785: register right away (was 12s after load, so on iPhone an update rarely got installed before the app was closed) and
     ask the worker to warm the hd art in the background. */
  if('serviceWorker' in navigator){var sw=navigator.serviceWorker;
    sw.register('sw.js',{updateViaCache:'none'}).then(function(r){r.update().catch(function(){});}).catch(function(){});
    sw.ready.then(function(r){var w=function(){if(r.active)r.active.postMessage('fr-warm');};addEventListener('load',function(){setTimeout(w,4000);});document.addEventListener('visibilitychange',function(){if(!document.hidden)w();});sw.addEventListener('controllerchange',function(){setTimeout(w,1000);});});}
  /* s1785: a game chunk that fails to load must never fall through to the base Wildbound title. Online: drop this game's
     caches and the worker, reload once from the network. Offline: say so on screen. */
  var bad=0;addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='SCRIPT'&&/\/wb\.[^\/]*\.min\.js/.test(t.src||''))bad++;},true);
  addEventListener('DOMContentLoaded',function(e){if(!bad||!window.WB_CHUNKS)return;e.stopImmediatePropagation();
    var k='fr.pwa.repair';if(navigator.onLine&&!sessionStorage.getItem(k)){sessionStorage.setItem(k,'1');
      var p=[];try{p.push(caches.keys().then(function(ks){return Promise.all(ks.filter(function(x){return /^fr-/.test(x);}).map(function(x){return caches.delete(x);}));}));}catch(_){}
      try{p.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.filter(function(r){return /\/fr-play\//.test(r.scope);}).map(function(r){return r.unregister();}));}));}catch(_){}
      Promise.all(p).catch(function(){}).then(function(){location.replace(location.pathname+'?r='+Date.now());});return;}
    var d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;color:#fff;font:16px -apple-system,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px';
    d.textContent='Fallen Runes could not finish loading its offline copy. Open it once with an internet connection and leave it on the title screen for a minute, then it will work offline.';document.body.appendChild(d);},true);
  addEventListener('load',function(e){if(bad)e.stopImmediatePropagation();},true);
  addEventListener('load',function(){if(!bad)setTimeout(function(){try{sessionStorage.removeItem('fr.pwa.repair');}catch(_){}},5000);});
  function code(){var o={};KEYS.forEach(function(k){var v=localStorage.getItem(k);if(v!==null)o[k]=v;});return 'FR1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o))));}
  function load(c){c=(c||'').trim().replace(/^FR1\./,'');var o=JSON.parse(decodeURIComponent(escape(atob(c))));
    if(!o['fallenrunes.save']&&!o['fallenrunes.autosave'])throw new Error('no save in code');for(var k in o)if(KEYS.indexOf(k)>=0)localStorage.setItem(k,o[k]);}
  window.WBTransfer={code:code,load:load};

})();

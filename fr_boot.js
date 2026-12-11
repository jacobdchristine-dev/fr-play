// s1446 boot: title art first, every other hd/ image queued until the title is on screen, then streamed in priority order.
// s1581: the menu waits at most 2.5s after release (8s hard cap); waiting for every priority-0 image froze phones on slow networks for up to 30s.
// s1501: FR_BOOT_READY resolves once the HD title and every priority-0 image (world tiles, NPCs, hero) are loaded; the title menu waits on it so no input reaches a half-loaded (pixel) game.
(function(){
 var T=window.FR_TITLE_IMG=new Image();T.fetchPriority='high';
 var D=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'),q=[],open=false,act=0,MAX=8,p0=0,titleOk=false,ready=false,res;
 window.FR_BOOT_READY=new Promise(function(r){res=r;});
 function check(){if(!ready&&titleOk&&open&&p0===0){ready=true;res();}}
 function pri(u){return /hd\/(npc|world|hero|tb)\//.test(u)||/hero_walk|back\/player/.test(u)?0:/hd\/fx\//.test(u)?3:/hd\/(fr\/)?back\//.test(u)?2:1;}
 function pump(){q.sort(function(a,b){return a.p-b.p});while(act<MAX&&q.length){var j=q.shift();act++;var done=(function(p){return function(){act--;if(p===0)p0--;pump();check();};})(j.p);
  j.i.addEventListener('load',done,{once:true});j.i.addEventListener('error',done,{once:true});D.set.call(j.i,j.u);}}
 Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:D.enumerable,get:D.get,set:function(u){
  if(open&&!q.length&&act<MAX||this===T||!/(^|\/)hd\//.test(String(u)))return D.set.call(this,u);var p=pri(String(u));if(p===0)p0++;q.push({i:this,u:u,p:p});if(open)pump();}});
 // s1744: the Pana grid keeps the trick iframe hidden until its window 'load' event, and an image started before load holds that event.
 // Streaming hundreds of hd/ images first kept load (and the game) hidden on a phone's first open; a reload was all 304s, so it worked.
 // So hd/ streaming only starts once the page has loaded.
 function release(){if(open)return;if(document.readyState!=='complete'){if(!release.w){release.w=1;addEventListener('load',function(){setTimeout(release,0);},{once:true});}return;}open=true;pump();check();setTimeout(fin,2500);}
 function fin(){if(!ready){ready=true;res();}}
 window.FR_BOOT_RELEASE=release;
 function tdone(){titleOk=true;setTimeout(release,300);check();}
 T.addEventListener('load',tdone,{once:true});T.addEventListener('error',tdone,{once:true});
 // s1734: the title art is now inline in index.html (CSS background of #screen), so no splash fetch competes with the game chunks.
 var cv=document.getElementById('screen');
 T.src='hd/title_hd.jpg?v=s1444';
 setTimeout(release,15000);
 setTimeout(fin,8000);
 // s1717 title speed: the title MENU is usable before the game scripts arrive. A DOM menu sits over the title art (same box as fr_core's title menu); the pick is held in FR_PRE_PICK and fr_core's titleScreen takes it once the game is in. A progress bar shows if the player picks before the chunks finish.
 (function(){var wrap=document.getElementById('wrap');if(!wrap||!cv)return;
  function has(k){try{var v=JSON.parse(localStorage.getItem(k)||'null');return !!(v&&v.game==='main');}catch(e){return false;}}
  var items=(has('fallenrunes.save')||has('fallenrunes.autosave'))?['CONTINUE','NEW GAME','OPTION']:['NEW GAME','OPTION'],sel=0,picked=null,dead=false;
  window.FR_SHELL_ITEMS=items;
  var st=document.createElement('style');st.textContent='#frShell{position:absolute;z-index:5;pointer-events:none;font:bold 1px monospace}#frShell .bx{position:absolute;background:#fff;border:solid #202020;box-sizing:border-box;color:#202020}#frShell .r{position:absolute;white-space:nowrap}#frShell .pb{position:absolute;background:#000a;color:#fff;box-sizing:border-box}#frShell .pb i{position:absolute;left:0;top:0;bottom:0;background:#ffb030}';
  document.head.appendChild(st);var o=document.createElement('div');o.id='frShell';wrap.appendChild(o);if(getComputedStyle(wrap).position==='static')wrap.style.position='relative';
  function nch(){return document.querySelectorAll('script[src*="wb."][src*=".min.js"]').length||1;}
  function draw(){if(dead)return;var u=cv.offsetWidth/160;o.style.left=cv.offsetLeft+'px';o.style.top=cv.offsetTop+'px';o.style.width=cv.offsetWidth+'px';o.style.height=cv.offsetHeight+'px';o.style.fontSize=(7*u)+'px';
   var h='',n=items.length;
   if(!picked){h+='<div class="bx" style="left:'+4*u+'px;top:'+(136-n*11)*u+'px;width:'+92*u+'px;height:'+(n*11+8)*u+'px;border-width:'+u+'px">';
    for(var i=0;i<n;i++)h+='<div class="r" style="left:'+3*u+'px;top:'+(3+i*11)*u+'px;line-height:'+11*u+'px">'+(i===sel?'▶':'&nbsp;')+' '+items[i]+'</div>';h+='</div>';}
   else{var c=Math.min(window.FR_CH||0,nch()),f=c/nch();h+='<div class="pb" style="left:'+20*u+'px;top:'+118*u+'px;width:'+120*u+'px;height:'+14*u+'px;border:'+u+'px solid #fff"><i style="width:'+(f*100)+'%"></i><span style="position:absolute;left:0;right:0;text-align:center;line-height:'+12*u+'px;font-size:'+6*u+'px">LOADING '+Math.round(f*100)+'%</span></div>';}
   o.innerHTML=h;}
  function key(k){if(dead||picked)return;if(k==='up')sel=(sel+items.length-1)%items.length;else if(k==='down')sel=(sel+1)%items.length;else if(k==='A'||k==='START'){picked=items[sel];window.FR_PRE_PICK=picked;}draw();}
  var KM={ArrowUp:'up',ArrowDown:'down',w:'up',s:'down',z:'A',Enter:'START',x:'A',' ':'A'};
  function kd(e){var k=KM[e.key];if(k&&!e.repeat)key(k);}addEventListener('keydown',kd);
  var pad=document.getElementById('dpad'),bA=document.getElementById('btnA'),bS=document.getElementById('btnStart');
  function pd(e){var r=pad.getBoundingClientRect(),dy=e.clientY-(r.top+r.height/2),dx=e.clientX-(r.left+r.width/2);if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>r.height*0.12)key(dy<0?'up':'down');}
  function pa(){key('A');}function ps(){key('START');}
  if(pad)pad.addEventListener('pointerdown',pd);if(bA)bA.addEventListener('pointerdown',pa);if(bS)bS.addEventListener('pointerdown',ps);
  addEventListener('resize',draw);var iv=setInterval(draw,250);
  window.FR_SHELL_DONE=function(){if(dead)return;dead=true;clearInterval(iv);removeEventListener('keydown',kd);if(pad)pad.removeEventListener('pointerdown',pd);if(bA)bA.removeEventListener('pointerdown',pa);if(bS)bS.removeEventListener('pointerdown',ps);o.remove();};
  draw();window.__MENU=performance.now();
 })();
})();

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
 function release(){if(open)return;open=true;pump();check();setTimeout(fin,2500);}
 function fin(){if(!ready){ready=true;res();}}
 window.FR_BOOT_RELEASE=release;
 function tdone(){titleOk=true;setTimeout(release,300);check();}
 T.addEventListener('load',tdone,{once:true});T.addEventListener('error',tdone,{once:true});
 // s1716 title-speed: paint a small copy of the title art (same cover crop as fr_core drawTitle) onto the canvas the moment it lands, while the game bundle downloads; the game loop draws over it once running.
 var SP=new Image(),cv=document.getElementById('screen');
 SP.addEventListener('load',function(){if(!cv||typeof ctx!=='undefined')return;cv.width=640;cv.height=576;var g=cv.getContext('2d');g.imageSmoothingEnabled=true;g.drawImage(SP,0,0,640,576);},{once:true});D.set.call(SP,'hd/title_splash.jpg?v=s1716');
 T.src='hd/title_hd.jpg?v=s1444';
 setTimeout(release,15000);
 setTimeout(fin,8000);
})();

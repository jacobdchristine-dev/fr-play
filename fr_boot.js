// s1446 boot: title art first, every other hd/ image queued until the title is on screen, then streamed in priority order.
(function(){
 var T=window.FR_TITLE_IMG=new Image();T.fetchPriority='high';T.src='hd/title_hd.jpg?v=s1444';
 var D=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'),q=[],open=false,act=0,MAX=8;
 function pri(u){return /hd\/(npc|world|hero|tb)\//.test(u)||/hero_walk|back\/player/.test(u)?0:/hd\/fx\//.test(u)?3:/hd\/(fr\/)?back\//.test(u)?2:1;}
 function pump(){q.sort(function(a,b){return a.p-b.p});while(act<MAX&&q.length){var j=q.shift();act++;var done=function(){act--;pump()};
  j.i.addEventListener('load',done,{once:true});j.i.addEventListener('error',done,{once:true});D.set.call(j.i,j.u);}}
 Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:D.enumerable,get:D.get,set:function(u){
  if(open&&!q.length&&act<MAX||this===T||!/(^|\/)hd\//.test(String(u)))return D.set.call(this,u);q.push({i:this,u:u,p:pri(String(u))});if(open)pump();}});
 function release(){if(open)return;open=true;pump();}
 window.FR_BOOT_RELEASE=release;
  setTimeout(release,15000);
})();

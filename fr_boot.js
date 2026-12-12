// s1446 boot: title art first, every other hd/ image queued until the title is on screen, then streamed in priority order.
// s1581: the menu waits at most 2.5s after release (8s hard cap); waiting for every priority-0 image froze phones on slow networks for up to 30s.
// s1501: FR_BOOT_READY resolves once the HD title and every priority-0 image (world tiles, NPCs, hero) are loaded; the title menu waits on it so no input reaches a half-loaded (pixel) game.
// urgent_1211 (Jake: the title "pops up one way until it fully loads"): this file is the ONE title painter. It draws the final title (art, runes, menu box, bitmap font)
// on the game canvas from the first frame; game.js keeps that canvas and fr_core's drawTitle calls FR_PAINT_TITLE, so there is no placeholder look and no swap.
// The save list comes from the server (FR_SAVES_P, read by store.js too) before the menu is drawn, so CONTINUE shows on a device whose storage iOS wiped.
const FONT_SRC={
'A':'.###. #...# #...# ##### #...# #...# #...# .....','B':'####. #...# #...# ####. #...# #...# ####. .....',
'C':'.###. #...# #.... #.... #.... #...# .###. .....','D':'####. #...# #...# #...# #...# #...# ####. .....',
'E':'##### #.... #.... ####. #.... #.... ##### .....','F':'##### #.... #.... ####. #.... #.... #.... .....',
'G':'.###. #...# #.... #.### #...# #...# .###. .....','H':'#...# #...# #...# ##### #...# #...# #...# .....',
'I':'.###. ..#.. ..#.. ..#.. ..#.. ..#.. .###. .....','J':'..### ...#. ...#. ...#. ...#. #..#. .##.. .....',
'K':'#...# #..#. #.#.. ##... #.#.. #..#. #...# .....','L':'#.... #.... #.... #.... #.... #.... ##### .....',
'M':'#...# ##.## #.#.# #.#.# #...# #...# #...# .....','N':'#...# ##..# #.#.# #..## #...# #...# #...# .....',
'O':'.###. #...# #...# #...# #...# #...# .###. .....','P':'####. #...# #...# ####. #.... #.... #.... .....',
'Q':'.###. #...# #...# #...# #.#.# #..#. .##.# .....','R':'####. #...# #...# ####. #.#.. #..#. #...# .....',
'S':'.###. #...# #.... .###. ....# #...# .###. .....','T':'##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#.. .....',
'U':'#...# #...# #...# #...# #...# #...# .###. .....','V':'#...# #...# #...# #...# #...# .#.#. ..#.. .....',
'W':'#...# #...# #...# #.#.# #.#.# ##.## #...# .....','X':'#...# #...# .#.#. ..#.. .#.#. #...# #...# .....',
'Y':'#...# #...# .#.#. ..#.. ..#.. ..#.. ..#.. .....','Z':'##### ....# ...#. ..#.. .#... #.... ##### .....',
'a':'..... ..... .###. ....# .#### #...# .#### .....','b':'#.... #.... ####. #...# #...# #...# ####. .....',
'c':'..... ..... .###. #.... #.... #...# .###. .....','d':'....# ....# .#### #...# #...# #...# .#### .....',
'e':'..... ..... .###. #...# ##### #.... .###. .....','f':'..##. .#... ####. .#... .#... .#... .#... .....',
'g':'..... ..... .#### #...# #...# .#### ....# .###.','h':'#.... #.... ####. #...# #...# #...# #...# .....',
'i':'..#.. ..... .##.. ..#.. ..#.. ..#.. .###. .....','j':'...#. ..... ..##. ...#. ...#. ...#. #..#. .##..',
'k':'#.... #.... #..#. #.#.. ##... #.#.. #..#. .....','l':'.##.. ..#.. ..#.. ..#.. ..#.. ..#.. .###. .....',
'm':'..... ..... ##.#. #.#.# #.#.# #.#.# #...# .....','n':'..... ..... ####. #...# #...# #...# #...# .....',
'o':'..... ..... .###. #...# #...# #...# .###. .....','p':'..... ..... ####. #...# #...# ####. #.... #....',
'q':'..... ..... .#### #...# #...# .#### ....# ....#','r':'..... ..... #.##. ##..# #.... #.... #.... .....',
's':'..... ..... .#### #.... .###. ....# ####. .....','t':'.#... .#... ####. .#... .#... .#..# ..##. .....',
'u':'..... ..... #...# #...# #...# #..## .##.# .....','v':'..... ..... #...# #...# #...# .#.#. ..#.. .....',
'w':'..... ..... #...# #...# #.#.# #.#.# .#.#. .....','x':'..... ..... #...# .#.#. ..#.. .#.#. #...# .....',
'y':'..... ..... #...# #...# #...# .#### ....# .###.','z':'..... ..... ##### ...#. ..#.. .#... ##### .....',
'0':'.###. #...# #..## #.#.# ##..# #...# .###. .....','1':'..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###. .....',
'2':'.###. #...# ....# ...#. ..#.. .#... ##### .....','3':'##### ...#. ..#.. ...#. ....# #...# .###. .....',
'4':'...#. ..##. .#.#. #..#. ##### ...#. ...#. .....','5':'##### #.... ####. ....# ....# #...# .###. .....',
'6':'..##. .#... #.... ####. #...# #...# .###. .....','7':'##### ....# ...#. ..#.. .#... .#... .#... .....',
'8':'.###. #...# #...# .###. #...# #...# .###. .....','9':'.###. #...# #...# .#### ....# ...#. .##.. .....',
'.':'..... ..... ..... ..... ..... .##.. .##.. .....',',':'..... ..... ..... ..... ..... .##.. ..#.. .#...',
'!':'..#.. ..#.. ..#.. ..#.. ..#.. ..... ..#.. .....','?':'.###. #...# ....# ...#. ..#.. ..... ..#.. .....',
"'":'..#.. ..#.. .#... ..... ..... ..... ..... .....',':':'..... .##.. .##.. ..... .##.. .##.. ..... .....',
'-':'..... ..... ..... .###. ..... ..... ..... .....','/':'....# ....# ...#. ..#.. .#... #.... #.... .....',
'(':'...#. ..#.. .#... .#... .#... ..#.. ...#. .....',')':'.#... ..#.. ...#. ...#. ...#. ..#.. .#... .....',
'+':'..... ..#.. ..#.. ##### ..#.. ..#.. ..... .....','$':'..#.. .#### #.#.. .###. ..#.# ####. ..#.. .....',
 '%':'##..# ##.#. ...#. ..#.. .#... .#.## #..## .....',
'>':'#.... ##... ###.. ####. ###.. ##... #.... .....','~':'..... ##### .###. ..#.. ..... ..... ..... .....','^':'..... ..#.. .###. ##### ..... ..... ..... .....',
'&':'.##.. #..#. #.#.. .#... #.#.# #..#. .##.# .....','"':'.#.#. .#.#. ..... ..... ..... ..... ..... .....',
'=':'..... ..... ##### ..... ##### ..... ..... .....','#':'.#.#. ##### .#.#. .#.#. ##### .#.#. ..... .....',
'_':'..... ..... ..... ..... ..... ..... ##### .....','*':'..... .#.#. ##### ##### .###. ..#.. ..... .....',
'<':'....# ...## ..### .#### ..### ...## ....# .....',
};
const FONT={};for(const ch in FONT_SRC){FONT[ch]=FONT_SRC[ch].split(' ');}
const fontCache={};
function glyphCanvas(ch,color){const key=ch+color;if(fontCache[key])return fontCache[key];const g=FONT[ch];if(!g)return null;
 const c=document.createElement('canvas');c.width=5;c.height=8;const x=c.getContext('2d');x.fillStyle=color;
 g.forEach((row,y)=>{for(let i=0;i<5;i++)if(row[i]==='#')x.fillRect(i,y,1,1);});fontCache[key]=c;return c;}
function drawText(ctx,s,x,y,color){if(window.WB_hudOff)return;color=color||'#181010';s=String(s);for(let i=0;i<s.length;i++){const g=glyphCanvas(s[i],color);if(g)ctx.drawImage(g,x+i*6,y);}}
function textW(s){return String(s).length*6;}
// GSC menu look (folded from gsc_ui.js, s1517)
const GSC={ink:'#181818',dk:'#506878',md:'#90a8b8',lt:'#d8e8f0',paper:'#f8f8f0'};
// GSC-style frame: dark outer line with cut corners, blue-grey bevel, white inner rule, corner studs
function box(x,y,w,h,g){if(window.WB_hudOff)return;const c=g||ctx;c.fillStyle=GSC.paper;c.fillRect(x,y,w,h);
 c.fillStyle=GSC.ink;c.fillRect(x+2,y,w-4,1);c.fillRect(x+2,y+h-1,w-4,1);c.fillRect(x,y+2,1,h-4);c.fillRect(x+w-1,y+2,1,h-4);
 c.fillRect(x+1,y+1,1,1);c.fillRect(x+w-2,y+1,1,1);c.fillRect(x+1,y+h-2,1,1);c.fillRect(x+w-2,y+h-2,1,1);
 c.fillStyle=GSC.md;c.fillRect(x+2,y+1,w-4,2);c.fillRect(x+2,y+h-3,w-4,2);c.fillRect(x+1,y+2,2,h-4);c.fillRect(x+w-3,y+2,2,h-4);
 c.fillStyle=GSC.lt;c.fillRect(x+2,y+1,w-4,1);c.fillRect(x+1,y+2,1,h-4);
 c.fillStyle=GSC.ink;c.fillRect(x+3,y+3,w-6,1);c.fillRect(x+3,y+h-4,w-6,1);c.fillRect(x+3,y+3,1,h-6);c.fillRect(x+w-4,y+3,1,h-6);
 c.fillStyle=GSC.dk;[[x+1,y+1],[x+w-4,y+1],[x+1,y+h-4],[x+w-4,y+h-4]].forEach(([a,b])=>{c.fillRect(a+1,b+1,1,1);});}
(function(){

 var T=window.FR_TITLE_IMG=new Image();T.fetchPriority='high';T.decoding='sync';
 var D=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'),q=[],open=false,act=0,MAX=8,p0=0,titleOk=false,ready=false,res;
 window.FR_BOOT_READY=new Promise(function(r){res=r;});
 function check(){if(!ready&&titleOk&&open&&p0===0){ready=true;res();}}
 function pri(u){return /hd\/world\/atlas\./.test(u)?-1:/fr_worldmap_hd\./.test(u)?2:/hd\/(npc|world|hero|tb)\//.test(u)||/hero_walk|back\/player/.test(u)?0:/hd\/fx\//.test(u)?3:/hd\/(fr\/)?back\//.test(u)?2:1;}
 // s1789: one queue, strict priority: what the held first world frame asked for (-1), then world/NPC/hero (0), then monsters/backs/fx.
 // p1+ never start while any p0 is queued or in flight, so monster art no longer competes with the map Jake is about to see.
 var cdone=false;Promise.resolve(window.WB_CHUNKS).then(function(){cdone=true;pump();});
 function pump(){q.sort(function(a,b){return a.p-b.p});while(act<MAX&&q.length){if(q[0].p>0&&(p0>0||!cdone))break;var j=q.shift();act++;var done=(function(p){return function(){act--;if(p<=0)p0--;pump();check();};})(j.p);
  j.i.addEventListener('load',done,{once:true});j.i.addEventListener('error',done,{once:true});D.set.call(j.i,j.u);}}
 // s1789 (Jake: "Old pixel art must never show, HD only from first frame"): PN = hd Images not finished yet (queued or loading).
 // While FR_HD_PROBE is on, fr_core draws the first world frame under the title; any PN image the renderer asks about (complete/naturalWidth) joins WANT,
 // jumps the queue, and FR_HD_WAIT resolves only once WANT is empty, so only this map's tiles + its NPCs + hero gate, the rest loads behind.
 var PN=new Set(),WANT=new Set(),hw=[];
 function hit(i){if(window.FR_HD_PROBE&&PN.has(i)&&!WANT.has(i)){WANT.add(i);for(var k=0;k<q.length;k++)if(q[k].i===i){if(q[k].p===0)p0--;q[k].p=-1;p0++;}}}
 ['complete','naturalWidth','width'].forEach(function(n){var d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,n);if(d&&d.get)Object.defineProperty(HTMLImageElement.prototype,n,{configurable:true,enumerable:d.enumerable,get:function(){hit(this);return d.get.call(this);},set:d.set});});
 function fdone(){PN.delete(this);WANT.delete(this);hwc();}
 function hwc(){if(hw.length&&open&&!WANT.size&&(window.FR_HD_FRAMES|0)>=2){var a=hw;hw=[];a.forEach(function(f){f();});}}
 window.FR_HD_TICK=hwc;window.FR_HD_STAT=function(){return {pending:PN.size,want:WANT.size,q:q.length,act:act,p0:p0,open:open};};
 window.FR_HD_WAIT=function(){return Promise.resolve(window.WB_CHUNKS).then(function(){return new Promise(function(r){hw.push(r);release();hwc();});});};
 Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:D.enumerable,get:D.get,set:function(u){
  if(this===T||!/(^|\/)hd\/|fr_worldmap_hd\./.test(String(u)))return D.set.call(this,u);var p=pri(String(u));
  if(!PN.has(this)){PN.add(this);this.addEventListener('load',fdone,{once:true});this.addEventListener('error',fdone,{once:true});}
  if(window.FR_HD_PROBE){WANT.add(this);p=-1;}
  if(p<=0)p0++;q.push({i:this,u:u,p:p});if(open)pump();}});
 // s1744: the Pana grid keeps the trick iframe hidden until its window 'load' event, and an image started before load holds that event.
 // Streaming hundreds of hd/ images first kept load (and the game) hidden on a phone's first open; a reload was all 304s, so it worked.
 // So hd/ streaming only starts once the page has loaded.
 function release(){if(open)return;if(document.readyState!=='complete'){if(!release.w){release.w=1;addEventListener('load',function(){setTimeout(release,0);},{once:true});}return;}open=true;pump();
  /* s1789: world tile atlas (1.9MB, every map draws from it) starts as soon as streaming opens, alongside the game chunks; same URL as tiles_hd.js HDW so that Image reuses it */var A=new Image();A.src='hd/world/atlas.webp?v=13';check();setTimeout(fin,2500);}
 function fin(){if(!ready){ready=true;res();}}
 window.FR_BOOT_RELEASE=release;
 function tdone(){titleOk=true;setTimeout(release,300);check();}
 T.addEventListener('load',tdone,{once:true});T.addEventListener('error',tdone,{once:true});
 var cv=document.getElementById('screen');
 T.src='hd/title_splash.jpg?v=s1716';
 setTimeout(release,15000);
 setTimeout(fin,8000);
 // server saves, fetched now (before the game chunks compete for the network); store.js uses this same answer for its boot sync
 var NS=(new URLSearchParams(location.search).get('ns')||'').replace(/[^a-z0-9]/g,'').slice(0,16);
 // s1768: inside the Pana app the backend answers through the trick SDK (store.js's first path); a bare fetch alone came back not-ok there, so the menu offered NEW GAME only. Try fetch, then the SDK.
 function fq(){return Promise.race([fetch('_api/queries/saves?'+new URLSearchParams({ns:NS}),{cache:'no-store'}).then(function(r){return r.json();}),new Promise(function(_,j){setTimeout(function(){j(new Error('timeout'));},5000);})]);}
 function sq(){if(!(window.CP_BASE&&!/\{\{/.test(window.CP_BASE)))return Promise.reject(new Error('no sdk'));
  return import(window.CP_BASE+'/sdk/trick.v3.js').then(function(m){return m.Trick({id:'com.pana.fallen-runes'}).query('saves',{ns:NS});}).then(function(r){return (r&&typeof r==='object'&&!('ok' in r)&&(r.data||r.result))?(r.data||r.result):r;});}
 function okS(r){return !!(r&&r.ok&&r.saves);}
 // s1784: in the Pana app the plain fetch has no credentials (401) and the SDK only gets its token from the app after asking; running them one after
 // the other kept the save list out past the menu cap on a phone (title offered NEW GAME only). Both start now; the first good answer wins.
 window.FR_SAVES_P=new Promise(function(res){var n=0,last=null;function one(p){p.then(function(r){if(okS(r))res(r);else{last=last||r;if(++n===2)res(last);}},function(e){last=last||{ok:false,error:String(e&&e.message||e)};if(++n===2)res(last);});}
  one(fq());one(sq());});
 // title painter (moved from fr_core s1444/s1501): painted sky+logo, twinkles, falling runes. Time based so the runes run on smoothly when fr_core takes over.
 var R='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ',W0=160,H0=144;
 window.FR_PAINT_TITLE=function(g){var f=performance.now()/16.667;g.save();g.setTransform(4,0,0,4,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  if(!(T.complete&&T.naturalWidth)){g.fillStyle='#000';g.fillRect(0,0,W0,H0);g.restore();return false;}
  var s=Math.max(W0/T.naturalWidth,H0/T.naturalHeight),w=T.naturalWidth*s,h=T.naturalHeight*s;g.drawImage(T,(W0-w)/2,0,w,h);
  for(var i=0;i<18;i++){var a=0.25+0.75*Math.abs(Math.sin(f*0.03+i*1.7));g.globalAlpha=a*0.8;g.fillStyle='#fff';g.beginPath();g.arc((i*53.3)%W0,(i*29.7)%70,0.35,0,7);g.fill();}
  g.globalAlpha=1;g.font='bold 7px serif';g.textAlign='center';
  for(i=0;i<4;i++){var t=((f*0.5+i*55)%220)/220,x=20+i*38+t*40,y=-10+t*120,al=t<0.8?1:(1-t)*5;
   var gr=g.createLinearGradient(x,y,x-14,y-22);gr.addColorStop(0,'rgba(255,200,80,'+0.7*al+')');gr.addColorStop(1,'rgba(255,120,40,0)');g.strokeStyle=gr;g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x-14,y-22);g.stroke();
   g.globalAlpha=al;g.shadowColor='#ffb030';g.shadowBlur=4;g.fillStyle='#fff3c0';g.fillText(R[(i*7+(f>>6))%R.length],x,y+2.5);g.shadowBlur=0;g.globalAlpha=1;}
  g.restore();return true;};
 // s1717 title speed: the title MENU is usable before the game scripts arrive. urgent_1211: drawn on the canvas with the game's own box() and font at fr_core's menu
 // spot (x4, rows 11px, pad 6), so the hand-off to fr_core's menu (same items, same cursor row) changes nothing on screen. The pick is held in FR_PRE_PICK.
 (function(){if(!cv)return;cv.width=640;cv.height=576;var g=cv.getContext('2d');window.FR_SHELL_LIVE=1;
  function has(k,v){try{v=v!==undefined?v:localStorage.getItem(k);v=JSON.parse(v||'null');return !!(v&&v.game==='main');}catch(e){return false;}}
  var items=null,sel=0,picked=null,dead=false,moved=false; // s1768/s1784: a late server answer adds CONTINUE until a pick is made; the cursor goes to CONTINUE, or stays on the item it was moved to
  function setItems(srv){var sv=srv&&srv.ok&&srv.saves||{},k='';var any=has('fallenrunes.save')||has('fallenrunes.autosave')||has(0,sv[k+'fallenrunes.save']&&sv[k+'fallenrunes.save'].data)||has(0,sv[k+'fallenrunes.autosave']&&sv[k+'fallenrunes.autosave'].data);
   if(items){if(any&&items[0]!=='CONTINUE'&&!picked){items=['CONTINUE'].concat(items);sel=moved?sel+1:0;window.FR_SHELL_ITEMS=items;window.FR_SHELL_SEL=sel;}return;}items=any?['CONTINUE','NEW GAME','OPTION']:['NEW GAME','OPTION'];window.FR_SHELL_ITEMS=items;window.__MENU=performance.now();}
  // menu waits for the server answer (2.5s cap so the menu is up inside 3s, then this device's copy); a later answer still adds CONTINUE
  window.FR_SAVES_P.then(setItems);setTimeout(function(){setItems(null);},2500);
  function nch(){return document.querySelectorAll('script[src*="wb."][src*=".min.js"]').length||1;}
  function paint(){if(dead)return;var ok=FR_PAINT_TITLE(g);
   if(ok&&items){g.save();g.setTransform(4,0,0,4,0,0);g.imageSmoothingEnabled=false;var n=items.length,x=4,y=136-n*11;
    if(!picked){box(x,y,92,n*11+8,g);for(var i=0;i<n;i++){drawText(g,items[i],x+12,y+6+i*11,GSC.ink);if(i===sel)drawText(g,'>',x+5,y+6+i*11,GSC.ink);}}
    else{var f=Math.min(window.FR_CH||0,nch())/nch();box(20,116,120,16,g);g.fillStyle='#ffb030';g.fillRect(24,120,Math.round(112*f),8);drawText(g,'LOADING '+Math.round(f*100)+'%',80-textW('LOADING '+Math.round(f*100)+'%')/2,120,GSC.ink);}
    g.restore();}
   requestAnimationFrame(paint);}
  function key(k){if(dead||picked||!items)return;if(k==='up'){moved=true;sel=(sel+items.length-1)%items.length;}else if(k==='down'){moved=true;sel=(sel+1)%items.length;}else if(k==='A'||k==='START'){picked=items[sel];window.FR_PRE_PICK=picked;}window.FR_SHELL_SEL=sel;}
  var KM={ArrowUp:'up',ArrowDown:'down',w:'up',s:'down',z:'A',Enter:'START',x:'A',' ':'A'};
  function kd(e){var k=KM[e.key];if(k&&!e.repeat)key(k);}addEventListener('keydown',kd);
  var pad=document.getElementById('dpad'),bA=document.getElementById('btnA'),bS=document.getElementById('btnStart');
  function pd(e){var r=pad.getBoundingClientRect(),dy=e.clientY-(r.top+r.height/2),dx=e.clientX-(r.left+r.width/2);if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>r.height*0.12)key(dy<0?'up':'down');}
  function pa(){key('A');}function ps(){key('START');}
  if(pad)pad.addEventListener('pointerdown',pd);if(bA)bA.addEventListener('pointerdown',pa);if(bS)bS.addEventListener('pointerdown',ps);
  window.FR_SHELL_DONE=function(){if(dead)return;dead=true;window.FR_SHELL_LIVE=0;removeEventListener('keydown',kd);if(pad)pad.removeEventListener('pointerdown',pd);if(bA)bA.removeEventListener('pointerdown',pa);if(bS)bS.removeEventListener('pointerdown',ps);};
  requestAnimationFrame(paint);
 })();
})();

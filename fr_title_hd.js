// HD title (s1444): painted sky+logo, animated falling runes and twinkles, no stray text
(function(){const IMG=window.FR_TITLE_IMG||new Image();if(!IMG.src)IMG.src='hd/title_hd.jpg?v=s1444';
const R='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
drawTitle=function(){const f=(typeof frame!=='undefined'?frame:0);ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(IMG.complete&&IMG.naturalWidth){const s=Math.max(W/IMG.naturalWidth,H/IMG.naturalHeight),w=IMG.naturalWidth*s,h=IMG.naturalHeight*s;ctx.drawImage(IMG,(W-w)/2,0,w,h);}
 else{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1030');g.addColorStop(1,'#2a1840');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
 for(let i=0;i<18;i++){const a=0.25+0.75*Math.abs(Math.sin(f*0.03+i*1.7));ctx.globalAlpha=a*0.8;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc((i*53.3)%W,(i*29.7)%70,0.35,0,7);ctx.fill();}
 ctx.globalAlpha=1;ctx.font='bold 7px serif';ctx.textAlign='center';
 for(let i=0;i<4;i++){const t=((f*0.5+i*55)%220)/220,x=20+i*38+t*40,y=-10+t*120,al=t<0.8?1:(1-t)*5;
  const gr=ctx.createLinearGradient(x,y,x-14,y-22);gr.addColorStop(0,'rgba(255,200,80,'+0.7*al+')');gr.addColorStop(1,'rgba(255,120,40,0)');ctx.strokeStyle=gr;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-14,y-22);ctx.stroke();
  ctx.globalAlpha=al;ctx.shadowColor='#ffb030';ctx.shadowBlur=4;ctx.fillStyle='#fff3c0';ctx.fillText(R[(i*7+(f>>6))%R.length],x,y+2.5);ctx.shadowBlur=0;ctx.globalAlpha=1;}
 if(typeof storeWait!=='undefined'&&storeWait){ctx.font='6px sans-serif';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText('Loading save...',4,124);}
 ctx.restore();if(!(typeof storeWait!=='undefined'&&storeWait)&&(IMG.complete||IMG.naturalWidth===0&&IMG.complete)&&window.FR_BOOT_RELEASE)setTimeout(FR_BOOT_RELEASE,300);};})();

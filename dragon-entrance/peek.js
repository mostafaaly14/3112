(() => {
  'use strict';
  const canvas=document.getElementById('gate-dragon'), stage=document.getElementById('gate-dragon-scene'), c=canvas.getContext('2d');
  const image=new Image(), closedImage=new Image();
  image.src='dragon-entrance/reference.webp';closedImage.src='dragon-entrance/closed-lids.webp';
  const W=720,H=700;
  // The source is the exact supplied frame; only its background is masked.
  const silhouette=new Path2D('M107 -2 L658 -2 C661 38 662 78 662 99 C669 125 677 161 679 196 Q681 228 676 253 C688 270 713 308 714 329 C714 345 697 365 683 361 Q668 355 653 337 C637 386 609 432 567 460 Q539 480 508 488 C496 518 472 548 445 561 C411 576 366 574 343 562 Q319 548 326 497 C307 497 286 492 265 485 C259 518 233 543 211 549 C178 555 153 541 135 521 C111 493 101 457 97 408 C72 385 53 351 48 318 C41 281 38 252 40 231 C25 226 18 214 18 197 Q17 169 43 155 C50 118 72 83 105 59 Z');
  const eyes=[
    {path:new Path2D('M64 228 C69 215 90 211 111 221 C142 231 187 238 217 255 C215 280 192 319 164 340 C144 356 116 357 96 339 C76 321 68 272 64 228 Z'), x:64,y:212,w:155,h:146,cx:140,cy:283,rx:76,ry:67,top:[66,228],bottom:[216,255],lid:'M64 228 C69 215 90 211 111 221 C142 231 187 238 217 255',color1:'#d8abb2',color2:'#ad7e92'},
    {path:new Path2D('M422 302 C443 294 490 298 522 300 C559 306 583 318 598 341 C588 369 566 398 543 416 Q504 441 465 420 C432 403 415 363 414 330 Q414 310 422 302 Z'),x:412,y:294,w:188,h:136,cx:505,cy:359,rx:91,ry:64,top:[422,302],bottom:[598,341],lid:'M422 302 C443 294 490 298 522 300 C559 306 583 318 598 341',color1:'#a788a3',color2:'#956b8e'}
  ];
  const source=document.createElement('canvas');source.width=W;source.height=H;const sc=source.getContext('2d',{willReadFrequently:true});let src;
  let w=0,h=0,dpr=1,px=0,py=0,tx=0,ty=0,tap=-99,blinkAt=3,t0=performance.now(),last=0,hadPointer=false,revealAt=Infinity,reactionAt=-100,reactionSide=1;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize(){w=stage.clientWidth;h=stage.clientHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  window.addEventListener('resize',resize);resize();
  function point(e){hadPointer=true;tx=Math.max(-1,Math.min(1,(e.clientX-w/2)/(w*.45)));ty=Math.max(-1,Math.min(1,(e.clientY-h*.26)/(h*.65)));}
  window.addEventListener('pointermove',point);window.addEventListener('pointerdown',e=>{if(e.target.closest('button,input,dialog,.gate-layout'))return;point(e);tap=(performance.now()-t0)/1000;blinkAt=tap+.04;});
  document.documentElement.addEventListener('pointerleave',()=>{tx=0;ty=0;hadPointer=false;});
  window.addEventListener('collage-unlock',()=>{revealAt=(performance.now()-t0)/1000;blinkAt=revealAt+.09;});
  window.addEventListener('memory-open',event=>{
    reactionAt=(performance.now()-t0)/1000;
    reactionSide=event.detail.index<6?-1:1;
    blinkAt=reactionAt+.04;
  });
  function prepEyes(){for(const e of eyes){e.canvas=document.createElement('canvas');e.canvas.width=e.w;e.canvas.height=e.h;e.ctx=e.canvas.getContext('2d');e.pixels=e.ctx.createImageData(e.w,e.h);e.mask=new Float32Array(e.w*e.h);
    const first=e.cx<300;
    e.closedPatch=document.createElement('canvas');e.closedPatch.width=W;e.closedPatch.height=H;
    const pc=e.closedPatch.getContext('2d');
    const outer=new Path2D(first
      ? 'M53 226 Q56 202 91 202 C130 209 195 226 229 246 C235 269 216 314 188 342 C158 375 112 380 87 353 C63 330 51 272 53 226 Z'
      : 'M411 287 C450 282 503 283 535 288 C571 292 602 310 611 338 C616 368 584 411 553 432 Q505 460 459 440 C426 425 400 377 399 341 Q398 309 411 287 Z');
    pc.filter='blur(5px)';pc.fillStyle='#fff';pc.fill(outer);pc.filter='none';
    pc.globalCompositeOperation='source-in';pc.drawImage(closedImage,0,0,W,H);
    pc.globalCompositeOperation='source-over';
    e.revealTop=first?195:280;
    e.revealBottom=first?380:460;
    // Precompute a smooth displacement field that leaves the eyelid boundary stationary.
    for(let y=0;y<e.h;y++)for(let x=0;x<e.w;x++){const xx=e.x+x,yy=e.y+y;const r=Math.hypot((xx-e.cx)/e.rx,(yy-e.cy)/e.ry);e.mask[y*e.w+x]=Math.max(0,Math.min(1,(.99-r)*2.8));}
  }}
  function warped(e,dx,dy){
   if(Math.abs(dx)+Math.abs(dy)<.25)return;
   const p=e.pixels.data;
   for(let y=0;y<e.h;y++)for(let x=0;x<e.w;x++){
    const i=y*e.w+x,k=i*4,m=e.mask[i],sx=e.x+x-dx*m,sy=e.y+y-dy*m,X=Math.floor(sx),Y=Math.floor(sy),fx=sx-X,fy=sy-Y,a=(Y*W+X)*4,b=a+4,d=a+W*4,f=d+4;
    for(let j=0;j<3;j++)p[k+j]=src[a+j]*(1-fx)*(1-fy)+src[b+j]*fx*(1-fy)+src[d+j]*(1-fx)*fy+src[f+j]*fx*fy;p[k+3]=255;
   }
   e.ctx.putImageData(e.pixels,0,0);c.save();c.clip(e.path);c.drawImage(e.canvas,e.x,e.y);c.restore();
  }
  function lid(e,amount){
    if(amount<.001)return;
    // Preserve the original skin and eye at rest. A textured, fully closed
    // eyelid patch includes the original eye rim, not just the iris.
    c.save();
    if(amount<.999){
      const y=e.revealBottom-amount*(e.revealBottom-e.revealTop);
      const front=new Path2D();
      front.moveTo(0,y+9);
      front.quadraticCurveTo(e.cx,y-12,W,y+9);
      front.lineTo(W,H);front.lineTo(0,H);front.closePath();
      c.clip(front);
    }
    c.drawImage(e.closedPatch,0,0);
    c.restore();
  }
  function frame(now){
    const t=(now-t0)/1000;requestAnimationFrame(frame);
    const smoothing=1-Math.exp(-Math.min(.07,(now-last)/1000)*10);last=now;px+=(tx-px)*smoothing;py+=(ty-py)*smoothing;
    if(t>blinkAt+.36){blinkAt=t+3+Math.random()*3;}
    const phase=t-blinkAt;
    const ease=x=>x*x*(3-2*x);
    const close=phase<0||phase>.36?0:phase<.13?ease(phase/.13):phase<.20?1:ease(1-(phase-.20)/.16);
    const progress=reduce?(Number.isFinite(revealAt)?1:0):Math.max(0,Math.min(1,(t-revealAt)/.78));
    const settle=1-Math.pow(1-progress,3);
    const baseScale=Math.min(w*.94/720,h*.55/570,1.06)*.65;
    const scale=baseScale*(1-.29*settle);
    const pop=reduce?0:-Math.exp(-t*4)*590*scale, elapsed=t-tap;
    const bounce=!reduce&&elapsed<1.4?Math.sin(elapsed*11)*Math.exp(-elapsed*3.8)*13:0;
    const reactionProgress=Math.max(0,Math.min(1,(t-reactionAt)/.95));
    const nod=reduce?0:Math.pow(Math.sin(Math.PI*reactionProgress),1.4);
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
    c.save();c.translate(w*.5+px*12*scale,-26*scale+pop+bounce+nod*12+(reduce?0:Math.sin(t*1.8)*3));
    c.rotate(reduce?0:px*.038+Math.sin(t*.85)*.014+reactionSide*nod*.095);c.scale(scale,scale);c.translate(-360,0);
    c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=22;c.shadowOffsetY=10;c.fillStyle='#b19db2';c.fill(silhouette);c.restore();
    c.save();c.clip(silhouette);c.drawImage(image,0,0);
    for(const e of eyes){warped(e,px*17,py*12);lid(e,close);}
    c.restore();c.restore();
  }
  Promise.all([image.decode(),closedImage.decode()]).then(()=>{sc.drawImage(image,0,0);src=sc.getImageData(0,0,W,H).data;prepEyes();t0=performance.now();last=t0;requestAnimationFrame(frame);});
})();

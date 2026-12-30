(() => {
  const canvas = document.querySelector('.notebook-doodles');
  const main = document.querySelector('main');
  const collage = document.querySelector('.collage');
  const ctx = canvas.getContext('2d');
  const colors = ['#857c9e', '#b28a53', '#b7798c'];
  function star(x,y,size,angle,color,kind=0) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(size/20,size/20);
    const p = new Path2D(kind === 1
      ? 'M0 -9 L2.7 -3 L9 -2.2 L4 2 L5.6 9 L0 5 L-5.8 9 L-4 2 L-9 -2.2 L-2.7 -3 Z'
      : 'M0 -10 Q1.2 -2 10 0 Q2.2 1.3 0 10 Q-1.4 2 -10 0 Q-2.2 -1.3 0 -10 Z');
    ctx.strokeStyle=color;
    ctx.lineWidth=1.45;
    ctx.lineCap='round';
    ctx.lineJoin='round';
    ctx.globalAlpha=.79;
    ctx.stroke(p);
    ctx.translate(.5,-.4);
    ctx.globalAlpha=.21;
    ctx.lineWidth=.7;
    ctx.stroke(p);
    ctx.restore();
  }
  function render() {
    const W=main.clientWidth,H=main.clientHeight;
    if(!W||!H)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(W*dpr);
    canvas.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,W,H);
    const box=collage.getBoundingClientRect(),parent=main.getBoundingClientRect();
    const top=box.top-parent.top,bottom=box.bottom-parent.top,gap=H-bottom;
    const mobile=W<=700;
    // Deliberately uneven distribution in the notebook's empty areas.
    const dots = mobile ? [
      [.10,top*.29,12,-.3,1,0],[.23,top*.70,18,.2,0,1],
      [.66,top*.35,12,.25,1,0],[.88,top*.76,14,-.4,2,0],
      [.08,top+(bottom-top)*.49,12,.2,0,1],
      [.93,top+(bottom-top)*.29,9,-.2,1,0],
      [.17,bottom+gap*.64,11,.2,2,0],[.43,bottom+gap*.25,18,-.2,1,1],
      [.83,bottom+gap*.65,13,.4,0,0]
    ] : [
      [.073,top*.63,20,-.23,0,1],[.13,top*.28,11,.26,1,0],
      [.235,top*.72,14,-.35,2,0],[.355,top*.31,24,.24,1,1],
      [.385,top*.45,9,.15,0,0],[.555,top*.72,17,-.2,2,0],
      [.68,top*.39,19,.17,0,1],[.87,top*.66,22,-.26,1,0],
      [.923,top*.19,11,.24,2,0],
      [.035,top+(bottom-top)*.48,12,.28,1,0],
      [.475,top+(bottom-top)*.53,20,-.18,0,1],
      [.71,top+(bottom-top)*.22,12,.15,1,0],
      [.735,top+(bottom-top)*.63,10,-.31,2,0],
      [.13,bottom+gap*.73,22,-.24,0,0],
      [.318,bottom+gap*.24,11,.22,2,0],
      [.49,bottom+gap*.62,16,.34,1,1],
      [.76,bottom+gap*.43,24,-.19,0,1],
      [.91,bottom+gap*.75,10,.3,1,0]
    ];
    for(const [x,y,size,angle,c,kind] of dots) star(W*x,y,size,angle,colors[c],kind);
  }
  const resize=new ResizeObserver(render);
  resize.observe(main);
  resize.observe(collage);
  render();
  window.addEventListener('load',render,{once:true});
})();

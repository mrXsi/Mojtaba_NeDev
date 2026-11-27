(() => {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, stars = [], raf;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize(){
    const dpr = Math.min(window.devicePixelRatio || 1, 1.7);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w*dpr; canvas.height = h*dpr;
    canvas.style.width = w+'px'; canvas.style.height = h+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    stars = Array.from({length: Math.min(110, Math.floor(w*h/9000))},()=>({
      x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.3+.25,
      a:Math.random()*.55+.15,s:Math.random()*.22+.04,p:Math.random()*6.28
    }));
  }
  function draw(t=0){
    ctx.clearRect(0,0,w,h);
    for(const s of stars){
      const tw = reduced ? 1 : .7 + Math.sin(t*.001*s.s*4+s.p)*.3;
      ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(160,210,245,${s.a*tw})`;ctx.fill();
      if(!reduced){s.y-=s.s*.16;if(s.y<0){s.y=h;s.x=Math.random()*w;}}
    }
    if(!reduced) raf=requestAnimationFrame(draw);
  }
  resize(); draw(); window.addEventListener('resize',()=>{cancelAnimationFrame(raf);resize();draw();});
})();
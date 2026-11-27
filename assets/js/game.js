(() => {
  const canvas=document.getElementById('gameCanvas');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const W=900,H=360,ground=294;
  const scoreEl=document.getElementById('gameScore'),bestEl=document.getElementById('gameBest');
  const startBtn=document.getElementById('gameStart');
  let best=Number(localStorage.getItem('mn_hallownest_best')||0),score=0,running=false,over=false,frame=0,speed=4,spawn=0;
  bestEl.textContent=String(best).padStart(3,'0');
  const player={x:95,y:ground-48,w:30,h:48,vy:0,onGround:true};
  let obstacles=[],orbs=[],keys={left:false,right:false};
  function reset(){score=0;frame=0;speed=4;spawn=0;obstacles=[];orbs=[];player.x=95;player.y=ground-48;player.vy=0;running=true;over=false;startBtn.textContent='RESTART QUEST ↗';}
  function jump(){if(!running){reset();return;}if(player.onGround){player.vy=-12.5;player.onGround=false;}}
  startBtn.addEventListener('click',reset);
  window.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight',' ','ArrowUp'].includes(e.key))e.preventDefault();
    if(e.key==='ArrowLeft'||e.key==='a')keys.left=true;
    if(e.key==='ArrowRight'||e.key==='d')keys.right=true;
    if(e.key===' '||e.key==='ArrowUp'||e.key==='w')jump();
    if(e.key==='Enter'&&!running)reset();
  });
  window.addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')keys.left=false;if(e.key==='ArrowRight'||e.key==='d')keys.right=false;});
  document.querySelectorAll('.touch-controls button').forEach(btn=>{
    const k=btn.dataset.key;
    const down=e=>{e.preventDefault();if(k==='jump')jump();else keys[k]=true;};
    const up=e=>{e.preventDefault();if(k!=='jump')keys[k]=false;};
    btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointerleave',up);btn.addEventListener('pointercancel',up);
  });
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  function drawBackground(){
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1b2d');g.addColorStop(1,'#080e19');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    for(let i=0;i<55;i++){let x=(i*173-frame*.12)%W;if(x<0)x+=W;let y=(i*67)%220;ctx.fillStyle=`rgba(165,210,244,${.18+(i%4)*.07})`;ctx.fillRect(x,y,2,2);}
    // distant ruins
    ctx.fillStyle='#101f31';
    for(let i=0;i<8;i++){let x=i*145-(frame*.35%145);ctx.fillRect(x,190,55,104);ctx.fillRect(x+9,165,8,30);ctx.fillRect(x+35,175,7,20);}
    rect(0,ground,W,H-ground,'#101d2d');rect(0,ground,W,2,'#47718f');
    for(let i=0;i<35;i++){let x=(i*37-frame*speed*.8)%W;if(x<0)x+=W;rect(x,ground+15+(i%3)*12,15,1,'rgba(102,153,188,.25)');}
  }
  function drawPlayer(){
    // cloak
    ctx.fillStyle='#1d344b';ctx.beginPath();ctx.moveTo(player.x+4,player.y+24);ctx.lineTo(player.x+player.w+5,player.y+24);ctx.lineTo(player.x+player.w+13,player.y+player.h);ctx.lineTo(player.x-7,player.y+player.h);ctx.closePath();ctx.fill();
    // head
    ctx.fillStyle='#dcebf6';ctx.beginPath();ctx.ellipse(player.x+15,player.y+14,13,15,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#dcebf6';ctx.lineWidth=5;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(player.x+7,player.y+5);ctx.quadraticCurveTo(player.x-1,player.y-9,player.x+1,player.y-12);ctx.moveTo(player.x+22,player.y+5);ctx.quadraticCurveTo(player.x+31,player.y-9,player.x+29,player.y-12);ctx.stroke();
    ctx.fillStyle='#102338';ctx.fillRect(player.x+8,player.y+13,4,3);ctx.fillRect(player.x+18,player.y+13,4,3);
    ctx.strokeStyle='#83c9ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(player.x+25,player.y+29);ctx.lineTo(player.x+38,player.y+46);ctx.stroke();
  }
  function draw(){
    drawBackground();
    orbs.forEach(o=>{ctx.beginPath();ctx.arc(o.x,o.y,7+Math.sin(frame*.1)*1.5,0,Math.PI*2);ctx.fillStyle='#9ce8ed';ctx.shadowColor='#8cf0ec';ctx.shadowBlur=15;ctx.fill();ctx.shadowBlur=0;});
    obstacles.forEach(o=>{ctx.fillStyle='#a6c3d9';ctx.beginPath();ctx.moveTo(o.x,o.y+o.h);ctx.lineTo(o.x+o.w/2,o.y);ctx.lineTo(o.x+o.w,o.y+o.h);ctx.closePath();ctx.fill();ctx.fillStyle='#37536c';ctx.fillRect(o.x,o.y+o.h-4,o.w,4);});
    drawPlayer();
    if(!running){
      ctx.fillStyle='rgba(4,10,18,.58)';ctx.fillRect(0,0,W,H);
      ctx.textAlign='center';ctx.fillStyle='#e9f5ff';ctx.font='600 26px Space Grotesk';ctx.fillText(over?'QUEST ENDED':'THE FORGOTTEN PATH',W/2,145);
      ctx.fillStyle='#91a9c0';ctx.font='13px Vazirmatn, sans-serif';ctx.fillText(over?'Press START QUEST to try again':'Press START QUEST or tap the screen',W/2,180);
    }
  }
  function collide(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
  function update(){
    if(running){
      frame++;score+=.12;speed=4+Math.min(score/130,3);
      if(keys.left)player.x=Math.max(15,player.x-4);
      if(keys.right)player.x=Math.min(300,player.x+4);
      player.vy+=.58;player.y+=player.vy;
      if(player.y+player.h>=ground){player.y=ground-player.h;player.vy=0;player.onGround=true;}
      spawn--;
      if(spawn<=0){obstacles.push({x:W+20,y:ground-28,w:27,h:28});spawn=75+Math.random()*65;}
      if(frame%115===0)orbs.push({x:W+20,y:ground-85-Math.random()*70,w:14,h:14});
      obstacles.forEach(o=>o.x-=speed);orbs.forEach(o=>o.x-=speed);
      obstacles=obstacles.filter(o=>o.x>-50);orbs=orbs.filter(o=>o.x>-30);
      for(const o of obstacles){if(collide({x:player.x+5,y:player.y+5,w:player.w-7,h:player.h-5},o)){running=false;over=true;break;}}
      orbs=orbs.filter(o=>{if(collide(player,o)){score+=12;return false;}return true;});
      const n=Math.floor(score);scoreEl.textContent=String(n).padStart(3,'0');
      if(n>best){best=n;bestEl.textContent=String(best).padStart(3,'0');localStorage.setItem('mn_hallownest_best',best);}
    }
    draw();requestAnimationFrame(update);
  }
  canvas.addEventListener('pointerdown',()=>{if(!running)reset();else jump();});
  update();
})();
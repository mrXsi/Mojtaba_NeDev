(() => {
 const canvas=document.getElementById('gameCanvas');if(!canvas)return;const ctx=canvas.getContext('2d');
 const W=960,H=420,keys={},overlay=document.getElementById('gameOverlay');let running=false,raf=0,score=0,health=3,frame=0,camera=0,sound=false,audio=null;
 const bestKey='mojtaba_v3_best';let best=Number(localStorage.getItem(bestKey)||0);document.getElementById('best').textContent=String(best).padStart(3,'0');
 const world={width:2400,platforms:[{x:0,y:355,w:520,h:65},{x:590,y:315,w:210,h:24},{x:875,y:275,w:190,h:24},{x:1130,y:340,w:350,h:80},{x:1550,y:300,w:220,h:24},{x:1840,y:260,w:210,h:24},{x:2110,y:345,w:290,h:75}],crystals:[{x:180,y:315},{x:340,y:315},{x:665,y:275},{x:945,y:235},{x:1220,y:300},{x:1380,y:300},{x:1630,y:260},{x:1920,y:220},{x:2210,y:305}],enemies:[{x:430,y:323,min:390,max:500,dir:1,alive:true},{x:990,y:243,min:900,max:1040,dir:-1,alive:true},{x:1320,y:308,min:1180,max:1430,dir:1,alive:true},{x:1970,y:228,min:1860,max:2020,dir:-1,alive:true}]};
 const player={x:70,y:280,w:26,h:42,vx:0,vy:0,onGround:false,jumps:0,face:1,attack:0,inv:0};
 function reset(){score=0;health=3;frame=0;camera=0;Object.assign(player,{x:70,y:280,vx:0,vy:0,onGround:false,jumps:0,face:1,attack:0,inv:0});world.crystals.forEach(c=>c.got=false);world.enemies.forEach(e=>e.alive=true);updateHud();}
 function updateHud(){document.getElementById('score').textContent=String(score).padStart(3,'0');document.getElementById('health').textContent='♥'.repeat(health)+'♡'.repeat(3-health);}
 function tone(freq=440,dur=.07){if(!sound)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(.045,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur);}catch(e){}}
 function start(){cancelAnimationFrame(raf);reset();running=true;overlay.classList.add('hidden');loop();}
 document.getElementById('startGame').addEventListener('click',start);
 document.getElementById('soundToggle').addEventListener('click',e=>{sound=!sound;e.currentTarget.setAttribute('aria-pressed',String(sound));e.currentTarget.querySelector('span').textContent=sound?'صدا روشن':'صدا خاموش';if(sound)tone(660);});
 window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup',' '].includes(k))e.preventDefault();keys[k]=true;if((k===' '||k==='arrowup'||k==='w')&&running)jump();if(k==='x'&&running)attack();if((k==='enter'||k===' ')&&!running&&overlay.classList.contains('hidden')===false)start();});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
 document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key,down=e=>{e.preventDefault();keys[k]=true;if(k==='jump'&&running)jump();if(k==='attack'&&running)attack();},up=e=>{e.preventDefault();keys[k]=false;};b.addEventListener('pointerdown',down);['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,up));});
 function jump(){if(player.jumps<2){player.vy=player.jumps===0?-11.8:-10.5;player.jumps++;player.onGround=false;tone(320+player.jumps*90);}}
 function attack(){player.attack=13;tone(180,.09);for(const e of world.enemies){if(e.alive&&Math.abs((e.x+13)-(player.x+player.w/2))<65&&Math.abs(e.y-player.y)<55&&Math.sign((e.x-player.x)||1)===player.face){e.alive=false;score+=30;}}updateHud();}
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 function draw(){ctx.clearRect(0,0,W,H);const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#101d32');grad.addColorStop(1,'#101521');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  // distant architecture
  for(let i=0;i<13;i++){let x=((i*130-camera*.22)%1500+1500)%1500-100;rect(x,105+(i%3)*24,48,250,'#17263a');rect(x+9,125+(i%3)*24,4,185,'#20334b');rect(x+32,125+(i%3)*24,3,185,'#20334b');}
  for(let i=0;i<65;i++){let x=(i*157-camera*.12)%W,y=(i*71)%260;ctx.fillStyle=`rgba(117,225,223,${.12+(i%4)*.06})`;ctx.fillRect(x,y,2,2);}
  ctx.save();ctx.translate(-camera,0);
  world.platforms.forEach(p=>{rect(p.x,p.y,p.w,p.h,'#26364a');rect(p.x,p.y,p.w,4,'#75e1df');for(let x=p.x+15;x<p.x+p.w;x+=38)rect(x,p.y+15,2,13,'#344a60');});
  world.crystals.forEach(c=>{if(c.got)return;ctx.save();ctx.translate(c.x,c.y+Math.sin(frame*.08+c.x)*4);ctx.rotate(Math.PI/4);rect(-6,-6,12,12,'#75e1df');rect(-3,-3,6,6,'#d8ffff');ctx.restore();});
  world.enemies.forEach(e=>{if(!e.alive)return;rect(e.x,e.y+8,27,24,'#c77c68');rect(e.x+4,e.y,19,15,'#e69b7d');rect(e.x+7,e.y+11,4,4,'#101521');rect(e.x+18,e.y+11,4,4,'#101521');rect(e.x+3,e.y+29,7,5,'#754e54');rect(e.x+18,e.y+29,7,5,'#754e54');});
  // player
  if(player.inv%8<4){rect(player.x+5,player.y+9,17,28,'#d9e5ef');rect(player.x+4,player.y,19,18,'#eef7ff');rect(player.x+7,player.y+7,4,4,'#17263a');rect(player.x+17,player.y+7,4,4,'#17263a');rect(player.x+2,player.y+35,8,7,'#75e1df');rect(player.x+17,player.y+35,8,7,'#75e1df');if(player.attack>0){ctx.strokeStyle='#ffbd83';ctx.lineWidth=5;ctx.beginPath();ctx.arc(player.x+13+(player.face*25),player.y+20,24,-1.2,1.2);ctx.stroke();}}
  ctx.restore();
  // progress line
  rect(20,18,160,3,'#26364a');rect(20,18,160*(player.x/world.width),3,'#75e1df');ctx.fillStyle='#91a3b9';ctx.font='10px Arial';ctx.fillText('THE FORGOTTEN DISTRICT',20,38);
 }
 function physics(){frame++;if(keys.arrowright||keys.d||keys.right){player.vx=Math.min(player.vx+.7,4.2);player.face=1;}else if(keys.arrowleft||keys.a||keys.left){player.vx=Math.max(player.vx-.7,-4.2);player.face=-1;}else player.vx*=.78;
  player.x=Math.max(0,Math.min(world.width-player.w,player.x+player.vx));player.vy=Math.min(player.vy+.55,12);let oldY=player.y;player.y+=player.vy;player.onGround=false;
  for(const p of world.platforms){if(player.x+player.w>p.x&&player.x<p.x+p.w&&oldY+player.h<=p.y+8&&player.y+player.h>=p.y&&player.vy>=0){player.y=p.y-player.h;player.vy=0;player.onGround=true;player.jumps=0;}}
  if(player.y>H+80){hurt();}
  world.crystals.forEach(c=>{if(!c.got&&Math.abs(player.x+13-c.x)<20&&Math.abs(player.y+20-c.y)<28){c.got=true;score+=10;tone(740,.06);updateHud();}});
  world.enemies.forEach(e=>{if(!e.alive)return;e.x+=e.dir*.8;if(e.x<e.min||e.x>e.max)e.dir*=-1;if(player.inv===0&&player.x+player.w>e.x&&player.x<e.x+27&&player.y+player.h>e.y&&player.y<e.y+34){if(player.vy>1&&player.y+player.h-e.y<18){e.alive=false;player.vy=-8;score+=30;updateHud();tone(220);}else hurt();}});
  if(player.attack>0)player.attack--;if(player.inv>0)player.inv--;camera=Math.max(0,Math.min(world.width-W,player.x-W*.35));
  if(player.x>world.width-65){running=false;score+=50;if(score>best){best=score;localStorage.setItem(bestKey,best);}updateHud();document.getElementById('best').textContent=String(best).padStart(3,'0');overlay.classList.remove('hidden');overlay.querySelector('h3').textContent='مرحله پاک شد!';overlay.querySelector('p').textContent='عالی بود! امتیاز نهایی: '+score;overlay.querySelector('button').textContent='دوباره بازی کن ↗';}
 }
 function hurt(){if(player.inv>0)return;health--;player.inv=90;player.vy=-7;player.x=Math.max(0,player.x-45);updateHud();tone(100,.18);if(health<=0){running=false;if(score>best){best=score;localStorage.setItem(bestKey,best);}document.getElementById('best').textContent=String(best).padStart(3,'0');overlay.classList.remove('hidden');overlay.querySelector('h3').textContent='پایان بازی';overlay.querySelector('p').textContent='امتیازت: '+score+' — دوباره تلاش کن!';overlay.querySelector('button').textContent='تلاش دوباره ↗';}}
 function loop(){if(!running)return;physics();draw();raf=requestAnimationFrame(loop);}
 draw();
})();

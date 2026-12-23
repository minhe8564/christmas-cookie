const $ = s => document.querySelector(s)
const canvas = $('canvas'), ctx = canvas.getContext('2d'), sheet = new Image()
sheet.src = 'assets/cookies.webp'
const ginger = new Image()
ginger.src = 'assets/ginger.webp'
const boxes = [
 [48,6,343,586],[428,6,343,586],[810,6,351,586],
 [51,420,310,385],[430,438,384,350],[868,418,350,382],
 [26,815,325,435],[418,829,405,393],[860,817,373,415]
]
let w,h,unit
function resize(){
 w=innerWidth; h=innerHeight; unit=Math.min(h*.165,w*.225)
 const d=Math.min(devicePixelRatio,2)
 canvas.width=w*d; canvas.height=h*d; ctx.setTransform(d,0,0,d,0,0)
}
resize()
onresize=resize
function sprite(i,x,y,size,angle=0){
 const [sx,sy,sw,sh]=boxes[i], k=size/Math.max(sw,sh)
 ctx.save(); ctx.translate(x,y); ctx.rotate(angle)
 if(i<3)ctx.translate(size*.042,0)
 ctx.drawImage(i<3?ginger:sheet,sx,sy,sw,sh,-sw*k/2,-sh*k/2,sw*k,sh*k)
 ctx.restore()
}
function shadow(x,y,r){
 ctx.save();ctx.translate(x,y);ctx.scale(1,.16)
 const g=ctx.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'#38145696');g.addColorStop(1,'#452a9700')
 ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
}
let audio, muted=false
function chime(notes){
 if(muted || !window.AudioContext)return
 audio ||= new AudioContext()
 audio.resume()
 notes.forEach((freq,i)=>{
  const o=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime+i*.085
  o.frequency.value=freq; gain.gain.setValueAtTime(.085,t)
  gain.gain.exponentialRampToValueAtTime(.0001,t+.55)
  o.connect(gain).connect(audio.destination);o.start(t);o.stop(t+.56)
 })
}
$('#sound').onclick=()=>{
 muted=!muted
 $('#wave').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14')
 $('#sound').ariaLabel=muted?'소리 켜기':'소리 끄기'
 chime([660,880])
}
const goals=[8,12,16], dialog=$('dialog')
let mode='title', best=0, points, level, eaten, combo, x, target, spawn, form, timer, bounce, drops, effects, message, keys=new Set()
try{best=Number(localStorage.cookieBest)||0}catch{}
function hud(){
 const title=mode==='title'
 $('main').hidden=!title
 $('#status').hidden=title
 $('#label').textContent=title?'최고 기록':'점수'
 $('#score').textContent=(title?best:points).toLocaleString()
 $('#menu').textContent=title?'?':'Ⅱ'
 $('#menu').ariaLabel=title?'게임 방법':'일시 정지'
 if(title)return
 $('#stage').textContent='STAGE '+(level+1)
 $('#count').textContent=eaten+' / '+goals[level]
 $('#bar').style.width=eaten/goals[level]*100+'%'
}
hud()
function say(s,time=1.6){$('#notice').textContent=s;message=time}
function start(){
 dialog.close();mode='play';points=level=eaten=combo=form=timer=bounce=spawn=0
 x=.5;target=null;drops=[];effects=[];keys.clear()
 say('스테이지 1');hud();chime([523,659,784,1047])
}
$('#play').onclick=start
function home(){
 dialog.close();mode='title';say('');hud();$('.scene').style.setProperty('--season','brightness(.94)')
}
$('#home').onclick=home
function menu(){
 if(dialog.open)return
 const title=mode==='title', win=mode==='win'
 keys.clear();target=null
 $('h2').textContent=title?'게임 방법':win?'메리 크리스마스!':'잠깐 쉬어 가요'
 $('#details').innerText=win?'세 스테이지 모두 성공!\n'+points.toLocaleString()+'점  ·  최고 '+best.toLocaleString()+'점':'← → 키 또는 드래그로 움직여요.\n장식과 간식을 모아 3단계를 깨 보세요!\n연속으로 먹으면 보너스 점수!\n보라 컵케이크를 먹으면 4초간\n괴물로 변하고 점수가 반만 올라요.'
 $('#resume').textContent=title?'게임 시작':win?'다시 하기':'계속하기'
 $('#home').hidden=title
 $('#resume').onclick=()=>mode==='play'?dialog.close():start()
 dialog.showModal()
}
$('#menu').onclick=menu
dialog.oncancel=e=>{if(mode==='win'){e.preventDefault();home()}}
onkeydown=e=>{
 if(dialog.open)return
 if(e.key==='Escape'&&mode==='play'){e.preventDefault();menu();return}
 if(mode==='title'&&e.key==='Enter'&&e.target===document.body)start()
 if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){
  e.preventDefault();keys.add(e.key);target=null
 }
}
onkeyup=e=>keys.delete(e.key)
onblur=()=>{if(mode==='play')menu()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);target=e.clientX/w}
canvas.onpointermove=e=>{if(e.buttons)target=e.clientX/w}
function catchItem(d){
 const bad=d.id===8
 let text
 if(bad){
  form=1+Math.floor(Math.random()*2);timer=4;combo=0
  text=form===1?'뿔이 났어!':'눈이 세 개?!'
  say('괴물 변신! 점수 ½',1.3);chime([392,311,196,131])
 }else{
  combo++;eaten++
  const gain=(100+Math.min(10,combo-1)*10)/(form?2:1)
  points+=gain;text='+'+gain+(combo>1?'  ×'+combo+' 콤보':'')
  if(points>best){best=points;try{localStorage.cookieBest=best}catch{}}
  chime([523+Math.min(combo,10)*44,784+Math.min(combo,10)*44])
 }
 effects.push({x:d.x,t:0,text,bad});bounce=.24;hud()
 if(eaten===goals[level]){
  if(level===2){mode='win';say('');chime([523,659,784,1047,1318]);menu();return}
  level++;eaten=0;drops=[];spawn=.6
  $('.scene').style.setProperty('--season',level===1?'hue-rotate(19deg)':'hue-rotate(-17deg) brightness(1.05)')
  say('스테이지 '+(level+1));chime([784,988,1175]);hud()
 }
}
function update(dt){
 const direction=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a'))
 const step=dt*Math.max(.85,600/w), edge=.49*unit/w
 x+=target===null?direction*step:Math.max(-step,Math.min(step,target-x))
 x=Math.max(edge,Math.min(1-edge,x))
 if((timer-=dt)<=0)form=0
 if((message-=dt)<=0)say('',0)
 bounce=Math.max(0,bounce-dt)
 if((spawn-=dt)<=0){
  drops.push({id:Math.random()<.13+level*.035&&eaten>0?8:3+Math.floor(Math.random()*5),x:.08+Math.random()*.84,y:-.06})
  spawn=.87-level*.15
 }
 for(let i=drops.length-1;i>=0;i--){
  const d=drops[i];d.y+=dt*(.32+level*.08)
  if(Math.abs(d.y-.893)*h<unit*.39&&Math.abs(d.x-x)*w<unit*.46){
   drops.splice(i,1);catchItem(d)
   if(!drops.length||mode==='win')break
  }else if(d.y>1.06)drops.splice(i,1)
  else if(d.y>.893+unit*.39/h&&!d.missed){
   d.missed=true
   if(d.id!==8)combo=0
  }
 }
 effects=effects.filter(e=>(e.t+=dt)<.85)
}
const snow=Array.from({length:135},()=>[Math.random(),Math.random(),Math.random()*2.3+.5])
function title(t){
 const hero=Math.min(h*.365,w*.68), space=Math.min(w*.5,h*.9)
 for(const [id,offset,y,size,a] of [[3,-.72,.28,.105,-.3],[4,.74,.33,.115,.3],[6,-.49,.56,.137,-.4],[5,.5,.57,.126,.23],[7,.68,.13,.076,.3]]){
  const portrait=w<=h
  const height=portrait?({3:.44,4:.45,6:.54,5:.54,7:.38})[id]:y
  const px=w/2+space*(portrait&&id===7?.36:offset),py=h*height+Math.sin(t*1.8+id)*7
  ctx.shadowColor='#ffcd70';ctx.shadowBlur=14
  sprite(id,px,py,Math.min(size*h,w*.15),a+.1*Math.sin(t+id))
  ctx.shadowBlur=0
 }
 shadow(w/2,h*.766,hero*.35)
 sprite(0,w/2,h*.763-hero/2-Math.abs(Math.sin(t*2))*hero*.035,hero,.06*Math.sin(t*2))
}
function game(t){
 for(const d of drops)sprite(d.id,d.x*w,d.y*h,unit*.53,.25*Math.sin(t*3+d.x*9))
 shadow(x*w,h*.963,unit*.53)
 sprite(form,x*w,h*.96-unit*(.69+.08*Math.sin(bounce*13)),unit*1.38,.07*Math.sin(t*7))
 ctx.font='900 '+Math.min(24,w*.045)+'px system-ui';ctx.textAlign='center';ctx.lineWidth=5;ctx.lineJoin='round'
 function caption(str,px,py,color){
  ctx.strokeStyle='#342052';ctx.strokeText(str,px,py);ctx.fillStyle=color;ctx.fillText(str,px,py)
 }
 if(form)caption(Math.ceil(timer)+'초',x*w,h*.95-unit*1.38,'#ffcafa')
 for(const e of effects){
  ctx.globalAlpha=Math.min(1,(.85-e.t)*3)
  caption(e.text,Math.max(90,Math.min(w-90,e.x*w)),h*.94-unit*1.6-e.t*90,e.bad?'#ffaaff':'#ffe485')
  ctx.globalAlpha=1
 }
}
let last=0,time=0
function frame(ms){
 const dt=dialog.open?0:Math.min(.04,(ms-last)/1000)
 last=ms;time+=dt;ctx.clearRect(0,0,w,h)
 ctx.fillStyle='white'
 for(const [a,b,r] of snow){
  ctx.globalAlpha=r*.27;ctx.beginPath();ctx.arc(a*w+12*Math.sin(time+a*66),(b*h+time*r*14)%h,r,0,7);ctx.fill()
 }
 ctx.globalAlpha=1
 if(mode==='title')title(time)
 else{
  if(mode==='play'&&dt)update(dt)
  game(time)
 }
 requestAnimationFrame(frame)
}
Promise.all([sheet.decode(),ginger.decode()]).then(()=>requestAnimationFrame(frame))

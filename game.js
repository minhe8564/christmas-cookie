const $ = s => document.querySelector(s)
const canvas = $('canvas'), ctx = canvas.getContext('2d'), sheet = new Image()
sheet.src = 'assets/treats.webp'
const ginger = new Image()
ginger.src = 'assets/ginger.webp'
const island = new Image()
island.src = 'assets/grove.webp'
const boxes = [
 [48,6,343,586],[428,6,343,586],[810,6,351,586],
 [43,28,248,310],[327,55,289,271],[644,36,271,292],[1004,29,204,309],
 [19,357,293,282],[338,348,267,294],[638,373,282,257],[943,363,288,273],
 [20,680,294,233],[318,688,312,205],[662,642,229,300],[945,664,283,257],
 [25,939,273,297],[318,950,299,265],[627,959,313,273],[949,932,280,303]
]
const items = {
 3:'트리 장식',4:'도넛',5:'딸기 케이크',6:'지팡이 사탕',7:'별 쿠키',
 9:'마카롱',10:'초코칩 쿠키',11:'크루아상',12:'민트 사탕',13:'딸기 아이스크림',
 14:'브라우니',15:'트리 쿠키',16:'와플',17:'핫초코',18:'푸딩'
}
const bag=[]
function nextTreat(){
 if(!bag.length)bag.push(...Object.keys(items).map(Number))
 return bag.splice(Math.floor(Math.random()*bag.length),1)[0]
}
let w,h,unit
function resize(){
 w=innerWidth; h=innerHeight; unit=Math.min(h*.165,w*.225)
 const d=Math.min(devicePixelRatio,2)
 canvas.width=w*d; canvas.height=h*d; ctx.setTransform(d,0,0,d,0,0)
}
resize()
onresize=resize
function sprite(i,x,y,size,angle=0,context=ctx){
 const [sx,sy,sw,sh]=boxes[i], k=size/Math.max(sw,sh)
 context.save()
 context.translate(x,y)
 context.rotate(angle)
 if(i<3)context.translate(size*.04,0)
 context.drawImage(i<3?ginger:sheet,sx,sy,sw,sh,-sw*k/2,-sh*k/2,sw*k,sh*k)
 context.restore()
}
function icon(id){
 const tile=document.createElement('canvas')
 tile.width=tile.height=160
 sprite(id,80,80,156,0,tile.getContext('2d'))
 return tile
}
function shadow(x,y,r){
 ctx.save();ctx.translate(x,y);ctx.scale(1,.16)
 const g=ctx.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'#23766777');g.addColorStop(1,'#23766700')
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
 $('#sound').classList.toggle('muted',muted)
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
 document.body.dataset.stage=title?0:level+1
 $('#label').textContent=title?'최고 기록':'점수'
 $('#score').textContent=(title?best:points).toLocaleString()
 $('#menu').ariaLabel=title?'게임 방법':'일시 정지'
 if(title)return
 $('#stage').textContent='스테이지 '+(level+1)
 $('#count').textContent=eaten+' / '+goals[level]
 $('#bar').style.width=eaten/goals[level]*100+'%'
}
hud()
function say(s,time=1.6){$('#notice').textContent=s;message=time}
function start(){
 dialog.close();mode='play';points=level=eaten=combo=form=timer=bounce=spawn=0
 bag.length=0
 x=.5;target=null;drops=[];effects=[];keys.clear()
 say('스테이지 1');hud();chime([523,659,784,1047])
}
$('#play').onclick=start
function home(){
 dialog.close();mode='title';say('');hud()
}
$('#home').onclick=home
function menu(){
 if(dialog.open)return
 const title=mode==='title', win=mode==='win'
 keys.clear();target=null
 $('#heading').textContent=title?'게임 방법':win?'메리 크리스마스!':'잠깐 쉬어 가요'
 $('#details').innerText=win?'세 스테이지 모두 성공!\n'+points.toLocaleString()+'점  ·  최고 '+best.toLocaleString()+'점':'← → 키 또는 드래그로 움직여요.\n장식과 간식을 모아 3단계를 깨 보세요!\n각 스테이지를 깨면 슬롯을 돌려요!\n보라 컵케이크를 먹으면 4초간\n괴물로 변하고 점수가 반만 올라요.'
 $('#resume').textContent=title?'게임 시작':win?'다시 하기':'계속하기'
 $('#home').hidden=title
 $('#resume').onclick=()=>mode==='play'?dialog.close():start()
 dialog.showModal()
}
$('#menu').onclick=menu
dialog.oncancel=e=>{if(mode==='bonus')e.preventDefault();if(mode==='win'){e.preventDefault();home()}}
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
  award(gain);text='+'+gain+(combo>1?'  ×'+combo+' 콤보':'')

  chime([523+Math.min(combo,10)*44,784+Math.min(combo,10)*44])
 }
 effects.push({x:d.x,t:0,text,bad});bounce=.24;hud()
 if(eaten===goals[level])openBonus()
}
function award(gain){
 points+=gain
 if(points>best){
  best=points
  try{localStorage.cookieBest=best}catch{}
 }
}

const reels=[...document.querySelectorAll('#reels div')]
// Four symbols per stage keep the match odds constant.
const stageSymbols=[[4,7,5,9],[11,13,10,12],[16,17,18,14]]
const button=$('#resume')
function openBonus(){
 mode='bonus'
 keys.clear();target=null;drops=[];effects=[];say('')
 $('#bonus').hidden=false
 $('#heading').hidden=$('#details').hidden=$('#home').hidden=true
 dialog.setAttribute('aria-label','행운의 쿠키 슬롯')
 dialog.removeAttribute('aria-labelledby')
 $('#cleared').textContent='스테이지 '+(level+1)+' 성공'
 $('#reward').innerHTML='같은 그림 2개는 <b>300점</b>, 3개는 <b>1,000점</b><br>모두 달라도 100점을 받아요'
 reels.forEach((reel,i)=>{
  reel.className=''
  reel.replaceChildren(icon(stageSymbols[level][i]))
 })
 button.textContent='무료로 한 번 돌리기'
 button.onclick=spin
 dialog.showModal()
 chime([784,988,1175])
}
async function spin(){
 button.disabled=true
 button.textContent='돌아가는 중…'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const symbols=stageSymbols[level]
 const result=reels.map(()=>Math.floor(Math.random()*symbols.length))
 await Promise.all(reels.map(async (reel,i)=>{
  const count=9+i*4
  const strip=document.createElement('div')
  strip.append(reel.firstElementChild)
  for(let j=1;j<=count;j++){
   const index=j===count?result[i]:(i+j)%symbols.length
   strip.append(icon(symbols[index]))
  }
  reel.append(strip)
  const end=-100*count
  const motion=strip.animate([
   {transform:'translateY(0)'},
   {transform:'translateY('+(end-7)+'%)',offset:.94},
   {transform:'translateY('+end+'%)'}
  ],{duration:reduced?0:950+i*430,easing:'cubic-bezier(.22,.08,.26,1)',fill:'forwards'})
  await motion.finished
  reel.replaceChildren(strip.lastElementChild)
  motion.cancel()
  chime([523+i*130])
 }))
 const distinct=new Set(result).size
 const gain=[0,1000,300,100][distinct]
 award(gain);hud()
 reels.forEach((reel,i)=>reel.classList.toggle('match',result.indexOf(result[i])!==result.lastIndexOf(result[i])))
 const headline=['','잭팟!','두 개 일치!','보너스!'][distinct]
 $('#reward').innerHTML='<strong>'+headline+' +'+gain.toLocaleString()+'점</strong><br>'+result.map(n=>items[symbols[n]]).join(' · ')
 chime(distinct===1?[659,784,988,1318,1568]:[784,1047])
 button.textContent=level===goals.length-1?'최종 점수 보기':'다음 스테이지'
 button.onclick=finishBonus
 button.disabled=false
 button.focus()
}
function finishBonus(){
 dialog.close()
 $('#bonus').hidden=true
 $('#heading').hidden=$('#details').hidden=false
 dialog.removeAttribute('aria-label')
 dialog.setAttribute('aria-labelledby','heading')
 if(level===goals.length-1){
  mode='win';chime([523,659,784,1047,1318]);menu();return
 }
 mode='play';level++;eaten=0;spawn=.6
 say('스테이지 '+(level+1));hud()
}
function update(dt){
 const direction=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a'))
 const step=dt*Math.min(.72,Math.max(.6,360/w)), edge=.49*unit/w
 x+=target===null?direction*step:Math.max(-step,Math.min(step,target-x))
 x=Math.max(edge,Math.min(1-edge,x))
 if((timer-=dt)<=0)form=0
 if((message-=dt)<=0)say('',0)
 bounce=Math.max(0,bounce-dt)
 if((spawn-=dt)<=0){
  drops.push({id:Math.random()<.13+level*.035&&eaten>0?8:nextTreat(),x:.08+Math.random()*.84,y:-.06})
  spawn=.77-level*.14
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
const snow=Array.from({length:78},()=>[Math.random(),Math.random(),Math.random()*2.3+.5])
function title(t){
 const width=Math.min(w*.96,h*.69)
 const height=width*island.height/island.width
 const center=h*.505+Math.sin(t*1.5)*3
 const feet=center+height*.26
 shadow(w/2,center+height*.49,width*.44)
 ctx.drawImage(island,(w-width)/2,center-height/2,width,height)
 const size=height*.81
 sprite(4,w/2-width*.215,center-height*.48+4*Math.sin(t*2),width*.113,-.32)
 sprite(7,w/2+width*.216,center-height*.48+4*Math.cos(t*2),width*.10,.22)
 shadow(w*.5,feet,size*.35)
 sprite(0,w*.5,feet-size/2-Math.abs(Math.sin(t*2))*size*.025,size,.045*Math.sin(t*2))
}
function game(t){
 const bank=Math.min(w*1.12,h*.94)
 ctx.save()
 ctx.globalAlpha=.45
 const height=bank*island.height/island.width
 ctx.drawImage(island,(w-bank)/2,h-height*.67,bank,height)
 ctx.restore()
 for(const d of drops)sprite(d.id,d.x*w,d.y*h,unit*.53,.25*Math.sin(t*3+d.x*9))
 shadow(x*w,h*.963,unit*.53)
 sprite(form,x*w,h*.96-unit*(.68+.08*Math.sin(bounce*13)),unit*1.36,.07*Math.sin(t*7))
 ctx.font='900 '+Math.min(24,w*.045)+'px system-ui';ctx.textAlign='center';ctx.lineWidth=5;ctx.lineJoin='round'
 function caption(str,px,py,color){
  ctx.strokeStyle='#ffffffed';ctx.strokeText(str,px,py);ctx.fillStyle=color;ctx.fillText(str,px,py)
 }
 if(form)caption(Math.ceil(timer)+'초',x*w,h*.95-unit*1.36,'#8645c8')
 for(const e of effects){
  ctx.globalAlpha=Math.min(1,(.85-e.t)*3)
  caption(e.text,Math.max(90,Math.min(w-90,e.x*w)),h*.94-unit*1.6-e.t*90,e.bad?'#8645c8':'#1765cb')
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
Promise.all([sheet.decode(),ginger.decode(),island.decode()]).then(()=>{
 for(const el of document.querySelectorAll('[data-icon]'))el.append(icon(Number(el.dataset.icon)))
 requestAnimationFrame(frame)
})

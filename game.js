const $ = s => document.querySelector(s)
const canvas = $('canvas'), ctx = canvas.getContext('2d'), sheet = new Image()
sheet.src = 'assets/treats.webp'
const ginger = new Image()
ginger.src = 'assets/ginger.webp'
const cheer = new Image(), surprise = new Image()
cheer.src = 'assets/cheer.webp'
surprise.src = 'assets/surprise.webp'

// Clip the two supplied stills to the character in source coordinates.
const outline = new Path2D(`
 M161 102 C163 94 136 82 136 51 C136 20 156 1 184 1
 C216 1 238 20 237 52 Q236 83 209 98 L210 101
 Q234 99 250 76 C261 58 270 52 284 62 Q301 74 292 91
 Q283 109 242 137 Q235 141 240 154 Q259 221 250 244
 L244 299 Q240 325 209 320 Q187 319 192 293
 L207 228 Q202 222 199 238 L178 312 Q173 332 145 323
 Q119 318 125 294 L145 237 Q151 169 147 151
 C124 138 86 121 72 94 Q66 80 81 67 Q98 53 114 77
 Q135 110 161 102 Z`)
const startledHead = new Path2D(`M118 156 C119 90 163 53 225 53
 C285 53 331 96 332 168 C334 225 299 270 230 273
 C151 275 118 231 118 156 Z`)
function drawCookie(context,size,missed){
 context.scale(size/326,size/326)
 context.translate(-186,-163)
 context.save()
 context.clip(outline)
 context.drawImage(cheer,0,0)
 context.restore()
 if(missed){
  context.translate(186,51)
  context.scale(.49,.49)
  context.translate(-225,-162)
  context.clip(startledHead)
  context.drawImage(surprise,0,0)
 }
}
const hamlet = new Image()
hamlet.src = 'assets/island.webp'
const island = new Image()
island.src = 'assets/grove.webp'
const boxes = [
 null,[428,6,343,586],[810,6,351,586],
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
 context.save()
 context.translate(x,y)
 context.rotate(angle)
 if(i===0){
  drawCookie(context,size,context===ctx&&mode==='play'&&missTime>0)
 }else{
  const [sx,sy,sw,sh]=boxes[i], k=size/Math.max(sw,sh)
  if(i<3)context.translate(size*.04,0)
  context.drawImage(i<3?ginger:sheet,sx,sy,sw,sh,-sw*k/2,-sh*k/2,sw*k,sh*k)
 }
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
let missTime=0, slotTotal=0, previousBest=0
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
 dialog.close();mode='play';points=level=eaten=combo=form=timer=bounce=missTime=spawn=0
 slotTotal=0;previousBest=best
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
 if(dialog.open||result.open)return
 const title=mode==='title'
 keys.clear();target=null
 $('#heading').textContent=title?'게임 방법':'잠깐 쉬어 가요'
 $('#details').innerText='← → 키 또는 드래그로 움직여요.\n장식과 간식을 모아 3단계를 깨 보세요!\n각 스테이지를 깨면 슬롯을 돌려요!\n보라 컵케이크를 먹으면 4초간\n괴물로 변하고 점수가 반만 올라요.'
 $('#resume').textContent=title?'게임 시작':'계속하기'
 $('#home').hidden=title
 $('#resume').onclick=()=>mode==='play'?dialog.close():start()
 dialog.showModal()
}
$('#menu').onclick=menu
dialog.oncancel=e=>{if(mode==='bonus')e.preventDefault();}
onkeydown=e=>{
 if(dialog.open||result.open)return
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
 missTime=0
 const bad=d.id===8
 let text
 if(bad){
  form=1+Math.floor(Math.random()*2);timer=4;combo=0
  text=form===1?'뿔이 났어!':'눈이 세 개?!'
  say('괴물 변신! 점수 ½',1.3);chime([392,311,196,131])
 }else{
  combo++;eaten++
  const gain=(100+Math.min(10,combo-1)*10)/(form?2:1)
  award(gain);text='+'+gain+(combo>1?'   '+combo+'콤보':'')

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
 slotTotal+=gain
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
  showResult();return
 }
 mode='play';level++;eaten=0;spawn=.6
 say('스테이지 '+(level+1));hud()
}
const result=$('#result')
const formatScore=n=>n.toLocaleString('ko-KR')+'점'
function showResult(){
 mode='win'
 chime([523,659,784,1047,1318])
 $('#total').textContent=formatScore(points)
 $('#record').textContent=points>previousBest?'새로운 최고 기록이에요!':'최고 기록 '+formatScore(best)
 $('#treatPoints').textContent=formatScore(points-slotTotal)
 $('#bonusPoints').textContent=formatScore(slotTotal)
 $('#feedback').textContent=''
 $('#manual').hidden=true
 result.showModal()
}
$('#retry').onclick=()=>{result.close();start()}
$('#back').onclick=()=>{result.close();home()}
result.oncancel=e=>{e.preventDefault();result.close();home()}

$('#share').onclick=async()=>{
 const share=$('#share'), feedback=$('#feedback'), manual=$('#manual')
 const url='https://minhe8564.github.io/christmas-cookie/'
 const text='🎄 크리스마스 쿠키에서 '+formatScore(points)+'을 받았어요! 내 기록에 도전해 보세요.'
 feedback.textContent=''
 manual.hidden=true
 share.disabled=true
 try{
  if(navigator.share){
   try{
    await navigator.share({title:'크리스마스 쿠키',text,url})
    return
   }catch(error){
    if(error.name==='AbortError')return
   }
  }
  const message=text+'\n'+url
  try{
   await navigator.clipboard.writeText(message)
   feedback.textContent='점수와 게임 링크를 복사했어요'
  }catch{
   feedback.textContent='아래 내용을 복사해 공유해 주세요'
   manual.value=message
   manual.hidden=false
   manual.select()
  }
 }finally{
  share.disabled=false
 }
}

function update(dt){
 const direction=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a'))
 const step=dt*Math.min(.72,Math.max(.6,360/w)), edge=.49*unit/w
 x+=target===null?direction*step:Math.max(-step,Math.min(step,target-x))
 x=Math.max(edge,Math.min(1-edge,x))
 if((timer-=dt)<=0)form=0
 if((message-=dt)<=0)say('',0)
 missTime=Math.max(0,missTime-dt)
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
   if(d.id!==8){combo=0;if(!form)missTime=.45}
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
 sprite(4,w/2-width*.235,center-height*.48+4*Math.sin(t*2),width*.113,-.32)
 sprite(7,w/2+width*.236,center-height*.48+4*Math.cos(t*2),width*.10,.22)
 shadow(w*.5,feet,size*.35)
 sprite(0,w*.5,feet-size/2-Math.abs(Math.sin(t*2))*size*.025,size,.045*Math.sin(t*2))
}
function winterSky(t){
 ctx.save()
 // Rounded clouds at the edges leave the centre clear for treats.
 const scale=Math.min(w*.24,h*.18)
 for(const [side,y] of [[0,.30],[1,.43],[0,.56]]){
  ctx.save()
  ctx.translate(side*w+Math.sin(t*.23+y*26)*scale*.1,h*y)
  ctx.scale(scale*(side?-1:1),scale)
  const cloud=ctx.createLinearGradient(0,-.42,0,.14)
  cloud.addColorStop(0,'#fffffffa')
  cloud.addColorStop(1,'#e4f7ff88')
  ctx.fillStyle=cloud
  ctx.beginPath()
  ctx.moveTo(-.2,.12)
  ctx.bezierCurveTo(-.4,-.24,-.1,-.39,.09,-.28)
  ctx.bezierCurveTo(.22,-.58,.65,-.42,.61,-.16)
  ctx.bezierCurveTo(.92,-.23,1,.14,.75,.14)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
 }
 const span=Math.min(w*.37,450)
 const sag=Math.min(h*.11,88)
 ctx.lineWidth=2
 ctx.strokeStyle='#347566'
 for(const side of [0,1]){
  ctx.save()
  ctx.translate(w*side,0)
  if(side)ctx.scale(-1,1)
  ctx.beginPath()
  ctx.moveTo(0,sag)
  ctx.quadraticCurveTo(span*.5,sag*1.7,span,-10)
  ctx.stroke()
  const count=Math.max(4,Math.round(span/38))
  for(let i=0;i<count;i++){
   const u=(i+.45)/count
   const y=sag*((1-u)**2+3.4*u*(1-u))-10*u*u
   const x=u*span
   ctx.fillStyle='#286451'
   ctx.fillRect(x-3,y-1,6,7)
   ctx.shadowBlur=12+5*Math.sin(t*3+i)
   ctx.shadowColor='#fff4ae'
   ctx.fillStyle=['#ff7677','#fff2a4','#faffff','#ffd16b'][i%4]
   ctx.beginPath()
   ctx.ellipse(x,y+10,5,7,0,0,Math.PI*2)
   ctx.fill()
   ctx.shadowBlur=0
  }
  ctx.restore()
 }
 ctx.restore()
}

function village(){
 // Stretch only the snow between the house and presents on wide displays.
 const width=Math.max(w*1.12,Math.min(w*1.32,h*.72))
 const height=Math.min(h*.67,width*hamlet.height/hamlet.width)
 const edge=height/hamlet.height*hamlet.width*.5
 const top=h-height*.82
 const left=(w-width)/2
 const half=hamlet.width/2
 ctx.drawImage(hamlet,0,0,half,hamlet.height,left,top,edge,height)
 if(width>2*edge){
  ctx.drawImage(hamlet,half-1,0,2,hamlet.height,left+edge-1,top,width-2*edge+2,height)
 }
 ctx.drawImage(hamlet,half,0,half,hamlet.height,left+width-edge,top,edge,height)
}
function game(t){
 for(const d of drops){
  sprite(d.id,d.x*w,d.y*h,unit*.54,.25*Math.sin(t*3+d.x*9))
 }
 shadow(x*w,h*.963,unit*.53)
 const size=unit*(form?1.36:1.15)
 sprite(form,x*w,h*.96-size/2-unit*.10*Math.sin(bounce*13),size,.07*Math.sin(t*7))
 ctx.font='700 '+Math.min(20,w*.043)+'px system-ui'
 ctx.textAlign='center'
 function caption(str,px,py,color){
  ctx.fillStyle=color
  ctx.fillText(str,px,py)
 }
 if(form)caption(Math.ceil(timer)+'초',x*w,h*.95-unit*1.36,'#8645c8')
 for(const e of effects){
  ctx.globalAlpha=Math.min(1,(.85-e.t)*3)
  caption(e.text,Math.max(90,Math.min(w-90,e.x*w)),h*.94-unit*1.6-e.t*90,e.bad?'#8645c8':'#153f62')
  ctx.globalAlpha=1
 }
}
let last=0,time=0
function frame(ms){
 const dt=dialog.open||result.open?0:Math.min(.04,(ms-last)/1000)
 last=ms;time+=dt;ctx.clearRect(0,0,w,h)
 if(mode!=='title'){winterSky(time);village()}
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
Promise.all([hamlet.decode(),cheer.decode(),surprise.decode(),sheet.decode(),ginger.decode(),island.decode()]).then(()=>{
 for(const el of document.querySelectorAll('[data-icon]'))el.append(icon(Number(el.dataset.icon)))
 requestAnimationFrame(frame)
})

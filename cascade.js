// One deterministic timeline for playback, scrubbing and video capture.
const scene = $('#scene'), ctx = scene.getContext('2d'), film = $('#film')
const tau = 2*Math.PI, gold = '#ffbf54'
const clamp = x => Math.min(1, Math.max(0,x))
function ease(a,b,t) {
  const x = clamp((t-a)/(b-a))
  return x*x*(3-2*x)
}
function point(angle,r) { return [Math.cos(angle)*r, Math.sin(angle)*r] }
const sprites = new Map()
function glow(x,y,r,color,alpha=1) {
  if(!sprites.has(color)) {
    const texture = document.createElement('canvas')
    texture.width = texture.height = 128
    const g = texture.getContext('2d'), shade = g.createRadialGradient(64,64,0,64,64,64)
    for(const [p,c] of [[0,'white'],[.055,'#fff9df'],[.14,color],[.33,color+'65'],[.65,color+'19'],[1,color+'00']]) shade.addColorStop(p,c)
    g.fillStyle = shade
    g.fillRect(0,0,128,128)
    sprites.set(color,texture)
  }
  ctx.globalAlpha = clamp(alpha)
  ctx.drawImage(sprites.get(color),x-r,y-r,2*r,2*r)
}
function flare(x,y,r,alpha) {
  ctx.globalAlpha=alpha
  ctx.fillStyle='#fff8dc'
  ctx.beginPath()
  for(let i=0;i<8;i++) ctx.lineTo(x+Math.cos(i*tau/8)*(i%2?r*.039:r),y+Math.sin(i*tau/8)*(i%2?r*.039:r*.74))
  ctx.fill()
}
function path(a,b,bend) {
  return [a,[(a[0]+b[0])/2+(b[1]-a[1])*bend,(a[1]+b[1])/2-(b[0]-a[0])*bend],b]
}
// Split a quadratic at its moving tip so the light never outruns the stroke.
function ray([a,c,b],p,color,alpha,width,size,ref,kind) {
  const u=1-p, x=u*a[0]+p*c[0], y=u*a[1]+p*c[1]
  const tx=u*x+p*(u*c[0]+p*b[0]), ty=u*y+p*(u*c[1]+p*b[1])
  ctx.globalAlpha=clamp(alpha)
  ctx.lineWidth=width
  ctx.strokeStyle=color
  ctx.beginPath()
  ctx.moveTo(...a)
  ctx.quadraticCurveTo(x,y,tx,ty)
  ctx.stroke()
  mark(tx,ty,ref,kind)
  glow(tx,ty,size,color,alpha*(p<1?2.4:1.55))
}
let stars, total, branches, mode, verseName, currentId
function build(id){
currentId=id
verseName=fmt(addresses[id])
;({branches,mode}=network(id))
seed=711
stars=branches.map(([ref,children],i)=>{
  const sector=branches.length<4?i:Math.floor(i/4)+(i%4)*Math.floor(branches.length/4)+Math.min(i%4,branches.length%4), angle=tau*sector/branches.length-.53
  const end=point(angle,i<4?263:182+R()*65)
  const start=1.42+Math.pow(i/branches.length,.72)*2.12
  const time=start+1.06
  return {ref,time,end,color:hue(idx(ref)),line:path([0,0],end,.19),
    children:children.map(to=>{
      const dest=point(angle+(R()-.5)*.13+.075,295+R()*145)
      return {ref:to,line:path(end,dest,-.12+R()*.12),color:hue(idx(to)),start:4.95+(time-2.48)*.55+R()*1.35,duration:.68+R()*.9}
    })}
})
total=stars.reduce((n,s)=>n+s.children.length,0)
$('#scene').setAttribute('aria-label',verseName+' · '+summary()+' · '+total+' further links')
$('#replay').textContent='▶ '+verseName
}
function summary(){
  const n=branches.length
  return n+' '+(mode==='chapter'?'sampled chapter links':mode==='incoming'?'incoming passages':(n===1?'direct reference':'direct references'))
}
function sizeScene() {
  const scale=Math.min(devicePixelRatio,2,2200/innerWidth)
  scene.width=Math.round(innerWidth*scale)
  scene.height=Math.round(innerHeight*scale)
}
const hits=[]
let mark
function draw(t) {
  const w=scene.width,h=scene.height,unit=Math.min(w/1000,(h-45*scene.height/innerHeight)/1200)
  const ratio=w/h, scale=unit*(1.44-.48*ease(3.65,6.08,t)-.06*ease(9,13,t))
  const cx=w/2,cy=h*.465
  hits.length=0
  mark=(x,y,ref,kind)=>hits.push({x:cx+x*scale,y:cy+y*scale,ref,kind})
  mark(0,0,addresses[currentId],'Starting verse')
  ctx.globalCompositeOperation='source-over'
  ctx.globalAlpha=1
  ctx.fillStyle='#010410'
  ctx.fillRect(0,0,w,h)
  ctx.globalAlpha=.07+.56*ease(.1,5,t)
  ctx.drawImage($('#dust'),0,0,w,h)
  const fade=1-ease(8.7,11.6,t), atlas=ease(8.9,13.1,t)
  ctx.save()
  ctx.translate(cx,cy)
  ctx.scale(scale,scale)
  ctx.globalCompositeOperation='lighter'
  if(fade>0) {
    for(const s of stars) {
      const p=ease(s.time-1.06,s.time,t)
      if(!p) continue
      const flash=Math.exp(-Math.abs(t-s.time)*5)
      ray(s.line,p,s.color,fade*(.35+.38*(1-p)),1.05,12+flash*26,s.ref,mode==='chapter'?'Chapter reference':mode==='incoming'?'Incoming reference':'Direct reference')
      if(p===1) {
        glow(...s.end,20+flash*18,s.color,fade*.72)
        for(const child of s.children) {
          const q=ease(child.start,child.start+child.duration,t)
          if(q) ray(child.line,q,child.color,fade*(q<1?.39:.17),.8,q<1?7:5,child.ref,'Second wave')
        }
      }
    }
  }
  if(atlas>0) {
    // Reveal the actual atlas canvas behind the retreating first two waves.
    ctx.globalAlpha=atlas
    ctx.drawImage($('#chart'),-500,-500,1000,1000)
    for(let i=0;i<66;i++) {
      const a=ease(8.35+i*.041,8.85+i*.041,t)
      if(a) mark(...pos(i,424),keys[i]+'.1.1','Book · opening verse')
      if(a) glow(...pos(i,424),15+18*(1-a),hue(i),a)
    }
  }
  const power=(.11+.89*ease(0,1.2,t))*(1-.88*atlas)
  const pulse=1+.065*Math.sin(t*4)+.62*Math.exp(-Math.pow((t-1.31)*4,2))
  glow(0,0,182*pulse,gold,power*.46)
  glow(0,0,55*pulse,gold,power)
  flare(0,0,60*pulse,power)
  ctx.restore()
  ctx.textAlign='center'
  ctx.globalCompositeOperation='source-over'
  const base=Math.max(unit,Math.min(w/580,h/860))
  function textAt(str,x,y,size,alpha,color='#fff2cf',face='Georgia') {
    ctx.globalAlpha=clamp(alpha)
    ctx.font=size+'px '+face
    ctx.fillStyle=color
    ctx.shadowColor='#010410'
    ctx.shadowBlur=7
    ctx.fillText(str,x,y)
    ctx.shadowBlur=0
  }
  const title=ease(.12,.92,t)*(1-ease(1.7,2.6,t))
  textAt(verseName,cx,cy+base*101,Math.min(base*51,w*1.52/verseName.length),title)
  textAt(currentId===0?'In the beginning':mode==='chapter'?'Chapter context':mode==='incoming'?'Incoming references':'Scripture connections',cx,cy+base*140,base*23,title,'#e9d6bd')
  for(const s of stars.slice(0,4)) {
    const a=ease(s.time,s.time+.4,t)*(1-ease(4.6,5.55,t))
    if(!a)continue
    const x=cx+s.end[0]*scale,y=cy+s.end[1]*scale
    const label=fmt(s.ref),fs=Math.min(base*17,w*.69/label.length)
    ctx.font=fs+'px Georgia'
    const half=ctx.measureText(label).width/2+9
    textAt(label,Math.max(half,Math.min(w-half,x)),y+(s.end[1]>0?29:-18)*base,fs,a,'#ffffff')
  }
  textAt('S C R I P T U R E   C O N S T E L L A T I O N S',cx,h*.064,base*12,.85,'#ffdfa4','Arial')
  const captions=[
    [2,4.98,verseName,summary()],
    [4.98,9.12,total?'The next connections':'End of this path',total?total.toLocaleString('en-US')+' links from those passages':'No further outgoing links'],
    [9.12,15.7,'The whole Bible',keys.length+' books   ·   '+edges.length.toLocaleString('en-US')+' sampled links']
  ]
  for(const [start,end,title,detail] of captions) {
    const a=ease(start,start+.52,t)*(1-ease(end-.45,end,t))
    if(!a)continue
    const y=Math.min(h*.884,h-65*scene.height/innerHeight-base*27)
    textAt(title,cx,y,base*31,a)
    textAt(detail,cx,y+base*27,base*17,a,'#d4e1fa','Arial')
  }
  ctx.globalAlpha=1
}
let playing=false, elapsed=0, origin=0, frame=0
function tick() {
  elapsed=Math.min(15,(performance.now()-origin)/1000)
  $('#seek').value=elapsed
  draw(elapsed)
  if(elapsed>=15) return closeFilm()
  frame=requestAnimationFrame(tick)
}
function pause() {
  cancelAnimationFrame(frame)
  playing=false
  $('#pause').textContent='Play'
}
function resume() {
  $('#hold').textContent='✦ Pause to explore stars'
  playing=true
  $('#pause').textContent='Pause'
  origin=performance.now()-elapsed*1000
  tick()
}
function openFilm() {
  pause()
  if($('#book').value!=='-1') {
    history.replaceState(null,'',shared?shareLink():'#v='+addresses[currentId])
    route()
  }
  film.hidden=false
  document.body.style.overflow='hidden'
  for(const el of document.querySelectorAll('header,main,footer')) el.inert=true
  sizeScene()
  $("#hold").textContent="✦ Pause to explore stars"
  elapsed=0
  $('#pause').focus({preventScroll:true})
  resume()
}
function closeFilm() {
  pause()
  $("#starTip").hidden=true
  film.hidden=true
  document.body.style.overflow=''
  for(const el of document.querySelectorAll('header,main,footer')) el.inert=false
  scrollTo(0,0)
  $('#replay').focus({preventScroll:true})
}
$('#pause').onclick=()=>playing?pause():resume()
$('#seek').oninput=e=>{pause();elapsed=+e.target.value;draw(elapsed)}
$('#skip').onclick=closeFilm
$('#replay').onclick=()=>{visit(currentId);openFilm()}
addEventListener('keydown',e=>{
  if(film.hidden||document.querySelector("dialog[open]"))return
  if(e.key==='Escape')closeFilm()
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('#pause').click()}
})
addEventListener('resize',()=>{if(!film.hidden){sizeScene();draw(elapsed)}})
let wasPlaying=false
$('#choose').onclick=$('#change').onclick=()=>{
  wasPlaying=playing
  pause()
  setVerse(currentId)
  verseDialog.showModal()
}
$('#cancel').onclick=()=>verseDialog.close()
verseDialog.onclose=()=>{if(wasPlaying&&!film.hidden)resume()}
$('#selection').onsubmit=e=>{
  e.preventDefault()
  wasPlaying=false
  verseDialog.close()
  visit(selection())
  build(selection())
  history.replaceState(null,'',shared?shareLink():'#v='+addresses[currentId])
  if($("#book").value!=="-1")route()
  openFilm()
}
function loadVerse(){
  if($('#journey').open)$('#journey').close()
  if($('#reader').open){resumeAfterRead=false;$('#reader').close()}
  if(verseDialog.open){wasPlaying=false;verseDialog.close()}
  if(!film.hidden)closeFilm()
  if(location.hash.startsWith('#journey='))return importJourney(location.hash.slice(9))
  const id=location.hash.startsWith('#v=')?addresses.indexOf(location.hash.slice(3)):-1
  if(id>=0){build(id);visit(id)}
  else if(!location.hash)visit(currentId)
  if((!location.hash||id>=0)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)openFilm()
}
addEventListener('hashchange',loadVerse)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()})

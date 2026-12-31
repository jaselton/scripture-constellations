// Resolve canvas coordinates against this frame, including moving light tips.
const reader=$('#reader'), tip=$('#starTip'), matches=$('#matches'), rangeVerse=$('#rangeVerse')
let resumeAfterRead=false
function nearby(e){
  const rect=scene.getBoundingClientRect()
  const x=e.clientX-rect.left, y=e.clientY-rect.top
  const radius=e.pointerType==='touch'?22:13
  return hits.map(s=>({s,d:Math.hypot(s.x*rect.width/scene.width-x,s.y*rect.height/scene.height-y)}))
    .filter(h=>h.d<=radius).sort((a,b)=>a.d-b.d).map(h=>h.s)
}
function clearTip(){
  tip.hidden=true
  scene.style.cursor=''
}
scene.onpointermove=e=>{
  if(e.pointerType==='touch')return
  const s=nearby(e)[0]
  if(!s)return clearTip()
  scene.style.cursor='pointer'
  tip.textContent=fmt(s.ref)
  tip.style.left=Math.max(108,Math.min(innerWidth-108,e.clientX))+'px'
  tip.style.top=Math.max(45,e.clientY-16)+'px'
  tip.hidden=false
}
scene.onpointerleave=clearTip
function readVerse(){
  const id=+rangeVerse.value, ref=addresses[id]
  visit(id,true)
  $('#verseTitle').textContent=fmt(ref)
  $('#verseText').textContent=kjv[id]
  $('#version').textContent=ref==='3John.1.15'?'KJV · included in 3 John 1:14':'King James Version'
  $('#esv').href='https://www.biblegateway.com/passage/?search='+encodeURIComponent(fmt(ref))+'&version=ESV'
}
function readStar(){
  const item=matches.selectedOptions[0]
  const [first,last]=item.value.split('-')
  $('#kind').textContent=item.dataset.kind
  const a=addresses.indexOf(first), b=addresses.indexOf(last||first)
  rangeVerse.replaceChildren()
  for(let i=a;i<=b;i++)rangeVerse.add(new Option(fmt(addresses[i]),i))
  $('#rangeBox').hidden=a===b
  readVerse()
}
function inspectStars(list){
  if(!list.length)return
  clearTip()
  resumeAfterRead=playing
  pause()
  $('#nearby label').firstChild.nodeValue=list===hits?'All stars':'Nearby stars'
  const seen=new Set()
  matches.replaceChildren()
  for(const {ref,kind} of list){
    if(seen.has(ref))continue
    seen.add(ref)
    const item=new Option(fmt(ref),ref)
    item.dataset.kind=kind
    matches.add(item)
  }
  $('#nearby').hidden=matches.length===1
  readStar()
  reader.showModal()
  reader.scrollTop=0
}
scene.onpointerdown=e=>{
  if(e.isPrimary&&e.button===0)inspectStars(nearby(e))
}
matches.onchange=readStar
rangeVerse.onchange=readVerse
$('#dismiss').onclick=()=>reader.close()
reader.onclose=()=>{
  if(resumeAfterRead&&!film.hidden)resume()
}
$('#startHere').onclick=()=>{
  resumeAfterRead=false
  const id=+rangeVerse.value
  reader.close()
  visit(id)
  build(id)
  history.replaceState(null,'',shared?shareLink():'#v='+addresses[id])
  openFilm()
}
$('#hold').onclick=()=>{
  if(!playing&&elapsed===8.65){inspectStars(hits);return}
  pause()
  elapsed=8.65
  $('#seek').value=elapsed
  draw(elapsed)
  clearTip()
  $('#hold').textContent='Tap a star or browse all'
}
// The atlas itself has one star per book. Its labels still filter the map.
$('#chart').onclick=e=>{
  const rect=e.currentTarget.getBoundingClientRect()
  const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
  const list=[]
  keys.forEach((k,i)=>{
    const [u,v]=pos(i,rect.width*.424)
    const d=Math.hypot(x-u,y-v)
    if(d<16)list.push({ref:k+'.1.1',kind:'Book · opening verse',d})
  })
  inspectStars(list.sort((a,b)=>a.d-b.d))
}

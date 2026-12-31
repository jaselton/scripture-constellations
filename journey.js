// A tab's own journey is independent of any shared link it opens.
const journey=$('#journey'), storageKey='scripture-constellations:trail:1'
let trail=[], cursor=-1, shared=false, restart=false
const valid=id=>Number.isInteger(id)&&id>=0&&id<addresses.length
function restore(){
  try{
    const data=JSON.parse(sessionStorage.getItem(storageKey))
    if(data&&Array.isArray(data.ids)&&data.ids.every(valid)&&Number.isInteger(data.at)&&valid(data.ids[data.at])){
      trail=data.ids
      cursor=data.at
    }
  }catch{} // Private browsing can disable storage.
}
function refresh(){
  document.querySelectorAll('.trailButton').forEach(b=>b.textContent='Journey · '+trail.length)
  if(!shared&&trail.length){
    try{sessionStorage.setItem(storageKey,JSON.stringify({ids:trail,at:cursor}))}catch{}
  }
}
function visit(id,reading=false){
  if(!valid(id)||trail[cursor]===id)return
  cursor=trail.push(id)-1
  refresh()
  if(shared)history.replaceState(null,'',shareLink())
  else if(reading&&location.hash.startsWith('#v=')){
    history.replaceState(null,'','#v='+addresses[id])
  }
}
function shareLink(){
  const url=new URL(location.href)
  url.search=''
  url.hash='journey='+trail.map(n=>n.toString(36)).join('.')+'~'+cursor.toString(36)
  return url.href
}
function importJourney(hash){
  const match=/^([0-9a-z]+(?:\.[0-9a-z]+)*)~([0-9a-z]+)$/.exec(hash)
  const ids=match?match[1].split('.').map(x=>parseInt(x,36)):[]
  const at=match?parseInt(match[2],36):-1
  if(!ids.every(valid)||!valid(ids[at])){
    showJourney()
    $('#notice').textContent='This link is incomplete. Ask for a new journey link.'
    return
  }
  shared=true
  trail=ids
  cursor=at
  build(trail[cursor])
  refresh()
  showJourney()
}
function replayStop(index){
  restart=false
  resumeAfterRead=false
  journey.close()
  if(reader.open)reader.close()
  cursor=index
  refresh()
  build(trail[index])
  history.replaceState(null,'',shared?shareLink():'#v='+addresses[currentId])
  if($('#book').value!=='-1')route()
  openFilm()
}
function renderJourney(){
  $('#journeyTitle').textContent=shared?'Shared journey':'Your journey'
  $('#notice').textContent='The link includes all '+trail.length+' stops in order. Anyone with the link can view them.'
  $('#shareUrl').hidden=true
  $('#steps').replaceChildren()
  trail.forEach((id,i)=>{
    const li=document.createElement('li'), button=document.createElement('button')
    const num=document.createElement('span'), name=document.createElement('strong'), status=document.createElement('small')
    num.textContent=i+1
    name.textContent=fmt(addresses[id])
    status.textContent=i===cursor?'Current':'Play ›'
    if(i===cursor)button.setAttribute('aria-current','step')
    button.append(num,name,status)
    button.onclick=()=>replayStop(i)
    li.append(button)
    $('#steps').append(li)
  })
  $('#newTrail').textContent=shared?'My journey':'New journey'
  $('#shareTrail').hidden=!navigator.share
}
function showJourney(){
  if(!trail.length)visit(currentId)
  restart=playing
  pause()
  clearTip()
  renderJourney()
  journey.showModal()
  $('#steps [aria-current]')?.scrollIntoView({block:'nearest'})
}
document.querySelectorAll('.trailButton').forEach(b=>b.onclick=showJourney)
$('#endJourneyView').onclick=()=>journey.close()
journey.onclose=()=>{if(restart&&!film.hidden&&!reader.open)resume()}
$('#newTrail').onclick=()=>{
  if(shared){
    shared=false
    trail=[]
    cursor=-1
    restore()
    if(!trail.length)visit(0)
    replayStop(cursor)
    return
  }
  if(trail.length>1&&!confirm('Start a new journey from this stop? Copy the current link first if you want to keep it.'))return
  trail=[trail[cursor]]
  cursor=0
  refresh()
  renderJourney()
}
function manualCopy(){
  const input=$('#shareUrl')
  input.value=shareLink()
  input.hidden=false
  input.focus()
  input.select()
  $('#notice').textContent='Copy the selected link to share this journey.'
}
$('#copyTrail').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(shareLink())
    $('#notice').textContent='Journey link copied. It includes every stop and the current position.'
  }catch{manualCopy()}
}
$('#shareTrail').onclick=async()=>{
  try{await navigator.share({title:'Scripture Constellations',url:shareLink()})}
  catch(error){if(error.name!=='AbortError')manualCopy()}
}
restore()
build(trail[cursor]??0)
refresh()
loadVerse()

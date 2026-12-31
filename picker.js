// Verse addresses use the same order as prepare.py.
const addresses=[], chapters=[]
counts.forEach((book,b)=>book.forEach((n,c)=>{
  const start=addresses.length
  for(let v=1;v<=n;v++){
    addresses.push(keys[b]+'.'+(c+1)+'.'+v)
    chapters.push([start,start+n])
  }
}))
const bounds=x=>x<0?ranges[-x-1]:[x,x]
const targetName=x=>{
  const [a,b]=bounds(x)
  return addresses[a]+(a===b?'':'-'+addresses[b])
}
const inbound=new Map()
links.forEach((row,source)=>{
  for(const x of row){
    const [a,b]=bounds(x)
    for(let v=a;v<=b;v++)if(!links[v].length){
      if(!inbound.has(v))inbound.set(v,new Set())
      inbound.get(v).add(source)
    }
  }
})
function network(id){
  let mode='direct', roots=links[id]
  if(!roots.length){
    mode='incoming'
    roots=Array.from(inbound.get(id)||[])
  }
  if(!roots.length){
    mode='chapter'
    const [start,end]=chapters[id]
    roots=Array.from(new Set(links.slice(start,end).flat())).slice(0,48)
  }
  const branches=roots.map(x=>{
    const [a,b]=bounds(x), children=[]
    for(let v=a;v<=b;v++){
      for(const dest of links[v]){
        const [lo,hi]=bounds(dest)
        if(mode==='incoming'&&lo<=id&&id<=hi)continue
        children.push(targetName(dest))
      }
    }
    return [targetName(x),children]
  })
  return {mode,branches}
}
const verseDialog=$('#picker'), books=$('#books'), chapter=$('#chapter'), verse=$('#verse')
names.forEach((name,i)=>books.add(new Option(name,i)))
function numbers(el,n){
  el.replaceChildren()
  for(let i=1;i<=n;i++)el.add(new Option(i,i))
}
function selection(){
  return addresses.indexOf(keys[books.value]+'.'+chapter.value+'.'+verse.value)
}
function updatePicker(){
  const id=selection(), {mode,branches}=network(id)
  const count=branches.length
  $('#note').textContent=mode==='direct'?count+' outgoing reference'+(count===1?'':'s'):
    mode==='incoming'?'No outgoing links. Showing '+count+' passages that point here.':
    'No direct links. Showing '+count+' sampled destinations from this chapter.'
  $('#passage').href='https://www.biblegateway.com/passage/?search='+encodeURIComponent(fmt(addresses[id]))+'&version=ESV'
}
function setVerse(id){
  const [k,c,v]=addresses[id].split('.')
  books.value=keys.indexOf(k)
  numbers(chapter,counts[books.value].length)
  chapter.value=c
  numbers(verse,counts[books.value][c-1])
  verse.value=v
  updatePicker()
}
books.onchange=()=>{numbers(chapter,counts[books.value].length);chapter.onchange()}
chapter.onchange=()=>{numbers(verse,counts[books.value][chapter.value-1]);updatePicker()}
verse.onchange=updatePicker
for(const key of ['Gen.1.1','Ps.23.1','John.3.16','Rom.8.28']){
  const b=document.createElement('button')
  b.type='button'
  b.textContent=fmt(key)
  b.onclick=()=>setVerse(addresses.indexOf(key))
  $('#examples').append(b)
}

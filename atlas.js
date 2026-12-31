let seed=43,R=()=> (seed=seed*16807%2147483647)/2147483647,grid=Float32Array.from({length:65536},R)
function noise(x,y){let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,k=(a+b*256)&65535;u*=u*(3-2*u);v*=v*(3-2*v);return (grid[k]*(1-u)+grid[k+1&65535]*u)*(1-v)+(grid[k+256&65535]*(1-u)+grid[k+257&65535]*u)*v}
function skyPaint(){
let c=document.querySelector('canvas'),w=c.width=Math.min(2000,c.clientWidth*1.3)|0,h=c.height=Math.min(1500,c.clientHeight*1.3)|0,g=c.getContext('2d'),im=g.createImageData(w,h)
for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
let x=i/w,y=j/h,d=y-.42+.36*(x-.5),u=x*6,v=y*4,n=0
for(let a=.55;a>.002;a*=.54){n+=a*(noise(u,v)-.5);u=u*2.07+12;v=v*2.07+4}
let t=Math.exp(-22*(d+.32*n)**2),f=t*(.12+7*Math.pow(Math.abs(n+.06),2.1))*(.7+R()*.6),m=Math.exp(-32*((x-.5)**2+(y-.42)**2)),z=R()*3
im.data[k++]=2+z+f*(18+99*x*x)+m*65;im.data[k++]=6+z+f*(115-78*x)+m*32;im.data[k++]=18+z+f*165+m*12;im.data[k++]=255}
g.putImageData(im,0,0)
for(let i=0;i<12000;i++){let x=R()*w,y=R()*h,r=.22+R()**8*1.35;g.fillStyle='rgba(220,237,255,'+(R()*.8+.1)*(1-.8*y/h)+')';g.beginPath();g.arc(x,y,r,0,7);g.fill();if(r>1.5){g.fillRect(x-5,y,10,.6);g.fillRect(x,y-5,.6,10)}}
}
const names='Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalms|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation'.split('|')
const $=s=>document.querySelector(s), idx=s=>keys.indexOf(s.split('.')[0])
const pos=(i,r)=>[Math.sin((i+.5)*Math.PI/33)*r,-Math.cos((i+.5)*Math.PI/33)*r]
const hue=i=>i<39?'#70e2ff':'#c3a1ff'
keys.forEach((k,i)=>{
 $('#book').add(new Option(names[i],i))
 const b=document.createElement('button'),[x,y]=pos(i,46)
 b.style='left:'+(50+x)+'%;top:'+(50+y)+'%;color:'+hue(i)
 b.textContent=k;b.title=names[i];b.onclick=()=>show(i);$('#labels').append(b)
})
function fmt(s){
 let [u,v]=s.split('-'),[k,c,n]=u.split('.'),t=names[idx(u)]+' '+c+':'+n
 if(v){let [l,d,m]=v.split('.');t+='–'+(l!==k?fmt(v):d!==c?d+':'+m:m)}
 return t
}
function show(i){
 $('#book').value=i
 let all=i===-1,rows=edges.filter(([a,b])=>all||(i===-2?a==='Gen.1.1':idx(a)===i||idx(b)===i))
 $('#tag').textContent=rows.length.toLocaleString('en-US')+' cross-references'
 $('#heading').textContent=all?'The whole Bible':i===-2?'Genesis 1:1':names[i]
 $('#intro').textContent=all?'Follow the arcs between 66 books. Select a star’s label to trace one book’s connections.':i===-2?'Every outgoing link from the opening verse in this dataset. Choose a pair to read both passages.':'Incoming and outgoing links in the sample. Choose a pair to read both passages.'
 let refs=$('#refs');refs.replaceChildren();refs.scrollTop=0
 let offset=0
 function more(){
 for(let [a,b] of rows.slice(offset,offset+60)){
 let link=document.createElement('a');link.textContent=fmt(a)+'  →  '+fmt(b)
 link.href='https://www.biblegateway.com/passage/?search='+encodeURIComponent(link.textContent.replace('  →  ','; ').replaceAll('–','-'))+'&version=ESV';link.target='_blank';link.rel='noopener';refs.append(link)}
 offset+=60
 if(offset<rows.length){let btn=document.createElement('button');btn.textContent='More passages';btn.onclick=()=>{btn.remove();more()};refs.append(btn)}}
 more()
 let c=$('#chart'),g=c.getContext('2d');c.width=c.height=1800;g.translate(900,900);g.scale(1.8,1.8);g.globalCompositeOperation='lighter'
 seed=49
 const active=new Set()
 for(let [a,b,v] of rows){
 let j=idx(a),k=idx(b);active.add(j);active.add(k)
 let x=j+(R()-.5)*.72,y=k+(R()-.5)*.72,r=130+R()*32+85*Math.sin((j+k)*.24)
 g.beginPath();g.moveTo(...pos(x,424));g.bezierCurveTo(...pos(x+.8,r),...pos(y-.8,r),...pos(y,424))
 g.lineWidth=all?.68:1.05;g.globalAlpha=all?(v>170?.34:.035):i===-2?.6:.15
 g.strokeStyle=all?(j<39&&k<39?'#349eda':j>=39&&k>=39?'#9459ff':'#eb9945'):hue(j===i||i===-2?k:j);g.stroke()
 }
 g.globalAlpha=1
 for(let j=0;j<66;j++){
 let [x,y]=pos(j,424),hot=j===i||i===-2&&j===0
 g.globalAlpha=active.has(j)?1:.24
 g.strokeStyle=hot?'#ffc870':hue(j);g.lineWidth=2;g.beginPath();g.arc(0,0,433,Math.PI*(j/33-.498),Math.PI*((j+1)/33-.502));g.stroke()
 g.fillStyle=hot?'#ffe284':'white';g.shadowColor=g.strokeStyle;g.shadowBlur=20
 g.beginPath();g.arc(x,y,hot?8:3.4,0,7);g.fill();g.fill();g.shadowBlur=0
 }
}
function route(){
 let group=location.hash==='#lifegroup'
 $('main').hidden=group;$('article').hidden=!group
 $('#studyTab').classList.toggle('active',group);$('#mapTab').classList.toggle('active',!group)
 if(!group)show(location.hash==='#genesis'?-2:-1)
 scrollTo(0,0)
}
$('#studyTab').onclick=$('#lesson').onclick=()=>location.hash='lifegroup'
$('#focus').onclick=()=>location.hash='genesis'
$('#mapTab').onclick=$('#reset').onclick=()=>{location.hash='atlas';route()}
$('#book').onchange=e=>show(+e.target.value)
for(let name of ['Meeting date and session','Teacher or substitute','Breakfast','Next passage and teacher']){
 let label=document.createElement('label');label.textContent=name;let input=document.createElement('input');input.autocomplete='off';label.append(input);$('#fields').append(label)}
skyPaint();onhashchange=route;route()

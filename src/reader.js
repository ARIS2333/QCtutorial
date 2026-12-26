const $=s=>document.querySelector(s), page=$('article'), nav=$('#course nav')
const lessons=Object.fromEntries(
 [...document.querySelectorAll('template[data-lesson]')].map(t=>[t.dataset.lesson,t.id])
)
const order=Object.values(lessons)
// 拆分小节后，旧书签仍定位到原来的推导。
const previousSections=new Map()
for(const key of order){
 const src=document.getElementById(key).content
 for(const h of src.querySelectorAll('[data-previous]')) previousSections.set(h.dataset.previous,h.id)
}
function sectionId(){
 const hash=location.hash.slice(1)
 return previousSections.get(hash)||hash
}
const current=()=>{
 const key=sectionId().split('/')[0].replace(/-app$/,"")
 return order.includes(key)?key:order[0]
}
const topics=Object.fromEntries(order.map(id=>{
 const src=document.getElementById(id).content
 return [id,[...src.querySelectorAll('h2,h3,blockquote,.abstract p')].map(el=>el.textContent.toLowerCase())]
}))
const folded=new Set()
function catalog(){
 const q=$('#search').value.trim().toLowerCase()
 const branch=(key,title,body,open)=>body
  ?'<details data-key="'+key+'" '+(q||open?'open':'')+'><summary>'+title+'</summary>'+body+'</details>':''
 nav.innerHTML='<small>课程目录</small>'+stages.map(([t,list],i)=>{
  const units=[]
  list.forEach((entry,j)=>{
   const label=groups[i]?.[j]
   if(label||!units.length)units.push({label:label||'',key:i+'-'+j,rows:[]})
   const unit=units[units.length-1],id=lessons[i+'-'+j]
   const number=String(i).padStart(2,'0')+'/'+entry.slice(0,2)
   if(![number,t,unit.label,entry].some(v=>v.toLowerCase().includes(q))&&!topics[id]?.some(v=>v.includes(q)))return
   unit.rows.push(id?'<a href="#'+id+'">'+entry+'</a>':'<div>'+entry+'</div>')
  })
  const body=units.map(({label,key,rows})=>label?branch(key,label,rows.join(''),!folded.has(key)):rows.join('')).join('')
  return branch(String(i),String(i).padStart(2,'0')+'　'+t,body,expanded.has(String(i)))
 }).join('')+'<footer>灰色条目为待开课内容</footer>'
 mark()
}
const expanded=new Set()
nav.addEventListener('toggle',e=>{
 if($('#search').value.trim()||!e.target.matches('details'))return
 const {open,dataset:{key}}=e.target
 if(key.includes('-'))open?folded.delete(key):folded.add(key)
 else open?expanded.add(key):expanded.delete(key)
},true)
function mark(){
 nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.hash==='#'+current()))
 const active=nav.querySelector('.active')
 for(let el=active?.parentElement;el&&el!==nav;el=el.parentElement)if(el.matches('details'))el.open=true
}
const sections=$('#sections'), header=$('header')
const mobile=matchMedia('(max-width:850px)'), narrow=matchMedia('(max-width:1150px)')
function panels(panel){
 document.body.classList.toggle('show',panel==='course'&&mobile.matches)
 document.body.classList.toggle('show-outline',panel==='outline'&&narrow.matches)
 $('#menu').setAttribute('aria-expanded',mobile.matches?panel==='course':!document.body.classList.contains('hide-course'))
 $('#outline-toggle').setAttribute('aria-expanded',panel==='outline')
 if(panel==='outline')revealHeading(sections.children[activeHeading])
}
let headings=[],activeHeading=-1,scheduled=false
function updateOutline(){
 scheduled=false
 const top=header.getBoundingClientRect().bottom+24
 let index=-1
 for(const h of headings){
  if(h.getBoundingClientRect().top>top)break
  index++
 }
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2)index=headings.length-1
 if(index===activeHeading)return
 sections.children[activeHeading]?.removeAttribute('aria-current')
 activeHeading=index
 const link=sections.children[index]
 if(!link){sections.scrollTop=0;return}
 link.setAttribute('aria-current','location')
 revealHeading(link)
}
function revealHeading(link){
 if(!link)return
 const box=link.getBoundingClientRect(),frame=sections.getBoundingClientRect()
 if(box.bottom>frame.bottom||box.top<frame.top)sections.scrollTop+=box.top-frame.top-frame.height/3
}
function scheduleOutline(){
 if(!scheduled){scheduled=true;requestAnimationFrame(updateOutline)}
}
function buildOutline(id){
 headings=[...page.querySelectorAll('h2,h3')]
 activeHeading=-1
 sections.replaceChildren(...headings.map((heading,k)=>{
  if(!heading.id)heading.id=id+'/heading-'+(k+1)
  const link=document.createElement('a')
  link.href='#'+heading.id
  link.className=heading.tagName==='H3'?'subheading':''
  link.textContent=heading.textContent
  return link
 }))
 sections.scrollTop=0
}
function measureHeader(){
 document.documentElement.style.setProperty('--header-height',header.offsetHeight+'px')
 scheduleOutline()
}
new ResizeObserver(measureHeader).observe(header)
window.addEventListener('scroll',scheduleOutline,{passive:true})
window.addEventListener('resize',scheduleOutline)
for(const media of [mobile,narrow])media.addEventListener('change',()=>panels())
function jump(){
 const target=document.getElementById(sectionId())
 if(target&&page.contains(target))target.scrollIntoView()
 else window.scrollTo(0,0)
 scheduleOutline()
}
const phaseFigureHTML=`<figure data-description="等幅叠加态的布洛赫向量沿赤道转动。沿 x 和 y 测得正结果的概率分别为 (1+cos φ)/2 和 (1+sin φ)/2，沿 z 始终为一半。">
 <svg viewBox="0 0 240 220" role="img" aria-label="布洛赫球赤道上的量子态">
 <defs><radialGradient id="glow" cx=".3" cy=".25" r=".8"><stop stop-color="white"/><stop offset="1" stop-color="#b4ded8"/></radialGradient></defs>
 <g stroke="#75aba7" fill="none"><circle cx="120" cy="110" r="84" fill="url(#glow)"/><ellipse cx="120" cy="110" rx="84" ry="34"/><ellipse cx="120" cy="110" rx="34" ry="84" stroke-dasharray="3 4"/><path d="M120 12V208M21 110H220"/></g>
 <text x="128" y="18">z</text><text x="223" y="114">x</text><text x="128" y="73">y</text>
 <line x1="120" y1="110" id="vector" stroke="#00685e" stroke-width="3"/><circle id="point" r="6" fill="#dd693c"/></svg>
 <section><strong>相对相位 φ</strong><output></output>
 <input type="range" min="0" max="360" value="60" aria-label="相对相位">
 <div>沿 z 向上　50%</div><meter value=".5"></meter><div id="px"></div><meter id="bar"></meter><div id="py"></div><meter id="bar-y"></meter></section>
 <figcaption>图 1.1　等幅叠加态的布洛赫球表示。橙点表示态矢量对应的球面点。</figcaption></figure>`
function experiment(){
 $('#phase-figure').innerHTML=phaseFigureHTML
 const slider=$('#phase-figure input')
 slider.oninput=()=>{
 const a=slider.value*Math.PI/180,c=Math.cos(a),p=(1+c)/2
 for(const [k,v] of [['x',120+84*c],['y',110-34*Math.sin(a)]]){
 $('#point').setAttribute('c'+k,v);$('#vector').setAttribute(k+'2',v)}
 const py=(1+Math.sin(a))/2
 $('#bar-y').value=py;$('#py').textContent='沿 y 向上　'+Math.round(py*1000)/10+'%'
 $('#phase-figure output').value=slider.value+'°';$('#bar').value=p;$('#px').textContent='沿 x 向上　'+Math.round(p*1000)/10+'%'
 };slider.oninput()
}
function plot(id,dot,compute){
 const slider=document.getElementById(id)
 if(!slider)return
 slider.oninput=()=>{
  const [x,y,caption]=compute(Number(slider.value))
  const point=document.getElementById(dot)
  point.setAttribute('cx',x)
  point.setAttribute('cy',y)
  if($('#chord')){
   $('#chord').setAttribute('x2',x)
   $('#chord').setAttribute('y2',y)
  }
  $('.values').textContent=caption
 }
 slider.oninput()
}
function spinAngles(){
 const slider=$('#spin-angle-input')
 if(!slider)return
 const figure=slider.closest('figure')
 function draw(name,x,y,dx,dy,length,radius,sweep){
  const ray=figure.querySelector('#'+name+'-ray')
  const end=figure.querySelector('#'+name+'-end')
  for(const [axis,value] of [['x',x+length*dx],['y',y+length*dy]]){
   ray.setAttribute(axis+'2',value)
   end.setAttribute('c'+axis,value)
  }
  const start=sweep?[x,y-radius]:[x+radius,y]
  figure.querySelector('#'+name+'-arc').setAttribute('d',
   `M${start.join(' ')}A${radius} ${radius} 0 0 ${sweep} ${x+radius*dx} ${y+radius*dy}`)
 }
 slider.oninput=()=>{
  const degrees=Number(slider.value), t=degrees*Math.PI/180
  draw('axis',95,122,Math.sin(t),-Math.cos(t),72,28,1)
  draw('state',253,190,Math.cos(t/2),-Math.sin(t/2),120,40,0)
  $('#axis-label').textContent=degrees+'°'
  $('#half-label').textContent=degrees/2+'°'
  const positive=Math.round(50000*(1+Math.cos(t)))
  figure.querySelector('output').textContent=
   `θ = ${degrees}°　θ/2 = ${degrees/2}°　正出口 ${positive/1000}%　负出口 ${(100000-positive)/1000}%`
 }
 slider.oninput()
}
function spinSpread(){
 const slider=$('#spread-angle')
 const figure=slider.closest('figure')
 slider.oninput=()=>{
  const angle=Number(slider.value), t=angle*Math.PI/180
  const z=Math.sin(t), x=Math.cos(t), pos=40+4*angle
  const guide=$('#spread-guide')
  guide.setAttribute('x1',pos)
  guide.setAttribute('x2',pos)
  for(const [id,value] of [['#spread-z',z],['#spread-x',x]]){
   $(id).setAttribute('cx',pos)
   $(id).setAttribute('cy',235-170*value)
  }
  figure.querySelector('output').textContent=
   `θ = ${angle}°　ΔSz = ${z.toFixed(3)} × ℏ/2　ΔSx = ${x.toFixed(3)} × ℏ/2　乘积 = ${(z*x).toFixed(3)} × (ℏ/2)²`
 }
 slider.oninput()
}
function larmorPrecession(){
 const slider=$('#larmor-time')
 const output=slider.closest('figure').querySelector('output')
 slider.oninput=()=>{
  const degrees=Number(slider.value), t=degrees*Math.PI/180
  const x=Math.cos(t), y=Math.sin(t), pos=40+degrees
  const coord=v=>(Math.abs(v)<0.0005?0:v).toFixed(3)
  $('#larmor-vector').setAttribute('transform',`rotate(${-degrees} 137 106)`)
  $('#larmor-proj').setAttribute('d',`M${137+78*x} 106V${106-78*y}H137`)
  $('#larmor-phi').textContent=`φ = ${degrees}°`
  $('#larmor-x').textContent='x = '+coord(x)
  $('#larmor-y').textContent='y = '+coord(y)
  const cursor=$('#larmor-cursor')
  cursor.setAttribute('x1',pos)
  cursor.setAttribute('x2',pos)
  const readings=[]
  for(const [axis,v] of [['x',x],['y',y],['z',0]]){
   const point=$('#larmor-p'+axis)
   point.setAttribute('cx',pos)
   point.setAttribute('cy',332-62*v)
   readings.push(`P(+${axis}) = ${Number((50*(1+v)).toFixed(2))}%`)
  }
  const time=({0:'0',45:'T/8',90:'T/4',135:'3T/8',180:'T/2',225:'5T/8',270:'3T/4',315:'7T/8',360:'T'})[degrees]||degrees+'T/360'
  const label=`t = ${time}　φ = ${degrees}°`
  slider.setAttribute('aria-valuetext',label)
  output.textContent=label+'　'+readings.join('　')
 }
 slider.oninput()
}
function densityDisk(){
 const angle=$('#pure-angle'), coherence=$('#pure-coherence')
 const output=angle.closest('figure').querySelector('output')
 function update(){
  const phi=Number(angle.value)*Math.PI/180, eta=Number(coherence.value)/100
  const x=eta*Math.cos(phi), y=eta*Math.sin(phi)
  const cx=119+92*x, cy=129-92*y
  $('#pure-proj').setAttribute('d',`M${cx} 129V${cy}H119`)
  $('#pure-radius').setAttribute('x2',cx)
  $('#pure-radius').setAttribute('y2',cy)
  $('#pure-point').setAttribute('cx',cx)
  $('#pure-point').setAttribute('cy',cy)
  $('#pure-degrees').textContent=angle.value+'°'
  $('#pure-eta').textContent=eta.toFixed(2)
  angle.setAttribute('aria-valuetext',angle.value+'°')
  coherence.setAttribute('aria-valuetext',eta.toFixed(2))
  const readings=[`φ = ${angle.value}°`,`η = ${eta.toFixed(2)}`]
  for(const [key,v] of [['x',x],['y',y],['z',0],['purity',eta*eta]]){
   const p=(1+v)/2, isPurity=key==='purity'
   const label=isPurity?'纯度':`P(+${key})`
   const value=isPurity?String(Number(p.toFixed(5))):Number((100*p).toFixed(2))+'%'
   $('#pure-bar-'+key).setAttribute('width',153*p)
   $('#pure-label-'+key).textContent=value
   readings.push(label+' = '+value)
  }
  output.replaceChildren()
  for(const reading of readings){
   const item=document.createElement('span')
   item.style.whiteSpace='nowrap'
   item.textContent=reading
   if(output.childElementCount)output.append('　')
   output.append(item)
  }
 }
 angle.oninput=coherence.oninput=update
 update()
}
function lampMeasurement(){
 const weight=$('#lamp-q'), phase=$('#lamp-phi')
 const output=weight.closest('figure').querySelector('output')
 const percent=p=>Number((100*p).toFixed(1))+'%'
 function update(){
  const q=Number(weight.value)/100, phi=Number(phase.value)*Math.PI/180
  const green=0.9*q+0.2*(1-q)
  const contrast=Math.sqrt(0.18*q*(1-q))/green
  $('#lamp-green').setAttribute('width',392*green)
  $('#lamp-green-label').textContent='绿灯 '+percent(green)
  $('#lamp-red-label').textContent='红灯 '+percent(1-green)
  $('#lamp-amount').textContent=percent(q)
  $('#lamp-degrees').textContent=phase.value+'°'
  weight.setAttribute('aria-valuetext',percent(q))
  phase.setAttribute('aria-valuetext',phase.value+'°')
  const readings=[`q = ${percent(q)}，φ = ${phase.value}°，绿灯 ${percent(green)}，红灯 ${percent(1-green)}`]
  for(const [axis,shift] of [['x',contrast*Math.cos(phi)],['y',contrast*Math.sin(phi)]]){
   const probabilities=[0.5+shift,0.5-shift,0.5]
   probabilities.forEach((p,i)=>{
    $('#lamp-'+axis+i).setAttribute('width',228*p)
    $('#lamp-label-'+axis+i).textContent=percent(p)
   })
   readings.push(`P(+${axis} | 绿) 依次为 ${probabilities.map(percent).join('、')}`)
  }
  output.textContent=readings.join('。')+'。'
 }
 weight.oninput=phase.oninput=update
 update()
}
function blochDemo(){
 const fig=page.querySelector('.bloch-demo')
 const [theta,phi]=fig.querySelectorAll('input')
 const {cos,sin,PI}=Math, rad=PI/180
 // Orthographic projection, with the observer above the equatorial plane.
 const tilt=22*rad
 function project([x,y,z]){
  return [170+128*(-.6*x+.8*y),173+128*(sin(tilt)*(.8*x+.6*y)-cos(tilt)*z)]
 }
 const polar=(t,p)=>[sin(t)*cos(p),sin(t)*sin(p),cos(t)]
 const path=points=>'M'+points.map(project).join('L')
 const arc=(end,fn)=>path(Array.from({length:81},(_,i)=>fn(end*i/80)))
 const draw=(name,d)=>fig.querySelector('[data-'+name+']').setAttribute('d',d)
 draw('grid',[0,PI/2].map(p=>arc(2*PI,t=>polar(t,p))).join(''))
 draw('equator',arc(2*PI,p=>polar(PI/2,p)))
 const axes=fig.querySelector('[data-axes]')
 for(const [i,label] of ['x','y','z'].entries()){
  const axis=n=>[0,1,2].map(j=>j===i?n:0)
  const [x,y]=project(axis(1.29))
  axes.insertAdjacentHTML('beforeend','<path d="'+path([axis(-1.09),axis(1.15)])+'" stroke="#44716b"/><text x="'+x+'" y="'+(y+5)+'">'+(i===2?' +z  |0⟩':'+'+label)+'</text>')
 }
 axes.insertAdjacentHTML('beforeend','<text x="170" y="334">−z  |1⟩</text>')
 function update(){
  const t=theta.valueAsNumber*rad,p=phi.valueAsNumber*rad
  const r=polar(t,p),foot=[r[0],r[1],0],origin=[0,0,0]
  const scale=(v,k)=>v.map(x=>x*k)
  draw('shadow',path([origin,foot,r]))
  draw('theta',arc(t,a=>scale(polar(a,p),.39)))
  draw('phi',Math.abs(sin(t))<1e-8?'':arc(p,a=>scale(polar(PI/2,a),.58*sin(t))))
  draw('vector',path([origin,r]))
  for(const slider of [theta,phi]){
   slider.previousElementSibling.textContent=slider.value+'°'
   slider.setAttribute('aria-valuetext',slider.value+'°')
  }
  const fmt=x=>Number(x.toFixed(3))
  const probs=r.map((x,i)=>'P(+'+'xyz'[i]+') = '+Number((50*(1+x)).toFixed(1))+'%')
  fig.querySelector('output').textContent=[
   'θ = '+theta.value+'°　φ = '+phi.value+'°',
   '|ψ⟩ ≈ '+fmt(cos(t/2))+' |0⟩ + '+fmt(sin(t/2))+' e^(i·'+phi.value+'°) |1⟩',
   'r ≈ ('+r.map(fmt).join(', ')+')',...probs
  ].join('\n')
 }
 theta.oninput=phi.oninput=update
 const presets=[[90,0],[90,180],[90,90],[90,270],[0,0],[180,0]]
 fig.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
  theta.value=presets[i][0]
  phi.value=presets[i][1]
  update()
 })
 update()
}
function read(){
 const id=current(),n=order.indexOf(id)
 if(page.dataset.lesson===id){jump();return}
 page.dataset.lesson=id
 const [i,j]=Object.keys(lessons)[n].split('-').map(Number)
 page.classList.toggle('physics-notes',i===0 || id==='qubit' || id==='tensor' || id==='joint' || id==='bell')
 page.innerHTML='<small>'+stages[i][0]+'　 /　 '+String(j+1).padStart(2,'0')+'</small>'+document.getElementById(id).innerHTML
 if(id==='physics-map') blochDemo()
 if(id==='qubit') experiment()
 if(id==='bell'){
  const angle=$('#bell-angle'), out=angle.closest('figure').querySelector('output')
  angle.oninput=()=>{
   const c=Math.abs(Math.sin(Number(angle.value)*Math.PI/360))
   $('#bell-bar').setAttribute('width',310*c)
   out.textContent='φ = '+angle.value+'°，并发度 = '+c.toFixed(3)
  }
  angle.oninput()
 }
 if(id==='spin-angle') spinAngles()
 if(id==='uncertainty') spinSpread()
 if(id==='precession') larmorPrecession()
 if(id==='density-dynamics') densityDisk()
 if(id==='general-measure') lampMeasurement()
 plot('weight','entropyDot',v=>{
  const p=v/100
  const h=p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p)
  return [50+420*p,203-165*h,'p = '+p.toFixed(2)+'　纠缠熵 '+h.toFixed(3)+' 比特']
 })
 plot('separation','stateDot',v=>{
  const t=v*Math.PI/180,d=Math.sin(t/2)
  return [153+100*Math.sin(t),144-100*Math.cos(t),v+'°　D = '+d.toFixed(3)+'　最优成功率 '+(50+50*d).toFixed(1)+'%']
 })
 const link=(key,prev)=>key?'<a href="#'+key+'">'+(prev?'← ':'')+document.getElementById(key).content.querySelector('h1').textContent+(prev?'':' →')+'</a>':'<span></span>'
 page.insertAdjacentHTML('beforeend','<div class="turn">'+link(order[n-1],true)+link(order[n+1],false)+'</div>')
 $('#crumb').textContent='课程目录 / '+stages[i][0]+' / '+page.querySelector('h1').textContent
 buildOutline(id)
 document.title=$('h1').textContent+' · 量子计算研习录'
 for(const root of [page,sections])renderMathInElement(root,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}]})
 mark()
 measureHeader()
 jump()
}
$('#menu').onclick=()=>{
 if(mobile.matches)panels(document.body.classList.contains('show')?null:'course')
 else {document.body.classList.toggle('hide-course');panels()}
}
$('#outline-toggle').onclick=()=>panels(document.body.classList.contains('show-outline')?null:'outline')
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]')
 if(link){
  panels()
  if(link.getAttribute('href')===location.hash){e.preventDefault();jump()}
 }else if(!e.target.closest('#course,#outline,#menu,#outline-toggle'))panels()
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')panels()})
$('#search').oninput=catalog
window.onhashchange=read
let readingSize=100
function setReadingSize(percent){
 const anchor=headings[activeHeading]
 const before=anchor?.getBoundingClientRect().top
 readingSize=Math.max(70,Math.min(200,percent))
 page.style.setProperty('--scale',readingSize/100)
 $('#smaller').disabled=readingSize===70
 $('#larger').disabled=readingSize===200
 $('#reset-size').textContent=readingSize+'%'
 $('#reset-size').setAttribute('aria-label','当前正文大小 '+readingSize+'%，点击恢复默认字号')
 if(anchor)window.scrollBy(0,anchor.getBoundingClientRect().top-before)
 scheduleOutline()
}
$('#smaller').onclick=()=>setReadingSize(readingSize-10)
$('#larger').onclick=()=>setReadingSize(readingSize+10)
$('#reset-size').onclick=()=>setReadingSize(100)
panels();catalog();read()

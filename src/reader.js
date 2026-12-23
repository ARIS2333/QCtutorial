const $=s=>document.querySelector(s), page=$('article'), nav=$('nav')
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
function catalog(){
 const q=$('#search').value.trim().toLowerCase()
 nav.innerHTML='<small>课程目录</small>'+stages.map(([t,list],i)=>{
 let group='',heading=''
 const items=list.map((x,j)=>{
  const label=groups[i]?.[j]
  if(label){group=label;heading='<h3>'+label+'</h3>'}
  const number=String(i).padStart(2,'0')+'/'+x.slice(0,2)
  const id=lessons[i+'-'+j]
  if(![number,t,group,x].some(v=>v.toLowerCase().includes(q)) && !topics[id]?.some(v=>v.includes(q)))return ''
  const row=heading+(id?'<a href="#'+id+'">'+x+'</a>':'<div>'+x+'</div>')
  heading=''
  return row
 }).join('')
 return items?'<details '+(!i||q?'open':'')+'><summary>0' +i+'　'+t+'</summary>'+items+'</details>':''
 }).join('')+'<footer>灰色条目为待开课内容</footer>'
 mark()
}
function mark(){
 nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.hash==='#'+current()))
 const active=nav.querySelector('.active')
 if(active) active.closest('details').open=true
}
function experiment(){
 $('#phase-figure').insertAdjacentHTML('afterbegin',`<figure data-description="等幅叠加态的布洛赫向量沿赤道转动。沿 x 和 y 测得正结果的概率分别为 (1+cos φ)/2 和 (1+sin φ)/2，沿 z 始终为一半。">
 <svg viewBox="0 0 240 220" role="img" aria-label="布洛赫球赤道上的量子态">
 <defs><radialGradient id="glow" cx=".3" cy=".25" r=".8"><stop stop-color="white"/><stop offset="1" stop-color="#b4ded8"/></radialGradient></defs>
 <g stroke="#75aba7" fill="none"><circle cx="120" cy="110" r="84" fill="url(#glow)"/><ellipse cx="120" cy="110" rx="84" ry="34"/><ellipse cx="120" cy="110" rx="34" ry="84" stroke-dasharray="3 4"/><path d="M120 12V208M21 110H220"/></g>
 <text x="128" y="18">z</text><text x="223" y="114">x</text><text x="128" y="73">y</text>
 <line x1="120" y1="110" id="vector" stroke="#00685e" stroke-width="3"/><circle id="point" r="6" fill="#dd693c"/></svg>
 <section><strong>相对相位 φ</strong><output></output>
 <input type="range" min="0" max="360" value="60" aria-label="相对相位">
 <div>沿 z 向上　50%</div><meter value=".5"></meter><div id="px"></div><meter id="bar"></meter><div id="py"></div><meter id="bar-y"></meter></section>
 <figcaption>图 1.1　等幅叠加态的布洛赫球表示。橙点表示态矢量对应的球面点。</figcaption></figure>`)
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
function read(){
 const id=current(),n=order.indexOf(id)
 const [i,j]=Object.keys(lessons)[n].split('-').map(Number)
 page.classList.toggle('physics-notes',i===0 || id==='qubit' || id==='tensor' || id==='joint' || id==='bell')
 page.innerHTML='<small>'+stages[i][0]+'　 /　 '+String(j+1).padStart(2,'0')+'</small>'+document.getElementById(id).innerHTML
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
 $('#crumb').textContent='课程目录　/　'+stages[i][0]
 document.title=$('h1').textContent+' · 量子计算研习录'
 renderMathInElement(page,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}]})
 mark()
 const target=document.getElementById(sectionId())
 if(target && page.contains(target))target.scrollIntoView()
 else window.scrollTo(0,0)
}
$('#menu').onclick=()=>document.body.classList.toggle('show')
nav.onclick=e=>{if(e.target.closest('a'))document.body.classList.remove('show')}
$('#search').oninput=catalog
window.onhashchange=read
catalog();read()

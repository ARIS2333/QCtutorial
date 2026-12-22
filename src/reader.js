const $=s=>document.querySelector(s), page=$('article'), nav=$('nav')
const lessons=Object.fromEntries(
 [...document.querySelectorAll('template[data-lesson]')].map(t=>[t.dataset.lesson,t.id])
)
const order=Object.values(lessons)
const current=()=>order.includes(location.hash.slice(1).replace(/-app$/,""))?location.hash.slice(1).replace(/-app$/,""):order[0]
const topics=Object.fromEntries(order.map(id=>{
 const src=document.getElementById(id).content
 return [id,[...src.querySelectorAll('h2,.abstract p')].map(el=>el.textContent.toLowerCase())]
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
 $('#phase-figure').insertAdjacentHTML('afterbegin',`<figure>
 <svg viewBox="0 0 240 220" role="img" aria-label="布洛赫球赤道上的量子态">
 <defs><radialGradient id="glow" cx=".3" cy=".25" r=".8"><stop stop-color="white"/><stop offset="1" stop-color="#b4ded8"/></radialGradient></defs>
 <g stroke="#75aba7" fill="none"><circle cx="120" cy="110" r="84" fill="url(#glow)"/><ellipse cx="120" cy="110" rx="84" ry="34"/><ellipse cx="120" cy="110" rx="34" ry="84" stroke-dasharray="3 4"/><path d="M120 12V208M21 110H220"/></g>
 <text x="128" y="18">z</text><text x="223" y="114">x</text><text x="128" y="73">y</text>
 <line x1="120" y1="110" id="vector" stroke="#00685e" stroke-width="3"/><circle id="point" r="6" fill="#dd693c"/></svg>
 <section><strong>相对相位 φ</strong><output></output>
 <input type="range" min="0" max="360" value="60" aria-label="相对相位">
 <div>沿 z 向上　50%</div><meter value=".5"></meter><div id="px"></div><meter id="bar"></meter></section>
 <figcaption>图 1.1　等幅叠加态的布洛赫球表示。橙点表示态矢量对应的球面点。</figcaption></figure>`)
 const slider=$('figure input')
 slider.oninput=()=>{
 const a=slider.value*Math.PI/180,c=Math.cos(a),p=(1+c)/2
 for(const [k,v] of [['x',120+84*c],['y',110-34*Math.sin(a)]]){
 $('#point').setAttribute('c'+k,v);$('#vector').setAttribute(k+'2',v)}
 $('output').value=slider.value+'°';$('#bar').value=p;$('#px').textContent='沿 x 向上　'+Math.round(p*1000)/10+'%'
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
function read(){
 const id=current(),n=order.indexOf(id)
 const [i,j]=Object.keys(lessons)[n].split('-').map(Number)
 page.innerHTML='<small>'+stages[i][0]+'　 /　 '+String(j+1).padStart(2,'0')+'</small>'+document.getElementById(id).innerHTML
 if(id==='qubit') experiment()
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
 window.scrollTo(0,0)
}
$('#menu').onclick=()=>document.body.classList.toggle('show')
nav.onclick=e=>{if(e.target.closest('a'))document.body.classList.remove('show')}
$('#search').oninput=catalog
window.onhashchange=read
catalog();read()

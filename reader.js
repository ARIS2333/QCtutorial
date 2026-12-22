const $=s=>document.querySelector(s), page=$('article'), nav=$('nav')
const lessons={"0-0": "intro", "0-1": "vectors", "0-2": "operators", "0-3": "measure", "0-4": "spin", "0-5": "uncertainty", "0-6": "time", "0-7": "pure", "1-0": "qubit", "1-1": "tensor", "1-2": "joint", "1-3": "bell", "1-4": "partial", "1-5": "schmidt", "1-6": "entropy", "1-7": "distance", "1-8": "clone", "1-9": "chsh", "2-0": "circuit", "2-1": "hadamard", "2-2": "rotation", "2-3": "controlled", "2-4": "uncompute", "2-5": "arithmetic", "2-6": "teleport", "2-7": "universal", "2-8": "depth", "2-9": "numpy", "2-10": "multisim", "2-11": "qiskit", "3-0": "models", "3-1": "cost", "3-2": "classes", "3-3": "oracle", "3-4": "deutsch", "3-5": "dj", "3-6": "bv", "3-7": "grover", "3-8": "amplify", "3-9": "qft", "3-10": "qpe", "3-11": "qae", "3-12": "iterative", "3-13": "encoding", "3-14": "hhl", "3-15": "block"}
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

// Read unrendered templates so KaTeX output never duplicates the source TeX.
function markdownExport(id) {
 const pad=n=>String(n).padStart(2,'0')
 const locationOf=key=>Object.keys(lessons).find(k=>lessons[k]===key)
 const [i,j]=locationOf(id).split('-').map(Number)
 const title=stages[i][1][j].slice(3)
 const number=pad(i)+'/'+pad(j+1)
 const abstractOf=key=>document.getElementById(key).content.querySelector('.abstract p').textContent.trim()
 const catalogLines=['# 量子计算研习录 · '+number+' '+title,'','## 本节摘要','',abstractOf(id),'',
  '## 阅读背景','',
  '读者有大学物理背景，熟悉微积分、复数与线性代数的基本运算，正在复习量子力学、学习量子计算，并为参与本科与硕士课程设计做准备。重点是理解算法、电路、编码和纠错的工作机制，能独立分析小规模例子。讲解当前页时请沿用教材的记号，说明物理含义、关键推导和可手算的例子，避免自测、基础算术讲解和冗长的一般性证明。','',
  '## 全书目录与前文摘要','',
  '目录中仅为当前页之前已编写的小节附上摘要，说明教材已介绍的知识，不代表读者已掌握。当前页之后仅列标题。']
 stages.forEach(([name,list],a)=>{
  catalogLines.push('','### '+pad(a)+' '+name,'')
  list.forEach((entry,b)=>{
   const group=groups[a]?.[b]
   if(group)catalogLines.push('','**'+group+'**','')
   catalogLines.push('- '+(a===i&&b===j?'**'+entry+'（当前页）**':entry))
   const key=lessons[a+'-'+b]
   if(key && (a<i || (a===i && b<j)))catalogLines.push('  - 摘要：'+abstractOf(key))
  })
 })
 const src=document.getElementById(id).content.cloneNode(true)
 for(const a of src.querySelectorAll('a')){
  const dest=a.getAttribute('href')
  const key=dest.startsWith('#')&&locationOf(dest.slice(1))
  const ref=key&&key.split('-').map(Number)
  a.replaceWith(ref?a.textContent+'（见 '+pad(ref[0])+'/'+pad(ref[1]+1)+'）':
   a.hasAttribute('download')?'文件：`'+a.textContent.replace(/^下载 /,'')+'`':'['+a.textContent+']('+dest+')')
 }
 const blocks=[catalogLines.join('\n'),'---','## '+number+' '+title]
 for(const el of src.childNodes){
  const t=el.textContent.trim()
  if(el.nodeName==='H1'||el.classList?.contains('abstract'))continue
  if(el.matches?.('figure, #phase-figure')){
   const fig=el.id==='phase-figure'?page.querySelector('#phase-figure figure'):el
   const info=[fig.querySelector('figcaption').textContent,fig.dataset.description]
   const live=el.id==='phase-figure'?fig:el.querySelector('input')&&page.querySelector('#'+el.querySelector('input').id)?.closest('figure')
   if(live)info.push('当前读数：'+(el.id==='phase-figure'?'φ = '+live.querySelector('output').value+'，沿 z 向上 50%，'+live.querySelector('#px').textContent:live.querySelector('output').textContent))
   blocks.push(info.filter(Boolean).map(x=>'> '+x).join('\n>\n'))
  }else if(el.nodeName==='H2')blocks.push('### '+t)
  else if(el.nodeName==='PRE')blocks.push('```python\n'+t+'\n```')
  else if(el.nodeName==='TABLE'){
   const rows=Array.from(el.rows,r=>'| '+Array.from(r.cells,c=>c.textContent.replaceAll('|\\psi','\\lvert\\psi').replaceAll('|','\\|')).join(' | ')+' |')
   rows.splice(1,0,'|'+ ' --- |'.repeat(el.rows[0].cells.length))
   blocks.push(rows.join('\n'))
  }else if(el.classList?.contains('math'))blocks.push('$$\n'+t.slice(2,-2).trim()+'\n$$')
  else if(t)blocks.push(t)
 }
 return {name:number.replace('/','-')+' '+title+'.md',content:blocks.join('\n\n')+'\n'}
}
$('#export-md').onclick=()=>{
 const {name,content}=markdownExport(current())
 const url=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}))
 const a=document.createElement('a')
 a.href=url
 a.download=name
 document.body.append(a)
 a.click()
 a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}

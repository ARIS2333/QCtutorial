// Read unrendered templates so KaTeX output never duplicates the source TeX.
function exportKeys(id,scope){
 if(scope==='all')return order
 const chapter=document.getElementById(id).dataset.lesson.split('-')[0]+'-'
 const prior=order.slice(0,order.indexOf(id)+1)
 if(scope==='through')return prior
 if(scope==='page')return [id]
 return (scope==='chapter'?order:prior).filter(key=>document.getElementById(key).dataset.lesson.startsWith(chapter))
}
function markdownExport(id,scope='page') {
 const keys=exportKeys(id,scope)
 const suffix={page:'',chapterToHere:'本章至当前页',chapter:'本章全部',through:'全书至当前页',all:'全书全部内容'}[scope]
 const pad=n=>String(n).padStart(2,'0')
 const locationOf=key=>Object.keys(lessons).find(k=>lessons[k]===key)
 const [i,j]=locationOf(id).split('-').map(Number)
 const title=stages[i][1][j].slice(3)
 const number=pad(i)+'/'+pad(j+1)
 const abstractOf=key=>document.getElementById(key).content.querySelector('.abstract p').textContent.trim()
 const catalogLines=['# 量子计算研习录 · '+number+' '+title,'','## 本节摘要','',abstractOf(id),'',
  '## 阅读背景','',
  '读者有大学物理背景，熟悉微积分、复数与线性代数的基本运算，正在复习量子力学、学习量子计算，并为参与本科与硕士课程设计做准备。重点是理解算法、电路、编码和纠错的工作机制，能独立分析小规模例子。讲解当前页时请沿用教材的记号，说明物理含义、关键推导和可手算的例子，避免自测、基础算术讲解和冗长的一般性证明。','',
  scope==='page'?'## 全书目录与前文摘要':'## 全书目录','',
  scope!=='page'?'正文范围为「'+suffix+'」，共 '+keys.length+' 节。目录标明当前页。':'目录中仅为当前页之前已编写的小节附上摘要，说明教材已介绍的知识，不代表读者已掌握。当前页之后仅列标题。']
 stages.forEach(([name,list],a)=>{
  catalogLines.push('','### '+pad(a)+' '+name,'')
  list.forEach((entry,b)=>{
   const group=groups[a]?.[b]
   if(group)catalogLines.push('','**'+group+'**','')
   catalogLines.push('- '+(a===i&&b===j?'**'+entry+'（当前页）**':entry))
   const key=lessons[a+'-'+b]
   if(scope==='page' && key && (a<i || (a===i && b<j)))catalogLines.push('  - 摘要：'+abstractOf(key))
  })
 })
 const blocks=[catalogLines.join('\n')]
 for(const lessonId of keys){
  const [a,b]=locationOf(lessonId).split('-').map(Number)
  blocks.push('---','## '+pad(a)+'/'+pad(b+1)+' '+stages[a][1][b].slice(3)+(lessonId===id&&scope!=='page'?'（当前页）':''))
  if(lessonId!==id)blocks.push('**摘要** '+abstractOf(lessonId))
  const src=document.getElementById(lessonId).content.cloneNode(true)
  const phase=src.querySelector('#phase-figure')
  if(phase)phase.innerHTML=phaseFigureHTML
  for(const a of src.querySelectorAll('a')){
   const dest=a.getAttribute('href')
   const [lesson,section]=dest.slice(1).split('/')
   const key=dest.startsWith('#')&&locationOf(lesson)
   const ref=key&&key.split('-').map(Number)
   a.replaceWith(ref?a.textContent+'（见 '+pad(ref[0])+'/'+pad(ref[1]+1)+(section?' 第 '+section.split('-')[0]+' 节':'')+'）':
    a.hasAttribute('download')?'文件：`'+a.textContent.replace(/^下载 /,'')+'`':'['+a.textContent+']('+dest+')')
  }
  for(const strong of src.querySelectorAll('p strong,li strong')){
   strong.replaceWith('**'+strong.textContent+'**')
  }
  for(const el of src.childNodes){
   const t=el.textContent.trim()
   if(el.nodeName==='H1'||el.classList?.contains('abstract'))continue
   if(el.matches?.('figure, #phase-figure')){
    const fig=el.id==='phase-figure'?el.querySelector('figure'):el
    const info=[fig.querySelector('figcaption').textContent,fig.dataset.description]
    const live=lessonId===page.dataset.lesson && (phase===el?page.querySelector('#phase-figure figure'):el.querySelector('input')&&page.querySelector('#'+el.querySelector('input').id)?.closest('figure'))
    if(live)info.push('当前读数：'+(el.id==='phase-figure'?'φ = '+live.querySelector('output').value+'，沿 z 向上 50%，'+live.querySelector('#px').textContent+'，'+live.querySelector('#py').textContent:live.querySelector('output').textContent))
    blocks.push(info.filter(Boolean).map(x=>'> '+x).join('\n>\n'))
    if(fig.dataset.mermaid)blocks.push('```mermaid\n'+fig.dataset.mermaid.trim()+'\n```')
   }else if(el.nodeName==='H2')blocks.push('### '+t)
   else if(el.nodeName==='H3')blocks.push('#### '+t)
   else if(el.nodeName==='BLOCKQUOTE')blocks.push('> '+t)
   else if(el.matches?.('ul,ol')){
    blocks.push(Array.from(el.children,(item,k)=>
     (el.nodeName==='OL'?(k+1)+'. ':'- ')+item.textContent.trim()).join('\n'))
   }
   else if(el.nodeName==='PRE')blocks.push('```python\n'+t+'\n```')
   else if(el.nodeName==='TABLE'){
    const rows=Array.from(el.rows,r=>'| '+Array.from(r.cells,c=>c.textContent.replaceAll('|\\psi','\\lvert\\psi').replaceAll('|','\\|')).join(' | ')+' |')
    rows.splice(1,0,'|'+ ' --- |'.repeat(el.rows[0].cells.length))
    blocks.push(rows.join('\n'))
   }else if(el.classList?.contains('math'))blocks.push('$$\n'+t.slice(2,-2).trim()+'\n$$')
   else if(t)blocks.push(t)
  }
 }
 return {name:scope==='all'?'量子计算研习录 · 全书.md':number.replace('/','-')+' '+title+(suffix?' · '+suffix:'')+'.md',content:blocks.join('\n\n')+'\n'}
}
const exportDialog=$('#export-dialog'), exportForm=exportDialog.querySelector('form')
function previewRange(){
 const keys=exportKeys(current(),exportForm.elements.scope.value)
 const number=key=>document.getElementById(key).dataset.lesson.split('-').map((v,k)=>String(Number(v)+k).padStart(2,'0')).join('/')
 $('#export-range').textContent='正文 '+number(keys[0])+(keys.length>1?' 至 '+number(keys.at(-1)):'')+' · 共 '+keys.length+' 节 · 附全书目录'
}
$('#export-md').onclick=()=>{
 exportForm.reset()
 $('#export-current').textContent=$('#crumb').textContent.replace('课程目录 / ','')
 previewRange()
 exportDialog.showModal()
}
exportForm.onchange=previewRange
window.addEventListener('hashchange',()=>exportDialog.close())
exportForm.onsubmit=e=>{
 if(e.submitter?.value!=='download')return
 const {name,content}=markdownExport(current(),exportForm.elements.scope.value)
 const url=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}))
 const a=document.createElement('a')
 a.href=url
 a.download=name
 document.body.append(a)
 a.click()
 a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}

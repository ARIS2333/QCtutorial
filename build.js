// Build the offline reader using only Node's standard library.
const fs = require('node:fs')
const path = require('node:path')
const stages = require('./src/catalog.js')
process.chdir(__dirname)

const templates = []
const ids = new Set()
const folders = fs.readdirSync('chapters').filter(name => !name.startsWith('.')).sort()
for (const folder of folders) {
  const i = Number(folder.slice(0, 2))
  const stage = stages[i]
  if (!stage || folder !== String(i).padStart(2, '0') + '-' + stage[0])
    throw Error('目录与章名不符 ' + folder)
  const dir = path.join('chapters', folder)
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.html')).sort()) {
    const j = Number(file.slice(0, 2)) - 1
    const entry = stage[1][j]
    const src = fs.readFileSync(path.join(dir, file), 'utf8').trim()
    const match = src.match(/^<template id="([a-z][a-z0-9-]*)">\s*<h1>(.*?)<\/h1>/)
    if (!entry || file !== entry.replace(' ', '-') + '.html' || match?.[2] !== entry.slice(3))
      throw Error('文件名、标题或模板与目录不符 ' + file)
    if (ids.has(match[1]) || !src.endsWith('</template>') || src.split('</template>').length !== 2)
      throw Error('模板重复或不完整 ' + file)
    ids.add(match[1])
    templates.push(src.replace('<template ', `<template data-lesson="${i}-${j}" `))
  }
}
const layout = fs.readFileSync('src/layout.html', 'utf8')
if (!templates.length || layout.split('<!-- lessons -->').length !== 2)
  throw Error('缺少正文或页面插槽错误')
const html = layout.replace('<!doctype html>', '<!doctype html>\n<!-- 由 node build.js 生成，请编辑 chapters/ 和 src/layout.html -->\n')
  .replace('<!-- lessons -->', () => templates.join('\n'))
if (process.argv.includes('--check')) {
  if (html !== fs.readFileSync('index.html', 'utf8')) throw Error('请运行 node build.js 更新 index.html')
} else {
  fs.writeFileSync('index.html', html)
}
console.log('已核对 ' + templates.length + ' 节')

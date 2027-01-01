// Render the three medians measured in Blood on one runner, from one database.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { cpus, arch, release, type } from 'node:os'
const command = (app,...args) => execFileSync(app,args,{encoding:'utf8'}).trim()
const input = command('blood','run','bench.blood','--','./bloody-sqlite-browser','--bench','./web/query.mjs')
console.log(input)
const rows = [...input.matchAll(/^(point|page|scan) +(\d+) +(\d+) +(\d+)$/gm)].map(m=>m.slice(2).map(Number))
if (rows.length !== 3 || Math.min(...rows.flat()) <= 0) throw Error('Missing measurements')
const labels = ['Find row 7777','Read 50 rows after 5,000','Sum all amounts']
const names = ['sqlite3','Desktop','WASM + Node']
const colours = ['#e7dcca','#ff5366','#89cde9']
const low = Math.floor(Math.log10(Math.min(...rows.flat())))
const high = Math.ceil(Math.log10(Math.max(...rows.flat())))
const x = n => 255 + 615 * (Math.log10(n)-low) / Math.max(1,high-low)
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="424" viewBox="0 0 960 424">',
  '<title>Median elapsed time in nanoseconds. Lower is better.</title>',
  '<rect width="960" height="424" fill="#110e13"/><path fill="#d71c3a" d="M0 0h960v7H0z"/>',
  '<g font-family="sans-serif" font-size="16" fill="#fff5e3">',
  '<text x="26" y="46" font-weight="bold" font-size="24">SQLITE / MEDIAN TIME</text>',
  '<text x="930" y="45" text-anchor="end">Nanoseconds · log scale · Lower is better</text>'
]
for (let n=low; n<=high; n++) {
  const at=x(10**n)
  svg.push('<path stroke="#484247" d="M'+at+' 112v270"/><text x="'+at+'" y="406" text-anchor="middle">'+(10**n).toLocaleString('en-IE')+'</text>')
}
for (const [j,name] of names.entries()) {
  const left=34+j*196
  svg.push('<g fill="'+colours[j]+'"><circle cx="'+left+'" cy="81" r="6"/><text x="'+(left+16)+'" y="87">'+name+'</text></g>')
}
rows.forEach((row,i)=>{
  const mid=153+i*92
  svg.push('<text x="26" y="'+(mid+5)+'">'+labels[i]+'</text>')
  row.forEach((value,j)=>{
    const y=mid+(j-1)*23
    svg.push('<path stroke="#393339" d="M255 '+y+'h615"/><circle cx="'+x(value)+'" cy="'+y+'" fill="'+colours[j]+'" r="7"><title>'+names[j]+' '+value+' ns</title></circle>')
  })
})
svg.push('</g></svg>')
const wins = j => rows.filter(r=>r[j]<r[0]).length
const output = [
  '# SQLite query benchmarks','',
  'Desktop beat sqlite3 on '+wins(1)+' of 3 queries. WASM including Node startup beat sqlite3 on '+wins(2)+' of 3.',
  'All three produced identical non-empty TSV output. Small differences can reflect runner load.','',
  '![Median query time in nanoseconds, lower is better](comparison.svg)','',
  '## Median elapsed time in nanoseconds (Lower is better)','',
  '| Query | sqlite3 (ns) | Desktop (ns) | WASM + Node (ns) |','| --- | ---: | ---: | ---: |',
  ...rows.map((row,i)=>'| '+labels[i]+' | '+row.join(' | ')+' |'),'','## Method','',
  'The [Blood benchmark](bench.blood) uses one 10,000-row file on one runner. It checks row order, skips one warm-up and takes the median of 11 runs per tool and query.',
  'Timing includes process startup, file access and output capture. Desktop uses the read-only SQL pane without painting a window. The Node host starts WASM and imports the file for every query. The interactive web app reuses its worker.','',
  '- '+command('./bloody-sqlite-browser','--version')+', '+command('blood','--version')+', sqlite3 '+command('sqlite3','--version').split(' ')[0]+', Node '+process.version+'.',
  '- '+type()+' '+release()+' '+arch()+', '+cpus()[0].model+', '+cpus().length+' vCPUs.','',
  'Run **make compare** after building the [desktop and web clients](README.md).', '',
  '    blood run bench.blood -- ./bloody-sqlite-browser --bench ./web/query.mjs', ''
]
if (process.env.GITHUB_RUN_ID) output.push('[Recorded run](https://github.com/'+process.env.GITHUB_REPOSITORY+'/actions/runs/'+process.env.GITHUB_RUN_ID+')','')
writeFileSync('comparison.svg',svg.join('\n')+'\n')
writeFileSync('BENCHMARKS.md',output.join('\n'))

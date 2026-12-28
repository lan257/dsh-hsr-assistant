import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const root=fileURLToPath(new URL('../',import.meta.url)),out=join(root,'dist')
const files=['package.json','index.js','client.js','service.js','brief.js','warp.js','roster.js','update.js','locale/en.json','locale/zh.json','icon.svg','cordis.patch.yml','sync/sync.ps1','sync/collect.mjs','sync/snapshot.mjs']
const stage=mkdtempSync(join(tmpdir(),'hsr-pack-'))
try{
  mkdirSync(out,{recursive:true});for(const name of ['locale','sync'])mkdirSync(join(stage,name))
  for(const file of files){
    const data=readFileSync(join(root,file.startsWith('sync/')?'':'plugin',file),'utf8').replaceAll('\r\n','\n')
    if(/admin\.key|[a-z]:[\\/]Users[\\/]|ghp_|github_pat_|Bearer [\w-]{16}/i.test(data))throw Error('Review '+file)
    writeFileSync(join(stage,file),data)
    if(/\.m?js$/.test(file))execFileSync(process.execPath,['--check',join(stage,file)])
  }
  const cmd=process.platform==='win32'?'cmd.exe':'npm'
  const args=process.platform==='win32'?['/d','/c','npm.cmd']:[]
  const [pack]=JSON.parse(execFileSync(cmd,[...args,'pack','--ignore-scripts','--json'],{cwd:stage,encoding:'utf8'}))
  if(pack.files.map(f=>f.path).sort().join()!==files.sort().join())throw Error('Unexpected package contents')
  const bytes=readFileSync(join(stage,pack.filename)),name=`hsr-assistant-${pack.version}.tgz`
  writeFileSync(join(out,name),bytes)
  console.log(name,files.length,bytes.length,createHash('sha256').update(bytes).digest('hex'))
}finally{rmSync(stage,{recursive:true,force:true})}

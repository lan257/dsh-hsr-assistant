import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const pkg=JSON.parse(readFileSync(new URL('./package.json',import.meta.url),'utf8'))
export const info={current:pkg.version,homepage:pkg.homepage,repo:pkg.repository.url.replace(/\.git$/,'')}
const project=new URL(info.homepage).hash.slice(1)
const stable=/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/
function compare(a,b){const x=a.split('.'),y=b.split('.');return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]}
async function request(name,args){
  const res=await fetch('https://app.zephinity.xyz/mcp',{method:'POST',redirect:'error',signal:AbortSignal.timeout(12000),headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:{project,...args}}})})
  if(!res.ok)throw Error('发布服务不可用')
  const {result}=await res.json()
  if(!result||result.isError)throw Error('无法查询版本')
  return JSON.parse(result.content[0].text)
}
export async function latest(call=request){
  const versions=[]
  for(let offset=0;;){
    const r=await call('list_releases',{limit:50,offset})
    versions.push(...r.items.map(x=>x.version).filter(x=>typeof x==='string'&&stable.test(x)))
    offset+=r.items.length
    if(!r.items.length||offset>=r.total)break
    if(offset>=1000)throw Error('版本列表过长')
  }
  const version=versions.sort(compare).at(-1)
  if(!version)throw Error('暂无正式版')
  const data=await call('get_release',{version})
  const file=data.files.find(x=>x.name===`hsr-assistant-${version}.tgz`)
  if(data.project!==project||data.version!==version||!file||!/^https:\/\/app\.zephinity\.xyz\/files\/[a-f0-9-]{36}\/hsr-assistant-[0-9.]+\.tgz$/.test(file.url)||!file.url.endsWith('/'+file.name)||!/^[a-f0-9]{64}$/.test(file.sha256)||!Number.isSafeInteger(file.size)||file.size<=0||file.size>8*1024*1024)throw Error('发布文件信息异常')
  return {...info,version,available:compare(version,info.current)>0,notes:String(data.notes||'').slice(0,800),url:file.url,sha256:file.sha256,size:file.size}
}
export async function verify(expected,load=latest,download=fetch){
  const v=await load()
  if(!v.available||v.version!==expected.version||v.sha256!==expected.sha256||v.url!==expected.url)throw Error('版本有变化，请重新检查')
  const r=await download(v.url,{redirect:'error',signal:AbortSignal.timeout(20000)})
  if(!r.ok)throw Error('无法下载更新包')
  const hash=createHash('sha256');let n=0
  for await(const chunk of r.body){n+=chunk.length;if(n>v.size)throw Error('大小异常');hash.update(chunk)}
  if(n!==v.size||hash.digest('hex')!==v.sha256)throw Error('更新包校验失败')
  return v
}

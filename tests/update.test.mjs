import test from 'node:test'
import assert from 'node:assert/strict'
import {latest,verify,info} from '../plugin/update.js'
import {createHash} from 'node:crypto'
const version='20.10.0',name=`hsr-assistant-${version}.tgz`,url=`https://app.zephinity.xyz/files/00000000-0000-0000-0000-000000000000/${name}`
const sha256=createHash('sha256').update('abc').digest('hex')
const query=(patch={})=>async method=>method==='list_releases'?{items:['20.2.0','30.0.0-beta',version].map(version=>({version})),total:3}:{project:info.homepage.split('#')[1],version,files:[{name,url,size:3,sha256,...patch}]}
test('仅按数字排序正式版并拒绝其他站点及错包',async()=>{
  const x=await latest(query());assert.equal(x.version,version);assert.equal(x.available,true)
  for(const patch of [{name:'bad.tgz'},{url:url.replace('.xyz','.xyz.example.org')},{size:-1},{sha256:'bad'}])await assert.rejects(latest(query(patch)))
})
test('安装前核对用户确认的版本、链接和包内容',async()=>{
  const x=await latest(query()),load=()=>Promise.resolve(x),download=async()=>new Response('abc')
  assert.deepEqual(await verify(x,load,download),x)
  for(const patch of [{version:'2.0.0'},{url:'file://a'},{sha256:'bad'}])await assert.rejects(verify({...x,...patch},load,download))
  for(const bytes of ['abcx','abb','ab'])await assert.rejects(verify(x,load,async()=>new Response(bytes)))
})

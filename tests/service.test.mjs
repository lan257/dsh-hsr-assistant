import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync, realpathSync, mkdirSync, existsSync } from 'node:fs'
import { join, basename, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { service, syncScript } from '../plugin/service.js'
import { fixture } from './snapshot-fixture.mjs'

function sandbox(t) {
  const base=realpathSync(tmpdir())
  const root=mkdtempSync(join(base,'hsr-assistant-test-'))
  t.after(()=>{
    assert.equal(dirname(realpathSync(root)),base)
    assert.match(basename(root),/^hsr-assistant-test-[\w-]{6}$/)
    rmSync(root,{recursive:true})
  })
  return root
}
function isolated(t,launch) {
  const root=sandbox(t)
  const names=['Tingyun','Fugue','Trailblazer','Clara','Tribbie','Hyacine','Firefly','Ruan Mei','Lingsha','Castorice','Pela','Gallagher','Robin','Luocha','Herta','Asta','Natasha']
  writeFileSync(join(root,'latest.json'),JSON.stringify(fixture(names)))
  return service(root,launch)
}

test('安装包优先读取内部同步脚本，首次使用不附带账号、协助或预填队伍',t=>{
  const root=sandbox(t),folder=join(root,'plugin'),scripts=join(folder,'sync')
  assert.equal(existsSync(syncScript()),true)
  assert.equal(syncScript(folder),join(root,'sync','sync.ps1'))
  mkdirSync(scripts,{recursive:true});writeFileSync(join(scripts,'sync.ps1'),'')
  assert.equal(syncScript(folder),join(scripts,'sync.ps1'))
  assert.equal(syncScript(join(root,'@local','hsr-assistant')),join(root,'@local','hsr-assistant','sync','sync.ps1'))
  const fresh=service(root)('view')
  assert.equal(fresh.count,0);assert.deepEqual(fresh.extra,[]);assert.ok(fresh.teams.flat().every(x=>!x))
  const v=isolated(t)('view')
  assert.deepEqual(v.trial,[]);assert.ok(v.characters.every(c=>c.type==='listed'))
})

test('战绩按页完整列出，精确匹配优先，避免把停云当作忘归人',t=>{
  const call=isolated(t),all=[]
  let offset=0
  do {
    const r=call('characters',{offset})
    all.push(...r.characters.map(c=>c.zh));offset=r.nextOffset
  }while(offset!==null)
  assert.equal(new Set(all).size,call('status').count)
  assert.equal(call('detail',{query:'停云'}).character.name,'Tingyun')
  assert.equal(call('detail',{query:'记忆主'}).character.name,'Trailblazer')
  assert.equal(call('detail',{query:'Clara'}).character.zh,'克拉拉')
  assert.match(call('detail',{query:'不存在的角色'}).error,/没有匹配/)
  assert.match(call('compare',{key:'../latest.json'}).error,/未找到/)
})

test('回归协助只可进入符合条件的阵容，截止时间生效，别名不能规避重复',t=>{
  const call=isolated(t),v=call('view')
  assert.equal(call('save',{identity:{name:'Tribbie',type:'trial'},teams:v.presets,mode:'normal'}).revision,1)
  assert.ok(call('team',{mode:'arbitration'}).errors.some(e=>e.includes('缇宝')))
  assert.ok(call('team',{until:'2000-01-01T00:00'}).errors.some(e=>e.includes('截止')))
  const teams=[v.presets[0],v.fallback,v.presets[2]]
  assert.equal(call('team',{teams,mode:'permanent'}).ok,true)
  assert.ok(call('team',{teams:teams.slice(0,1),mode:'arbitration'}).warnings.some(e=>e.includes('缺 2 队')))
  teams[2][0]='记忆主'
  assert.match(call('team',{teams}).errors.join(''),/重复/)
})

test('仅保存用户提交的预算，空白、零值、保底和并发冲突分开处理',t=>{
  const call=isolated(t)
  assert.equal(call('plan').worst,1260)
  assert.equal(call('save',{revision:0,budget:{jade:320,starlight:39,pity:89,guaranteed:true}}).revision,1)
  assert.equal(call('plan').current,3)
  assert.equal(call('plan').worst,1081)
  assert.equal(call('plan',{budget:{jade:null,starlight:0}}).current,0)
  assert.match(call('save',{revision:0,budget:{jade:0}}).error,/另一页面/)
  assert.ok(call('save',{revision:1,budget:{pity:90}}).error)
  assert.equal(call('plan').current,3)
  assert.equal(call('plan',{budget:{lc:true}}).worst,1241)
})

test('导出保留单列协助和范围，排除资产、草稿、身份凭据',t=>{
  const call=isolated(t),v=call('view'),until='2027-01-10T12:00'
  const r=call('save',{revision:0,identity:{name:'Clara',type:'owned'},budget:{jade:100},teams:v.presets,mode:'normal',until})
  assert.equal(r.revision,1)
  assert.equal(call('save',{revision:1,identity:{name:'Tribbie',type:'trial'}}).revision,2)
  const snapshot=call('export')
  assert.equal(snapshot.until,until)
  assert.equal(snapshot.characters.find(c=>c.name==='Clara').type,'owned')
  assert.ok([...snapshot.characters,...snapshot.extra].some(c=>c.zh==='缇宝'&&c.type==='trial'))
  assert.ok(snapshot.scope.includes('已装备'))
  assert.doesNotMatch(JSON.stringify(snapshot),/"(uid|token|cookie|budget|teams|jade)"/i)
})

test('同步过程防止重复启动，失败保留上一次战绩',t=>{
  let finish,count=0
  const call=isolated(t,cb=>{finish=cb;count++}),before=call('export')
  call('sync');call('sync')
  assert.equal(count,1)
  assert.equal(call('syncStatus').sync.state,'running')
  finish(false)
  assert.equal(call('syncStatus').sync.state,'error')
  assert.deepEqual(call('export'),before)
  call('sync');finish(true)
  assert.equal(call('syncStatus').sync.state,'done')
})

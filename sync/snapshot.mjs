import {mkdir,readFile,writeFile,rename,unlink} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {join} from 'node:path'
import {homedir} from 'node:os'

// Never persist user state inside an installation directory replaced by an update.
const data = join(homedir(),'.dsh','dsh_wechat','starrail','data')
const check = (ok,message) => { if(!ok) throw Error(message) }
const integer = (v,min=0,max=1000000) => Number.isInteger(v) && min<=v && v<=max
const value = v=>Number.isFinite(v) && v>=0 && v<1000000
const label = s=>typeof s==='string' && s.trim() && s.length<120 && !/\d{7,}|[\r\n]/.test(s)
const slots = ['Head','Hands','Body','Feet','Planar Sphere','Link Rope']
export function validate(s,expected,previous,identity={}) {
  check(s && s.source==='https://act.hoyolab.com/app/community-game-records-sea/rpg/index.html#/hsr' && Number.isFinite(Date.parse(s.capturedAt)),'来源或时间缺失')
  check(integer(expected,1,500) && Array.isArray(s.characters) && s.characters.length===expected,'缺少角色页')
  const names = new Set(s.characters.map(c=>c.name))
  check(names.size===expected,'存在重复角色')
  for (const c of s.characters) {
    const bad = k=>`角色 ${s.characters.indexOf(c)+1} 的 ${k} 数据不完整`
    check(label(c.name) && integer(c.level,1,80) && (c.eidolon===null || integer(c.eidolon,0,6)),bad('基础'))
    const l=c.cone
    check(l===null || (l && label(l.name) && integer(l.level,1,80) && integer(l.rank,1,5)),bad('光锥'))
    check(Array.isArray(c.traces) && integer(c.traces.length,4,8) && c.traces.every(t=>integer(t,1,20)),bad('行迹'))
    for (const key of ['hp','atk','def','spd','crit','cdmg','dmg','break','err','heal','ehr','res','elation']) check(value(c.stats?.[key]),bad(key))
    check(label(c.stats.element) && ['hp','atk','def','spd','err'].every(k=>c.stats[k]>0),bad('面板'))
    check(Array.isArray(c.relics) && new Set(c.relics.map(r=>r.slot)).size===c.relics.length,bad('装备槽'))
    for (const r of c.relics) {
      check(slots.includes(r.slot) && integer(r.level,0,15) && label(r.main) && value(r.value) && r.value>0 && typeof r.percent==='boolean',bad('遗器主词条'))
      check(Array.isArray(r.subs) && integer(r.subs.length,r.level===15?4:0,4) && r.subs.every(u=>label(u.key) && value(u.value) && u.value>0 && typeof u.percent==='boolean'),bad('遗器副词条'))
    }
  }
  if (previous) {
    check(Date.parse(s.capturedAt)>Date.parse(previous.capturedAt),'采集时间不晚于旧快照')
    for (const c of previous.characters) if(!['trial','unknown'].includes(identity[c.name])) {
      const fresh=s.characters.find(k=>k.name===c.name)
      const changedPath = ['Trailblazer','March 7th'].includes(c.name) && fresh?.stats?.element!==c.stats.element
      check(fresh && fresh.level>=c.level && (changedPath || c.eidolon===null || (fresh.eidolon!==null && fresh.eidolon>=c.eidolon)),'已持有角色缺失或等级星魂回退')
    }
  }
  for (const key of ['power','daily','weekly','points']) {
    const limit=s.notes?.[key==='power'?'maxPower':key+'Max']
    check(integer(limit,1) && integer(s.notes[key],0,limit),`日常 ${key} 缺失`)
  }
  check(integer(s.notes.reserve),'后备开拓力缺失')
  check(s.endgame?.length===4 && ['Anomaly Arbitration','Forgotten Hall','Pure Fiction','Apocalyptic Shadow'].every((k,i)=>s.endgame[i].name===k),'战绩页缺失')
  for(const e of s.endgame) check(label(e.period) && (['no_clearance','no_data'].includes(e.status) || (e.status==='record' && [e.stars,e.score,e.attempts].some(value))),'战绩内容缺失')
}

export async function publish(snapshot,expected,dir=data) {
  const latest=join(dir,'latest.json')
  const old=await readFile(latest,'utf8').catch(e=>{if(e.code!=='ENOENT') throw e})
  const previous=old===undefined ? null : JSON.parse(old)
  if(previous) validate(previous,previous.characters.length)
  const prefs=await readFile(join(dir,'plan.json'),'utf8').catch(e=>{if(e.code!=='ENOENT') throw e})
  validate(snapshot,expected,previous,prefs?JSON.parse(prefs).identity:undefined)
  const history=join(dir,'history')
  await mkdir(history,{recursive:true})
  async function commit(path,content) {
    const temp=path+'.'+randomUUID()+'.tmp'
    try {
      await writeFile(temp,content,{flag:'wx'})
      await rename(temp,path)
    } finally { await unlink(temp).catch(e=>{if(e.code!=='ENOENT') throw e}) }
  }
  if(previous) {
    const date = new Date(Date.parse(previous.capturedAt)+8*3600000).toISOString().slice(0,10)
    await commit(join(history,date+'.json'),old)
  }
  await commit(latest,JSON.stringify(snapshot,null,2)+'\n')
}

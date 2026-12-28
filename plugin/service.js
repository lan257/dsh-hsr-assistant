import {readFileSync,readdirSync,writeFileSync,renameSync,mkdirSync,existsSync} from 'node:fs'
import {basename,dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {homedir} from 'node:os'
import {spawn} from 'node:child_process'
import {warp} from './warp.js'
import {decorate,match,presets,fallback,teamCheck,changes} from './roster.js'
const dataDir=join(homedir(),'.dsh','dsh_wechat','starrail','data')
// Installed archives contain sync/ next to this module. The source tree keeps it next to plugin/.
export function syncScript(folder=dirname(fileURLToPath(import.meta.url))){
  const packaged=join(folder,'sync','sync.ps1')
  return basename(folder)==='plugin'&&!existsSync(packaged)?join(folder,'..','sync','sync.ps1'):packaged
}
const json=(file,fallback)=>{try{return JSON.parse(readFileSync(file,'utf8'))}catch(e){if(e.code==='ENOENT')return fallback;throw Error('无法读取本地数据，请检查 JSON 快照和计划文件')}}
const initial={target:6,owned:0,lc:false}
const bounds={jade:1e8,tickets:1e6,starlight:1e7,extra:1e6,owned:7,target:6,pity:89,lcPity:79}
export function plan(input={}) {
  const data={...initial}
  for(const [key,max] of Object.entries(bounds)){
    const v=input[key]
    if(v==null||v==='')continue
    if(!Number.isInteger(v)||v<0||v>max)throw Error(`${key} 需填 0 到 ${max} 的整数`)
    data[key]=v
  }
  for(const k of ['guaranteed','lc','lcGuaranteed'])if(input[k]!=null){if(typeof input[k]!=='boolean')throw Error('保底选项无效');data[k]=input[k]}
  const starlightTickets=Math.floor((data.starlight||0)/20)
  const result=warp({...data,tickets:(data.tickets||0)+starlightTickets})
  const missing=['jade','tickets','starlight','pity','guaranteed',...data.lc?['lcPity','lcGuaranteed']:[]].filter(k=>data[k]==null)
  return {data,starlightTickets,missing,...result}
}
function startSync(report){
  if(process.platform!=='win32')throw Error('战绩同步需要 Windows、PowerShell 7 和 ego lite')
  const file=syncScript()
  if(!existsSync(file))throw Error('未找到本地同步脚本')
  const pwsh=[process.env.LOCALAPPDATA&&join(process.env.LOCALAPPDATA,'Programs','PowerShell','7','pwsh.exe'),process.env.ProgramFiles&&join(process.env.ProgramFiles,'PowerShell','7','pwsh.exe')].find(f=>f&&existsSync(f))
  if(!pwsh)throw Error('缺少 PowerShell 7')
  const child=spawn(pwsh,['-NoProfile','-NonInteractive','-File',file],{cwd:dirname(file),windowsHide:true,stdio:'ignore'})
  child.once('error',()=>report(false));child.once('close',code=>report(code===0))
}
export function service(dir=dataDir,launch=startSync){
  const latest=join(dir,'latest.json'),prefs=join(dir,'plan.json'),history=join(dir,'history')
  let sync={state:'idle'}
  function run(action,args={}){
    const settings=json(prefs,{})
    const base=json(latest,{capturedAt:null,characters:[],notes:{},endgame:[]})
    const characters=base.characters.map(c=>decorate(c,settings)),capturedAt=base.capturedAt
    const extra=Object.entries(settings.identity||{}).filter(([name,type])=>type==='trial'&&!characters.some(c=>c.name===name)).map(([name])=>decorate({name,manual:true}))
    const pool=[...characters,...extra]
    const find=q=>match(pool,q,true)[0]
    const teams=settings.teams||Array.from({length:3},()=>['','','','']),mode=settings.mode||'normal',until=settings.until||''
    const budget=settings.budget||initial
    const historyKeys=existsSync(history)?readdirSync(history).filter(f=>/^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().reverse():[]
    const compare=key=>{
      if(!key)return null
      if(!historyKeys.includes(key))throw Error('未找到这一天的快照')
      return changes(characters,json(join(history,key)))
    }
    const status={capturedAt,count:characters.length,notes:base.notes,endgame:base.endgame,sync,until,trial:characters.filter(c=>c.type==='trial').map(c=>c.zh),unknown:characters.filter(c=>c.type==='unknown').map(c=>c.zh),historyKeys,source:base.source||'HoYoLAB',scope:'战绩展示的角色及已装备物品。listed 表示战绩列出，未单独核实永久持有。协助身份根据本人说明或手动标记。'}
    switch(action){
      case 'status':return {...status,extra}
      case 'export':return {capturedAt,source:status.source,scope:status.scope,characters,extra,until,notes:status.notes,endgame:status.endgame}
      case 'characters':{
        const list=match(characters,args.query||'').map(({zh,name,type,level,eidolon,cone,traces,issues,stats})=>({zh,name,type,level,eidolon,cone,traces,issues,spd:stats.spd}))
        const offset=Math.max(0,Math.trunc(args.offset||0))
        return {capturedAt,total:list.length,characters:list.slice(offset,offset+16),nextOffset:offset+16<list.length?offset+16:null}
      }
      case 'detail':{
        const c=find(args.query)||match(characters,args.query)[0]
        if(!c||!args.query)throw Error('没有匹配的角色，请先查询角色列表')
        if(!find(args.query)&&match(characters,args.query).length>1)throw Error('匹配多个角色，请提供完整名称')
        return {capturedAt,character:c}
      }
      case 'plan':return plan({...budget,...args.budget})
      case 'compare':return {capturedAt,historyKeys,comparison:compare(args.key||historyKeys[0])}
      case 'team':return {capturedAt,...teamCheck(pool,args.teams||teams,args.mode||mode,args.until??until)}
      case 'syncStatus':return {sync,capturedAt}
      case 'sync':{
        if(sync.state==='running')return {sync}
        const state={state:'running',startedAt:new Date().toISOString()}
        launch(ok=>{if(sync===state)sync={state:ok?'done':'error',message:ok?'已同步':'未完成同步，请检查 ego 中 HoYoLAB 的登录和英文战绩页。原快照保留。'}})
        sync=state;return {sync}
      }
      case 'save':{
        if((args.revision??0)!==(settings.revision??0))throw Error('另一页面已更新计划，请重新载入后再改')
        const next={...settings,revision:(settings.revision||0)+1}
        if(args.budget)next.budget=plan(args.budget).data
        if(args.teams){
          teamCheck(pool,args.teams,args.mode,until)
          if(args.teams.some(row=>row.length!==4||row.some(q=>typeof q!=='string'||q.length>80||q&&!find(q))))throw Error('请从角色列表重新选择队员')
          next.teams=args.teams;next.mode=args.mode
        }
        if(args.identity){
          const {name,type}=args.identity
          if(!find(name)||!['listed','trial','unknown','owned'].includes(type))throw Error('身份标注无效')
          next.identity={...next.identity,[find(name).name]:type}
        }
        if(args.until!==undefined){if(typeof args.until!=='string'||args.until&&(!Number.isFinite(Date.parse(args.until))||args.until.length>30))throw Error('截止时间无效');next.until=args.until}
        mkdirSync(dir,{recursive:true});writeFileSync(prefs+'.tmp',JSON.stringify(next,null,2));renameSync(prefs+'.tmp',prefs)
        return {revision:next.revision}
      }
      case 'view':return {...status,characters,extra,teams,mode,budget,presets:presets.map(row=>row.map(q=>find(q)?q:'')),fallback:fallback.map(q=>['owned','listed'].includes(find(q)?.type)?q:''),revision:settings.revision||0,comparison:compare(historyKeys[0]),result:plan(budget)}
      default:throw Error('不支持的查询')
    }
  }
  return (action,args)=>{try{return JSON.parse(JSON.stringify(run(action,args)))}catch(e){return {error:e.code?'本地文件或同步程序不可用':e.message.slice(0,180)}}}
}

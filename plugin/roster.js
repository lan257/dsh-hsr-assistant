const names = {
  Firefly:'流萤',Fugue:'忘归人','Ruan Mei':'阮梅',Lingsha:'灵砂',Castorice:'遐蝶',Trailblazer:'开拓者',Tribbie:'缇宝',Hyacine:'风堇',Pela:'佩拉',Gallagher:'加拉赫',Clara:'克拉拉',Robin:'知更鸟',Tingyun:'停云',Luocha:'罗刹',Acheron:'黄泉','Astra Yao':'耀嘉音','Aeon ★ Aha':'阿哈',
  'Dan Heng':'丹恒','March 7th':'三月七',Natasha:'娜塔莎',Herta:'黑塔','The Herta':'大黑塔',Bronya:'布洛妮娅',Gepard:'杰帕德',Welt:'瓦尔特',Himeko:'姬子',Bailu:'白露',Yanqing:'彦卿',Seele:'希儿','Jing Yuan':'景元','Silver Wolf':'银狼',Kafka:'卡芙卡',Blade:'刃','Fu Xuan':'符玄',Jingliu:'镜流',Topaz:'托帕','Topaz & Numby':'托帕&账账','Topaz and Numby':'托帕&账账',Huohuo:'藿藿',Argenti:'银枝','Dr. Ratio':'真理医生',Sparkle:'花火','Black Swan':'黑天鹅',Aventurine:'砂金',Boothill:'波提欧',Jade:'翡翠',Yunli:'云璃',Jiaoqiu:'椒丘',Feixiao:'飞霄',Rappa:'乱破',Sunday:'星期日',Aglaea:'阿格莱雅',Mydei:'万敌',Anaxa:'那刻夏',Cipher:'赛飞儿',Phainon:'白厄',Saber:'Saber',Archer:'Archer',Hysilens:'海瑟音',Cerydra:'刻律德菈',Evernight:'长夜月',Cyrene:'昔涟',
  Arlan:'阿兰',Asta:'艾丝妲',Hook:'虎克',Sampo:'桑博',Serval:'希露瓦',Qingque:'青雀',Sushang:'素裳',Yukong:'驭空',Luka:'卢卡',Lynx:'玲可',Guinaifen:'桂乃芬',Hanya:'寒鸦',Xueyi:'雪衣',Misha:'米沙',Moze:'貊泽','Dan Heng • Imbibitor Lunae':'丹恒·饮月','Dan Heng • Permansor Terrae':'丹恒·腾荒'
}
const aliases = {Trailblazer:['主角','记忆主','星','穹'],Clara:['克拉拉'],Fugue:['大停云'], 'Aeon ★ Aha':['Aha']}
export const presets = [ ['流萤','忘归人','阮梅','灵砂'], ['遐蝶','开拓者','缇宝','风堇'], ['克拉拉','知更鸟','停云','罗刹'] ]
export const fallback = ['遐蝶','开拓者','佩拉','加拉赫']
export function decorate(c,prefs={}) {
  const zh=names[c.name]||c.name, issues=[]
  if(c.manual) return {...c,zh,aliases:[],issues:['仅本人说明，当前战绩未展示，面板和可用性待核实'],type:'trial'}
  if(c.level<80) issues.push(`角色 ${c.level}/80`)
  if(!c.cone) issues.push('未装备光锥')
  else if(c.cone.level<80) issues.push(`光锥 ${c.cone.level}/80`)
  if(c.traces?.length && c.traces.every(x=>x===1)) issues.push('主要行迹均为 1')
  const relics=(c.relics||[]).filter(x=>x?.level!=null)
  if(relics.length<6) issues.push(`已装备 ${relics.length}/6`)
  const low=relics.filter(x=>x.level<15).length
  if(low) issues.push(`${low} 件未到 +15`)
  const type = prefs.identity?.[c.name] || 'listed'
  return {...c,zh,aliases:aliases[c.name]||[],issues,type}
}
const norm=s=>String(s).trim().toLowerCase()
export const match=(chars,q,exact=false)=>chars.filter(c=>[c.name,c.zh,...c.aliases].some(t=>exact?norm(t)===norm(q):norm(t).includes(norm(q))))
export function teamCheck(chars,teams,mode,until,today=Date.now()) {
  if(!['normal','arbitration','permanent'].includes(mode)||!Array.isArray(teams)||!teams.length||teams.length>4)throw Error('请选择 1 至 4 队和适用玩法')
  const seen=new Map(),errors=[],warnings=[]
  if(mode==='arbitration' && teams.length<3) warnings.push(`仲裁三队方案还缺 ${3-teams.length} 队，当前仅检查已选队伍`)
  teams.forEach((team,i)=>{
    const prefix=`第 ${i+1} 队 · `
    if(!Array.isArray(team)||team.length>4)throw Error('每队最多 4 人')
    if(team.filter(Boolean).length!==4)errors.push(prefix+'未选满 4 人')
    for(const q of team.filter(Boolean)){
      const [c]=match(chars,q,true)
      if(!c){errors.push(prefix+String(q).slice(0,50)+' 未在快照中找到');continue}
      if(seen.has(c.name))errors.push(prefix+`${c.zh} 与第 ${seen.get(c.name)} 队重复`)
      seen.set(c.name,i+1)
      if(c.type==='trial') {
        if(mode!=='normal')errors.push(prefix+c.zh+' 为限时协助，该模式不可用')
        else if(until&&today>=Date.parse(until))errors.push(prefix+c.zh+' 已到设定的协助截止时间')
        else warnings.push(prefix+c.zh+' 为限时协助，请核实游戏内剩余时间')
      }
      if(c.type==='unknown') (mode==='normal'?warnings:errors).push(prefix+c.zh+' 的持有状态待确认')
      if(c.issues.length)warnings.push(prefix+c.zh+' · '+c.issues.join('，'))
    }
  })
  return {mode,teams,ok:!errors.length,errors,warnings,limit:'仅检查角色、协助与基础练度。页面没有装备实例编号，同名光锥和遗器不判冲突。'}
}
export function changes(chars,old){
  if(!old)return null
  const changes=[]
  for(const c of chars){
    const was=old.characters.find(a=>a.name===c.name),diff=[]
    if(!was)diff.push('首次出现在战绩')
    else {
      for(const [key,label] of [['level','等级'],['eidolon','星魂'],['traces','行迹']]){
        if(String(c[key])===String(was[key]))continue
        if(was[key]==null||c[key]==null)diff.push(`${label} ${c[key]==null?'本次未识别':'本次补全为 '+c[key]+'（上次未识别）'}`)
        else diff.push(`${label} ${was[key]} → ${c[key]}`)
      }
      for(const [key,label] of [['cone','光锥'],['relics','遗器'],['stats','面板']])if(JSON.stringify(was[key])!==JSON.stringify(c[key]))diff.push(label+'变动')
    }
    if(diff.length)changes.push({name:c.zh,diff})
  }
  for(const c of old.characters)if(!chars.some(a=>a.name===c.name))changes.push({name:names[c.name]||c.name,diff:['本次战绩未展示']})
  return {from:old.capturedAt,changes}
}

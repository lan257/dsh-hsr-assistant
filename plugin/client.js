window.__ModuleLoader__.load({
  id:'@local/hsr-assistant',
  factory(require){
    const React=require('react'),{createElement:h,useEffect,useState}=React
    const css=`
    .rail{--text:var(--dsw-alias-label-primary);--muted:var(--dsw-alias-label-secondary);--edge:var(--dsw-alias-border-l1);--layer:var(--dsw-alias-bg-layer-1);--accent:var(--dsw-alias-brand-primary,#5172dc);--wash:color-mix(in srgb,var(--accent) 9%,transparent);height:100%;min-height:0;width:100%;overflow:auto;color:var(--text);background:var(--dsw-alias-bg-base);font-family:inherit;font-size:14px;line-height:1.65;font-variant-numeric:tabular-nums;container-type:inline-size}
    .rail *{box-sizing:border-box}.rail .sheet{max-width:1140px;margin:auto;padding:32px clamp(16px,4cqw,52px) 60px}.rail h1,.rail h2,.rail h3,.rail p{margin:0}.rail h1{font-size:24px;font-weight:650;letter-spacing:1px}.rail h2{font-size:16px;font-weight:620}.rail h3{font-size:14px}.rail .muted,.rail small{color:var(--muted);font-size:12px}.rail .row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}.rail .spread{justify-content:space-between}.rail .stack{display:flex;flex-direction:column;gap:14px;min-width:0}.rail .card{border:1px solid var(--edge);background:var(--layer);padding:18px;border-radius:16px;min-width:0;overflow-wrap:anywhere}.rail .wide,.rail .half,.rail .metrics,.rail .gear{display:grid;grid-template-columns:1.35fr 1fr;gap:14px;align-items:start}.rail .half,.rail .gear{grid-template-columns:repeat(2,minmax(0,1fr))}.rail .metrics{grid-template-columns:repeat(auto-fit,minmax(112px,1fr));align-items:stretch;gap:9px}.rail .metric{padding:12px;border-radius:12px;background:var(--wash)}.rail .metric b{display:block;font-size:20px;font-weight:590;line-height:1.5}.rail .pill{display:inline-block;border-radius:6px;padding:2px 7px;background:var(--wash);font-size:12px;font-weight:500}.rail .band{background:linear-gradient(112deg,var(--wash),transparent);padding:19px;border-radius:16px;border:1px solid var(--edge)}
    .rail button,.rail select,.rail input{display:inline-block;min-width:0;max-width:100%;color:inherit;background:var(--layer);font:inherit;font-size:13px;line-height:20px;padding:6px 11px;border:1px solid var(--edge);border-radius:9px;cursor:pointer}.rail button:disabled{opacity:.6;cursor:wait}.rail input{cursor:text}.rail button:hover{background:var(--wash);border-color:var(--accent)}.rail button.primary{background:var(--accent);color:var(--dsw-alias-label-on-brand,white);border-color:transparent}.rail .nav{border-bottom:1px solid var(--edge);gap:22px;margin:6px 0 8px}.rail .nav button{padding:9px 0;border:0;border-bottom:2px solid transparent;border-radius:0;color:var(--muted);background:transparent;font-size:14px}.rail .nav .active{border-color:var(--accent);font-weight:600;color:var(--text)}.rail .list{max-height:62vh;overflow:auto;padding:1px 5px 1px 1px}.rail .item{border:0;border-radius:10px;display:flex;align-items:center;justify-content:space-between;text-align:left;width:100%;gap:8px;padding:10px}.rail .item.on{background:var(--wash);box-shadow:inset 3px 0 var(--accent)}.rail .divider{padding:10px 0;border-bottom:1px solid var(--edge)}.rail .divider:last-child{border:none;padding-bottom:0}.rail .warn{color:var(--dsw-alias-state-warn-primary,#b57526)}.rail .bad{color:var(--dsw-alias-state-error-primary,#ce5454)}.rail .good{color:var(--dsw-alias-state-success-primary,#25946b)}.rail .fields{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(135px,1fr))}.rail label{display:flex;flex-direction:column;gap:5px;font-size:13px}.rail .picker{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-top:8px}.rail .players{display:grid;grid-template-columns:minmax(235px,.77fr) 1.7fr;gap:16px;align-items:start}.rail .bar{height:7px;border-radius:10px;background:var(--edge);overflow:hidden}.rail .bar i{display:block;height:100%;background:var(--accent)}.rail a{color:var(--accent)}.rail .art{color:var(--accent)}.rail details summary{cursor:pointer}.rail button:focus-visible,.rail select:focus-visible,.rail input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
    @container(max-width:760px){.rail .wide,.rail .half,.rail .players{grid-template-columns:minmax(0,1fr)}.rail .list{max-height:215px}.rail .sheet{padding-top:18px}.rail .picker{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @container(max-width:460px){.rail .gear{grid-template-columns:minmax(0,1fr)}.rail .nav{gap:14px}.rail .card{padding:13px}}
    .rail .digest{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}.rail .feedlink{color:var(--text);font-weight:560;text-decoration:none}.rail .feedlink:hover{text-decoration:underline;color:var(--accent)}.rail .feedline{display:grid;gap:4px;padding:12px 0;border-top:1px solid var(--edge)}.rail .timer{white-space:nowrap;font-size:13px;font-weight:600}.rail .today{gap:6px}.rail .code{letter-spacing:.04em;font-family:monospace;user-select:all}.rail .feedline p{font-size:13px;color:var(--muted)}.rail .nav{row-gap:0}.rail .tabswitch{min-width:115px}
    @container(max-width:850px){.rail .digest{grid-template-columns:minmax(0,1fr)}}
    `
    const box=(className,...children)=>h('div',{className},...children),row=(...x)=>box('row',...x),spread=(...x)=>box('row spread',...x),stack=(...x)=>box('stack',...x),card=(...x)=>box('card stack',...x),title=t=>h('h2',null,t),muted=t=>box('muted',t),pill=t=>h('span',{className:'pill'},t),metric=(label,v,sub)=>box('metric',muted(label),h('b',null,v),sub&&muted(sub)),metrics=(...x)=>box('metrics',...x)
    const button=(text,onClick,className='',props={})=>h('button',{type:'button',className,onClick,...props},text)
    const select=(label,value,options,onChange)=>h('select',{'aria-label':label,value,onChange:e=>onChange(e.target.value)},...options.map(([v,t])=>h('option',{key:v,value:v},t)))
    const dt=s=>s?new Date(s).toLocaleString('zh-CN',{hour12:false}):'尚未同步',pct=n=>n===1?'100%':n>.999?'>99.9%':n>0&&n<.001?'<0.1%':(n*100).toFixed(1)+'%'
    const types={listed:'战绩列出',owned:'已确认持有',trial:'限时协助',unknown:'身份待确认'}
    const modes={normal:'混沌 / 虚构 / 末日',arbitration:'异相仲裁',permanent:'协助到期后'}
    const statNames={hp:'生命值',atk:'攻击力',def:'防御力',spd:'速度',crit:'暴击率',cdmg:'暴击伤害',break:'击破特攻',err:'能量恢复效率',ehr:'效果命中',res:'效果抵抗',heal:'治疗量加成',elation:'欢愉度',dmg:'属性增伤'}
    const words={'Head':'头部','Hands':'手部','Body':'躯干','Feet':'脚部','Planar Sphere':'位面球','Link Rope':'连结绳',HP:'生命',ATK:'攻击',DEF:'防御',SPD:'速度','CRIT Rate':'暴击率','CRIT DMG':'暴伤','Break Effect':'击破特攻','Effect RES':'效果抵抗','Effect Hit Rate':'效果命中','Energy Regeneration Rate':'能量恢复效率','Outgoing Healing Boost':'治疗量加成',Fire:'火',Ice:'冰',Wind:'风',Physical:'物理',Imaginary:'虚数',Quantum:'量子',Lightning:'雷'}
    for(const k of ['Fire','Ice','Wind','Physical','Imaginary','Quantum','Lightning']) words[k+' DMG Boost']=words[k]+'属性伤害提高'
    const fmt=r=>(words[r.main||r.key]||r.main||r.key)+' '+r.value+(r.percent?'%':'')
    const cones={'Dance at Sunset':'落日时起舞','Whereabouts Should Dreams Rest':'梦应归于何处','Good Night and Sleep Well':'晚安与睡颜','For Tomorrow\'s Journey':'为了明日的旅途','Make Farewells More Beautiful':'让告别，更美一些','Memories of the Past':'记忆中的模样','Resolution Shines As Pearls of Sweat':'决心如汗珠般闪耀','Quid Pro Quo':'等价交换','Dance! Dance! Dance!':'舞！舞！舞！','Perfect Timing':'此时恰好','Post-Op Conversation':'一场术后对话','Before the Tutorial Mission Starts':'新手任务开始前','Past and Future':'过往未来','Victory In a Blink':'胜利只在朝夕间','Memory\'s Curtain Never Falls':'记忆永不落幕','I Shall Be My Own Sword':'此身为剑','Texture of Memories':'记忆的质料','Something Irreplaceable':'无可取代的东西','Cruising in the Stellar Sea':'星海巡航','Night on the Milky Way':'银河铁道之夜','Planetary Rendezvous':'与行星相会','The Seriousness of Breakfast':'早餐的仪式感','Day One of My New Life':'余生的第一天','Subscribe for More!':'点个关注吧！','Time Waits for No One':'时节不居','Trend of the Universal Market':'宇宙市场趋势','River Flows in Spring':'春水初生','Geniuses\' Repose':'天才们的休憩'}
    const coneText=c=>c.cone?`${cones[c.cone.name]||c.cone.name} · Lv.${c.cone.level} S${c.cone.rank}`:'未装备光锥'
    const challenge={'Anomaly Arbitration':'异相仲裁','Forgotten Hall':'忘却之庭','Pure Fiction':'虚构叙事','Apocalyptic Shadow':'末日幻影'}
    async function api(action,args={}){
      const res=await fetch('/api/hsr-assistant',{method:'POST',headers:{'Content-Type':'application/json','X-HSR-Page':'1'},body:JSON.stringify({action,args}),cache:'no-store'})
      if(!res.ok)throw Error(`读取失败（${res.status}），请检查插件是否启用`)
      const data=await res.json();if(data.error)throw Error(data.error);return data
    }
    function download(v){
      const {capturedAt}=v
      const url=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)],{type:'application/json'}))
      const date=new Date(Date.parse(capturedAt)+8*3600000).toISOString().slice(0,10)
      const a=document.createElement('a');a.href=url;a.download='starrail-'+date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
    }
    function Icon({size=20}){return h('svg',{viewBox:'0 0 24 24',width:size,height:size,fill:'none',stroke:'currentColor',strokeWidth:1.65,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:'M12 2 14.6 9.4 22 12 14.6 14.6 12 22 9.4 14.6 2 12 9.4 9.4Z'}),h('path',{d:'M5 14Q-3 26 14 15T16 5'}))}
    // Only read the existing local notes here. Never start a browser sync on mount.
    function SidebarIcon({size}){
      const [summary,setSummary]=useState('读取本地战绩中')
      useEffect(()=>{
        let active=true
        const update=()=>api('status').then(({capturedAt,notes})=>{
          if(active)setSummary(capturedAt?`上次同步 ${dt(capturedAt)}，开拓力 ${notes.power}/${notes.maxPower}`:'尚未同步')
        }).catch(e=>{if(active)setSummary(e.message)})
        update()
        window.addEventListener('hsr-snapshot-updated',update)
        return ()=>{active=false;window.removeEventListener('hsr-snapshot-updated',update)}
      },[])
      return h('span',{role:'img','aria-label':summary,title:summary,style:{display:'inline-flex'}},h(Icon,{size}))
    }
    function Summary({v,go}){
      const n=v.notes,p=v.result,[diff,setDiff]=useState(v.comparison),[key,setKey]=useState(v.historyKeys[0]),[err,setErr]=useState('')
      useEffect(()=>{setDiff(v.comparison);setKey(v.historyKeys[0])},[v.capturedAt])
      return stack(box('band stack',spread(row(h('span',{className:'art'},h(Icon,{size:25})),title('SP 流萤 · E'+p.data.target+(p.data.lc?'S1':'')),pill(p.missing.length?'待填预算':'手填预算')),button('查看跃迁计划',()=>go(3))),metrics(metric('角色份数还需',p.needed+' 份'),metric('中位预算',p.p50+' 抽'),metric('90% 达成预算',p.p90+' 抽'),metric('硬保底上限',p.worst+' 抽')),muted('按 4.8 普通限定池估算，未来卡池规则以公告为准。')),
        box('half',stack(card(spread(title('开拓记录'),pill('HoYoLAB')),metrics(metric('开拓力',`${n.power} / ${n.maxPower}`,'后备 '+n.reserve),metric('每日实训',`${n.daily} / ${n.dailyMax}`),metric('历战余响',`${n.weekly} / ${n.weeklyMax}`),metric('周积分',`${n.points} / ${n.pointsMax}`)),muted('数值以采集时为准，点击同步可更新。')),
        card(spread(title(`角色图鉴 · ${v.count}`),button('查看角色',()=>go(1))),row(pill(v.characters.filter(c=>c.level===80).length+' 位满级'),pill(v.characters.filter(c=>c.cone).length+' 张光锥'),pill(v.characters.reduce((n,c)=>n+c.relics.length,0)+' 件遗器')),muted(`战绩内协助 · ${v.trial.join('、')||'无'}　待确认 · ${v.unknown.join('、')||'无'}`),v.extra.length>0&&muted('另有手动标记的协助未列入战绩。'),button('检查多队阵容',()=>go(2)))),
        stack(card(title('高难战绩'),...v.endgame.map(e=>box('divider',spread(h('strong',null,challenge[e.name]||e.name),pill(e.status==='record'?`${e.stars??'—'} 星 · ${e.score??'—'} 分`:e.status==='no_clearance'?'暂无通关':'暂无数据')),muted((e.period||'周期未知').replace('After the Version 4.8 update','4.8 更新后')),e.scores?.length>0&&muted(`分路 ${e.scores.join(' + ')}　挑战 ${e.attempts} 次`)))),
        card(spread(title('快照变化'),key&&select('对比日期',key,v.historyKeys.map(k=>[k,k.slice(0,10)]),async k=>{try{const r=await api('compare',{key:k});setDiff(r.comparison);setKey(k);setErr('')}catch(e){setErr(e.message)}})),err||(!diff?muted('下次完整同步后可对比变化。'):stack(muted('对比 '+dt(diff.from)),diff.changes.length?diff.changes.map(x=>h('div',{key:x.name},x.name+' · '+x.diff.join('、'))):'角色与装备未变'))))))
    }
    function Roster({v,save}){
      const [q,Q]=useState(''),[filter,F]=useState('all'),[name,N]=useState('Firefly')
      const groups={all:'全部角色',main:'预设队员',ready:'满级且装备齐全强化满',gaps:'有基础练度缺口',trial:'协助 / 待确认'}
      const list=v.characters.filter(c=>[c.zh,c.name,...c.aliases,c.cone?.name||'',cones[c.cone?.name]||''].some(s=>s.toLowerCase().includes(q.trim().toLowerCase()))&&({all:true,main:v.presets.flat().includes(c.zh),ready:!c.issues.length,gaps:c.issues.length>0,trial:['trial','unknown'].includes(c.type)})[filter])
      const c=list.find(x=>x.name===name)||list[0]
      return box('players',card(h('input',{type:'search','aria-label':'搜索角色或光锥',placeholder:'中英文角色名 / 光锥英文名',value:q,onChange:e=>Q(e.target.value)}),spread(select('分组',filter,Object.entries(groups),F),muted(`${list.length} 人`)),box('list',...list.map(x=>button(box('stack',h('span',null,h('strong',null,x.zh),'　E'+(x.eidolon??'?')+' · Lv.'+x.level),muted(x.type!=='listed'?types[x.type]:x.issues[0]||'等级与强化齐全')),()=>N(x.name),'item '+(x===c?'on':''),{key:x.name,'aria-pressed':x===c}))),muted('仅含当前战绩。未列出的协助见配队页。')),
        !c?card('没有匹配项，请修改搜索词或分组。'):stack(card(spread(row(title(c.zh),pill(`E${c.eidolon??'?'} · Lv.${c.level}`),muted(c.name)),select('身份标记，选择后自动保存',c.type,Object.entries(types),type=>save({identity:{name:c.name,type}}))),h('div',null,h('strong',null,coneText(c)),muted('行迹（战绩顺序）　'+c.traces.join(' / '))),c.issues.length>0&&box('warn',c.issues.join(' · ')),metrics(...['atk','spd','crit','cdmg'].map(k=>metric(statNames[k],c.stats[k]+(['crit','cdmg'].includes(k)?'%':'')))),box('gear',...Object.keys(statNames).filter(k=>!['atk','spd','crit','cdmg'].includes(k)).map(k=>spread(muted((k==='dmg'?words[c.stats.element]||c.stats.element:'')+statNames[k]),c.stats[k]+(['hp','def'].includes(k)?'':'%')))),muted('右上角身份选择自动保存。战绩列出只表示页面存在该角色。')),
        card(spread(title('已装备遗器'),pill(`${c.relics.length} / 6`)),box('gear',...c.relics.map(r=>box('metric',spread(h('strong',null,words[r.slot]||r.slot),pill('+'+r.level)),h('div',null,fmt(r)),...r.subs.map(u=>muted(fmt(u)+(u.rolls?'　强化 '+u.rolls+' 次':'')))))),muted('仅显示战绩可见的装备与词条，未读取仓库。'))))
    }
    function Teams({v,save}){
      const [teams,T]=useState(v.teams),[mode,M]=useState(v.mode),[until,U]=useState(v.until),[result,R]=useState(null)
      const pool=[...v.characters,...v.extra]
      useEffect(()=>{let active=true;api('team',{teams,mode,until}).then(x=>active&&R(x)).catch(e=>active&&R({errors:[e.message],warnings:[]}));return()=>{active=false}},[teams,mode,until,v.revision,v.capturedAt])
      const options=[['','选择队员'],...pool.map(c=>[c.zh,c.zh+(c.manual?' · 未列出':c.type==='trial'?' · 协助':c.type==='unknown'?' · 待确认':'')])]
      return box('wide',stack(card(spread(title('多队配置'),select('适用玩法',mode,Object.entries(modes),M)),...teams.map((team,i)=>box('divider',spread(h('strong',null,`第 ${i+1} 队`),teams.length>1&&button('移除此队',()=>T(teams.filter((_,j)=>i!==j)))),box('picker',...team.map((q,j)=>select(`第 ${i+1} 队队员 ${j+1}`,q,options.some(o=>o[0]===q)?options:[...options,[q,q+' · 缺失']],x=>T(teams.map((a,b)=>b===i?a.map((y,k)=>k===j?x:y):a))))))),row(teams.length<4&&button('添加一队',()=>T([...teams,['','','','']])),button('常用三队',()=>T(v.presets)),button('换用无协助二队',()=>T([teams[0],v.fallback,...teams.slice(2)]))),h('label',null,'协助截止时间（本机时间，选填）',h('input',{type:'datetime-local',value:until,onChange:e=>U(e.target.value)})),muted('请按游戏倒计时填写，留空时仅提醒。'),button('保存配队与截止时间',()=>save({teams,mode,until}),'primary'))),
        card(title('阵容检查'),result?stack(box(result.ok?'good':'bad',result.ok?'未发现确定冲突':`发现 ${result.errors.length} 处问题`),...result.errors.map(t=>box('bad',t)),...result.warnings.map(t=>box('warn',t)),muted(result.limit)):muted('正在检查…'),muted('异相仲裁与协助到期后的阵容排除协助和身份待确认者。开拓者请在游戏内切换记忆命途。')))
    }
    function Budget({v,save}){
      const [b,B]=useState(v.budget),[p,P]=useState(v.result),[err,E]=useState('')
      const set=(k,x)=>B({...b,[k]:x})
      useEffect(()=>{let active=true;const t=setTimeout(()=>api('plan',{budget:b}).then(x=>{if(active){P(x);E('')}}).catch(e=>{if(active){E(e.message);P(null)}}),120);return()=>{clearTimeout(t);active=false}},[b])
      const labels={jade:'星琼',tickets:'专票',starlight:'可用星芒',extra:'未来新增抽数',pity:'角色垫抽',lcPity:'光锥垫抽',guaranteed:'角色大保底',lcGuaranteed:'光锥大保底'}
      const number=(k,max)=>h('label',null,labels[k],h('input',{type:'number',min:0,max,step:1,placeholder:max?`0 – ${max}`:'未填写',value:b[k]??'',onChange:e=>set(k,e.target.value===''?null:Number(e.target.value))}))
      const choice=(k,label,opts,parse)=>h('label',null,label,select(label,String(b[k]??''),opts,x=>set(k,parse(x))))
      const guarantee=k=>choice(k,labels[k],[['','未知'],['false','否'],['true','是']],x=>x===''?null:x==='true')
      return box('wide',card(spread(title('SP 流萤 · 预算'),pill('本地手填')),box('fields',number('jade'),number('tickets'),number('starlight'),number('extra')),muted('每 160 星琼或 20 未熄的星芒折 1 抽。未来新增请填预计抽数，避免与现有资源重复。'),box('fields',choice('owned','已有目标角色',Array.from({length:8},(_,i)=>[i,i?'E'+(i-1):'未拥有']),Number),choice('target','目标星魂',Array.from({length:7},(_,i)=>[i,'E'+i]),Number),number('pity',89),guarantee('guaranteed')),choice('lc','专属光锥',[['false','只抽角色'],['true','再抽 1 张专锥']],x=>x==='true'),b.lc&&box('fields',number('lcPity',79),guarantee('lcGuaranteed')),err&&box('bad',err),row(button('保存预算',()=>save({budget:b}),'primary',{disabled:!!err}),button('还原已存值',()=>B(v.budget)))),
        p&&stack(card(title('目标达成估算'),p.missing.length>0&&box('warn','以下项目未填，暂按 0 或否试算。'+p.missing.map(k=>labels[k]).join('、')),metrics(metric('当前可折合',p.current+' 抽'),metric('加上未来收入',p.pulls+' 抽'),metric('完成全部目标',pct(p.chance)),metric('先达角色目标',pct(p.characterChance))),box('bar',h('i',{style:{width:(p.chance*100)+'%'}})),spread('期望抽数',p.expected.toFixed(1)+' 抽'),spread('50% / 90% / 95%',`${p.p50} / ${p.p90} / ${p.p95} 抽`),spread('硬保底',`${p.worst} 抽`),spread('距硬保底',p.gap?`还差 ${p.gap} 抽`:'试算预算已覆盖'),muted(`还需 ${p.needed} 份角色，最多 ${p.characterWorst} 抽。光锥最多 ${p.lcWorst} 抽。`)),card(h('details',null,h('summary',null,'计算规则与来源'),...p.assumptions.map(muted),...p.sources.map(s=>h('div',null,h('a',{href:s.url,target:'_blank',rel:'noopener noreferrer'},s.title)))))))
    }
    const asia=ms=>new Date(ms+28800000).toISOString().slice(0,16).replace('T',' ')
    const external=(url,label,link=false)=>h('a',{href:url,target:'_blank',rel:'noopener noreferrer',className:link?'feedlink':''},label)
    const remaining=ms=>{
      const m=Math.ceil(ms/60000),d=Math.floor(m/1440),hours=Math.floor(m%1440/60)
      return (d?`${d} 天 `:'')+(hours||d?`${hours} 小时 `:'')+(d?'':`${m%60} 分钟`)
    }
    function Source({source:s,label}){
      return box('row muted',external(s.url,label+' ↗'),s.updated?asia(s.updated).slice(5)+' 更新':'尚无数据',s.failed&&h('span',{className:'warn'},s.updated?'请求失败，显示缓存':'暂时无法连接'),s.partial&&h('span',{className:'warn'},s.updated?'未识别新活动时间，沿用已有日历':'暂未识别活动时间，请查看原文'))
    }
    function EventList({events,now,source}){
      const [filter,F]=useState('全部'),[expanded,X]=useState(false)
      const list=events.filter(e=>filter==='全部'||filter===e.kind||filter===(e.start>now?'待开启':'进行中')&&e.end)
      return card(spread(title('活动倒计时'),select('筛选倒计时',filter,['全部','进行中','待开启','活动','高难'].map(x=>[x,x]),F)),
        h(Source,{source,label:'国际服公告'}),muted('亚服 UTC+8 · 按下一个时间点排序，48 小时内截止的项目会标亮。'),
        box('',...list.slice(0,expanded||filter!=='全部'?list.length:5).map(e=>{
          const future=e.start>now,until=future?e.start:e.end,urgent=!future&&until&&until-now<=172800000
          return box('feedline',spread(row(pill(e.kind),external(e.url,e.name,true)),until?h('span',{className:'timer '+(urgent?'warn':future?'art':'')},remaining(until-now)+(future?'后开启':'后截止')):pill('日期待定')),
            muted(e.end?(e.start?asia(e.start)+' 至 ':'截止 ')+asia(e.end):e.note))
        }),!list.length&&muted('当前没有匹配的日程。')),
        filter==='全部'&&list.length>5&&button(expanded?'只看最近 5 项':`查看全部 ${list.length} 项日程`,()=>X(!expanded),'',{'aria-expanded':expanded}))
    }
    function Stories({brief:b,now}){
      const [range,R]=useState('recent'),[feed,F]=useState('all'),[expanded,X]=useState(false)
      const date=asia(now).slice(0,10),today=x=>asia(x.at).startsWith(date)
      const news=(feed==='community'||feed==='focus'?[]:b.news).slice(0,range==='today'||feed==='official'||expanded?16:3)
      const videos=(feed==='official'?[]:b.rumors).filter(x=>feed!=='focus'||x.focus)
      const items=[...news,...videos].filter(x=>range==='recent'||today(x)).sort((x,y)=>y.at-x.at)
      const group=official=>{
        const list=items.filter(x=>!!x.kind===official),source=official?b.sources.official:b.sources.community
        const blocked=!official&&(source.verification||b.sources.focus.verification)
        return card(spread(title(official?'官方公告与资讯':'社区爆料'),pill(official?'国际服':'未证实 · 可能剧透')),
          blocked&&box('warn','B 站要求验证，受影响的来源仅显示已有缓存。稍后会自动重试。'),
          !official&&muted('仅列近 7 天的 B 站视频标题。作者的判断和测试服数值都可能变化。'),
          box('',...list.map(x=>box('feedline',row(today(x)&&pill('今天'),!official&&x.focus&&pill('流萤'),muted((x.kind||'B 站 · 未证实')+' · '+asia(x.at).slice(5))),external(x.url,x.title+' ↗',true),x.intro&&h('p',null,x.intro))),
            !list.length&&muted(!source.updated?'暂无可用数据':range==='today'?'今天尚未收录相关消息。':'近期没有匹配消息。')),
          official&&feed==='all'&&range==='recent'&&b.news.length>3&&button(expanded?'收起官方消息':'展开更多官方消息',()=>X(!expanded),'',{'aria-expanded':expanded}),
          h(Source,{source,label:official?'星穹铁道官网':'B 站搜索'}),!official&&h(Source,{source:b.sources.focus,label:'流萤专题'}))
      }
      return stack(spread(title('消息'),row(select('发布时间',range,[['recent','最近发布'],['today','只看今天']],R),select('消息来源',feed,[['all','全部来源'],['official','只看官方'],['community','社区爆料'],['focus','流萤相关爆料']],F))),
        (feed==='all'||feed==='official')&&group(true),feed!=='official'&&group(false))
    }
    function CodeList({brief:b}){
      const [text,T]=useState(''),[msg,M]=useState(''),c=b.codes,q=text.trim().toUpperCase()
      const copy=async code=>{try{await navigator.clipboard.writeText(code);M('已复制 '+code)}catch{M('请选中兑换码手动复制')}}
      const codeLine=x=>spread(row(h('strong',{className:'code'},x.code),button('复制',()=>copy(x.code),'',{'aria-label':'复制 '+x.code})),x.result?h('span',{className:x.ok?'good':'muted'},x.result):pill('尚未尝试'))
      const history=c.history.filter(x=>x.code.toUpperCase().includes(q))
      return stack(!c.logAvailable?box('warn','无法读取或识别本机兑换日志。暂时无法统计奖励和核对新码。'):metrics(metric('成功兑换',c.success+' 次','共提交 '+c.history.length+' 次'),metric('预计星琼',c.jade,'按记录中的奖励估算'),metric('预计燃料',c.fuel,'实际以游戏邮件为准')),
        h('div',{role:'status'},msg),
        box('digest',stack(card(spread(title('待核对新码'),external('https://hsr.hoyoverse.com/gift?lang=zh','官方兑换页 ↗')),
          c.pending===null?muted('兑换记录或公开码表暂不可用，无法比对。'):c.pending.length?box('',...c.pending.map(x=>box('feedline',codeLine(x),muted(x.reward||'奖励待确认')))):muted('本次码表中没有未尝试的新码。'),
          h(Source,{source:b.sources.codes,label:'GachaFeed'})),
          card(title('自动兑换记录'),muted(c.checked?'最近巡检日志 · '+c.checked:'尚未读到巡检日志'),h('p',null,'每日 08:00 的独立任务负责自动兑换。这里仅比对公开码表和本机记录，刷新不会提交兑换。'))),
          card(spread(title('兑换历史'),h('input',{value:text,placeholder:'输入兑换码查重','aria-label':'按兑换码查找',onChange:e=>T(e.target.value)})),
            box('list',...history.map(x=>box('feedline',codeLine(x),muted(x.at))),!history.length&&muted(!c.logAvailable?'兑换日志不可用':q?'没有匹配记录。':'尚无兑换记录。')))))
    }
    function Daily({tab,go}){
      const [b,B]=useState(null),[now,N]=useState(Date.now),[loading,L]=useState(false),[error,E]=useState('')
      const pending=React.useRef(false)
      async function refresh(force=false){
        if(pending.current)return
        pending.current=true;L(true);E('')
        try{B(await api('brief',{force}));N(Date.now())}catch(e){E(e.message)}finally{pending.current=false;L(false)}
      }
      useEffect(()=>{
        refresh()
        const visible=()=>{if(!document.hidden){N(Date.now());refresh()}}
        const tick=setInterval(()=>{if(!document.hidden)N(Date.now())},15000)
        const retry=setInterval(visible,900000)
        document.addEventListener('visibilitychange',visible)
        return ()=>{clearInterval(tick);clearInterval(retry);document.removeEventListener('visibilitychange',visible)}
      },[tab])
      useEffect(()=>{if(b&&b.date!==asia(now).slice(0,10))refresh()},[asia(now).slice(0,10)])
      const events=(b?.events||[]).filter(x=>!x.end||x.end>now).map(x=>({...x,target:x.start>now?x.start:x.end})).sort((x,y)=>(x.target??Infinity)-(y.target??Infinity))
      const first=events.find(x=>x.end&&x.start<=now),count=list=>list.filter(x=>asia(x.at).slice(0,10)===asia(now).slice(0,10)).length
      const reload=button(loading?'更新中…':tab===5?'刷新码表':'刷新情报',()=>refresh(true),'',{disabled:loading})
      const missing=b&&Object.values(b.sources).some(s=>s.failed||s.partial)
      const line=first?`${first.name} · ${remaining(first.end-now)}后截止`:'查看活动日历'
      const counts=b?`今日收录　官方 ${count(b.news)}　·　社区 ${count(b.rumors)}`:''
      if(tab===0)return box('card today stack',spread(row(title('每日情报'),muted(counts)),button('查看情报与倒计时',()=>go(4))),error?box('bad',error):!b?muted('正在读取情报…'):row(h('strong',null,line),missing&&box('warn','部分来源未更新')))
      return stack(spread(row(title(tab===5?'兑换码':asia(now).slice(0,10)+' · 每日情报'),tab===4&&muted(counts)),reload),
        error&&box('bad',error),b?.writeError&&box('warn','无法写入本地缓存，本次结果仅在内存中保留。'),
        b&&(tab===5?h(CodeList,{brief:b}):box('digest',h(EventList,{events,now,source:b.sources.calendar}),h(Stories,{brief:b,now}))))
    }
    let install
    function Updates(){
      const [v,set]=useState(null),[busy,wait]=useState(''),[msg,say]=useState(''),[error,fail]=useState(''),[confirm,ask]=useState(false)
      useEffect(()=>{api('pluginInfo').then(set).catch(e=>fail(e.message))},[])
      const link=(label,url)=>h('a',{href:url,target:'_blank',rel:'noopener noreferrer'},label)
      async function run(apply){
        wait(apply?'校验并安装中…':'查询中…');say('');fail('');ask(false);set(old=>old&&({...old,available:false}))
        try{
          if(!apply){const x=await api('checkUpdate');set(x);say(x.available?'发现新版 '+x.version:'已是最新正式版');return}
          const x=await api('verifyUpdate',{url:v.url,version:v.version,sha256:v.sha256})
          const result=await install(x)
          if(!result.ok)throw Error(result.error?.message||'未收到安装结果，请在 DSH 插件页核实版本')
          const a=result.value
          if(a.application==='failed')throw Error(a.error?.message||'安装失败，请在 DSH 插件页查看详情')
          say(({applied:'安装完成，请刷新页面核对版本。','restart-required':'已安装，请重启 DSH 生效。',overridden:'当前配置覆盖了安装结果，请查看 DSH 插件页。',cancelled:'安装已取消。'})[a.application]||'请到 DSH 插件页确认结果。')
          if(['applied','restart-required'].includes(a.application))set({...v,available:false})
        }catch(e){fail(e.message||'未能确认结果，请检查 DSH 插件页')}
        finally{wait('')}
      }
      return stack(row(v&&muted('v'+v.current),button(busy||'检查更新',()=>run(false),'',{disabled:!!busy}),v&&link('官网',v.homepage),v&&link('GitHub',v.repo)),
        error&&box('bad',error),msg&&h('div',{role:'status'},msg),v?.available&&card(title('星铁助手 '+v.version),v.notes,link('下载发行包',v.url),muted('SHA-256  '+v.sha256),confirm?stack('将通过 DSH 更新当前配置中的星铁助手，影响该配置的全部会话。请先保存正在编辑的内容。',row(button('确认安装',()=>run(true),'primary'),button('取消',()=>ask(false)))):button('更新到 '+v.version,()=>ask(true),'',{disabled:!!busy})))
    }
    function Page(){
      const [v,V]=useState(null),[tab,go]=useState(0),[msg,S]=useState(''),[err,E]=useState(''),[busy,W]=useState(false)
      const [reset,rebuild]=useState(0)
      const load=async()=>{const x=await api('view');V(x);W(x.sync.state==='running');E('');return x}
      useEffect(()=>{load().catch(e=>E(e.message))},[])
      useEffect(()=>{if(!busy)return;let active=true;const t=setInterval(async()=>{try{const {sync}=await api('syncStatus');if(active&&sync.state!=='running'){await load();S(sync.message||'');window.dispatchEvent(new Event('hsr-snapshot-updated'))}}catch(e){E(e.message);W(false)}},4000);return()=>{active=false;clearInterval(t)}},[busy])
      async function sync(){try{E('');S('');await api('sync');W(true)}catch(e){E(e.message)}}
      async function save(fields){try{await api('save',{revision:v.revision,...fields});await load();S('已保存到本机')}catch(e){E(e.message);S('')}}
      const pages=[Summary,Roster,Teams,Budget]
      const reload=()=>load().then(()=>rebuild(n=>n+1)).catch(e=>E(e.message))
      const exportSnapshot=()=>api('export').then(download).catch(e=>E(e.message))
      const header=stack(spread(stack(h('h1',null,'星铁助手'),muted('HoYoLAB　·　'+dt(v?.capturedAt))),row(
        v?.capturedAt&&button('导出快照',exportSnapshot),
        button(busy?'正在同步…':'同步战绩',sync,'primary',{disabled:busy,title:'通过本机 ego 读取已登录的英文战绩页'})
      )),h(Updates))
      const tabs=box('row nav',...[[0,'总览'],[4,'每日情报'],[5,'兑换码'],[1,'角色'],[2,'配队'],[3,'跃迁计划']].map(([i,t])=>button(t,()=>{go(i);S('');E('')},tab===i?'active':'',{'aria-pressed':tab===i})))
      const content=h(React.Fragment,null,tabs,(tab===0||tab>=4)&&h(Daily,{go,tab}),tab<4&&(v?.capturedAt?h(pages[tab],{v,save,go,key:reset+'-'+(tab>=2?v.revision:0)}):
        muted(v?'点击同步战绩开始，需要本机 ego 已登录 HoYoLAB 并使用英文战绩页。':'正在读取本地快照…')))
      return box('rail',h('style',null,css),box('sheet stack',header,
        err&&box('bad',err,' ',button('放弃草稿并重新载入',reload)),
        msg&&h('div',{role:'status'},msg),content))
    }
    return {inject:['slots','locale'],apply(ctx){
      install=x=>ctx.remote.pluginManager.installBundle(x.url,{enabled:true,expected:{name:'@local/hsr-assistant',version:x.version}})
      ctx.effect(()=>ctx.locale.register('hsrAssistant',{zh:{name:'星铁助手'},en:{name:'Star Rail assistant'}}),'hsr: locale')
      const t=ctx.locale.bind('hsrAssistant')
      ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id:'hsr-assistant',label:()=>t('name'),order:45},SidebarIcon))
      ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:'hsr-assistant'},Page))
    }}
  }
})

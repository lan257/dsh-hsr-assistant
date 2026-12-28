// Run by ego-browser nodejs. Only the rendered character / notes / challenge cards are sampled.
const {publish} = await import('./snapshot.mjs')
const name = 'hsr-visible-sync'
const entry = (await listTaskSpaces()).find(x => x.name === name)
if (entry && entry.ownership !== 'agent') throw Error('任务空间已被接管，停止同步')
const task = entry ? await useTaskSpace(name) : await createTaskSpace(name)
const page = task.page('p1')
const source = 'https://act.hoyolab.com/app/community-game-records-sea/rpg/index.html#/hsr'
await page.goto(source)
if (entry) await page.reload()
await page.waitForFunction(() => document.querySelector('.pc-role-list [selected]') &&
  document.querySelector('.real-time')?.innerText.includes('Daily Training') &&
  document.querySelector('.c-hrd-ri-name')?.innerText && document.querySelector('.c-hrdrs-btm')?.innerText,
  undefined, {timeout:30000})

const header = () => page.evaluate(() => {
  const text = document.querySelector('.summary-block')?.innerText || ''
  return [Number(text.match(/(\d+)\s+Characters Unlocked/)?.[1]), document.querySelectorAll('.pc-role-list > .c-hrd-sa').length]
})
const [expected, count] = await header()
if (count !== expected || count < 1 || count > 500) throw Error('角色总数与战绩页不匹配')
const notes = await page.evaluate(() => {
  const text = document.querySelector('.real-time').innerText.replace(/,/g,'')
  const match = re => (text.match(re) || []).slice(1).map(Number)
  const [power,maxPower] = match(/Real-Time Notes\s+(\d+)\s*\/\s*(\d+)/)
  const [reserve] = match(/(\d+)\s+Reserved Trailblaze Power/)
  const [daily,dailyMax] = match(/Daily Training\s+(\d+)\s*\/\s*(\d+)/)
  const [weekly,weeklyMax] = match(/Echo of War\s+(\d+)\s*\/\s*(\d+)/)
  const [points,pointsMax] = match(/Accumulated Points\s+(\d+)\s*\/\s*(\d+)/)
  return {power,maxPower,reserve,daily,dailyMax,weekly,weeklyMax,points,pointsMax}
})

function card() {
  const root = document.querySelector('.pc-rdnp')
  const lines = x => x.innerText.split(/\n+/).map(s=>s.trim()).filter(Boolean)
  const text = key => root.querySelector(key).innerText.trim()
  const numeric = s => /^\d+(\.\d+)?%?$/.test(s) ? parseFloat(s) : null
  const levelOf = s => Number(s.match(/Lv\.\s*(\d+)/)?.[1])
  const name = text('.c-hrd-ri-name'), level = levelOf(text('.c-hrd-ri-lv'))
  // Acheron has an additional icon on a second row, outside the six Eidolons.
  const icons = [...root.querySelector('.c-hrd-ri-3-row').querySelectorAll('.c-hrd-icon-rank')]
  const eidolon = icons.length === 6 && icons.every(e=>e.querySelector('.c-hrd-icon-rank-img'))
    ? icons.filter(e=>!e.querySelector('.c-hrd-icon-rank-lock')).length : null
  const lc = text('.c-hrt-lct-lc')
  const cone = lc.includes('No Light Cone Equipped') ? null : {
    name:text('.c-hrt-lct-lc-name'),level:levelOf(lc),rank:Number(lc.match(/Superimposition Lv\.\s*(\d+)/)?.[1])}
  const traces = lines(root.querySelector('.c-hrd-sp-L')).map(Number)
  const labels = {'HP':'hp','ATK':'atk','DEF':'def','SPD':'spd','CRIT Rate':'crit','CRIT DMG':'cdmg',
    'Break Effect':'break','Elation':'elation','Outgoing Healing Boost':'heal','Energy Regeneration Rate':'err',
    'Effect Hit Rate':'ehr','Effect RES':'res'}
  const stats = {}
  const attr = lines(root.querySelector('.c-hrdcs')).map(v=>v.replace(/,/g,''))
  for (let i=0;i<attr.length;i++) {
    let key = labels[attr[i]]
    if (/ DMG Boost$/.test(attr[i])) { stats.element = attr[i].split(' ')[0]; key='dmg' }
    if (!key) continue
    let j = i+1
    while (/^\+?\d/.test(attr[j+1])) j++
    stats[key] = numeric(attr[j])
  }
  const slots = [...root.querySelector('.c-hrdrs-btm').children]
  const empty = slots.filter(e=>e.classList.contains('c-hrdrs-btm-empty') && e.innerText.trim()==='No Relics Equipped').length
  if (slots.length !== 6 && !(slots.length === 1 && empty === 1)) throw Error('装备槽未加载完成')
  const relics = slots.filter(e=>e.classList.contains('c-hrdr-item')).map(e=>{
    const [slot, enhancement] = lines(e.querySelector('.c-hrdr-title'))
    const [first,...subs] = [...e.querySelectorAll('.c-hrdr-btm-item')].map(row=>{
      const a = lines(row), v = a.at(-1)
      return {key:a[0],value:numeric(v),percent:v.endsWith('%'),...(a.length===3?{rolls:Number(a[1])}:{})}
    })
    return {slot,level:enhancement?Number(enhancement):0,main:first.key,value:first.value,percent:first.percent,subs}
  })
  if (relics.length + empty !== slots.length) throw Error('装备槽类型未知')
  return {name,level,eidolon,cone,traces,stats,relics}
}

const characters = []
for (let i=1;i<=count;i++) {
  const selector = `.pc-role-list > :nth-child(${i})`
  const previous = await page.evaluate(sel => document.querySelector(sel+' [selected]') ? null : document.querySelector('.c-hrd-ri-name').innerText,selector)
  if (previous !== null) await page.click(selector)
  await page.waitForFunction(([sel,prev])=>document.querySelector(sel+' [selected]') &&
    document.querySelector('.c-hrd-ri-name')?.innerText && document.querySelector('.c-hrd-ri-name').innerText!==prev &&
    document.querySelector('.c-hrdrs-btm')?.innerText && document.querySelector('.c-hrdcs')?.innerText.includes('Effect RES'),[selector,previous],{timeout:12000})
  const row = await page.evaluate(card)
  if (characters.some(c=>c.name === row.name)) throw Error(`第 ${i} 个角色重复`)
  characters.push(row)
  if (i%12===0) console.log(`已读取 ${i}/${count}`)
}
if ((await header()).some(v=>v!==count)) throw Error('采集过程中角色数量变化')

const endgame = []
for (let i=0;i<4;i++) {
  const tab = `.hsr-abyss-block .van-tab:nth-child(${i+1})`
  if (!(await page.evaluate(s=>document.querySelector(s)?.classList.contains('van-tab--active'),tab))) await page.click(tab)
  await page.waitForFunction(idx => /No Clearance Records|No data|Times Challenged:|Total Score:|Highest Difficulty Cleared:/.test(
    document.querySelectorAll('.hsr-abyss-block .van-tab__pane')[idx]?.innerText||''),i,{timeout:12000})
  endgame.push(await page.evaluate(idx=>{
    const name = document.querySelectorAll('.hsr-abyss-block .van-tab')[idx].innerText.trim()
    const section = document.querySelectorAll('.hsr-abyss-block .van-tab__pane')[idx]
    const raw = section.innerText.replace(/,/g,'')
    const number = re => {const v = raw.match(re); return v ? Number(v[1]) : null}
    const status = /No Clearance Records/.test(raw)?'no_clearance':/No data/.test(raw)?'no_data':'record'
    const period = raw.match(/Period:\s*([A-Za-z0-9 .\/-]+?\d{4}\/\d{2}\/\d{2})\s*(?:\n|$)/)?.[1] || null
    const scores = [...raw.matchAll(/^Score:\s*(\d+)/gm)].slice(0,2).map(m=>Number(m[1]))
    return {name,period,status,stars:number(/\nX\s+(\d+)\s/),score:number(/Total Score:\s*(\d+)/),
      attempts:number(/Times Challenged:\s*(\d+)/),scores}
  },i))
}
await publish({capturedAt:new Date().toISOString(),source,characters,notes,endgame},expected)
console.log('SNAPSHOT_OK')

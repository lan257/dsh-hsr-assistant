import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,realpathSync,writeFileSync} from 'node:fs'
import {join,basename,dirname} from 'node:path'
import {tmpdir} from 'node:os'
import {asiaDay,makeBrief,parseOfficial,parseCodes,parseVideos,records} from '../plugin/brief.js'

const start=Date.parse('2026-12-26T23:59:52+08:00')
const content='<p>■巡星之礼</p><p>活动时间：4.8版本更新后 - 2027/01/31 03:59 (服务器时间)</p><p>■交错的旋律</p><p>活动时间：4.8版本更新后 - 5.0版本结束前</p><p>末日幻影•本期</p><p>2026/11/16 04:00 - 2026/12/28 03:59 (服务器时间)</p><p>末日幻影•新一期</p><p>2026/12/28 04:00 - 2027/02/08 03:59 (服务器时间)</p><p>■时区有误</p><p>活动时间：2026/12/10 12:00 - 2027/01/13 11:59 (UTC+9)</p><p>■无效日期</p><p>活动时间：4.8版本更新后 - 2027/02/31 03:59 (UTC+8)</p>'
const patch=(sContent=content,id=123)=>({iInfoId:id,dtStartTime:'2026-12-26 17:00:00',sTitle:'4.8版本更新说明',sContent,sChanId:['250']})
const posts=(list=[patch()])=>JSON.stringify({data:{list}})
const videos=`bvid:"BV0123456789",title:"SP流萤测试服<span>爆料</span>",pubdate:${start/1000},`
const codes='<script type="application/json">[{"game":"hsr","code":"Tried","status":"active"},{"game":"hsr","code":"NEW","status":"active"},{"game":"hsr","code":"EXPIRED","status":"expired"}]</script>'
const log='private-account-field\n| 1 | 2026-12-26 22:00 | `tried` | ✅ 成功 | 兑换成功 | 星琼×60、燃料×1 |\n- 2026-12-26 23:45（Asia/Shanghai）：巡检'
function fixture(t){
  const base=realpathSync(tmpdir()),root=mkdtempSync(join(base,'hsr-brief-'))
  t.after(()=>{assert.equal(dirname(realpathSync(root)),base);assert.match(basename(root),/^hsr-brief-[\w-]{6}$/);rmSync(root,{recursive:true})})
  const dir=join(root,'starrail','data'),state={now:start,body:posts(),calls:0}
  writeFileSync(join(root,'hsr_redeem_log.md'),log)
  const get=async url=>{state.calls++;if(state.offline)throw Error('offline');return url.includes('hoyoverse')?state.body:url.includes('bilibili')?videos:codes}
  state.newService=()=>makeBrief(dir,get,()=>state.now)
  state.call=state.newService()
  return state
}
test('北京时间跨日，拒绝非法日期、异时区和没有明确时间的推断',()=>{
  assert.equal(asiaDay(start+8000),'2026-12-27')
  const {events,news}=parseOfficial(posts([patch(),{...patch(content,124),dtStartTime:'2026-12-27 12:00:00'}]),start)
  assert.equal(news.length,1);assert.equal(events.length,4)
  assert.equal(events[0].end,Date.parse('2027-01-30T19:59:00Z'));assert.equal(events[1].end,null)
  assert.match(events[1].note,/版本结束前/)
})
test('同名活动和补偿保留最新的截止时间',()=>{
  const old={...patch(content.replace('2027/01/31','2026/12/31'),120),dtStartTime:'2026-12-22 00:00:00'}
  const result=parseOfficial(posts([old,patch()]),start)
  assert.equal(result.events[0].url,'https://hsr.hoyoverse.com/zh-cn/news/123')
})
test('视频文字仅解析为数据，过滤过期条目和重复视频',()=>{
  const rows=parseVideos(videos+videos,start)
  assert.equal(rows.length,1);assert.equal(rows[0].title,'SP流萤测试服爆料');assert.equal(rows[0].focus,true)
  assert.equal(parseVideos(videos,start+8*86400000).length,0)
  assert.equal(parseVideos(videos.replace('测试服<span>爆料</span>','日常闲聊'),start).length,0)
  assert.throws(()=>parseVideos('<html>unavailable</html>',start))
  assert.throws(()=>parseVideos('<title>验证码_哔哩哔哩</title>',start),/要求验证/)
})
test('兑换码查重忽略大小写并限制返回字段，缺失日志时不伪报新码',()=>{
  const active=parseCodes(codes),r=records(log,active)
  assert.equal(r.history.length,1);assert.equal(r.checked,'2026-12-26 23:45');assert.equal(r.jade,60);assert.equal(r.fuel,1)
  assert.deepEqual(r.pending.map(x=>x.code),['NEW']);assert.ok(!JSON.stringify(r).includes('private-account-field'))
  assert.equal(records('',active).pending,null);assert.equal(records('',active).logAvailable,false)
})
test('合并并发、跨日刷新、按发布日筛选、活动到点切换',async t=>{
  const s=fixture(t),[a]=await Promise.all([s.call({today:true}),s.call({force:true})])
  assert.equal(s.calls,4);assert.equal(a.news.length,1);assert.equal(a.rumors.length,1);assert.equal(a.codes.success,1)
  await s.call({force:true});assert.equal(s.calls,4)
  s.now+=8000;const next=await s.call({today:true});assert.equal(s.calls,8);assert.deepEqual(next.rumors,[]);assert.deepEqual(next.news,[])
  assert.equal(next.events[0].name,'末日幻影•本期');assert.equal(next.events[1].state,'待开启')
  s.now=Date.parse('2026-12-28T04:00+08:00');const r=await s.call({section:'events'})
  assert.ok(!r.events.some(x=>x.name.endsWith('本期')));assert.equal(r.events.find(x=>x.name.endsWith('新一期')).state,'进行中');assert.ok(!r.codes)
})
test('断网重启仍有缓存，公告可读但日历格式变化时单独保留原日期',async t=>{
  const s=fixture(t),original=await s.call();s.offline=true;s.now+=86400000
  const b=await s.newService()();assert.equal(b.sources.official.failed,true);assert.equal(b.sources.community.failed,true);assert.deepEqual(b.news,original.news);assert.equal(b.codes.pending,null)
  s.offline=false;s.now+=60000;s.body=posts([patch('<p>活动时间稍后公布</p>')]);const r=await s.call({force:true})
  assert.equal(r.sources.official.updated,s.now);assert.equal(r.sources.calendar.updated,start);assert.equal(r.sources.calendar.partial,true);assert.equal(r.events.length,4)
})

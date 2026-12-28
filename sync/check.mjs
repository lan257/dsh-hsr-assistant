// Local regression checks. Never edit the live snapshot or history.
import assert from 'node:assert/strict'
import {readFile, writeFile, mkdtemp, rm,realpath} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,dirname,basename} from 'node:path'
import {validate,publish} from './snapshot.mjs'
import {fixture} from '../tests/snapshot-fixture.mjs'

const s=fixture()
const count=s.characters.length
validate(s,count)
validate(fixture(['Asta']),1)
assert.throws(()=>validate(fixture([]),0))
const relics=s.characters.flatMap(c=>c.relics)
console.log({characters:count, cones:s.characters.filter(c=>c.cone).length, relics:relics.length, subs:relics.flatMap(r=>r.subs).length, unknownEidolons:s.characters.filter(c=>c.eidolon===null).length})
assert(!/\b(?:uid|cookies?|token)\b|\d{9,}/i.test(JSON.stringify(s)))
const base=await realpath(tmpdir()),dir=await mkdtemp(join(base,'hsr-check-'))
const fresh=()=>({...structuredClone(s),capturedAt:new Date(Date.parse(s.capturedAt)+1000).toISOString()})
try {
  const baseline=structuredClone(s)
  await publish(baseline,baseline.characters.length,dir)
  const snap=()=>readFile(join(dir,'latest.json'),'utf8')
  const before=await snap()
  for (const mutate of [
    x=>x.characters.pop(),x=>x.characters[1]=x.characters[2],x=>x.characters[0].stats.hp=null,
    x=>x.characters[0].relics[0].subs.pop(),x=>x.notes.daily=null,
    x=>x.endgame.pop(),x=>x.characters[1].cone.rank=null,
    x=>x.characters[2].name='Unexpected replacement'
  ]) {
    const x=structuredClone(baseline);x.capturedAt=fresh().capturedAt;mutate(x)
    await assert.rejects(publish(x,baseline.characters.length,dir))
    assert.equal(await snap(),before)
  }
  const x=structuredClone(baseline);x.capturedAt=fresh().capturedAt
  x.characters.pop()
  await assert.rejects(publish(x,x.characters.length,dir))
  await writeFile(join(dir,'plan.json'),JSON.stringify({identity:{Asta:'trial'}}))
  await publish(x,x.characters.length,dir)
  const day=new Date(Date.parse(s.capturedAt)+8*3600000).toISOString().slice(0,10)
  assert.equal(await readFile(join(dir,'history',day+'.json'),'utf8'),before)
  console.log('PASS: malformed snapshot rejection, assist expiration, history, identity redaction')
} finally {
  if (dirname(await realpath(dir))===base && /^hsr-check-[\w-]{6}$/.test(basename(dir))) await rm(dir,{recursive:true})
}

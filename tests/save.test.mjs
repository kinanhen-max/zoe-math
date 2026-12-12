import assert from 'node:assert/strict'
import {syncProgress} from '../preview-v2/progress.js'
let live={v:2,coins:47,stars:20,level:7,step:2,character:'penguin',purses:{penguin:{coins:47}},worlds:{music:{level:6,questionIndex:23,stars:9},forest:{level:4}},updatedAt:55}
let version=1
globalThis.fetch=async(url,opt)=>{
 if(!opt)return Response.json({fields:{json:{stringValue:JSON.stringify(live)}},updateTime:String(version)})
 assert.equal(url.searchParams.get('currentDocument.updateTime'),String(version++))
 const patch=JSON.parse(opt.body).fields
 live=JSON.parse(patch.json.stringValue)
 assert.equal(live.updatedAt,+patch.updatedAt.integerValue)
 return Response.json({})
}
const original=structuredClone(live)
for(let i=0;i<2;i++)await syncProgress('https://test.invalid/',{medals:[1],steps:[0,2],unlocked:1})
assert.deepEqual(live.worlds,original.worlds)
assert.equal(live.coins,57)
assert.equal(live.stars,21)
assert.equal(live.level,7)
assert.equal(live.step,2)
assert.equal(live.snowV2.steps[1],2)
assert.equal(live.purses.penguin.coins,57)
console.log('Save roundtrip and idempotency passed')

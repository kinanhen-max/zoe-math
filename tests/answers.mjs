import assert from 'node:assert/strict'
import {rows,bonus} from '../preview-v2/stories.js'
const expected={"L1-03": 15, "L1-08": 7, "L1-01": 13, "L1-07": 7, "L1-02": 8, "L1-06": 16, "L1-04": 17, "L1-05": 7, "L2-01": 35, "L2-07": 37, "L2-02": 32, "L2-08": 27, "L2-03": 63, "L2-06": 28, "L2-04": 49, "L2-05": 15, "L3-01": 47, "L3-06": 13, "L3-02": 44, "L3-03": 36, "L3-07": 35, "L3-04": 52, "L3-05": 45, "L3-08": 76, "L4-05": 59, "L4-06": 39, "L4-01": 56, "L4-08": 51, "L4-02": 37, "L4-07": 46, "L4-03": 43, "L4-04": 81}
const all=rows.flat().concat(bonus)
assert.equal(new Set(all.map(r=>r[0])).size,32)
for(const [id,a,b,text,c] of all) {
 const value=a+b+(typeof c==='number'?c:0)
 assert.equal(value,expected[id],id)
}
console.log('All 32 source answers match')

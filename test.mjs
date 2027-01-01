import assert from 'node:assert/strict'
import {assess} from './rules.ts'
for(let i=0;i<3;i++)for(let a=0;a<=2;a++)for(let b=0;b<=2;b++){
 assert.equal(assess(i,a,b),a===0?0:a===2?2:i===2?b:1)
}
console.log('27 combinations passed')

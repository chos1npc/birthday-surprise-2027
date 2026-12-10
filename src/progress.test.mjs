import test from 'node:test'
import assert from 'node:assert/strict'
import { loadProgress, saveProgress, completeLevel, canEnter } from './progress.mjs'
test('four levels unlock one at a time; replay cannot advance',()=>{
  let state={started:true,done:0}
  for(let i=0;i<4;i++){
    assert.equal(canEnter(state.done,i),true)
    assert.equal(canEnter(state.done,i+1),false)
    assert.equal(completeLevel(state,i+1),state)
    state=completeLevel(state,i)
    assert.equal(state.done,i+1)
    assert.equal(completeLevel(state,i),state)
  }
  assert.equal(canEnter(4,4),false)
})
test('persistence round trip; malformed/unavailable storage starts fresh',()=>{
  let val
  const storage=()=>({getItem:()=>val,setItem:(_,v)=>{val=v}})
  saveProgress(storage,{started:true,done:2})
  assert.deepEqual(loadProgress(storage),{started:true,done:2})
  val='{"started":true,"done":40}'
  assert.deepEqual(loadProgress(storage),{started:false,done:0})
  assert.deepEqual(loadProgress(()=>{throw Error()}),{started:false,done:0})
})

import assert from 'node:assert/strict';
import test from 'node:test';
import {gaussianCases,gaussianChoices,replayGaussian} from '../src/endgame-gaussian.js';

const unique=['swap:0:1','subtract:2:0:1','divide:1:2','subtract:0:1:1','subtract:2:1:-1','divide:2:2',
  'subtract:0:2:-1','subtract:1:2:1','type:one','solution:1'];
const shared=['subtract:2:0:1','subtract:0:1:1','subtract:2:1:1'];

test('the three reduced systems have one solution, a free parameter, and a contradiction',()=>{
  const [one,many,none]=gaussianCases;
  assert.deepEqual(one.rows,[[1,0,0,2],[0,1,0,1],[0,0,1,3]]);
  assert.deepEqual(many.rows,[[1,0,-1,-1],[0,1,1,4],[0,0,0,0]]);
  assert.deepEqual(none.rows[2],[0,0,0,1]);
  const fits=(rows,solution)=>rows.every(([x,y,z,total])=>x*solution[0]+y*solution[1]+z*solution[2]===total);
  assert.ok(fits(one.initial,[2,1,3]));
  for(const t of [-2,0,0.5,4])assert.ok(fits(many.initial,[-1+t,4-t,t]));
  assert.ok(!fits(none.initial,[2,1,3]));
});

test('each operation has a unique valid choice and preserves previously passed work',()=>{
  for(const example of gaussianCases){
    for(const step of example.steps){
      const options=gaussianChoices(step);
      assert.equal(new Set(options.map(choice=>choice.value)).size,3);
      assert.equal(options.filter(choice=>choice.value===step.operation.join(':')).length,1);
    }
  }
  assert.deepEqual(replayGaussian(unique.slice(0,3)),{scene:0,step:3,classified:false,done:false});
  assert.deepEqual(replayGaussian(unique.slice(0,-1)),{scene:0,step:8,classified:true,done:false});
  const all=[...unique,...shared,'type:many','solution:2',...shared,'type:none'];
  assert.deepEqual(replayGaussian(all),{scene:3,step:0,classified:false,done:true});
  for(const faulty of [['divide:0:0'],['swap:0:2'],['swap:0:1','subtract:2:0:-1'],
    [...unique.slice(0,-1),'solution:0'],[...all,'type:none']]){
    assert.equal(replayGaussian(faulty),null);
  }
});

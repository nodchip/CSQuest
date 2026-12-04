import test from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances} from '../src/new-entrances.js';

test('港の掲示板は全6場面で前提と正誤の理由を示す',()=>{
 const {scenarios}=newEntrances['harbor-board-tools'];
 assert.equal(scenarios.length,6);
 for(const [stage,scene] of scenarios.entries()){
  const place=`港の掲示板 場面${stage+1}`;
  assert.ok(scene.conditions?.length,place);
  assert.match(scene.prompt,/(?:[？?]|ください。)/u,place);
  assert.notEqual(scene.prompt,scene.hint,place);
  assert.ok(scene.reason,place);
  for(const [index,choice] of scene.choices.entries()){
   if(scene.answer.includes(index)){
    assert.notEqual(scene.reason,choice,place);
   }else{
    assert.ok(scene.choiceFeedback?.[index],`${place} 選択肢${index+1}`);
    assert.notEqual(scene.choiceFeedback[index],choice,place);
   }
  }
 }
 assert.match(scenarios[0].conditions.join(' '),/1234\.5 kg.*1\.234,50 kg.*合計.*ほかの地域/u);
 assert.match(scenarios[0].choiceFeedback[1],/2469 kg.*2470 kg/u);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances} from '../src/new-entrances.js';
import {climaxSteps} from '../src/story-climax.js';
import {getWorkshopExperiment} from '../src/workshop-experiments.js';

test('設問を繰り返すだけのヒントを与えない',()=>{
 for(const [id,quest] of Object.entries(newEntrances)){
  for(const [stage,scene] of quest.scenarios.entries()){
   assert.notEqual(scene.hint?.trim(),scene.prompt.trim(),`${id} 場面${stage+1}`);
  }
 }
});

test('集いの各場面は正答理由と誤答ごとの困りごとを伝える',()=>{
 for(const [index,stage] of climaxSteps.entries()){
  assert.ok(stage.reason,`場面${index+1}`);
  const explanations=new Set();
  for(const [value,label] of stage.choices){
   if(value===stage.answer){assert.notEqual(stage.reason,label);continue;}
   const feedback=stage.choiceFeedback[value];
   assert.ok(feedback,`場面${index+1} ${value}`);
   assert.notEqual(feedback,stage.hint);
   explanations.add(feedback);
  }
  assert.equal(explanations.size,stage.choices.length-1);
 }
});

test('選択だけで進む設問は正解の根拠と誤答別の説明を持つ',()=>{
 for(const [id,quest] of Object.entries(newEntrances)){
  for(const [stage,scene] of quest.scenarios.entries()){
   if(scene.operationTrial||getWorkshopExperiment(id)?.prompts[stage])continue;
   const place=`${id} 場面${stage+1}`;
   assert.ok(scene.reason,`${place} に正答理由がない`);
   assert.notEqual(scene.reason,scene.prompt,place);
   const valid=new Set([scene.answer,...(scene.alternateAnswers??[])].flat());
   const seen=new Set();
   for(const [index,choice] of scene.choices.entries()){
    if(valid.has(index)){assert.notEqual(scene.reason,choice,place);continue;}
    const message=scene.choiceFeedback?.[index]??quest.choiceFeedback?.[stage]?.[index];
    assert.ok(message,`${place} 選択肢${index+1} に説明がない`);
    assert.notEqual(message,choice,place);
    assert.notEqual(message,scene.hint,place);
    assert.ok(!seen.has(message),`${place} に同じ誤答理由がある`);
    seen.add(message);
   }
  }
 }
});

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

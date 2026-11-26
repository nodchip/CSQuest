import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {replayScopeLight,scopeLightProgram,scopeLightProgramQuestions} from '../src/endgame-scope-light.js';

const originalComparison=['box:workshop','box:room','answer:dynamic'];
test('scope and call combinations resolve to independent expected boxes',()=>{
 assert.deepEqual(replayScopeLight('lexical',['box:workshop','box:workshop']).results.map(x=>x.value),[1,1]);
 assert.deepEqual(replayScopeLight('dynamic',['box:workshop','box:room']).results.map(x=>x.value),[1,2]);
});
test('comparison requires both outcomes, rejects wrong or extra histories',()=>{
 const h=['box:workshop','box:room'];assert.equal(replayScopeLight('compare',h).done,false);assert.equal(replayScopeLight('compare',originalComparison).programStep,0);
 assert.equal(replayScopeLight('dynamic',['box:room']),null);assert.equal(replayScopeLight('compare',[...h,'answer:lexical']),null);assert.equal(replayScopeLight('lexical',['box:workshop','box:workshop','box:room']),null);assert.equal(replayScopeLight('bad',[]),null);
});

test('the displayed program runs with the expected shadowing, outer mutation and block visibility',()=>{
 const printed=[];
 assert.throws(()=>runInNewContext(scopeLightProgram,{console:{log(value){printed.push(String(value));}}}),{name:'ReferenceError',message:'spare is not defined'});
 assert.deepEqual([...printed,'reference-error'],scopeLightProgramQuestions.map(q=>q.answer));
});

test('the comparison resumes from earlier histories and requires all program answers',()=>{
 const first=replayScopeLight('compare',originalComparison);
 assert.equal(first.programStep,0);
 assert.equal(first.done,false);
 assert.equal(replayScopeLight('compare',[...originalComparison,'output:5']),null);
 const beforeLast=[...originalComparison,'output:4','output:2'];
 assert.equal(replayScopeLight('compare',JSON.parse(JSON.stringify(beforeLast))).programStep,2);
 assert.equal(replayScopeLight('compare',[...beforeLast,'output:undefined']),null);
 const complete=[...beforeLast,'output:reference-error'];
 assert.equal(replayScopeLight('compare',complete).done,true);
 assert.equal(replayScopeLight('compare',[...complete,'output:4']),null);
});

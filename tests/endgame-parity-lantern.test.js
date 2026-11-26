import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {parityCorrectionTrial,replayParityLantern as replay} from '../src/endgame-parity-lantern.js';
import {hammingSyndrome} from '../src/hamming.js';
test('even parity creation and every single and double flip in fixed word',()=>{
 assert.deepEqual(replay('make',['flip:4','check']).bits,[1,1,1,1]);
 for(let i=1;i<=4;i++){const s=replay('single',[`flip:${i}`,'check','answer:detected']);assert.equal(s.odd,true);assert.equal(s.done,true);for(let j=i+1;j<=4;j++){const d=replay('double',[`flip:${i}`,`flip:${j}`,'check','answer:undetected']);assert.equal(d.odd,false);assert.equal(d.correction,'checks');}}
});
test('the shared syndrome corrects one bit but can miscorrect two bits',()=>{
 const single=parityCorrectionTrial('single'),double=parityCorrectionTrial('double');
 assert.equal(single.syndrome,6);
 assert.equal(double.syndrome,6);
 assert.deepEqual(single.corrected,single.original);
 assert.notDeepEqual(double.corrected,double.original);
 assert.equal(hammingSyndrome(double.corrected),0);
});
test('the old parity history continues with odd check groups, correction and retry',()=>{
 const old=['flip:1','flip:4','check','answer:undetected'];
 assert.equal(replay('double',old).done,false);
 assert.equal(replay('double',[...old,'hamming:check']),null);
 const selected=[...old,'hamming:group:2','hamming:group:4'];
 assert.deepEqual(replay('double',JSON.parse(JSON.stringify(selected))).oddGroups,[2,4]);
 const checked=[...selected,'hamming:check'];
 assert.equal(replay('double',[...checked,'hamming:correct:2']),null);
 const compared=[...checked,'hamming:correct:6','hamming:try'];
 assert.equal(replay('double',[...compared,'hamming:certain']),null);
 assert.equal(replay('double',[...compared,'hamming:retry']).done,true);
});
test('incorrect, premature, excessive and post-completion actions are rejected; history and reset',()=>{
 assert.equal(replay('make',['check']),null);assert.equal(replay('make',['flip:1']),null);assert.equal(replay('single',['check']),null);assert.equal(replay('double',['flip:1','check']),null);assert.equal(replay('single',['flip:1','check','answer:undetected']),null);assert.equal(replay('single',['flip:1','check','flip:2']),null);assert.equal(replay('single',['flip:1','check','answer:detected','reset']),null);assert.deepEqual(replay('double',['flip:2','reset']).bits,[1,0,1,0]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {replayUsability} from '../src/endgame-usability.js';
const original=['choose:specific','test','choose:improve','test','choose:judge','test'];

test('the trial addresses observed ambiguity, then distinguishes evaluation purposes',()=>{
 assert.equal(replayUsability(original).scene,3);
 assert.equal(replayUsability(original).done,false);
});

test('research methods and a summative decision are required at the appropriate stages',()=>{
 const history=[...original];
 for(const [answer,wrong] of [['interview','vote'],['observe','count-only'],['measure','help'],['below','all-users']]){
  assert.equal(replayUsability([...history,`choose:${wrong}`,'test']),null);
  history.push(`choose:${answer}`);
  assert.equal(replayUsability(JSON.parse(JSON.stringify(history))).choice,answer);
  history.push('test');
 }
 assert.equal(replayUsability(history).done,true);
 assert.equal(replayUsability([...history,'test']),null);
});
test('the wrong evaluation purpose or an unselected alternative does not advance',()=>{
 assert.equal(replayUsability(['test']),null);
 assert.equal(replayUsability(['choose:vague','test']),null);
 assert.equal(replayUsability(['choose:specific','test','choose:judge','test']),null);
 assert.equal(replayUsability(['choose:specific','test','choose:improve','test','choose:improve','test']),null);
});

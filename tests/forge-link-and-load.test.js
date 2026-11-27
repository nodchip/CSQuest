import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {
 compileForgeExpression,executeForgeBytecode,forgeBindingTimes,forgeExecutableLayout,forgeRelativeCall,
 forgeSharedLoad,forgeStaticLinks,runForgeExecutableLoad,runForgeLazyBinding,runForgeOptimization,
 runForgePipeline,runForgeRelativeCall,runForgeSharedCode,runForgeSharedModule,runForgeSymbol,sharedForgeModule,
} from '../src/forge-link-and-load.js';

test('tokenization and parsing preserve precedence, and optimized bytecode preserves every candidate result',()=>{
 assert.deepEqual(compileForgeExpression('2 +').error,'syntax');
 assert.deepEqual(compileForgeExpression('2 + 3 * 4').tokens,['2','+','3','*','4']);
 for(let a=0;a<=9;a++)for(let b=0;b<=9;b++)for(let c=0;c<=9;c++){
  for(const [source,expected] of [[`${a}+${b}*${c}`,a+b*c],[`(${a}-${b})*${c}`,(a-b)*c]]){
   const compiled=compileForgeExpression(source);
   assert.equal(executeForgeBytecode(compiled.bytecode),expected);
   assert.equal(executeForgeBytecode(compiled.optimized),expected);
  }
 }
});

test('linking requires a strong definition and relative calls add the displacement to the next address',()=>{
 assert.deepEqual(forgeStaticLinks().map(result=>result.status),['ok','missing','duplicate']);
 for(const shift of [-50,0,100,200]){
  const result=forgeRelativeCall(1,shift);
  assert.equal(result.displacement,95);
  assert.equal(result.landsAt,200+shift);
  assert.equal(forgeRelativeCall(0,shift).landsAt,205+shift);
 }
});

test('loading creates two protected segments and fills only the tail of the data segment with zeros',()=>{
 const {entry,stack,segments}=forgeExecutableLayout();
 assert.equal(entry,100);
 assert.equal(stack,400);
 assert.deepEqual(segments.map(segment=>[segment.start,segment.access,segment.memory]),[
  [100,'読取り・実行',[5,25,7]],[200,'読取り・書込み',[7,4,0,0]],
 ]);
});

test('lazy linkage delays the symbol check but still needs the shared object and private state stays private',()=>{
 assert.deepEqual(forgeSharedLoad('missing'),{loaded:false,failure:'repair',finished:true});
 assert.deepEqual(forgeSharedLoad('symbol'),{loaded:true,failure:'repair',finished:true});
 assert.deepEqual(forgeBindingTimes(false,false),{eager:'読込みで停止',lazy:'読込みで停止'});
 assert.deepEqual(forgeBindingTimes(true,false),{eager:'実行開始前に停止',lazy:'最初の関数呼出しで停止'});
 assert.deepEqual(sharedForgeModule(0),{codeCopies:1,uses:[1,1]});
 assert.deepEqual(sharedForgeModule(1),{codeCopies:1,uses:[1,0]});
 assert.deepEqual(sharedForgeModule(2),{codeCopies:2,uses:[1,0]});
});

test('all eight stages require the correct pipeline or runtime result',()=>{
 const stages=newEntrances['forge-link-and-load'].scenarios;
 const trials=[runForgePipeline,runForgeOptimization,runForgeSymbol,runForgeRelativeCall,
  runForgeExecutableLoad,runForgeSharedModule,runForgeLazyBinding,runForgeSharedCode];
 assert.equal(stages.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.equal(trial([]).ok,false);
  assert.equal(trial([0,1]).ok,false);
  for(const candidate of [0,1,2]){
   const result=trial([candidate]);
   assert.equal(result.ok,candidate===[1,2,0,1,1,1,2,1][index],stages[index].operationTrial);
   assert.ok(result.lines.every(line=>typeof line==='string' && line.length>0));
  }
 }
});

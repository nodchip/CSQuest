import {scopeResult} from './scope-resolution.js';
export const scopeLightScenes={lexical:[{rule:'lexical',call:'direct'},{rule:'lexical',call:'room'}],dynamic:[{rule:'dynamic',call:'direct'},{rule:'dynamic',call:'room'}],compare:[{rule:'lexical',call:'room'},{rule:'dynamic',call:'room'}]};
export const scopeLightProgram=`let light = 1;
function adjust() {
  light += 1;
}
{
  let light = 4;
  const spare = 9;
  adjust();
  console.log(light); // A
}
console.log(light); // B
console.log(spare); // C`;
export const scopeLightProgramQuestions=[
 {line:'A',options:['4','5','2'],answer:'4',
  explanation:'A は内側の light を読みます。adjust が変えたのは外側の light なので、内側は４のままです。'},
 {line:'B',options:['1','4','2'],answer:'2',
  explanation:'B は外側の light を読みます。adjust は定義場所から名前を探し、外側の light を１から２に変えました。関数の外の値を変えることも副作用の一つです。'},
 {line:'C',options:['9','undefined','reference-error'],answer:'reference-error',
  explanation:'C では spare が宣言されたブロックの外にいます。この場所で名前を参照すると ReferenceError が発生します。'}
];

export function replayScopeLight(kind,history){
 if(!Object.hasOwn(scopeLightScenes,kind)||!Array.isArray(history)||history.length>20)return null;
 const scenes=scopeLightScenes[kind],results=[];let scene=0,programStep=null,done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(scene===scenes.length){
   if(programStep===null){
    if(kind!=='compare'||action!=='answer:dynamic')return null;
    programStep=0;
   }else{
    if(action!==`output:${scopeLightProgramQuestions[programStep].answer}`)return null;
    programStep++;
    done=programStep===scopeLightProgramQuestions.length;
   }
   continue;
  }
  const item=scenes[scene],answer=scopeResult(item.rule,item.call);if(action!==`box:${answer}`)return null;
  results.push({...item,answer,value:answer==='workshop'?1:2});scene++;if(scene===scenes.length&&kind!=='compare')done=true;
 }
 return {scene,results,programStep,done};
}

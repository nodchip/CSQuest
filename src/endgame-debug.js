export const debugInputs=[['赤','青','赤'],['青','赤']];
export const debugTests=[{input:['赤','青','赤'],expected:2},{input:['青','青'],expected:0},{input:[],expected:0}];
export const debugProbes=[['赤','青','赤','青'],['青','赤','青'],['青','赤','赤']];
const count=(input,rule)=>input.filter(x=>rule==='all'||x===rule).length;
export function compareDebugProbe(input){
 const expected=count(input,'赤');
 const actual=input.filter((color,index)=>color==='赤'&&input[index-1]!=='赤').length;
 return {expected,actual};
}

export function debugDecisionReason(kind,progress,action){
 if(kind==='repair'){
  if(progress.done)return progress.phase==='review'
   ?'青・赤・赤では赤が2枚続きます。続く赤を1枚にまとめる別の装置は1枚と数えるので、最初の3通りが合っていても、この並びで食い違います。'
   :'赤い札のときだけ数が増える設定にしたので、青だけの列では0枚、赤が2枚ある列では2枚になりました。';
  if(progress.phase==='review'){
   if(action==='review')return '青い札では増やさず、赤い札のときだけ増やしました。赤が2枚の並びでは2、青だけの並びと札のない並びでは0になり、三つの試験が合いました。';
   const result=compareDebugProbe(debugProbes[progress.probe]);
   if(action==='conclude:never')return '試した三つの並びでは、赤の枚数と装置の数が同じでした。その三つについては一致を確認できています。';
   if(action==='conclude:all')return result.expected===result.actual
    ?'この並びで合っていても、未確認の並びの答えはまだ分かりません。たとえば赤が続く並びも試してください。'
    :`この並びには赤が${result.expected}枚ありますが、装置は${result.actual}枚と数えました。すべての並びで合うという主張は、この一例で崩れます。`;
   return `いまの並びでは赤の枚数も装置の数も${result.expected}枚です。この並びだけでは、どこで食い違うか確かめられません。`;
  }
  if(!progress.rule)return 'どの色で数を増やすか決まっていません。条件を選ぶと、各並びで装置が何枚と数えるか試せます。';
  if(progress.rule==='青')return '青だけの並びでは赤は0枚です。青を数えると装置はその並びで2枚と記録するため、欲しい答えとずれます。';
  if(progress.rule==='all')return '赤、青、赤をすべて数えると3枚です。青のときにも増えるため、赤の2枚より一枚多くなります。';
  return `選んだ条件では、あと${debugTests.length-Object.keys(progress.tests).length}通りを試していません。札がない場合も含めて確認します。`;
 }
 const input=debugInputs[Math.min(progress.scene,debugInputs.length-1)];
 if(progress.done||progress.marked){
  const firstBlue=input.indexOf('青')+1;
  return `${firstBlue}枚目は青です。装置は色を見ずに1を足したので、赤の本当の枚数が変わらないところで数が食い違いました。`;
 }
 if(kind==='breakpoint')return `止めた${progress.point}枚目は赤です。装置は1を足して、赤の本当の枚数も1枚増えるため、この札では新しい食い違いは起きません。`;
 if(!progress.index)return 'まだ札を処理していないので、装置の数も赤の枚数も0です。まず次の札を処理します。';
 const firstBlue=input.indexOf('青')+1;
 if(progress.actual===progress.expected)return `${progress.index}枚目までは赤の枚数と装置の数が${progress.actual}で合っています。次の札を処理して、数がどう変わるか見ます。`;
 return `いまの表示には${progress.index}枚目までが含まれます。最初の食い違いは、青を初めて数えた${firstBlue}枚目です。この並びを最初から動かして、その札の直後で知らせます。`;
}

export function replayDebug(kind,history){
 if(!['trace','breakpoint','repair'].includes(kind)||!Array.isArray(history))return null;
 let scene=0,index=0,actual=0,expected=0,marked=false,phase='choose',point=null,rule=null,tests={},probe=null,done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(kind==='repair'){
   if(phase==='review'){
    const choice=/^probe:([0-2])$/.exec(action);
    if(choice){probe=Number(choice[1]);continue;}
    if(probe!==null){
     const {expected,actual}=compareDebugProbe(debugProbes[probe]);
     if(action==='conclude:untested'&&expected!==actual){done=true;continue;}
    }
    return null;
   }
   if(action.startsWith('rule:')){const chosen=action.slice(5);if(!['赤','青','all'].includes(chosen))return null;rule=chosen;tests={};continue;}
   if(action.startsWith('test:')){const match=/^test:([0-2])$/.exec(action);if(!match||!rule)return null;const n=Number(match[1]);tests[n]=count(debugTests[n].input,rule);continue;}
   if(['review','finish'].includes(action)&&rule==='赤'&&debugTests.every((t,i)=>tests[i]===t.expected)){
    if(action==='finish')done=true; // Replay completions saved before the review was added.
    else phase='review';
    continue;
   }
   return null;
  }
  const input=debugInputs[scene];
  if(action==='reset'){index=0;actual=0;expected=0;marked=false;phase='choose';point=null;continue;}
  if(action==='next'&&marked){scene++;done=scene===debugInputs.length;if(!done){index=0;actual=0;expected=0;marked=false;phase='choose';point=null;}continue;}
  if(kind==='trace'){
   if(action==='step'&&index<input.length&&!marked){actual++;if(input[index]==='赤')expected++;index++;continue;}
   if(action==='mark'&&!marked&&index>0&&actual!==expected&&input.slice(0,index-1).every(x=>x==='赤')){marked=true;continue;}
   return null;
  }
  if(action.startsWith('point:')&&phase==='choose'){const m=/^point:([1-3])$/.exec(action);if(!m||Number(m[1])>input.length)return null;point=Number(m[1]);continue;}
  if(action==='run'&&phase==='choose'&&point!==null){index=point-1;actual=index;expected=count(input.slice(0,index),'赤');phase='paused';continue;}
  if(action==='step'&&phase==='paused'){actual++;if(input[index]==='赤')expected++;index++;phase='stepped';continue;}
  if(action==='mark'&&phase==='stepped'&&input[point-1]==='青'&&actual!==expected){marked=true;phase='marked';continue;}
  return null;
 }
 return {scene,index,actual,expected,marked,phase,point,rule,tests,probe,done};
}

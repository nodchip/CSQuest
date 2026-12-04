export const functionalCases={
 map:[{input:[1,3,2],target:[2,4,3],operation:'inc'},{input:[0,2,4],target:[0,4,8],operation:'double'}],
 fold:[{input:[2,3,1],target:6},{input:[],target:0},{input:[3,-1],target:2}],
 pipeline:[{input:[1,3,2],target:7},{input:[1,2,4],target:8}]
};

export function functionalDecisionReason(kind,progress,action,success){
 const tasks=functionalCases[kind],task=tasks[Math.min(progress.scene,tasks.length-1)];
 if(kind==='fold'){
  if(!success){
   const remaining=task.input.slice(progress.index);
   return `いまの合計は${progress.total}です。まだ${remaining.join('、')}の札を加えていないので、列全体の合計にはなっていません。`;
  }
  return task.input.length
   ?`0から始めて ${task.input.join('、')} を左から一枚ずつ足すと、合計は${task.target}です。すべての札の値が一度ずつ入っています。`
   :'札が一枚もない場合は、最初の0に何も加えません。したがって、この列の合計は0です。';
 }
 const names={inc:'1増やす',double:'2倍にする',filter:'2以上を選ぶ',sum:'合計する'};
 if(kind==='map'){
  if(success)return `それぞれの札に「${names[task.operation]}」を一度ずつ使うと、${task.target.join('、')}になります。別の列に結果を作ったため、元の札は同じ値と順のままです。`;
  if(!progress.ops.length)return 'まだ元の列のままです。各札をどんな数に変えるか、目標の列と比べます。';
  return `いまの列は ${progress.value.join('、')} です。目標の ${task.target.join('、')} にするには、各札へ「${names[task.operation]}」を一度かけます。`;
 }
 const accepted=task.input.filter(x=>x>=2),mapped=accepted.map(x=>x+1);
 if(success)return `最初に2以上の ${accepted.join('、')} を残し、それぞれ1増やすと ${mapped.join('、')} です。この値だけを足したので、合計は${task.target}になります。`;
 if(action.startsWith('op:')&&!Array.isArray(progress.value))return `すでに合計の${progress.value}が一つにまとまっています。「${names[action.slice(3)]}」は列を受け取るので、合計する前の札を使います。`;
 if(progress.ops[0]==='inc')return '先に1を増やすと、元は1だった札も2になり、そのあとで2以上を選ぶと余分な札が残ります。先に元の値で2以上を選びます。';
 if(!progress.ops.length)return 'まだ元の札が全部並んでいます。まず2以上の札だけを残します。';
 return `いまの結果は${Array.isArray(progress.value)?'列 '+progress.value.join('、'):'合計 '+progress.value}です。元の札から2以上を選び、それぞれを1増やしてから、この値を一つに足します。`;
}

export function replayFunctional(kind,history){
 const cases=functionalCases[kind];if(!cases||!Array.isArray(history))return null;
 let scene=0,ops=[],value=[...cases[0].input],index=0,total=0,done=false;
 function run(){let v=[...cases[scene].input];for(const op of ops){
  if(!Array.isArray(v))return null;
  if(op==='inc')v=v.map(x=>x+1);else if(op==='double')v=v.map(x=>x*2);else if(op==='filter')v=v.filter(x=>x>=2);else if(op==='sum')v=v.reduce((a,x)=>a+x,0);else return null;
 }return v;}
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(action==='check'){
   const c=cases[scene];let ok=kind==='map'?ops.length===1&&ops[0]===c.operation:kind==='fold'?index===c.input.length&&total===c.target:ops.join(',')==='filter,inc,sum'&&value===c.target;
   if(!ok)return null;scene++;done=scene===cases.length;if(!done){ops=[];value=[...cases[scene].input];index=0;total=0;}continue;
  }
  if(kind==='fold'){
   if(action==='step'&&index<cases[scene].input.length){total+=cases[scene].input[index++];continue;}
   if(action==='reset'){index=0;total=0;continue;}return null;
  }
  if(action==='undo'&&ops.length){ops.pop();value=run();continue;}
  if(!action.startsWith('op:')||ops.length>=6)return null;const op=action.slice(3);
  if(!(kind==='map'?['inc','double']:['filter','inc','sum']).includes(op))return null;
  ops.push(op);value=run();if(value===null)return null;
 }
 return {scene,ops,value,index,total,done};
}

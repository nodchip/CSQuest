export const sumCases=[[],[2,3],[4,1,2]];
export const treeCases=[[['leaf',[]],'leaf'],['leaf',[],['leaf','leaf']]];
export const repairInputs=[[],[2,3],[4]];
export const productInputs=[[],[2,3],[5,0,7]];
export const productExpected=[1,6,0];
export const treeDescription=node=>node==='leaf'?'札':`箱[${node.map(treeDescription).join('、')}]`;

export function recursionAttemptReason(kind,progress,action){
 if(kind==='repair'){
  if(progress.base==='repeat')return '空の列をもう一度渡すと、次も空のままです。そこで0を返せば、ここで折り返して合計を作り始められます。';
  if(progress.progress==='same')return '同じ列を渡すと残りの枚数が減らず、空の列にたどり着きません。毎回、先頭を外した残りを渡します。';
  if(progress.scene===2&&progress.base!=='one')return '空で0を返すと、2や3を掛けても、その後の答えは0のままです。空では1を返すと、札の数だけが積に反映されます。';
  if(progress.scene===2&&progress.combine!=='multiply')return '内側から3が戻って先頭が2なら、足すと5ですが、欲しい積は6です。戻った値と先頭を掛けます。';
  const untested=repairInputs.length-Object.keys(progress.tests).length;
  return `今の決まりで、あと${untested}つの列を試せます。空の列と札がある列の両方で、返る値を確かめます。`;
 }
 const frame=progress.stack.at(-1);
 if(kind==='sum'){
  if(action==='base')return `この列にはまだ札が${frame.items.length}枚あります。ここで0を返すと、残っている札の値が合計に入りません。`;
  if(action==='call')return frame.items.length?
   `残りの合計${frame.child}が戻っています。同じ残りを呼び直すと、済んだ計算を繰り返します。`:
   '空の列には取り除ける先頭がありません。ここで0を返すと、外側が自分の先頭の値を足せます。';
  return frame.items.length?'残りの列から答えがまだ戻っていません。先に残りを調べると、先頭の札に足す数が分かります。':
   '足す先頭と残りはありません。空の列の合計は0です。';
 }
 if(frame.node==='leaf')return 'いま調べているのは札1枚です。中を調べたり空箱として扱ったりすると、この1枚が数に入りません。';
 const remaining=frame.node.length-frame.next;
 if(action==='leaf')return '箱そのものを1枚と数えると、中にある札の数とずれます。箱から返すのは、中から戻った枚数だけです。';
 if(action==='empty')return '最初から空だった箱だけが0を返します。この箱では、子から戻った枚数が答えに入ります。';
 if(action==='combine')return remaining?`子がまだ${remaining}つあります。ここで部分合計を返すと、その子にある札を数え落とします。`:'空箱には足す子がないので、合計は0です。';
 return 'この箱には、まだ調べていない子はありません。これまで戻った枚数を外側へ返せます。';
}

export function recursionSceneReason(kind,progress){
 if(kind==='repair'){
  if(progress.scene===0)return '空の列で0を返すと、空の列を繰り返し調べる規則がなくなります。内側がここで終わるので、外側で残った札の値を加えられます。';
  if(progress.scene<3)return '札のある列から先頭を外すたびに、長さが一つ減ります。2枚の列も1枚、0枚と短くなり、0を返すところまで必ず進めます。';
  return '空の列で1を返すので、外へ戻るたびに先頭を掛けても、札の値だけが積に反映されます。途中に0の札があれば積も0になります。';
 }
 if(kind==='sum'){
  const items=sumCases[progress.done?progress.scene-1:progress.scene];
  return items.length?`空の列から0が戻り、最後の札から一枚ずつ足すと、${items.join('＋')}で${progress.result}になります。`:
   '空の列では足す札がないので、0をそのまま返せます。';
 }
 return `札は1枚ずつ、空箱は0枚として合計しました。箱を開けた回数は加えないので、いちばん外の箱から返る${progress.result}が札の枚数です。`;
}

function frame(node){return {node,next:0,total:0};}
function sumFrame(items){return {items,phase:'enter',child:null};}
export function repairResult(items,base,progress){
 if(items.length&&progress==='same')return {status:'repeat',at:[...items]};
 if(base==='repeat')return {status:'repeat',at:[]};
 return {status:'done',value:items.reduce((a,b)=>a+b,0)};
}
export function productResult(items,base,progress,combine){
 if(items.length&&progress==='same')return {status:'repeat',at:[...items]};
 const returns=[];
 function evaluate(index){
  let value=base==='one'?1:0;
  if(index<items.length){
   const child=evaluate(index+1);
   value=combine==='multiply'?items[index]*child:items[index]+child;
  }
  returns.push(value);
  return value;
 }
 return {status:'done',value:evaluate(0),returns};
}
export function replayRecursion(kind,history){
 if(!['sum','tree','repair'].includes(kind)||!Array.isArray(history))return null;
 let scene=0,stack=kind==='sum'?[sumFrame(sumCases[0])]:kind==='tree'?[frame(treeCases[0])]:[],result=null,base='repeat',progress='rest',combine='add',tests={},done=false;
 const reset=()=>{result=null;tests={};base=scene===0?'repeat':'stop';progress=scene===0?'rest':'same';combine='add';stack=kind==='sum'?[sumFrame(sumCases[scene])]:kind==='tree'?[frame(treeCases[scene])]:[];};
 const ret=value=>{stack.pop();if(!stack.length){result=value;return;}const parent=stack.at(-1);if(kind==='sum'){parent.child=value;parent.phase='combine';}else{parent.total+=value;parent.next++;}};
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(action==='reset'){reset();continue;}
  if(kind==='repair'){
   const m=/^(base|progress):(stop|repeat|rest|same)$/.exec(action);
   if(scene===2&&(action==='base:one'||action==='base:stop')){base=action.slice(5);tests={};continue;}
   if(scene===2&&(action==='combine:add'||action==='combine:multiply')){combine=action.slice(8);tests={};continue;}
   if(scene<2&&m&&m[1]==='base'&&['stop','repeat'].includes(m[2])){base=m[2];tests={};continue;}
   if(m&&m[1]==='progress'&&['rest','same'].includes(m[2])){progress=m[2];tests={};continue;}
   const t=/^test:([012])$/.exec(action);
   if(t){const n=Number(t[1]);tests[n]=scene===2?productResult(productInputs[n],base,progress,combine):repairResult(repairInputs[n],base,progress);continue;}
   if(scene===2&&action==='check'&&productExpected.every((value,i)=>tests[i]?.status==='done'&&tests[i].value===value)){scene++;done=true;continue;}
   if(scene<2&&base==='stop'&&progress==='rest'&&repairInputs.every((_,i)=>Object.hasOwn(tests,i))){
    if(action==='design'&&scene===1){scene++;reset();continue;}
    // Old saves completed the quest with a second "check".
    if(action==='check'){scene++;done=scene===2;if(!done)reset();continue;}
   }
   return null;
  }
  const top=stack.at(-1);
  if(kind==='sum'&&top){
   if(action==='call'&&top.phase==='enter'&&top.items.length){top.phase='waiting';stack.push(sumFrame(top.items.slice(1)));continue;}
   if(action==='base'&&top.phase==='enter'&&!top.items.length){ret(0);continue;}
   if(action==='add'&&top.phase==='combine'){ret(top.items[0]+top.child);continue;}
  }
  if(kind==='tree'&&top){
   if(action==='descend'&&Array.isArray(top.node)&&top.next<top.node.length){stack.push(frame(top.node[top.next]));continue;}
   if(action==='leaf'&&top.node==='leaf'){ret(1);continue;}
   if(action==='empty'&&Array.isArray(top.node)&&top.node.length===0){ret(0);continue;}
   if(action==='combine'&&Array.isArray(top.node)&&top.node.length>0&&top.next===top.node.length){ret(top.total);continue;}
  }
  const total=kind==='sum'?sumCases.length:treeCases.length;
  if(action==='next'&&result!==null){scene++;done=scene===total;if(!done)reset();continue;}
  return null;
 }
 return {scene,stack,result,base,progress,combine,tests,done};
}

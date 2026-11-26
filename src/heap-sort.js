export const heapSortLevel={id:'archive-heap-sort',number:'165',kind:'heap-sort',name:'宝石の山を並べ替える',tag:'ヒープ整列',title:'一つの列で順に並べよう',story:'ばらばらの宝石を、同じ列の中で小さい順に並べます。最大の宝石を見つける山を作り、末尾から位置を確定しましょう。'};
export const heapSortInitial=[4,1,6,2,5,3];
export function createHeapSort(values=heapSortInitial){
 const lastParent=Math.floor(values.length/2)-1;
 return {values:[...values],active:values.length,phase:values.length<2?'done':'build',buildIndex:lastParent,
  focus:values.length<2?null:lastParent,history:[],message:'末尾に近い親から、子と比べて山を整えましょう。'};
}

const identity=value=>value;
export function probeHeapSort(state,key=identity){
 if(!['build','sift'].includes(state.phase))return {target:null,comparisons:0};
 const {focus,active,values}=state;
 const left=2*focus+1,right=left+1;
 if(left>=active)return {target:null,comparisons:0};
 const larger=right<active&&key(values[right])>key(values[left])?right:left;
 return {target:key(values[larger])>key(values[focus])?larger:null,comparisons:right<active?2:1};
}
export function heapSortExpected(state){
 return probeHeapSort(state).target;
}

export function stepHeapSort(state,action,key=identity){
 const {phase,focus,active,buildIndex}=state;
 const next={...state,values:[...state.values],history:[...state.history,action]};
 const repairing=phase==='build'||phase==='sift';
 if(repairing&&typeof action==='string'&&/^swap:\d+$/.test(action)){
  const target=Number(action.slice(5));
  if(target!==probeHeapSort(state,key).target)return {...state,message:'注目する値より大きい子のうち、最大の子を選びましょう。'};
  [next.values[focus],next.values[target]]=[next.values[target],next.values[focus]];
  return {...next,focus:target,message:'大きい子と交換しました。続けて子を比べましょう。'};
 }
 if(repairing&&action==='settle'&&probeHeapSort(state,key).target===null){
  if(phase==='build'&&buildIndex>0)return {...next,buildIndex:buildIndex-1,focus:buildIndex-1,message:'次の親を整えましょう。'};
  if(phase==='build')return {...next,phase:'extract',focus:null,message:'最大ヒープができました。根を未確定部分の末尾へ移しましょう。'};
  if(active<=1)return {...next,phase:'done',focus:null,message:'全ての位置が確定しました。'};
  return {...next,phase:'extract',focus:null,message:'山を整えました。次の最大値を末尾へ移しましょう。'};
 }
 if(action==='extract'&&phase==='extract'&&active>1){
  const last=active-1;
  [next.values[0],next.values[last]]=[next.values[last],next.values[0]];
  return {...next,active:last,phase:'sift',focus:0,message:'最大値を末尾に確定し、残りの山を整えます。'};
 }
 return {...state,message:'今の段階と、注目する値の子を確認しましょう。'};
}
export function restoreHeapSort(saved){if(!saved||!Array.isArray(saved.history)||saved.history.length>50)throw new RangeError('途中記録が不正です。');let s=createHeapSort();for(const action of saved.history){const next=stepHeapSort(s,action);if(next.history.length!==s.history.length+1)throw new RangeError('途中記録が不正です。');s=next;}return s;}

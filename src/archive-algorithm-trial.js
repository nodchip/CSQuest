import {replaySearch,searchCases} from './endgame-search.js';

const actions=[
 [0,1,2,3,4,5],[3,5],
 [0,1,2,3,4,5,6,'missing'],[3,1,2,'missing'],
 [0],[3,1,0],
];
export const archiveAlgorithmChoices=['順番に調べる（線形探索）','先頭の１冊だけ調べる','中央から候補を半分ずつにする（二分探索）'];
const outcomes=replaySearch(actions.flat()).counts;

export function runArchiveAlgorithmTrial(selection){
 const lines=selection.flatMap(index=>{
  if(index===1)return ['先頭の１冊だけでは、後ろにある番号60を見つけられません。'];
  const method=index===0?'linear':'binary';
  return searchCases.flatMap(({target,method:caseMethod},i)=>
   method===caseMethod?[`${archiveAlgorithmChoices[index]}。番号 ${target}：${actions[i].includes('missing')?'見つからない':'見つかった'}。比較 ${outcomes[i]}回。`]:[]);
 });
 return {ok:selection.length===2&&selection.includes(0)&&selection.includes(2),lines};
}

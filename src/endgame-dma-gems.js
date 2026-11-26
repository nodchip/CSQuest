import {createDmaTrial,dmaStep,dmaDone} from './dma.js';

export const dmaComparisonCases=[
  {title:'一つだけ急いで運ぶ',gems:1,work:0},
  {title:'運びながら仕事を二つ進める',gems:2,work:2},
  {title:'まとめて運ぶ間に別の仕事はない',gems:8,work:0},
  {title:'まとめて運びながら仕事を進める',gems:8,work:5}
];

export function dmaComparisonTimes({gems,work}){
  const direct=gems+work;
  const dma=1+Math.max(gems,work)+1;
  return {direct,dma,dmaCpuWork:2+work,shorter:direct===dma?'tie':direct<dma?'direct':'dma'};
}

function replayComparison(history){
  const [first,...answers]=history;
  if(!history.length)return {trial:null,comparisonStep:null,done:false};
  if(first!=='answer:example'||answers.length>dmaComparisonCases.length)return null;
  for(const [i,action] of answers.entries()){
    if(action!==`time:${dmaComparisonTimes(dmaComparisonCases[i]).shorter}`)return null;
  }
  return {trial:null,comparisonStep:answers.length,done:answers.length===dmaComparisonCases.length};
}

export function replayDmaGems(kind,history){
  if(!['cpu','dma','compare'].includes(kind)||!Array.isArray(history)||history.length>12)return null;
  if(kind==='compare')return replayComparison(history);
  let trial=createDmaTrial(kind),done=false;
  for(const action of history){
    if(typeof action!=='string'||done)return null;
    if(action==='check'&&dmaDone(trial)){done=true;continue;}
    const match=/^do:(copy|setup|work|wait|finish)$/.exec(action);
    if(!match||dmaDone(trial)||match[1]==='wait'&&(!trial.started||trial.transferred>=4))return null;
    const next=dmaStep(trial,match[1]);
    if(next.history.length!==trial.history.length+1)return null;
    trial=next;
  }
  return {trial,done};
}

export function advanceDmaGems(kind,history,action){
  const current=replayDmaGems(kind,history);
  if(!current||current.done)return null;
  const next=action==='reset'?[]:[...history,action];
  return replayDmaGems(kind,next)?next:null;
}

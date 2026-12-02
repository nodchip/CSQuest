export const pagerankLevel={id:'ruin-pagerank',number:'301',kind:'pagerank',name:'塔を巡る光の使者',tag:'PageRank と反復',title:'道しるべの光を巡らせよう',story:'三つの塔を結ぶ道に、使者を表す光を送ります。道に沿う移動と、どの塔にも飛べる魔法を組み合わせ、光の分布を追いましょう。'};
export const pagerankCases={east:{name:'東へ続く道',links:[1,2,1]},west:{name:'西へ戻る道',links:[1,0,1]}};
export const pagerankTowers=['星','月','太陽'];
export function pagerankStep(id,distribution,follow=.6){
  if(!Object.hasOwn(pagerankCases,id)||!Array.isArray(distribution)||distribution.length!==3||distribution.some(n=>!Number.isFinite(n)||n<0)||Math.abs(distribution.reduce((a,b)=>a+b,0)-1)>1e-9)throw new RangeError('分布が不正です');
  if(!Number.isFinite(follow)||follow<0||follow>1)throw new RangeError('札をたどる割合が不正です');
  const next=Array(3).fill((1-follow)/3);
  pagerankCases[id].links.forEach((to,from)=>{next[to]+=follow*distribution[from];});
  return next;
}
export function pagerankHistory(id){const first=[1/3,1/3,1/3],second=pagerankStep(id,first);return [first,second,pagerankStep(id,second)];}
export function pagerankIterate(id,steps){if(!Number.isInteger(steps)||steps<0||steps>50)throw new RangeError('回数が不正です');let state=[1/3,1/3,1/3];for(let i=0;i<steps;i++)state=pagerankStep(id,state);return state;}
export function createPagerank(){return {selected:'east',trials:Object.fromEntries(Object.keys(pagerankCases).map(id=>[id,{stage:0,predictions:[null,null],reason:null,checked:false,extra:0}]))};}
export function pagerankCorrect(id,t){return Object.hasOwn(pagerankCases,id)&&t.stage===2&&t.predictions.every((choice,i)=>{const distribution=pagerankHistory(id)[i+1];return choice===distribution.indexOf(Math.max(...distribution));})&&t.reason==='iteration';}
export function pagerankComplete(s){return Object.keys(pagerankCases).every(id=>s.trials[id].checked&&pagerankCorrect(id,s.trials[id]));}
export function restorePagerank(saved){if(!saved||!Object.hasOwn(pagerankCases,saved.selected)||!saved.trials)throw new RangeError('途中記録が不正です');const s=createPagerank();s.selected=saved.selected;for(const id of Object.keys(pagerankCases)){const t=saved.trials[id];if(!t||![0,1,2].includes(t.stage)||!Array.isArray(t.predictions)||t.predictions.length!==2||!t.predictions.every(n=>n===null||[0,1,2].includes(n))||![null,'iteration','final'].includes(t.reason)||typeof t.checked!=='boolean'||!(t.extra===undefined||Number.isInteger(t.extra)&&t.extra>=0&&t.extra<=48))throw new RangeError('途中記録が不正です');s.trials[id]={stage:t.stage,predictions:[...t.predictions],reason:t.reason,checked:t.checked,extra:t.extra??0};}return s;}

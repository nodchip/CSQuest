import {changingConditions,measurement} from './workshop-measurements.js';

const trials=changingConditions([
  measurement('十件の注文を受けます。小さな品を探すのに甲は一拍、乙は四拍。大きな品では甲が六拍、乙が二拍です。小さな品が九件の日と、大きな品が九件の日で比べよう。',
    [['orders','十件の内訳',{small:'小さな品が九件',large:'大きな品が九件'}]],
    ({orders})=>{
      const small=orders==='small'?9:1,large=10-small;
      return [['小さな品',small+'件'],['大きな品',large+'件'],['甲',(small+6*large)+'拍'],['乙',(4*small+2*large)+'拍']];
    },[{orders:'small'},{orders:'large'}]),
  measurement('同じ探し物を四組で比べられるよう、支度を確かめます。別々の品を探す場合や、一方だけを先に動かす場合では、どこがそろわないかな。',
    [['items','探し物',{different:'甲と乙で別の品を探す',same:'甲と乙で同じ品を探す'}],
      ['order','動かす順',{fixed:'毎回、甲を先に動かす',alternate:'甲と乙を交互に先に動かす'}]],
    ({items,order})=>{
      const first=Array.from({length:4},(_,i)=>order==='alternate'&&i%2===1?'乙':'甲');
      return [['比べる探し物',items==='same'?'同じ探し物にそろえた':'同じ探し物ではない'],
        ['毎回先に動く方',first.join('、')],
        ['順の点検',first.filter(name=>name==='乙').length===2?'両方を二回ずつ先に動かした':'先に動く道具が一方に偏る']];
    },[{items:'different',order:'fixed'},{items:'same',order:'fixed'},{items:'same',order:'alternate'}]),
  measurement('同じ探し物でも、探し始めから時計を回す場合と、棚の支度から運び終えるまで回す場合では、含まれる仕事が違います。どの仕事が時間に入るか見てね。',
    [['span','時計を回す範囲',{search:'探している間だけ',all:'棚を整え始めてから荷を届けるまで'}]],
    ({span})=>{
      const steps=[{name:'棚を整える',time:6},{name:'探す',time:4},{name:'荷を運ぶ',time:10}];
      const included=span==='search'?steps.slice(1,2):steps;
      return [['この時計に入る仕事',included.map(step=>step.name).join('、')],
        ['工房の模型での時間',included.reduce((time,step)=>time+step.time,0)+'拍']];
    },[{span:'search'},{span:'all'}]),
]);
const trialIndex=stage=>stage===3?2:stage;

export const workshopOrderBenchmarks={
  'workshop-benchmarks-from-guild-orders':{
    // Stage 2 measures actual elapsed time through the quest's one-shot operation trial.
    prompts:[trials.prompts[0],trials.prompts[1],null,trials.prompts[2]],
    start:stage=>trials.start(trialIndex(stage)),
    controls:stage=>trials.controls(trialIndex(stage)),
    apply:(state,action,stage)=>trials.apply(state,action,trialIndex(stage)),
    view:(state,stage)=>trials.view(state,trialIndex(stage)),
    complete:(stage,state)=>trials.complete(trialIndex(stage),state),
    pending:(stage,state)=>trials.pending(trialIndex(stage),state),
  },
};

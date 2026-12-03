import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const constraints={
  garden:['水を4拍以内に届ける','水が届いた拍'],
  lamp:['合図から1拍以内に点ける','油と目を覚ますまでの拍'],
  gate:['通し札を確かめて荷を渡す','受け渡し数と待ち時間'],
};
const plans=changingConditions([
  measurement('庭、持ち歩く灯り、広場の受け渡しを担当する人に、どんな約束があるか聞いてね。',
    [['place','訪ねる場所',{garden:'庭の水やり',lamp:'持ち歩く灯り',gate:'広場の受け渡し'}]],
    ({place})=>[['約束',constraints[place][0]],['見ておくこと',constraints[place][1]]],
    ['garden','lamp','gate'].map(place=>({place}))),
  measurement('灯りは次の合図まで四拍待ちます。点けるには合図から一拍しかありません。休ませ方を替えて、油と返事の早さを比べよう。',
    [['rest','灯りの休ませ方',{ready:'起きたまま',light:'浅く休ませる',deep:'深く休ませる'}]],
    ({rest})=>{
      const [oil,wake]={ready:[8,0],light:[4,1],deep:[1,3]}[rest];
      return [['待つ間に使った油',oil+'目盛り'],['合図から点くまで',wake+'拍'],['点灯',wake<=1?'合図に間に合う':'合図には間に合わない']];
    },['ready','light','deep'].map(rest=>({rest}))),
  measurement('広場には四件の注文が来ます。最初の三件は通し札があり、最後の一件にはありません。四拍のうちに、係を増やす場合と、通し札を確かめずに渡す場合を試してね。',
    [['desk','係の段取り',{one:'一人で通し札を確かめて渡す',two:'二人で通し札を確かめて渡す',skip:'一人で通し札を確かめず渡す'}]],
    ({desk})=>{
      const people=desk==='two'?2:1,span=desk==='skip'?1:2;
      const served=[true,true,true,false].slice(0,people*Math.floor(4/span));
      return [['札を確かめて渡した数',desk==='skip'?'0件':served.filter(Boolean).length+'件'],
        ['通し札なしで渡した数',desk==='skip'?served.filter(valid=>!valid).length+'件':'0件'],
        ['列に残った注文',4-served.length+'件']];
    },['one','two','skip'].map(desk=>({desk}))),
]);

function start(plan='normal'){
  return {plan,time:0,ordinary:0,water:null};
}
const garden=playEvents([{
  prompt:'普段の仕事には四拍かかります。水やりが一拍目の終わりに届き、四拍目までに終える約束です。普段の仕事を終えてから水を届ける、台を切り替えて先に水を届ける、別の台で水を届ける、の三つを動かそう。',
  controls:{advance:'一拍進める',normal:'普段の仕事を終える段取りで最初に戻す',
    prioritize:'台を切り替えて水を先に届ける',separate:'水は別の台で届ける'},
  start:()=>start(),
  send(s,action){
    if(action!=='advance')return {...start(action),note:'新しい段取りで最初の拍に戻った。'};
    const time=s.time+1;
    const delivering=s.water===null&&(s.plan==='normal'?s.ordinary===4:s.plan==='prioritize'?time===3:time===2);
    const switching=s.plan==='prioritize'&&time===2;
    const usingTable=delivering&&s.plan!=='separate';
    const ordinary=s.ordinary+Number(!usingTable&&!switching&&s.ordinary<4);
    return {...s,time,ordinary,water:delivering?time:s.water,
      note:delivering?'水を届けた。':switching?'台の使い方を切り替えた。':'一拍進めた。'};
  },
  read:s=>[['今の拍',s.time],['普段の仕事',s.ordinary+' / 4拍'],['水を届けた拍',s.water??'まだ届いていない'],
    ['庭への返事',s.water===null?'水を待っている':s.water<=4?'間に合った':'約束の拍を過ぎた']],
  checks:{
    '普段の仕事のあとでは水が遅れる':s=>s.plan==='normal'&&s.water===5,
    '一拍かけて台を切り替え、水を先に届ける':s=>s.plan==='prioritize'&&s.water===3,
    '別の台で水を届ける':s=>s.plan==='separate'&&s.water===2,
  },
}]);

const at=stage=>stage===1?garden:plans;
const pos=stage=>[0,0,1,2][stage];
export const workshopFestivalTiming={
  'workshop-choose-a-plan-for-each-machine':{
    prompts:[plans.prompts[0],garden.prompts[0],...plans.prompts.slice(1)],
    start:stage=>at(stage).start(pos(stage)),controls:stage=>at(stage).controls(pos(stage)),
    apply:(s,a,stage)=>at(stage).apply(s,a,pos(stage)),view:(s,stage)=>at(stage).view(s,pos(stage)),
    complete:(stage,s)=>at(stage).complete(pos(stage),s),pending:(stage,s)=>at(stage).pending(pos(stage),s),
  },
};

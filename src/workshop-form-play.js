import {call,decorated,makeRule,plain,query} from './workshop-mold-and-mirror.js';
import {changingConditions,followWith,measurement,playEvents} from './workshop-measurements.js';

const generate=measurement('リラのひな型は、掛ける数を決めると、同じ決まりで働く道具を作れます。二倍と五倍の道具を作り、豆の数を替えて試そう。',
 [['factor','ひな型に渡す数',{'2':'2','5':'5'}],['beans','台に載せる豆',{'3':'3粒','4':'4粒'}]],
 ({factor,beans})=>{
  const count=makeRule({factor:Number(factor)})(Number(beans));
  return [['作った道具',factor+'倍の道具'],['載せた豆',beans+'粒'],['出来上がり',count+'粒']];
 },[{factor:'2',beans:'3'},{factor:'5',beans:'3'},{factor:'5',beans:'4'}]);
const tools={simple:plain,decorated};
const inspect=measurement('よく似た二台が届きました。どちらも豆を二倍にします。飾りつきの台では、二倍したあとにおまけの豆を足せます。動かす前に、必要な札を調べよう。',
 [['tool','見ている台',{simple:'素朴な台',decorated:'飾りつきの台'}]],
 ({tool})=>[['受け取る札',query(tools[tool]).arity+'枚'],['札に書くこと',tool==='simple'?'最初の豆の数':'最初の豆の数と、おまけの豆の数']],
 [{tool:'simple'},{tool:'decorated'}]);
const replace=measurement('飾りつきの台を借りました。前の台で使った「豆3粒」の札をそのまま渡す場合と、「おまけ1粒」の札を追加する場合を試そう。',
 [['cards','飾りつきの台へ渡す札',{old:'豆3粒',fresh:'豆3粒、おまけ1粒'}]],
 ({cards})=>{
  const args=cards==='old'?[3]:[3,1];
  const result=call(decorated,query(decorated),args);
  return [['用意した札',args.length+'枚'],['出来上がり',args.length===query(decorated).arity?result+'粒':'札が一枚足りない']];
 },[{cards:'old'},{cards:'fresh'}]);
const newTool=playEvents([{
 prompt:'お祭りの係から、豆を五倍にする道具を一台頼まれました。ひな型で作り、必要な札を調べてから豆4粒を渡そう。',
 controls:{make:'五倍の道具を作る',inspect:'用意した道具を調べる',fill:'豆4粒の札を渡す'},
 start:()=>({rule:null,inspected:false,beans:null}),
 send(state,action){
  if(action==='make')return {rule:makeRule({factor:5}),inspected:false,beans:null,note:'豆を五倍にする道具ができました。'};
  if(!state.rule)return {...state,note:'机にはひな型だけがあります。'};
  if(action==='inspect')return {...state,inspected:true,note:'この道具は、豆の数の札を'+state.rule.length+'枚受け取ります。'};
  if(!state.inspected)return {...state,note:'札を入れる前に、受け取り口を見てみよう。'};
  return {...state,beans:state.rule(4),note:'道具へ札を渡しました。'};
 },
 read:state=>[['机にある道具',state.rule?'五倍の道具':'まだない'],['豆の数',state.beans===null?'まだ出ていない':state.beans+'粒']],
 checks:{'作った道具に札を渡し、豆が20粒になった':state=>state.inspected&&state.beans===20},
}]);

export const workshopFormPlay=followWith(changingConditions([generate,inspect,replace]),newTool);

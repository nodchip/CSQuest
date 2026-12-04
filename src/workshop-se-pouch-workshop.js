import { changingConditions, measurement } from './workshop-measurements.js';
import { pouchReplay } from './generic-pouch.js';
import { loweringAccept } from './generic-lowering.js';
import { polyViewsRun } from './polymorphism-views.js';

const typeNames={number:'数の石',light:'灯りの珠'};
const make = measurement('工房の型紙で袋を作ります。数だけを運ぶ型紙と、中に入れる品を選べる型紙で、同じ灯りを入れられるか試そう。',
 [['design','選ぶ型紙',{fixed:'数の石だけを運ぶ型紙',generic:'使う品に合わせて仕立てる型紙'}],
  ['item','先に入れてみる品',typeNames]],
 ({design,item})=>{
  const prepared=design==='fixed'?[design]:[design,'type-'+item];
  const state=pouchReplay([...prepared,'put-'+item]);
  return [['袋に入った品',state.count===1?typeNames[state.type]:'なし'],
   ['この袋が受け取る品',typeNames[state.type]],
   ['袋へ入らなかったか',state.rejected?'入らなかった':'入った']];
 },[{design:'fixed',item:'number'},{design:'fixed',item:'light'},{design:'generic',item:'light'}]);

const contents={
 figures:['先頭が2、次が3の数の石',[2,3],'数の石'],
 lights:['先頭が点灯、次が消灯の珠',['点灯','消灯'],'灯りの珠'],
 empty:['何も入れていない数の袋',[],'数の石'],
};
const first = measurement('袋の中身を外から一つずつ見る道具があります。一番手前の品を見せる同じ道具を使って、数の袋、灯りの袋、空の袋の返事を確かめよう。',
 [['bag','道具に置いた袋',Object.fromEntries(Object.entries(contents).map(([key,[label]])=>[key,label]))]],
 ({bag})=>{
  const [,values,kind]=contents[bag];
  return [['一番手前で見えるもの',values[0]??'何もない'],
   ['手前の品があるときの種類',kind]];
 },Object.keys(contents).map(bag=>({bag})));

const collections = measurement('同じ型紙から数の袋と灯りの袋を別々に作れます。それぞれに二つ入れて届けましょう。別の種類の品を入れたときも、どうなるか試そう。',
 [['type','出来上がった袋',typeNames],
  ['item','入れる二つの品',typeNames]],
 ({type,item})=>{
  const state=pouchReplay(['generic','type-'+type,'put-'+item,'put-'+item]);
  return [['袋に入った品の数',state.count+'個'],['違う品を入れたら',state.rejected?'袋に入らなかった':'袋に入った'],
   ['袋を届けられるか',state.count===2?'届けられる':'まだ品がそろわない']];
 },[{type:'number',item:'number'},{type:'number',item:'light'},{type:'light',item:'light'}]);

const compare = measurement('袋の一番前を見るのと、二つある品のうち小さい方を調べるのは違う仕事です。数の石と灯りの珠を渡して、同じ手順で返せるか比べよう。',
 [['type','袋に入れた品',typeNames],
  ['task','道具に頼むこと',{first:'手前に置いた品を見る',small:'小さい方を返す'}]],
 ({type,task})=>[['道具の返事',task==='first'?type==='number'?'手前は2の石':'手前は点灯の珠':
  type==='number'?'2と3を比べ、2の石を返す':'珠のどちらを小さいと呼ぶか、まだ決まりがない']],
 [{type:'number',task:'first'},{type:'light',task:'first'},{type:'light',task:'small'},{type:'number',task:'small'}]);

const itemNames={number:'数の石',word:'言葉の札',light:'灯りの珠'};
function checkGate(mode,item){
 const {accepted,returned}=polyViewsRun(mode,item);
 return [['門を通ったか',accepted?'通った':'この入口では通れない'],
  ['返ったもの',returned?itemNames[returned]:'返さない']];
}
const gate = measurement('同じ種類の品を返す道具に、数と言葉だけを受け取る入口を付けました。元の魔法は変えず、入口で何を通すかを確かめよう。',
 [['item','入口に置いた品',itemNames]],({item})=>checkGate('prescriptive',item),
 Object.keys(itemNames).map(item=>({item})));
const before = measurement('入口の決まりを取り外し、元の道具に品を渡します。同じ品が返ることと、入口で渡せる品を決めたことは、どこが違うか確かめよう。',
 [['item','元の道具に置いた品',itemNames]],({item})=>checkGate('descriptive',item),
 Object.keys(itemNames).map(item=>({item})));

const makePlans={erase:'種類を確認したあと、手順の札は共用する',specialize:'種類を確認したあと、品ごとに手順を作る'};
const planField=['plan','型紙からの作り方',makePlans];
function workbench({plan,item}){
 const accepted=loweringAccept(plan,item);
 return [['作る前の品の確認',accepted?'合う':'合わないので作る前に止める'],
  ['手順の札',accepted?(plan==='erase'?'二つの袋で同じ札を使う':'袋に入れる品ごとの札を使う'):'手順の札には進まない']];
}
const blueprint = measurement('印と薬瓶を運ぶ袋を一枚の型紙から仕立てます。品を確かめてから手順を共用するか、品ごとに札を作るか比べよう。',
 [planField,['item','作る袋と入れる品',{rr:'印の袋へ印を入れる',pp:'薬瓶の袋へ薬瓶を入れる'}]],
 workbench,[{plan:'erase',item:'rr'},{plan:'specialize',item:'rr'},{plan:'specialize',item:'pp'}]);

const mixed = measurement('印の袋へ薬瓶を入れたいと言われました。札を使い回す時と、別の札を作る時で、どちらも袋を作る前に止まるかを試そう。',
 [planField,['item','作る袋と入れる品',{rp:'印の袋へ薬瓶を入れる',pr:'薬瓶の袋へ印を入れる'}]],
 workbench,[{plan:'erase',item:'rp'},{plan:'specialize',item:'rp'},{plan:'specialize',item:'pr'}]);

export const sePouchWorkshop={
 'workshop-shared-pouch':changingConditions([make,first,collections,compare]),
 'workshop-types-in-use':changingConditions([gate,before,blueprint,mixed]),
};

import { changingConditions, measurement } from './workshop-measurements.js';
import { ruleDerivation, ruleExamples } from './compositional-types.js';

const rules={number:'number',light:'light',plus:'number',branch:'light'};
const kinds={number:'数',light:'灯の状態'};
const samples={
 good:['両方の場合に数を返す',ruleExamples.branch.term],
 mixed:['片方は数、もう片方は灯の状態を返す',ruleExamples.different.term],
 addition:['灯の状態に１を足す',ruleExamples.badPlus.term],
};
const nested=measurement('灯の状態で使う札を二つに分ける巻物があります。両方の道でどんな札ができるかを、受付の台に確かめさせよう。',
 [['case','使う巻物',Object.fromEntries(Object.entries(samples).map(([key,[label]])=>[key,label]))]],
 ({case:kind})=>{
  const result=ruleDerivation(samples[kind][1],rules).result;
  return [['受付の台の返事',kinds[result]??'読めない箇所が見つかった']];
 },Object.keys(samples).map(kind=>({case:kind})));
const pair=measurement('荷の数「2」と、灯の状態「点灯」を横に並べて渡します。札の順を替え、どちらの場所を読むと何が出るか確かめよう。',
 [['order','二枚の順',{numbers:'左に数、右に灯の状態',lights:'左に灯の状態、右に数'}],
  ['place','読む場所',{left:'左',right:'右'}]],
 ({order,place})=>{
  const content=order==='numbers'?[2,'点灯']:['点灯',2],value=content[place==='left'?0:1];
  return [['読めた札',String(value)],['札の種類',typeof value==='number'?'数':'灯の状態']];
 },[{order:'numbers',place:'left'},{order:'numbers',place:'right'},{order:'lights',place:'right'}]);
const tagged=measurement('一枚だけ札を入れ、箱の外側に「数」か「灯」と書きます。灯の札が届いても数を返せるように、どちらの場合の仕事を用意するか決めよう。',
 [['box','届いた札',{number:'数の2',light:'灯の点灯'}],
  ['plans','係の手順',{one:'数が来た時の手順だけを置く',two:'数の時と灯の時の手順を両方置く'}]],
 ({box,plans})=>{
  const output=box==='number'?2:plans==='two'?1:null;
  return [['返した札',output===null?'この札を扱う手順がない':String(output)],['数を返す仕事が済んだか',output===null?'止まった':'済んだ']];
 },[{box:'number',plans:'one'},{box:'light',plans:'one'},{box:'light',plans:'two'}]);
const roles={
 count:['数を受け取り、灯すか決める台','number','light'],
 echoNumber:['数を受け取り、同じ数を返す台','number','number'],
 echoLight:['灯の状態を受け取り、同じ状態を返す台','light','light'],
};
const matching=measurement('数を読んで灯すか決める台と、受け取った札をそのまま返す台を比べます。どちらにどんな札を入れると返事が出るか調べよう。',
 [['device','手元の台',Object.fromEntries(Object.entries(roles).map(([key,[label]])=>[key,label]))],
  ['input','渡す札',{number:'数の2',light:'灯の点灯'}]],
 ({device,input})=>{
  const [,expects,returns]=roles[device];
  return [['受け取れるか',expects===input?'受け取れる':'種類が違うので返す'],
   ['返事の種類',expects===input?kinds[returns]:'返事はない']];
 },[{device:'count',input:'number'},{device:'count',input:'light'},{device:'echoNumber',input:'number'},{device:'echoLight',input:'light'}]);

const structure={
 empty:null,
 pair:{value:3,next:{value:2,next:null}},
 wrong:{value:3,next:2},
};
function sacks(chain){
 if(chain===null)return 0;
 if(typeof chain?.value!=='number')return null;
 const rest=sacks(chain.next);
 return rest===null?null:rest+1;
}
const sequence=measurement('数の札は一番前に数を書き、その後ろには次の札をつけるか、ここまでという印を置きます。三つの束を受付で数えてみよう。',
 [['bundle','届いた束',{empty:'ここまでの印だけ',pair:'3の札、2の札、ここまでの印',wrong:'3の札に、後ろの控えとして2だけを渡す'}]],
 ({bundle})=>{
  const count=sacks(structure[bundle]);
  return [['束として受付できるか',count===null?'後ろには次の札か、ここまでの印が要る':'数の札が'+count+'枚']];
 },[{bundle:'empty'},{bundle:'pair'},{bundle:'wrong'}]);

export const workshopTypeRulesPlay={
 'workshop-type-rules':changingConditions([nested,pair,tagged,matching,sequence]),
};

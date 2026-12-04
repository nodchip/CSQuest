import {lampBinomialMass,lampStudy,lampTwoSidedP} from './observatory-lamp-test.js';
import {multipleResult} from './many-tests.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const percent=value=>(100*value).toFixed(2)+'％';
const sampling=['times','試す回数',{'10':'10回','20':'20回'}];
const result=['seen','ともった回数',{'8':'8回','9':'9回'}];
const mass=lampBinomialMass(10,0.5);
const rules=['rule','調べる範囲',{both:'多い側と少ない側の両方',above:'多い側だけ',exact:'数えた回数だけ'}];
const plan=measurement('職人が灯芯を替えました。前の灯芯は半分ほどの見込みで点きました。新しい灯芯では点きやすくも、点きにくくもなるかもしれません。記録を見る前に、調べる範囲と回数を決めよう。',
 [rules,sampling],({rule,times})=>{
  const n=Number(times),pass=lampStudy(n,0.5).rejected;
  const limits=rule==='exact'?[]:rule==='above'?pass.filter(value=>value>n/2):pass;
  return [['気づける違い',{both:'点く回数が少ない場合と多い場合',above:'点く回数が多い場合だけ',exact:'決めた一つの回数だけ'}[rule]],
   ['この見本で半分から大きく外れた回数',limits.join('、')||'離れた範囲は調べない']];
 },[{rule:'above',times:'10'},{rule:'both',times:'10'},{rule:'both',times:'20'}]);
const tails=measurement('10回のうち8回ともりました。もとの灯芯ならこの結果がどれくらい珍しいか、5回から同じかそれ以上離れた並びを数えよう。見る側を替えると、並びの数はどう変わるかな。',
 [rules],({rule})=>{
  const included=mass.map((_,index)=>index).filter(n=>rule==='exact'?n===8:rule==='above'?n>=8:n<=2||n>=8);
  return [['数えた回数',included.join('、')],['もとの灯芯で出る見込み',percent(included.reduce((sum,n)=>sum+mass[n],0))]];
 },[{rule:'both'},{rule:'above'},{rule:'exact'}]);
const compare=measurement('この帳面では、もとの灯芯で起きる見込みが5％以下なら、違う灯芯かもしれないと報告します。8回ともった記録と、9回ともった記録で報告を比べよう。',
 [result],({seen})=>{
  const chance=lampTwoSidedP(10,Number(seen));
  return [['同じかそれ以上に離れた結果が出る見込み',percent(chance)],
   ['今回の報告',chance<=0.05?'違いの手がかりがある':'この回数では違いを判断できない']];
 },[{seen:'8'},{seen:'9'}]);
const find=measurement('新しい灯芯が4回に3回ほどともるとしましょう。10回試すか20回試すかを決め、違いの手がかりを見つけられる割合を比べよう。もとの灯芯のままでも違うと報告する割合も残します。',
 [sampling],({times})=>{
  const study=lampStudy(Number(times),0.75);
  return [['報告する点灯回数',study.rejected.join('、')],['違いの手がかりが出る割合',percent(study.power)],['同じ灯芯で違うと報告する割合',percent(study.size)]];
 },[{times:'10'},{times:'20'}]);
const collect=measurement('祭りでは灯芯を五本調べます。どれにも違いがないとき、一本でも間違って違うと報告する見込みを比べよう。五本は別々に試します。',
 [['rule','一本ごとの報告の基準',{single:'どれも5％',bonferroni:'どれも1％'}]],
 ({rule})=>[['一本でも誤って違うと報告する見込み',percent(multipleResult(5,rule).fwer)],
  ['五本全体で5％以下か',multipleResult(5,rule).fwer<=0.05?'収まる':'超える']],
 [{rule:'single'},{rule:'bonferroni'}]);

export const observatoryLampTrialPlay=changingConditions([plan,tails,compare,find,collect]);

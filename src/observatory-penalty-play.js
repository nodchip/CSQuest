import { changingConditions, measurement } from './workshop-measurements.js';
import { fitPenaltyModel, penaltyErrors, training, validation, correlated, changedUnits } from './observatory-penalty-tuning.js';

const names={l1:'数の大きさをそのまま足す',l2:'数を二乗して足した半分'};
const strengthOptions={off:'０',gentle:'0.5',normal:'１',strong:'３'};
const strengths={off:0,gentle:0.5,normal:1,strong:3};
const show=value=>String(Number(value.toFixed(4)));
const sliders=[
 ['method','つまみが抑える量の決め方',names],
 ['strength','つまみの強さ',strengthOptions],
];
const objective=measurement('水晶の明るさを予測します。温度や風の数字を大きく使いすぎないよう、二つの方法でつまみを回して、同じ予測にどれだけの目盛りを足すか比べよう。',
 sliders,
 ({method,strength})=>{
  const test=fitPenaltyModel(training,'l1',0);
  const {penalty,total}=penaltyErrors(training,test,method,strengths[strength]);
  return [['同じ予測との差を抑える目盛り',show(penalty)],['予測の違いと、抑える分の合計',show(total)],
   ['温度も風も０の時の明るさ',show(test.baseline)]];
 },
 [{method:'l1',strength:'off'},{method:'l1',strength:'normal'},{method:'l2',strength:'normal'}]);
const weights=measurement('つまみを変えると、温度や風の影響を予測にどれだけ使うかも変わります。同じ手本から、二つの方法の数字を作って比べよう。',
 sliders,
 ({method,strength})=>{
  const fitted=fitPenaltyModel(training,method,strengths[strength]);
  return [['基準の明るさ',show(fitted.baseline)],['温度の効き方',show(fitted.weights[0])],['風の効き方',show(fitted.weights[1])]];
 },[{method:'l1',strength:'off'},{method:'l1',strength:'normal'},{method:'l2',strength:'normal'}]);

const observations={
 ordinary:['温度と風を別々に測った控え',training],
 larger:['風だけ目盛りが十倍の控え',changedUnits],
 linked:['温度が上がる時に風も変わった控え',correlated],
};
const units=measurement('風の目盛りを十倍にした帳面と、温度と風が一緒に変わった帳面が届きました。同じつまみでも数字はどう変わるか見よう。',
 [['records','予測を作るための控え',Object.fromEntries(Object.entries(observations).map(([id,[label]])=>[id,label]))],
  ['method','つまみの決まり',names]],
 ({records,method})=>{
  const [,rows]=observations[records];
  const fit=fitPenaltyModel(rows,method,1);
  return [['温度の効き方',show(fit.weights[0])],['風の効き方',show(fit.weights[1])],
   ['元の風の目盛りに戻した効き方',show(fit.weights[1]*(records==='larger'?10:1))]];
 },[{records:'ordinary',method:'l1'},{records:'larger',method:'l1'},{records:'linked',method:'l1'},{records:'linked',method:'l2'}]);

const comparison=measurement('同じ帳面で作った予測を、別の日の四つの明るさに当てます。手本の日で当たったかも見ながら、別の日の数字にいちばん近いつまみを探そう。',
 sliders,
 ({method,strength})=>{
  const setting=strengths[strength];
  const fit=fitPenaltyModel(training,method,setting);
  return [['手本の日のずれ',show(penaltyErrors(training,fit,method,setting).mse)],
   ['別の日のずれ',show(penaltyErrors(validation,fit,method,setting).mse)],
   ['温度と風の効き',fit.weights.map(show).join('、')]];
 },
 [{method:'l1',strength:'off'},{method:'l1',strength:'gentle'},{method:'l1',strength:'normal'},
  {method:'l1',strength:'strong'},{method:'l2',strength:'normal'}]);

export const observatoryPenaltyPlay={
 'observatory-penalty-tuning':changingConditions([objective,weights,units,comparison]),
};

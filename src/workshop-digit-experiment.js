import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {digitCard,digitCardLabels,readDigitCard,assessDigitCards} from './workshop-digit-model.js';

const labels=['digit','見本の札',{3:'3の札',5:'5の札',8:'8の札'}];
const sizes={input:8,filtered:6,pooled:3};
function cardStage({digit,part,window}){
  const result=readDigitCard(digitCard(Number(digit),0),'after');
  const sample=part==='input'?result.input:result[part].filter((_,i)=>i%8===Number(window));
  return {sample,side:sizes[part],result};
}
function ink(sample,side){
  const max=Math.max(...sample)||1;
  const pixels=sample.map(value=>Array(3).fill(Math.round(255*value/max)));
  return colorGrid(pixels,side,'一番強い反応に合わせて表示。白に近いほど値が大きい。',22);
}
function score({practice,digit}){
  const predictions=assessDigitCards(practice);
  const comparisons=predictions.map((group,i)=>group.map(label=>label===digitCardLabels[i]));
  const index=digitCardLabels.indexOf(Number(digit));
  const correct=comparisons[index].filter(Boolean).length;
  return [['この数字で読めた札',correct+' / '+comparisons[index].length+'枚'],
    ['三種類で読めた札',comparisons.flat().filter(Boolean).length+' / '+comparisons.flat().length+'枚']];
}
export const digitCardExperiment=changingConditions([
  measurement('数字札の上で、模様を探す小さな窓を一目盛りずつ動かします。元の札、窓で拾った跡、四か所ごとに強い跡だけを残した見本を比べます。窓を替えると同じ札のどんな場所に跡が残るでしょうか。',
    [labels,['part','調べる段階',{input:'元の札',filtered:'窓で拾った跡',pooled:'強い跡だけを残した見本'}],
      ['window','模様を探す窓',{0:'一番の窓',1:'二番の窓'}]],settings=>{
      const {sample,side,result}=cardStage(settings);
      const copies=settings.part==='input'?1:8;
      return [['一枚の見本の大きさ',side+'×'+side],['すべての見本の値の数',side*side*copies],
        ['この見本に残った跡',sample.filter(Boolean).length],['道具が読んだ数字',result.label]];
    },[{digit:3,part:'input'},{digit:3,part:'filtered',window:0},{digit:3,part:'filtered',window:1},
      {digit:3,part:'pooled',window:1},{digit:8,part:'pooled',window:1}],settings=>{
      const {sample,side}=cardStage(settings);
      return ink(sample,side);
    }),
  measurement('練習用の札を片付け、別の書き手の試験札を出します。同じ試験札を、練習前と練習後の道具に読ませて比べます。数字ごとの正解も調べましょう。',
    [['practice','使う道具',{before:'練習前の道具',after:'練習後の道具'}],labels],score,
    [{practice:'before',digit:3},{practice:'after',digit:3},{practice:'after',digit:5},{practice:'after',digit:8}]),
]);

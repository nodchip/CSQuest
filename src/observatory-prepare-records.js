import {encodeCategory,encodingRows} from './category-encoding.js';
import {prepNearest} from './feature-preparation.js';
import {missingIndicatorEvaluation} from './missing-indicator.js';

const training=[
 {id:'A',height:160,glow:0,color:'red',label:0},
 {id:'B',height:164,glow:0,color:'red',label:0},
 {id:'C',height:176,glow:1,color:'blue',label:1},
 {id:'D',height:180,glow:1,color:'blue',label:1},
 {id:'E',height:166,glow:null,color:'blue',label:0},
 {id:'F',height:174,glow:null,color:'red',label:1},
];
const heldOut=[
 {id:'G',height:169,glow:1,color:'blue',label:1},
 {id:'H',height:175,glow:0,color:'red',label:0},
 {id:'I',height:168,glow:null,color:'purple',label:1},
 {id:'J',height:170,glow:null,color:'red',label:0},
 {id:'K',height:172,glow:1,color:null,label:1},
 {id:'L',height:181,glow:0.4,color:'blue',label:1},
];

export const prepScaleCards=[
 '最小値と最大値で変換すると、訓練の最小値が０、最大値が１になる',
 '標準化では、訓練の平均を引いて、訓練の標準偏差で割る',
 '訓練にない大きな値は、最小値と最大値で変換すると１を越えることがある',
 '新しい記録が来るたびに、尺度の基準をその記録を含めて作り直す',
];
export const prepMissingCards=[
 '光が欠けていれば、記録がある訓練例の光の平均を入れる',
 '補完した場所を区別するには、欠損の印を別の列に持つ',
 '欠損の印があれば、もともと光がどれくらいだったか正確に復元できる',
 '場所や測り方が変わると、欠損の印が予測に役立つかどうかも変わることがある',
];
export const prepColorCards=[
 '赤・青・緑はそれぞれ別の列を作り、当てはまる列を１にする',
 '赤を１、青を２、緑を３にすれば、数字の差を色の近さとして使える',
 '未登録の色を表す列と、色の記録自体が欠けている列を分ける',
 'テストに未登録の色が現れたら、その色を使って分類器を学び直す',
];
export const prepFlowCards=[
 '先に訓練用とテスト用に分ける',
 '訓練用だけから補完値と数値の変換基準を作る',
 '訓練用とテスト用を同じ規則で変換し、訓練用の正解を使って二つの分類器を作る',
 'テスト用の予測を出してから、その正解と照合して成績を数える',
 'テスト用も混ぜて平均を決め、実測のラベルを距離に加える',
];
export const prepResultCards=[
 '二つの分類器を同じテスト用の記録と正解で比べる',
 '最近傍は一番近い手本を、中心を使う方法は各種類の訓練データの平均を手がかりにする',
 'この６件でよりよい方法なら、どこで採った記録でもよいと分かる',
 'テストで間違った項目の正解を使って調整したら、同じ６件を未使用のテストと呼べる',
];

const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
export function fitRecordScale(values){
 const center=mean(values);
 return {min:Math.min(...values),max:Math.max(...values),center,
  spread:Math.sqrt(mean(values.map(value=>(value-center)**2)))};
}

export function scaleRecord(value,stats,mode){
 if(mode==='standard')return (value-stats.center)/(stats.spread||1);
 return (value-stats.min)/(stats.max-stats.min||1);
}

export function fitRecordPreparation(rows){
 const measured=rows.flatMap(row=>row.glow===null?[]:[row.glow]);
 if(!measured.length)throw new RangeError('光の測定値がなく、平均を求められません。');
 return {height:fitRecordScale(rows.map(row=>row.height)),fillGlow:mean(measured)};
}

export function transformRecord(row,fit){
 return [scaleRecord(row.height,fit.height,'minmax'),row.glow??fit.fillGlow,Number(row.glow===null),
  ...encodeCategory('reserved',row.color??'missing')];
}

function nearestLabel(candidates,vector){
 let best=Infinity,label;
 for(const item of candidates){
  const distance=item.vector.reduce((sum,value,index)=>sum+(value-vector[index])**2,0);
  if(distance<best){best=distance;label=item.label;}
 }
 return label;
}

export function evaluatePreparedRecords(){
 const fit=fitRecordPreparation(training);
 const known=training.map(row=>({label:row.label,vector:transformRecord(row,fit)}));
 const centers=[0,1].map(label=>{
  const group=known.filter(row=>row.label===label);
  return {label,vector:group[0].vector.map((_,index)=>mean(group.map(row=>row.vector[index])))};
 });
 return heldOut.map(row=>{
  const vector=transformRecord(row,fit);
  return {id:row.id,truth:row.label,nearest:nearestLabel(known,vector),centroid:nearestLabel(centers,vector)};
 });
}

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const decimal=value=>Number(value.toFixed(2));
const classNames=['月','太陽'];

export function runPrepScale(choice){
 const stats=fitRecordPreparation(training).height;
 const lines=[160,180,190].map(height=>
  '高さ '+height+'。最小値と最大値で変換すると '+decimal(scaleRecord(height,stats,'minmax'))+
   '。標準化では '+decimal(scaleRecord(height,stats,'standard'))+'。');
 lines.push('別の二つの手本では、尺度をそろえないと '+classNames[Number(prepNearest('raw')==='sun')]+
  ' が近く、尺度をそろえると '+classNames[Number(prepNearest('scaled')==='sun')]+' が近くなります。');
 return {ok:exact(choice,[0,1,2]),lines};
}

export function runPrepMissing(choice){
 const fit=fitRecordPreparation(training);
 const lines=[
  '訓練の光の平均は '+fit.fillGlow+'。光が欠けた欄にこの値を入れ、欠損の印を１にします。測定した欄は０です。',
  ...['north','south'].map(village=>{
   const fill=missingIndicatorEvaluation(village,'fill'),flag=missingIndicatorEvaluation(village,'flag');
   return (village==='north'?'北':'南')+'の４件では、補完だけで '+fill.correct+' 件、欠損の印も使う規則で '+flag.correct+' 件正解。';
  }),
  'この例では北と南で、欠損と正解の種類の関係が違います。',
 ];
 return {ok:exact(choice,[0,1,3]),lines};
}

export function runPrepColor(choice){
 const lines=Object.entries(encodingRows).map(([key,name])=>name+'。３列では '+encodeCategory('zero',key).join(' ')+
  '。未登録と欠損を分けた５列では '+encodeCategory('reserved',key).join(' ')+'。');
 lines.push('列は赤、青、緑、未登録、欠損の順です。色の番号に大小関係はありません。');
 return {ok:exact(choice,[0,2]),lines};
}

export function runPrepFlow(choice){
 const ok=choice.length===4&&choice.every((value,index)=>value===index);
 const mixed=choice.includes(4);
 const fit=fitRecordPreparation(mixed?[...training,...heldOut]:training),example=transformRecord(heldOut[2],fit);
 return {ok,lines:[
  '訓練とテストは '+training.length+' 件ずつ。'+(mixed?'混ぜると変換基準は高さ ':'訓練だけから作る変換基準は高さ ')+fit.height.min+'〜'+fit.height.max+' と光の平均 '+fit.fillGlow+'。',
  'テストの札 I は、同じ基準で高さ '+decimal(example[0])+'、補完した光 '+example[1]+
   '、欠損の印 '+example[2]+'、色の列 '+example.slice(3).join(' ')+' になります。',
  mixed?'テストの測定値で、高さの上限が 180 から 181 に動きました。正解の種類も、予測する前の入力には使えません。':'テスト側の正解は、予測を出してから比較できます。',
 ]};
}

export function runPrepResults(choice){
 const rows=evaluatePreparedRecords();
 const correct=key=>rows.filter(row=>row[key]===row.truth).length;
 return {ok:exact(choice,[0,1]),lines:[
  ...rows.map(row=>row.id+'。最近傍 '+classNames[row.nearest]+'、中心方式 '+classNames[row.centroid]+'、正解 '+classNames[row.truth]+'。'),
  '最近傍は '+correct('nearest')+' / '+rows.length+'、中心方式は '+correct('centroid')+' / '+rows.length+' 件正解。',
  'この６件では、個々の近い例を使う方式と、種類ごとの中心を使う方式で結果が変わりました。',
 ]};
}

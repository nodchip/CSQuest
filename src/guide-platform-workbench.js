import {locationApiCreate,locationApiResult,locationApiRegions} from './mobile-location-api.js';
import {toolchainCreate,toolchainEnvironments,toolchainLanguages,toolchainMatches,toolchainStep} from './mobile-toolchain.js';
import {runScroll,scrollBatchTrace,scrollTools} from './scroll-pipeline.js';
import {virtualSensorExpected} from './mobile-virtual-sensor.js';

export function routeBreakdown(segments){
 return segments.reduce((minutes,time)=>minutes+time,0);
}

export function locationWorkbench(method){
 const base=locationApiCreate();
 const request={source:'manual',manual:method==='fallback'?'south':'north'};
 const states=[
  locationApiResult(base),
  locationApiResult({...base,permission:'denied',...request}),
  locationApiResult({...base,permission:'denied',...request,network:'offline'}),
  locationApiResult({...base,server:'error'}),
 ];
 if(method==='fixed')return states.map(state=>state.status==='ok'?state:{...state,status:'empty'});
 if(method==='wait')for(const index of [1,2])states[index]={status:'waiting',region:null};
 return states;
}

export function mobileBuilds(method){
 const environments=[
  [['kotlin','studio'],['swift','xcode']],
  [['swift','studio'],['kotlin','xcode']],
  [['kotlin','studio'],['kotlin','studio']],
 ];
 return ['android','ios'].map((platform,index)=>{
  const [language,environment]=environments[method][index];
  const build={...toolchainCreate(),platform,language,environment};
  if(toolchainMatches(build))for(let phase=0;phase<3;phase++)toolchainStep(build);
  return {language:toolchainLanguages[language],environment:toolchainEnvironments[environment],checked:build.seen.includes(platform)};
 });
}

export function testSensorRule(method){
 const sample=method==='normal'?[12]:[9,10,12];
 return sample.map(value=>{
  const expected=virtualSensorExpected(value);
  const actual=(method==='fixed'?value>=10:value>10)?'on':'off';
  return {value,expected,actual};
 });
}

const singleSelection={ok:false,lines:['試す札を1枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,lines:describe(choice[0])}:singleSelection};
}

export const workbenchTrials={
 api:trial(['合計は同じ手順で出し、出発地は案内箱か本人に尋ねる','道順の合計から出発地を推測し、本人に確認する','どちらの案内箱にも同じ出発地を控え、そこからの合計を出す'],0,index=>[
  '同じ地図に区間7・9・4分を渡すと、工房の机でも持ち歩く箱でも、合計は '+routeBreakdown([7,9,4])+' 分です。',
  ['計算は共通にできます。現在地は案内箱に尋ね、分からなければ自分で選んだ地点を使います。','道の長さを足しても、出発地は分かりません。','固定した地点では、出発した場所が違うと正しい地図を案内できません。'][index],
  '窓口に何を渡せばよいか、どんな答えが返るか、分からないときにどう知らせるかを確かめます。案内箱に頼む仕事と、道の控えだけでできる計算を分けます。',
 ]),
 location:trial(['許可が下りないときは現在地を北と決める。窓口の失敗も「案内なし」にする','許可が下りなければ地区を手で選ぶ。伝言が届かないときと、窓口が閉じているときを伝える','許可が下りるまで同じ場所で待ち、ほかの操作も受けない'],1,index=>{
  const phases=['許可あり','許可なし','伝言が途切れ、許可もない','窓口が利用不可'];
  const messages={ok:'案内を取得',empty:'案内なしと表示',waiting:'操作を受けずに待機',offline:'伝言の道が途切れて送れない',server:'窓口が不調で返事を出せない'};
  const states=locationWorkbench(['fixed','fallback','wait'][index]);
  return [
   ...states.map(({status,region},i)=>phases[i]+'。'+(region?locationApiRegions[region]+'。':'')+messages[status]+'。'),
   '道具に場所を尋ねる許しと、地区の案内が届くかは別です。許可していない人は手動で地区を選べます。窓口には案内に必要な地区だけ渡します。',
  ];
 }),
 languages:trial(['青い箱は葦の札と水辺の机、赤い箱は木の札と山の机','青い箱は木の札を水辺の机、赤い箱は葦の札を山の机','青い箱も赤い箱も、葦の札と水辺の机にそろえる'],0,index=>[
  ...mobileBuilds(index).map(({language,environment,checked},i)=>
   ['青い箱','赤い箱'][i]+'。'+(language==='Kotlin'?'葦の札':'木の札')+'と'+(environment==='Android Studio'?'水辺の机':'山の机')+'。'+(checked?'仕上げて箱を開けました。':'札や机が箱に合わず、準備で止まりました。')),
  '二つの箱に合う札と机をそろえます。箱が仕上がったら、案内が開くことまで試します。',
 ]),
 scripts:trial(['名簿に使う手順を広場の遊びへ、部屋用の手順を名簿へ渡す','名簿の集計と遊びを、どちらも書き出した結果を手作業で修正する','名簿は集計の手順で読み、遊びは部屋に入る時に案内を替える'],2,index=>[
  index===2?'名簿は入力が変わるたびに集計し直せます。遊びの側では、部屋に入ったときに同じ規則で案内を切り替えます。':'名簿の形式か、遊びを動かす側が呼ぶ仕組みのどちらかが合いません。',
  '巻物を読む仕事と、遊びの途中で案内を替える仕事で、頼む手順が違います。',
  '手順に合う札を渡し、読めない巻物や遊びに部屋がない場合の返事も確かめます。',
 ]),
 boundary:trial(['いつもの明るさの12を試し、点灯を確かめて据え付ける','試しの札で9・10・12を確かめ、据え付けた灯でも試す','試しの札で境目を調べ、据え付けは控えと一緒に次の係へ任せる'],1,index=>{
  const test=['normal','fixed','faulty'][index];
  return [
   ...testSensorRule(test).map(({value,expected,actual})=>'値 '+value+'。期待 '+(expected==='on'?'点灯':'消灯')+'、結果 '+(actual==='on'?'点灯':'消灯')+'。'),
   '最初の版は「10より大きい」としていたので、値10で点灯しませんでした。条件を「10以上」に直すと境目でも点灯します。',
   '据え付ける前に境目の札で試せます。実際の灯りでは、向きや周りの光で返事が変わらないかも確かめます。',
  ];
 }),
 batch:trial(['読めない巻物には件数0と書き、残りの巻物を数える','一冊でも読めなければ、まとめて次の係に読み直しを頼む','空なら0件、読めなければ未確認と控えて、次を数える'],2,index=>{
  const batch=scrollBatchTrace(index===0?'zero':'report',3);
  return [
   ...batch.map(({kind,value},i)=>['通常の巻物','空の巻物','読めない巻物'][i]+'。'+
    (index===1?'結果を残さない':kind==='number'?value+' 件':'読込み失敗')+'。'),
   '複数の入力に同じ処理を繰り返し、成功の件数と処理に失敗した理由を分ければ、後で失敗した分を調べられます。',
  ];
 }),
};

export const studySteps=[
 '公式の資料で返る値と失敗の条件を読む',
 '動作例を変更せずに実行する',
 '一か所だけ変更し、予想を先に立てる',
 '普通の入力と境目の入力で予想と結果を比べる',
 '対象の端末で動かし、環境による違いを確認する',
 '例を試す前に、完成版を端末に配る',
];
export const studyOrder=[0,1,2,3,4];
export function runPlatformStudy(selection){
 const firstError=selection.findIndex((step,index)=>step!==studyOrder[index]);
 const ready=firstError<0?selection.length:firstError;
 const evidence=['成功と失敗の条件を把握','変更前の結果を記録','変更箇所と予想を記録','境目で期待と比較','対象端末の差を確認'];
 const complete=ready===studyOrder.length;
 return {ok:complete&&firstError<0,lines:[
  ...evidence.slice(0,ready),
  firstError>=0?(complete?'必要な作業を終えたところで止めます。':'次の作業は「'+studySteps[studyOrder[ready]]+'」です。'):
   ready<studyOrder.length?'試した範囲を確認し、次の作業も選びましょう。':'一か所ずつ変えると、結果の差を調べやすくなります。',
 ]};
}

export const scriptSteps=['行数を数える',scrollTools.red,'巻物を開く','結果を記録する','先に元の巻物を上書きする'];
export const scriptOrder=[2,1,0,3];
export function runPlatformScript(selection){
 const [first,...rest]=selection;
 if(first!==2||rest.includes(4))return {ok:false,lines:['原本を保ったまま開いてから処理します。']};
 const recordAt=rest.indexOf(3);
 const through=recordAt<0?rest:rest.slice(0,recordAt);
 const tools=through.filter(step=>step===0||step===1).map(step=>step===0?'count':'red');
 const result=runScroll('normal',tools);
 return {
  ok:selection.length===scriptOrder.length&&selection.every((step,index)=>step===scriptOrder[index]),
  lines:[
   ...result.trace.map(({label,kind,value})=>label+'。'+(kind==='lines'?value.join('・'):kind==='number'?value+' 件':'数を行に絞ることはできない')+'。'),
   recordAt<0?'最後に件数を記録します。':'記録 '+(result.kind==='number'?result.value+' 件':'件数なし')+'。',
  ],
 };
}

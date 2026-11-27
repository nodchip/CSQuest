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

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,lines:describe(choice[0])}:singleSelection};
}

export const workbenchTrials={
 api:trial(['区間の合計は共通にし、端末の位置は OS の API で受け取る。位置を使わない道順の入力も残す','合計を出す関数に現在地を推測させ、場所を選ぶ方法はなくす','どの端末でも同じ固定の現在地を合計に渡す'],0,index=>[
  '同じ地図に区間７・９・４分を渡すと、紙の記録を処理する道具でも携帯端末でも、合計は '+routeBreakdown([7,9,4])+' 分です。',
  ['計算は共通にできます。現在地は位置情報を扱う API に頼み、得られない場合は選んだ地点を使います。','区間を足し合わせるだけの関数では、端末の現在地は得られません。','固定した地点では、出発した場所が違うと正しい地図を案内できません。'][index],
  'API は機能の呼び出し方、受け取れる値、失敗時の動きを定めた窓口です。端末の機能に頼る部分と、値だけで動く計算を分けて確かめます。',
 ]),
 location:trial(['許可が下りないときは現在地を北と決める。窓口の失敗も「案内なし」にする','許可が下りなければ地区を手で選ぶ。圏外と、窓口側が利用できない状態は分けて伝える','許可が下りるまで同じ場所で待ち、ほかの操作も受けない'],1,index=>{
  const phases=['許可あり','許可なし','圏外かつ許可なし','窓口が利用不可'];
  const messages={ok:'案内を取得',empty:'案内なしと表示',waiting:'操作を受けずに待機',offline:'圏外で送れない',server:'窓口が利用できない（503）'};
  const states=locationWorkbench(['fixed','fallback','wait'][index]);
  return [
   ...states.map(({status,region},i)=>phases[i]+'。'+(region?locationApiRegions[region]+'。':'')+messages[status]+'。'),
   'OS が位置を渡す条件と、地区の案内を取り寄せる通信は別です。許可していない人は手動で地区を選べます。窓口には案内に必要な地区だけ渡します。',
  ];
 }),
 languages:trial(['Android は Kotlin と Android Studio、iOS は Swift と Xcode','Android は Swift と Android Studio、iOS は Kotlin と Xcode','両方とも指定を変えて Kotlin と Android Studio'],0,index=>[
  ...mobileBuilds(index).map(({language,environment,checked},i)=>
   ['Android','iOS'][i]+' は '+language+' と '+environment+'。'+(checked?'指定の組合せでビルド・起動・動作確認を進められます。':'指定の組合せがそろわず、作業は準備で止まります。')),
  'ここでは支給された二つのプロジェクトに合う道具を選びます。言語に加え、SDK とテストに使う端末の組合せも確かめます。',
 ]),
 scripts:trial(['Python の集計を遊びの場面にそのまま置き、Lua の場面用プログラムを名簿の集計に使う','名簿の集計と遊びを、どちらも書き出した結果を手作業で修正する','名簿は Python で読んで集計する。Lua が組み込まれた遊びでは、部屋に入ったときに Lua の処理を呼ぶ'],2,index=>[
  index===2?'名簿は入力が変わるたびに集計し直せます。遊びの側では、部屋に入ったときに同じ規則で案内を切り替えます。':'名簿の形式か、遊びを動かす側が呼ぶ仕組みのどちらかが合いません。',
  'Python のスクリプトをファイルの読込みや繰返し作業に使えます。Lua は別のプログラムの中に組み込んで規則や動作を書けます。どちらも別の用途にも使えます。',
  'スクリプトでは、用意されているライブラリや処理を呼び合わせて作業を組み立てます。実行する環境、入力の形式や型、失敗時の扱いも確かめます。',
 ]),
 boundary:trial(['通常の値12だけを試し、点灯すれば提出する','模擬入力で境目の９と10も確認し、10を含める修正を確かめてから実物でも試す','模擬入力が通れば、実物の光や取り付け方を試さない'],1,index=>{
  const test=['normal','fixed','faulty'][index];
  return [
   ...testSensorRule(test).map(({value,expected,actual})=>'値 '+value+'。期待 '+(expected==='on'?'点灯':'消灯')+'、結果 '+(actual==='on'?'点灯':'消灯')+'。'),
   '最初の版は「10より大きい」としていたので、値10で点灯しませんでした。条件を「10以上」に直すと境目でも点灯します。',
   '資料で境目の条件を読み、合格する例と失敗する例を仮想の端末で再現します。実物では、センサーの取り付けや周りの光による違いも確かめます。',
  ];
 }),
 batch:trial(['読めない巻物も０件と記録し、次へ進む','どれか読めなかったら、ほかの巻物の結果をすべて破棄する','空の巻物は０件、読めない巻物は失敗と記録し、ほかの巻物も同じ手順で処理する'],2,index=>{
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

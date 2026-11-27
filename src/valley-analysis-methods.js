import {compareExamples,unknowns} from './classification.js';
import {clusterAdvance,clusterNearest,clusterPoints,createClusterTrial} from './clustering.js';
import {regressionResult} from './regression.js';
import {assocCounts} from './association-ledger.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const nearest=unknowns.map(target=>compareExamples(target));
const neighbors=table('似た水晶で二件を分類する',['新しい水晶','確かめた水晶','距離','種別'],
 nearest.flatMap((cases,index)=>cases.map(row=>[unknowns[index].id,row.id,row.distance,row.label])));
const cluster=createClusterTrial('far');
const assigned=clusterNearest(cluster.centers);
const updated=clusterAdvance({...cluster,assignments:assigned});
const groups=table('四つの値を近い中心に集める',['特徴の値','入った組','更新した中心'],
 clusterPoints.map((point,index)=>[point,assigned[index]==='a'?'一':'二',updated.centers[assigned[index]==='a'?0:1]]));
const errors=table('二つの候補の直線で予測を比べる',['傾き','切片','記録の二乗誤差の合計','時間4の予測'],
 [[1,1],[2,1]].map(([slope,intercept])=>[slope,intercept,regressionResult('regular',slope,intercept).total,slope*4+intercept]));
const counts=assocCounts('hb');
const bought=table('薬草と袋を含む買い物の割合',['割合','数える記録','結果'],[
 ['支持度','全注文で両方を買った',counts.bothCount+'／'+counts.total],
 ['確信度','薬草を買った注文で袋も買った',counts.bothCount+'／'+counts.leftCount],
]);
export const valleyAnalysisMethodsTrials={
 choose:single([
  'どの仕事にも分類を使い、出力の札を変えれば、種類、量、似た組、組合せを同じ方法で評価できる',
  '種類があるものは分類、正解の組がないとき似たものを集めるならクラスタリング、量なら回帰、一緒に起きることなら関連規則を試す',
  '似ているものがあれば必ず同じ種類なので、用途や既知の答えの有無を調べずクラスタリングで決める',
 ],1,[
  '答えが種類か数か、そもそも正解の札があるかで使う手法が変わります。',
  '何を得たいかでデータに必要なものが変わります。型の予測、量の予測、正解のないグループ、頻出の組合せを区別します。',
  '似た組の中に本当の種類が複数あることもあります。既知の札から種類を予測する手法と分けます。',
 ]),
 classify:single([
  '分類の例で X は距離1のAから青、Yは距離1のBから赤と推測する',
  'どちらも距離が最も離れた札の種類を予測する',
  'XとYは同じ種類の札がないので、何を入れても結果は赤とする',
 ],0,[
  '既知の種類を持つ中で一番近い一件を選ぶと、Xは青、Yは赤と推測します。確実な種類と判断するには別の確認が要ります。',
  'この例の最近傍では二つの特徴の差を足し、距離が一番小さい札を使います。',
  'XにもYにも、それぞれの特徴に近い札があります。',
 ],neighbors),
 cluster:single([
  '正解の札を探し、教師から四つの値の種類を教えてもらう',
  'いちばん遠い二組に分け、選んだ中心を動かさず種類の正解とする',
  '中心1と9の近い方に割り当て、1と2、8と9の組の新しい中心を1.5と8.5にする',
 ],2,[
  'この場面では種類の正解がないので、特徴の似た集まりを調べます。',
  '最初に置いた中心から近い方を選び、集まった値の平均で中心を更新します。',
  '中心で分け、各組の平均で動かします。こうして分けて計算し直す処理を、中心が安定するまで繰り返します。',
 ],groups),
 regress:single([
  '量を予測する回帰では、どの直線でも同じ結果になるので新しい時間の値は調べない',
  '今回の二候補では切片1・傾き1の二乗誤差が0で、傾き2では14。時間4の予測は5だが、学んだ時間の範囲外です',
  '切片1・傾き2がよく合い、時間4でも必ず9になると断定する',
 ],1,[
  '候補ごとに予測と記録のずれを計算できます。',
  '記録に合う候補を選べても、範囲の外で外挿するときは別の確認が要ります。',
  '予測と記録のずれは、切片1・傾き1の方が小さいです。予測値と実測を区別します。',
 ],errors),
 association:single([
  '薬草と袋の同時購入は全6件中3件なので支持度3／6。薬草を買った4件中3件に袋があるので確信度3／4',
  '同時購入を調べると、薬草を買うことが袋を買う原因だと毎回断定できる',
  '支持度と確信度の分子は同じなので、分母もどちらも6とする',
 ],0,[
  '支持度は全注文、確信度は条件に合う注文を分母にします。組み合わせから原因は決まりません。',
  'ここで調べたことは注文の中の同時出現です。因果関係を判断する条件はこの集計にはありません。',
  '確信度では薬草を買った注文だけを分母に使います。',
 ],bought),
};

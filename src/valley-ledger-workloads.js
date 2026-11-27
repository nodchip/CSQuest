import {createDocumentWorkload,documentActions,documentTotal,documentWorkloadStep} from './document-workload.js';
import {jsonPathText} from './json-path-case.js';

let state=createDocumentWorkload();
const read=id=>state.documents.find(row=>row.id===id)?.delivery.count??'なし';
const readSummary=label=>[label,read('B'),read('C'),documentTotal(state.documents,'north'),documentTotal(state.documents),state.summary];
const rows=[readSummary('最初')];
for(const action of ['update','insert','remove','refresh']){
 state=documentWorkloadStep(state,action).state;
 rows.push(readSummary(documentActions[action]));
}
const workload={
 caption:'配達の更新と後から使う集計',
 columns:['台帳の操作','Bの束数','Cの束数','北村の現在値','全村の現在値','最後に作った全村の集計'],
 rows,
};
const services={
 caption:'三つの製品で入れ子のデータを扱う例',
 columns:['製品の例','使う道具','操作する欄','この例の結果'],
 rows:[
  ['PostgreSQL','JSONB から #>> で文字を取り出す','{delivery,count}',jsonPathText('count')+'（文字）'],
  ['MongoDB','条件に合う文書で $set','delivery.count','Bの束数を4へ変更'],
  ['Snowflake','VARIANT の配列を FLATTEN','配達の札2枚が入った配列','2行に展開'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const valleyLedgerWorkloadsTrials={
 needs:single([
  'Bを今すぐ直す受付では、該当する一枚を更新します。北村の何束かを調べる分析では、北村の行を集めて合計します',
  '受付の更新をする前に、いつも全村の昨月の記録を並べ直します',
  '北村の傾向を知るには、Bだけを一件ずつ更新します',
 ],0,[
  '受付のように小さく確実な更新を重ねる処理がOLTPです。複数の行を集計して調べる処理がOLAPの例です。',
  '受付の仕事では対象の一件を見つけ、必要な変更を速く反映したい場面です。',
  '分析では目的の村や期間などを絞り、選んだ札から集計を作ります。',
 ],workload),
 changes:single([
  'Bの更新とEの追加の後でCを削除しても、全村の現在値は13束です',
  '初めは10束。Bを3から4にすると11、Eの2束を追加して13、Cの1束を削除して12です',
  'Eを追加した2束とCを削除した1束は打ち消し合うため、全村の合計は増えません',
 ],1,[
  'Eを加えた直後は13束です。Cの1束が台帳から外れれば、合計も減ります。',
  '変更した札が合計に与える差を追えました。初期の控えは更新していないので10束です。',
  '追加と削除で値が一つずつ変わります。加わる束数と減る束数は同じではありません。',
 ],workload),
 summary:single([
  '全村の表をいつも添付することにすれば、仕事の種類にも時点にも関係なく全てが速くなります',
  '控えが10なら、どれだけ更新しても現在の合計も10と報告します',
  '頻繁に読む集計の控えを持てば読む手間を減らせます。挿入・更新・削除も反映する必要があり、作り直すまでの古さを区別します',
 ],2,[
  '控えには作成・保存・更新の手間がかかり、どの集計がよく読まれるかで利点が変わります。',
  '集計の控えと、現在の札で計算した合計を区別して表示します。',
  'どの時点の数が必要か考えます。すぐ最新の集計が必要なら、毎回読むか、更新に伴って控えも維持します。',
 ],workload),
 products:single([
  'PostgreSQL の JSONB で一つの値を取り出し、MongoDB は文書内の束数を書き替え、Snowflake は VARIANT の配列を展開して分析に使えます',
  'Snowflake の FLATTEN では入力の文書を更新し、PostgreSQL の #>> は必ず配列を別々の行へ展開します',
  '三つの製品は、同じ命令名と動きで文書の配列を扱います',
 ],0,[
  '半構造データでも同じように欄をたどれます。製品ごとに、操作の書き方や返る値の型を調べます。',
  'このFLATTENは配列の要素を行として返し、保存してある入力を変えません。#>>は指定の値を文字として返します。',
  '固定例の機能は似ていても、命令や型、空の配列や欠測の扱いは製品ごとに確かめます。',
 ],services),
 decision:single([
  '速さを比べる必要があれば、製品一覧だけで最短のものを決められます',
  '個別の読取りと更新がどのくらいあるか、集計の鮮度はどれだけ必要か、索引や控えの維持費を比べて決めます',
  'どれだけ更新が多くても、すべての分析の控えを先に作っておくのが唯一の方法です',
 ],1,[
  '製品の機能が分かっても、実際にかかる時間はデータや使い方に左右されます。',
  '選択・挿入・更新・削除の頻度と、集計の条件を先に見積もります。何を維持するかが読取りと書込みの両方に影響します。',
  '控えを必要なものに絞ることや、台帳から都度計算することも選べます。',
 ],workload),
};

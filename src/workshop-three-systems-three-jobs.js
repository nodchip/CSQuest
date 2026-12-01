import {sparkCounts,sparkRecords,sparkColors} from './spark-shuffle.js';
import {vfsCases,vfsPhases} from './linux-vfs-trail.js';

const httpd={
 caption:'依頼を受け付ける見本で、外からつながった道',
 columns:['役割','行うこと','例'],
 rows:[
  ['MPM','ポートで受け付け、扱う処理へ割り当てる','event MPMは一部の待機中の接続を作業スレッドから離す'],
  ['要求を処理する部品','設定と要求に合わせて内容や応答を作る','ファイルを返す、別のサービスへ処理を渡す'],
  ['返事を届ける','今の状態を控えて、頼みごとに返事する','内容、結果の状態、次に使う接続を扱う'],
 ],
};
const order=[2,0,3,1];
const tasks=[
 '実行側が分けられた札を、色と1の組にする',
 '集計した結果を依頼主に返す',
 '依頼主側で変換の計画を用意し、結果を求める',
 '同じ色をまとめて足せるよう、必要なデータを移す',
];
const assignments=sparkRecords.map(record=>record.key==='red'?'A':'B');
const spark={
 caption:'Sparkの固定例。青、赤、緑の札を同じ色ごとに集計する',
 columns:['色','どちらの集計へ送る模型か','結果'],
 rows:Object.entries(sparkCounts(assignments)).map(([key,count])=>[sparkColors[key],key==='red'?'A':'B',String(count)]),
};
const vfs={
 caption:'Linuxで別の種類のファイルを、同じ窓口から読む',
 columns:['対象','内側で扱う種類','アプリの呼出し'],
 rows:Object.values(vfsCases).map(({name,fs})=>[
  name,fs,vfsPhases[0].options.path+' → '+vfsPhases[4].options.fd,
 ]),
};
const systems={
 caption:'似ている仕組みと、システムごとの責任を比べる',
 columns:['システム','入力','内側で分ける仕事'],
 rows:[
  ['Apache HTTP Server','伝令とつながる口と、届いた頼みごと','接続待ちと、要求を処理して応答を作る仕事'],
  ['Spark','分割したデータの処理計画と結果の要求','依頼主の計画と、実行側で分担し集める仕事'],
  ['Linux VFS','ファイルのパスや記述子','共通の窓口と、ファイルシステムに固有の動作'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopThreeSystemsThreeJobsTrials={
 httpd:step([
  'この受付では、返事を待つ道も含め、すべての仕事をいつも一人の係が順にこなします。',
  'Apacheでは接続と要求の仕事を分け、event MPMでは待つだけの接続に作業スレッドを張り付け続けないようにします。',
  'Apacheは接続を受けたら、それを計算データとして同じ色に集めます。',
 ],1,[
  '接続の受け付け方や割り当てを決める部品と、要求を処理する仕事を区別します。',
  '伝令とやり取りできるようにする仕事と、頼まれた仕事をして返事を作る役を分けました。',
  'Webの接続を扱う仕事と、分割されたデータを集計する仕事は別です。',
 ],httpd),
 spark:{
  choices:tasks,
  answer:order,
  run(selected){
   const ok=selected.length===order.length&&order.every((option,index)=>option===selected[index]);
   return {ok,lines:[ok?'変換を用意し、結果を求め、別々の場所から色ごとの数を集めました。':'集計を始める依頼、各地の処理、色ごとのまとめ、返す順を見ます。'],plot:spark};
  },
 },
 vfs:step([
  '普通のファイルでも状態を見せるファイルでも、アプリはパスで開き、返った記述子で読みます。',
  '普通のファイルは共通の窓口ですが、状態を示すファイルは記憶装置の区画を直接読みます。',
  '種類の違うファイルを開くたび、アプリは必ず別の書式で棚の裏側を直接動かします。',
 ],0,[
  '共通の窓口と、ファイルの種類ごとの処理を区別できました。',
  'この例では状態を示す側も、OSのファイルの窓口から読みます。',
  'どちらも同じ形式の操作で頼み、その先で種類に応じた処理が選ばれます。',
 ],vfs),
 systems:step([
  '同じ言葉を使うことがあるので、三つのシステムはすべて同じ処理を行います。',
  'それぞれはWeb要求、分散データ処理、ファイルの共通の窓口を担当します。内部の担当を役割で比べます。',
  'どのシステムでも、利用する人が機器やデータの保存位置を直接操作します。',
 ],1,[
  '同じように役割を分ける設計でも、入力や結果はそれぞれ異なります。',
  '代表的な三つのシステムで、どこが何を引き受けるか分かりました。',
  '内部の仕事を隠す窓口を、システムごとに確かめます。',
 ],systems),
};

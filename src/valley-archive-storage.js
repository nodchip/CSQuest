import {archiveMatches,archiveObjects} from './object-archive.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const storage=table('保管する単位と使い方',['用途','保存の単位と仕事','使う方法の例'],[
 ['一つの荷の状態','番号ごとに少量の値をすぐ取り出す','キー・バリュー'],
 ['地図や報告のファイル','入れ物と鍵の組でオブジェクトを指定し、接頭辞で探す','クラウドのオブジェクト保存'],
 ['何年分もの元の資料と加工した資料','多種の資料を保ち、出所や区切り、表の記述を探せるようにする','データレイクとメタデータの目録'],
]);
const prefixOptions=['north/','north'];
const prefixes={
 choices:['north/ で始まる鍵を探す','north で始まる鍵を探す'],answer:[0,1],
 run(selected){
  if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>prefixOptions[index]===undefined)){
   return {ok:false,lines:['比べる接頭辞を選びましょう。']};
  }
  const matches=selected.map(index=>[prefixOptions[index],archiveMatches(prefixOptions[index])]);
  return {ok:selected.length===2, lines:matches.map(([prefix,keys])=>`「${prefix}」では ${keys.length} 件が見つかります。`),
   plot:table('接頭辞で選ばれた地図や報告',['接頭辞','一致した鍵'],matches.map(([prefix,keys])=>[prefix,keys.join('、')]))};
 },
};
const lake=table('谷のデータレイクに置くもの',['場所','保存するもの','何を調べられるか'],[
 ['元の記録','受け取った地図・報告・配達表の元になる版','最初に受け取った記録と出所を確かめる'],
 ['加工した記録','日付や村ごとにまとめ、型や品質を確かめた表','条件に合う記録を探して分析する'],
 ['目録','場所、版、担当、列の型、日や村の区切り、扱いの条件','読むべき記録と、使える範囲を見つける'],
]);
export const valleyArchiveStorageTrials={
 choose:single([
  '控え番号で一件を取得する仕事と、地図や報告の全文を預かる仕事、多くの記録から必要な期間を分析する仕事で、保存と読み方を選び分ける',
  '小さな応答と大量の資料の分析は、どれも一つの値の形と同じ速さで扱える',
  '何かを保存できれば、出所や使える人、どの記録を読むかは調べなくてよい',
 ],0,[
  'キー・バリューでは番号から値を、オブジェクト保存では鍵からファイルなどを取り出します。データレイクは元や加工した資料を整理して分析に使います。',
  '取り出す単位、選べる条件、利用者で必要な仕組みが違います。',
  '元の資料と加工した資料、探すための説明、使う権限は別の役割です。',
 ],storage),
 prefix:prefixes,
 keys:single([
  'north/map.png と south/map.png は、どちらも map.png で終わるので同じオブジェクト。一つだけ残る',
  '接頭辞は、物理的に同じフォルダにある範囲を示すので、名前で取り出すときには使わない',
  '同じ最後の名前でも鍵全体が異なるので別々に取り出せる。接頭辞を使って、同じ始まりの鍵をまとめて表示できる',
 ],2,[
  'オブジェクトを指定するときは、末尾だけでなく鍵全体を使います。',
  'この仕組みでは鍵の文字列を使ってグループとして表示できます。見た目のフォルダと保存の階層を区別します。',
  '鍵全体と、鍵を一覧にする接頭辞を分けます。Amazon S3 はオブジェクトを鍵で識別します。',
 ],table('谷の入れ物にある四つの鍵',['オブジェクトの鍵','末尾'],archiveObjects.map(key=>[key,key.split('/').at(-1)]))),
 lake:single([
  '取り込んだ元の版は全部捨て、集めた資料がどこから来たかや、いつ加工したかも残さない',
  '受け取った版と、品質を確認して加工した版を区別し、目録に出所、列、担当、使い方と期間を残す',
  '目録に全部の記録の中身を公開し、個人に関わる値や閲覧できる人は調べない',
 ],1,[
  '元と加工後の違いが分かるようにします。元の版をどれだけ保つかも用途や保護と合わせて決めます。',
  'オブジェクト保存は資料の置き場所に使えます。どの資料を探し、何のために使えるかは目録、権限と整理の方針で扱います。',
  '目録は資料を探すための説明です。閲覧に不要な個人の値を載せないようにします。',
 ],lake),
};

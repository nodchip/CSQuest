export const methods=[
 {name:'writeNote',arg:'String',result:'String'},
 {name:'writeNumber',arg:'int',result:'String'},
 {name:'writeCount',arg:'String',result:'int'},
 {name:'readNote',arg:'String',result:'String'},
];
export const matches=method=>method.name.startsWith('write')&&method.arg==='String'&&method.result==='String';
const select={
 caption:'名前と、渡すもの・返すものの種類から、使う手順を選ぶ',
 columns:['操作','渡す値','返された答え','選ぶか'],
 rows:methods.map(method=>[method.name,method.arg,method.result,matches(method)?'選ぶ':'対象外']),
};
const points={
 caption:'手順に頼んだ場所と、頼まれた手順の中の節目を分ける',
 columns:['先に現れる順','節目','観察した記録'],
 rows:[
  ['1','呼び出した側で call','call'],
  ['2','メソッドへ入るところで execution','execution'],
  ['3','書く本体','body:writeNote'],
 ],
};
const phases={
 caption:'いつ処理を組み込むか比べる',
 columns:['方法','棚に保管した道具の型紙','アドバイス本体が入る時点'],
 rows:[
  ['コンパイル時','織り込んだクラスを出力','実行前のコンパイル'],
  ['読込み時','元のクラスは変わらない','そのクラスを JVM が定義する前'],
  ['実行中に有効か切り替える','組み込み済みの処理を持つ','組込み済みの条件を実行中に変更'],
  ['実行中に別の処理を差し替える仕組み','使う実行環境による','すでに読み込んだ処理が対象'],
 ],
};
const logs={
 caption:'同じ処理を三つの準備で試す',
 columns:['準備','本体と共通の記録','棚に保管した型紙の比較'],
 rows:[
  ['元のまま','本体のみ','元のクラス'],
  ['AspectJ でコンパイル時に織込み','本体とアドバイス','織り込んだ出力'],
  ['同じ元のクラスを Java エージェントで読込む','本体とアドバイス','読込み後も元のクラスのハッシュは同じ'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopWovenRecordsTrials={
 select:step([
  'write から始まれば渡す値と返す答えが違っても、三つとも選びます。',
  'write から始まり、渡す値と結果が両方 String の writeNote の実行を選びます。',
  '渡す値と返す答えが String なら、読み取りの readNote も選びます。',
 ],1,[
  '名前に加えて、渡す値と返す型の条件も確認します。',
  '一つの指定で、対象となるジョインポイントを選べました。',
  '対象は write から始まる名前の実行に限ります。',
 ],select),
 points:step([
  'call は呼び出す側、execution は呼ばれたメソッドへ入る節目です。この例のログは call、execution、本体の順です。',
  'call と execution は必ず同じ節目なので、別々の記録は実行できません。',
  '頼まれた仕事 execution が先に終わってから、頼む仕事 call が起きる',
 ],0,[
  '呼ぶ場所と呼ばれた先の実行を、実際の記録から区別できました。',
  '仕事を頼んだ所で起きることと、頼まれた仕事の中で起きることを分けて選べます。',
  'この例では、呼出し側の記録は呼ばれた処理より前です。',
 ],points),
 phases:step([
  'どの織込みも、すでに読み込んだクラスを書き換える操作です。',
  'アドバイスの条件を実行中に切り替えるだけで、常に新しいクラスのコードを挿入しています。',
  'コンパイル時は出力のクラスを変え、読込み時はクラスを定義するときに組み込みます。実行中の設定変更とは区別します。',
 ],2,[
  'コンパイル時と読込み時は、コードが動く前に組み込む場所が違います。',
  '条件の変更は、すでに入っている処理を使うかどうかを変えることです。',
  '読み込む前後と、組込み済みの処理を実行する時点を区別できました。',
 ],phases),
 logs:step([
  '元のクラスを読込み時に織り込めば、必ずディスク上の元のファイルも書き換えます。',
  'コンパイル時と読込み時の例では同じ記録が出ます。読込み時には元のクラスファイルは変わりません。',
  '読込み時の織り込みでは、メソッドの本体へアドバイスを適用できません。',
 ],1,[
  '実行する内容が変わっても、読込み時に元のファイルを書き換える必要はありません。',
  '実行ログと、保存されているクラスの違いをそれぞれ確かめられました。',
  'クラスを定義する前に処理を追加し、実行時の記録へ反映できます。',
 ],logs),
};

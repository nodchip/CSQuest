const observations=['oil:4','lamp:3','oil:2'];
const selection=observations.filter(line=>line.startsWith('oil:'));
const pipelineOptions=['記録の中からoilで始まる行だけを残す','元にしたファイルを読む','残した行を数えて窓口へ出す'];
const pipelineOrder=[1,0,2];
const pipeline={
 caption:'PowerShellで記録を読み、次の処理へ渡した順',
 columns:['操作の段階','渡した値'],
 rows:[
  ['ファイルを読み出す',observations.join('、')],
  ['oilの行だけ残す',selection.join('、')],
  ['数を受け取る',String(selection.length)],
 ],
};
const interfaces={
 caption:'同じファイルをシェルとプログラムから使う',
 columns:['動かす場所','記録の開き方','選んで返した結果'],
 rows:[
  ['PowerShellのシェル','ファイルを読むコマンドの出力を次のコマンドへ渡す','oil:4とoil:2の二行'],
  ['Node.jsのプログラム','標準ライブラリにファイルの読み取りを頼み、自分の処理で数える','二行と確認'],
 ],
};
const results={
 caption:'子プロセスへ渡す値と、終わってから受け取る値',
 columns:['どうしたか','どこで確認したか','ローカル実験の値'],
 rows:[
  ['起動する前に環境変数を設定','子のプログラムが環境から読む','workshop'],
  ['別の処理が特定の状態で終了','親のシェルが終了コードを読む','7'],
  ['結果を表示するよう指示','シェルが子の標準出力を受け取る','読み取った行の数2'],
 ],
};
const boundaries={
 caption:'別の処理と組み合わせるために、何を渡すか区別する',
 columns:['渡すもの','使うこと','受け取る場所'],
 rows:[
  ['標準出力','何を得たかの値や文章','次のコマンドや呼び出したプログラム'],
  ['終了コード','終わった状態の短い番号','処理を起動した側'],
  ['環境変数','起動するプログラムに設定を渡す','子プロセスが引き継ぐ環境'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopWorkFromTheCommandLineTrials={
 pipeline:{
  choices:pipelineOptions,
  answer:pipelineOrder,
  run(selected){
   const ok=selected.length===pipelineOrder.length&&pipelineOrder.every((option,index)=>option===selected[index]);
   return {ok,lines:[ok?'ファイル、絞り込み、個数を数える順で、二行を選べました。':'最初にファイルの行を受け取り、選んだものを数えます。'],plot:pipeline};
  },
 },
 interfaces:step([
  'プログラムで記録を読む場合も、毎回人がシェルで操作しなければ処理を頼めません。',
  'シェルではコマンドをつなぎ、プログラムからはライブラリを通じてファイルの操作を頼みます。',
  'シェルで読んだ行と、ファイルをプログラムで開いた行は必ず違う値です。',
 ],1,[
  'OSの働きは、目的に応じてコマンドからもプログラムからも利用できます。',
  '異なる窓口を使って、同じ記録を読み出せました。',
  '同じファイルを開いたので、選ぶ条件をそろえれば同じ行を見つけられます。',
 ],interfaces),
 results:step([
  '終了コードの7は、記録から読んだ行の数が7だという意味です。',
  '子の環境変数を書き換えれば、いつも親の設定も同じ値に変わります。',
  '読み取った値、終了した状態、起動する時に渡した設定を分けて確認します。',
 ],2,[
  'この実験では、値をどう使うかを終了コードと実際の出力で分けます。',
  '子には親から環境を渡せますが、子で変更しても親の環境が自動で変わるわけではありません。',
  '標準出力、終了コード、環境変数の役割を別々に確認できました。',
 ],results),
 boundaries:step([
  '次の処理では出力と終了の状態を別に扱い、必要な設定は起動前に渡します。',
  '次の処理へどの値を送る場合でも、すべて終了コードに書きます。',
  '出力が見えれば成功し、正常に終わったかどうかはいつでも同じです。',
 ],0,[
  'シェルやプログラムから別々のOS機能をつなげられました。',
  '行の値は標準出力を使い、終了コードは状態を伝えるために使います。',
  '途中の値を出力していても、後で失敗する場合があります。',
 ],boundaries),
};

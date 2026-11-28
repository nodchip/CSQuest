const library={
 caption:'表の詳細を道具の中に置き、読みたい数だけを渡す',
 columns:['受け取る台帳','道具の返すもの','アプリに必要な判断'],
 rows:[
  ['{"oil":3}',readQuantity('{"oil":3}'),'在庫を3と表示する'],
  ['{ "oil" : 3 }',readQuantity('{ "oil" : 3 }'),'在庫を3と表示する'],
  ['{"oil":0}',readQuantity('{"oil":0}'),'在庫を0と表示する'],
  ['{"wicks":3}',readQuantity('{"wicks":3}'),'記録がないと表示する'],
  ['{"oil":"3"}',readQuantity('{"oil":"3"}'),'形式を見直すよう伝える'],
  ['{"oil":',readQuantity('{"oil":'),'形式を見直すよう伝える'],
 ],
};
export function readQuantity(sheet){
 let fields;
 try{fields=JSON.parse(sheet);}catch{return '形式が不正';}
 if(!fields||typeof fields!=='object'||Array.isArray(fields))return '形式が不正';
 if(!Object.hasOwn(fields,'oil'))return '記録なし';
 const quantity=fields.oil;
 return Number.isInteger(quantity)&&quantity>=0?'在庫'+quantity:'形式が不正';
}
const layers={
 caption:'一台の計算機で台帳アプリが使う四つの層',
 columns:['層','引き受ける仕事','上に提供するもの'],
 rows:[
  ['アプリ','在庫を表示し、不足していれば係へ知らせる','係が在庫を使って判断する画面'],
  ['仮想マシン・言語処理系','言語仕様に沿って命令や値を処理し、実行環境で動かす','値や関数を扱える実行環境'],
  ['OS','ファイルや実行のための記憶などを管理する','ファイルを読むなどのサービス'],
  ['ハードウェア','命令を実行し、データを読み書きする','CPU、主記憶、補助記憶などの機能'],
 ],
};
const layersChoices=[
 'OSへ、指定した台帳のファイルを読むよう頼む',
 '係がアプリの在庫欄を開く',
 '装置からデータを受け取って、上の層へ返す',
 '処理系がアプリを実行し、読み取りを実行環境へ渡す',
];
const pathOrder=[1,3,0,2];
const path={
 caption:'ファイルにもとづく台帳を読む例の依頼経路',
 columns:['順番','引き渡すもの','次の役割'],
 rows:[
  ['1 アプリ','台帳の指定','実行環境の読み取り機能を使う'],
  ['2 実行環境','ファイルを読む依頼','OSにサービスを依頼する'],
  ['3 OS','必要なら装置に読み取りを要求','装置と協調し、読めたデータを返す'],
  ['4 戻り','データか失敗の知らせ','ライブラリで在庫の意味を読み、アプリに返す'],
 ],
};
const replacements={
 caption:'内部を変えたときに、アプリの変更が必要か考える',
 columns:['変えたこと','上との約束','アプリでどう扱うか'],
 rows:[
  ['台帳の空白を増やす','同じ項目名・同じ値','在庫3のまま'],
  ['解析器を交換する','正常、なし、形式不正の意味を保つ','同じ三種類の結果を受け取る'],
  ['在庫0を「記録なし」として返す','結果の意味が変わる','残数0を伝えられなくなる'],
  ['別の記憶装置で同じファイルを読む','OSの読み取りが同じデータを返す','在庫は同じに読める'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopLayersOfAToolTrials={
 library:step([
  '空白の位置や数字の取り出し方を毎回アプリ側で判断します。',
  'ライブラリへ台帳を渡し、在庫の値・記録なし・形式不正を区別して受け取ります。',
  '返事が数でないときも在庫0として扱います。',
 ],1,[
  '格納形式の細部を、ライブラリの決まった呼び出しにまとめられます。',
  '台帳の書式を道具に任せ、結果の意味をアプリで使えました。',
  '入力がない場合や、台帳が壊れている場合は在庫0と意味が違います。',
 ],library),
 layers:step([
  'ハードウェアがファイル名を決め、アプリが命令や記憶を管理します。',
  'OSを通さず、アプリの表示が装置の信号を読みます。',
  'アプリを言語処理系が実行し、OSのサービスを使い、装置で処理や入出力を行います。',
 ],2,[
  'ファイルの扱いはOSに任せ、装置が実際の読み書きを行う構成です。',
  'この例はOSのファイルサービス経由の台帳読み取りです。',
  '台帳アプリを支える四つの層と、各層の仕事を区別できました。',
 ],layers),
 path:{
  choices:layersChoices,
  answer:pathOrder,
  run(selected){
   const ok=selected.length===pathOrder.length&&pathOrder.every((option,index)=>option===selected[index]);
   return {ok,lines:[ok?'依頼が下の層へ届き、データや失敗が上へ返ります。':'使い始める人から、処理を任された下の層へ順にたどりましょう。'],plot:path};
  },
 },
 replacements:step([
  '引数と結果の意味を保つなら、解析や装置の詳細が変わっても在庫の扱いをそろえられます。',
  'ファイルを置く装置が変わるたびに、アプリの表示項目も変えます。',
  '呼び出しの名前だけを守れば、0と記録なしを入れ替えても構いません。',
 ],0,[
  '同じ情報を渡す約束が、層の中身を独立して替える助けになります。',
  '装置が変わっても、同じファイルを読める約束は保てます。',
  '呼び出しの名前だけでなく、結果が何を表すかも約束の一部です。',
 ],replacements),
};

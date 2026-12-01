const safe=lamp=>lamp!==null&&lamp.oil>0;
const bad=lamp=>true;
const sample=[null,{oil:0},{oil:2}];
function checkContract(test){
 return !sample.some(lamp=>test(lamp)&&lamp===null);
}
function use(lamp){
 if(lamp===null)throw new TypeError('空の灯りの油は読めない');
 return lamp.oil;
}
function execute(test,lamp){return test(lamp)?use(lamp):0;}

const cases={
 caption:'宣言と、その場所までに分かった状態',
 columns:['灯りを読む場所','型の宣言','解析で分かったこと','警告'],
 rows:[
  ['確認せず lamp.Oil を読む','Lamp?','null の可能性が残る','CS8602'],
  ['lamp is not null が真の枝','Lamp?','この枝では null でない','なし'],
  ['注釈なしの HasOil(lamp) が真の枝','Lamp?','呼び出す側には、真と lamp の状態の関係が伝わらない','CS8602'],
  ['[NotNullWhen(true)] がある HasOil(lamp) の真の枝','Lamp?','この枝では null でないと関数が約束する','なし'],
 ],
};
const guarantees={
 caption:'真を返すなら lamp がnullでないか',
 columns:['実装','lamp が null のとき','注釈の約束を満たすか','道具を組むときの確認'],
 rows:[['正しい HasOil',safe],['いつでも真を返す版',bad]].map(([name,test])=>[
  name,test(null)?'true':'false',checkContract(test)?'満たす':'満たさない','この用例は警告なし',
 ]),
};
const outputs={
 caption:'注釈と実際の処理を分けて動かす',
 columns:['入力','nullと油を確認する版','いつも真を返す版'],
 rows:sample.map(lamp=>{
  let other;
  try{other=String(execute(bad,lamp));}
  catch(err){if(!(err instanceof TypeError))throw err;other=err.message;}
  return [lamp===null?'null':'油 '+lamp.oil,String(execute(safe,lamp)),other];
 }),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopNullableLanternsTrials={
 flow:single([
  'Lamp? と宣言したままでも、lamp is not null が真の枝の内側なら null でないと分かります。',
  '型に ? が付いていれば、null の確認後にも必ず警告が出ます。',
  '型に ? を付けること自体が、必ず空でないという意味です。',
 ],0,[
  'C#の null 状態の解析は、どの条件を通ってきたかで同じ変数の状態を変えます。',
  '宣言は同じでも確認を通った枝では、null でないという情報を使います。',
  '? は null の可能性を表します。空かどうかを調べることとは別です。',
 ],cases),
 contract:single([
  '関数の内部に null の確認を書けば、呼び出す側はその意味を必ず自動で知ります。',
  '関数が真を返すなら渡す値は null ではない、と [NotNullWhen(true)] で伝えられます。',
  '注釈は、false の枝でも lamp が null でないという約束です。',
 ],1,[
  'ここでは関数の結果と渡す値の状態の関係を、呼び出す側が使える形で伝える必要があります。',
  '渡す値を受け取った関数の真偽を使い、呼び出す側で値を安全に読む条件を調べます。',
  'この注釈は true が返る場合にだけ働きます。',
 ],cases),
 verify:single([
  'いつでも真を返しても、注釈があれば空の灯りを自動で直します。',
  '空の灯りで真になる実装でも、関数の約束は満たします。',
  '実装が null で真を返すと注釈に反します。関数の実装を確かめ、警告と実際の結果を比べます。',
 ],2,[
  '注釈は検査用の情報です。実行中に空を自動で入れ替える命令は追加しません。',
  '真が返るなら null でない、と書いた約束を破っています。',
  'ここで試したコンパイラでは両方とも警告なしでした。nullを渡して実行すると、約束に反した版だけが例外になります。',
 ],guarantees),
 runtime:single([
  '注釈を加えたあとも、実際に null を避ける処理を用意して試します。',
  '静的な警告を無視すれば、null でも油の数をそのまま読めます。',
  'どの入力でも真を返すほうが、null の可能性を調べる範囲が広くなります。',
 ],0,[
  '型の情報に加え、分岐をまたぐ約束で検査を広げ、実装の動きも確かめました。',
  '警告の設定を変えても、実行中に空の値から油を読み取る問題は残ります。',
  'いつでも真とする実装では、真という結果が安全性の手がかりになりません。',
 ],outputs),
};

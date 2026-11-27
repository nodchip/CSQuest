import {languageCheckAnswers,languageCheckBranches,languageCheckLanguages,languageCheckResult} from './language-type-check.js';

const timing={
 caption:'RustとPythonで分かれ道を試す',
 columns:['言語','間違った加算をする分岐','直す前に起きること'],
 rows:Object.entries(languageCheckLanguages).flatMap(([language,name])=>Object.entries(languageCheckBranches).map(([branch,label])=>[
  name,label,languageCheckAnswers[languageCheckResult(language,branch)],
 ])),
};
const repairs={
 caption:'エラーの理由に合わせて式を直す',
 columns:['札','Rustの型を確認','Pythonで式を評価','求める数8か'],
 rows:[
  ['6に文字列「2」を足す','u8と文字列の加算は不可','TypeError','いいえ'],
  ['6に整数2を足す','整数どうしの加算','8','はい'],
  ['「6」と「2」をつなぐ','文字列を組み立てる別の操作が必要','「62」になる','いいえ'],
 ],
};
const records={
 caption:'数だけの列と数・文字の両方を持つ列',
 columns:['場面','列の約束','数6と文字「2」を入れたとき'],
 rows:[
  ['RustのVec<u8>','要素はすべてu8','文字を入れるとコンパイル時に拒否'],
  ['RustのVec<Value>','要素に数か文字かのタグを付ける','両方を保存でき、取り出すときにタグを調べる'],
  ['Pythonのlist','要素がすべて同じ型という約束はない','両方を保存でき、使うときに型に合う操作を選ぶ'],
 ],
};
const missing={
 caption:'未定義の名前を使う分岐',
 columns:['言語','adjustを呼ばない経路','adjustを呼ぶ経路'],
 rows:[
  ['Rust','コンパイル中に名前が見つからずエラー','同じエラーで実行できない'],
  ['Python','例の最後まで実行','実行中にNameError'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopTypingTimeTrials={
 timing:single([
  'RustでもPythonでも、問題の分岐を通らなければ実行前の検査に通ります',
  'Rustでは分岐を通らなくても型の確認で拒否。Pythonでは、その加算に進まなければ例の最後まで実行できます',
  'Pythonでは分岐を通らなくても、この型の加算が実行前に拒否されます',
 ],1,[
  'Rustでは、実行すると通らない分岐の式もコンパイル時に確認します。',
  'Rustは両方の分岐を確認します。Pythonでは問題の式を使う経路でTypeErrorになります。',
  'このPythonの例では、文法の誤りとは違い、型の合わない加算を実行したときに失敗します。',
 ],timing),
 repair:single([
  '整数の6と整数の2を足す式を選びます。数が必要なので、二つを文字として並べる式は使いません',
  '出力欄を文字列に変えれば、加算も自動で数8を返すようになります',
  '6も文字列にし、足す代わりに二つをつなぎます。結果は数8です',
 ],0,[
  'エラーが示した加算の二つの値を確かめ、数字2を整数として渡すと8を得られます。',
  '結果を保管する欄だけを変えても、加算中の型の不一致は残ります。',
  '文字列をつないだ結果は「62」です。今回は整数8が必要です。',
 ],repairs),
 mix:single([
  'RustのVec<u8>にもPythonのlistにも、入れるものはすべて整数という同じ規則がある',
  '数と文字を同じ列に置くと、後で全要素に同じ加算を使っても安全です',
  '数だけの列と、数と文字を区別する列を設計します。Rustではタグ付きの型を使え、Pythonは混在を許すので使うときの判定を決めます',
 ],2,[
  'RustのVec<u8>が許すのはu8です。Pythonのlistは数と文字を混ぜた状態で持てます。',
  '混在した要素にどの操作ができるかは別に考えます。文字に数の加算を行えば失敗します。',
  '数だけの約束を持つ列は、修正時に異種の値を入れる誤りを早く検出できます。試作で混在させる場合は、取り出したときの処理を考えます。',
 ],records),
 holes:single([
  'RustもPythonも未完成の処理が一つでもあれば、同じ段階で止まります',
  '未定義のadjustを含むRustの例はコンパイルできません。Pythonの例は未定義の名前を使う分岐でNameErrorになります',
  '静的な検査やコンパイルを使えば、残した作業の内容がどんなものでも必ず見つかります',
 ],1,[
  'ここで不足したのは名前の定義です。実行前に名前を解決するか、使う所で名前を探すかで変わります。',
  'Pythonの見本のようにその処理を呼ばない分岐なら進むことがあります。Rustでもまだ実装を仮に置ける場合があります。',
  'コンパイルできても狙った動作が全部あるかは決まりません。見つかる未完成の種類を確認します。',
 ],missing),
 evidence:single([
  '型の約束で誤用を開始前に見つけ、変更でもその約束を検査できます。分岐の動作、値が目的に合うか、実行中の例外は試します',
  '静的な検査に通れば、加算の答えが正しいことも各分岐で保証されます',
  'Pythonは動的に確かめるので、文法の誤りもその行に進むまで見つかりません',
 ],0,[
  '型の確認と、実行して仕様に合うか調べる検査に、別の役割があります。',
  '型が合っても、値や分岐の選び方が目的と違うことはあります。',
  'Pythonにも実行に先立つ構文の検査があります。加算の型の誤りとの違いを見ます。',
 ],timing),
};

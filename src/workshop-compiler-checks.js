const fixtures=['lamp 4','lamp 0','lamp 8','lamp 9','lamp ?','lamp 4 5'];
const show=out=>out.ok?'受理、灯り '+out.lamps:'拒否、灯り '+out.lamps;

function reference(source,lamps){
 const matched=source.length===6&&/^lamp ([0-8])$/.exec(source);
 return matched?{ok:true,lamps:Number(matched[1])}:{ok:false,lamps};
}
function compile(source){
 const [command,operand,...rest]=source.split(' ');
 if(command!=='lamp'||operand?.length!==1||!/^[0-9]$/.test(operand)||rest.length)return null;
 return [
  ['check',Number(operand)],
  ['record',Number(operand)],
 ];
}
function execute(instructions,lamps){
 if(instructions===null)return {ok:false,lamps};
 for(const [action,operand] of instructions){
  if(action==='check'&&(operand<0||operand>8))return {ok:false,lamps};
  if(action==='record')lamps=operand;
 }
 return {ok:true,lamps};
}
const comparison={
 caption:'仕様の動作と、翻訳して実行した動作',
 columns:['巻物','仕様を直接試した結果','翻訳した命令の結果','照合'],
 rows:fixtures.map(input=>{
  const expected=show(reference(input,2)),actual=show(execute(compile(input),2));
  return [input,expected,actual,expected===actual?'一致':'違う'];
 }),
};
const validation={
 caption:'不正な巻物で状態を書き換えないようにする',
 columns:['巻物','調べる場所','書き込む前の確認'],
 rows:[
  ['lamp 4','構文と実行の条件','数が範囲内なら記録する'],
  ['lamp 9','数の許容範囲','書く前に0〜8かを確認する'],
  ['lamp ?','字の形','数でなければ翻訳を止める'],
  ['lamp 4 5','文の全体','使わなかった札が残れば止める'],
 ],
};
const environments={
 caption:'別の工房から道具を受け取り、作る場所を守る',
 columns:['確かめること','例','何が分かるか'],
 rows:[
  ['出どころ','使う道具と依存物の提供元・版・署名を確かめる','用意したものが承認された出どころのものか'],
  ['分離と権限','ソースは読み取り、成果物の場所だけ書ける。許可した依存物を決めて作る','作る仕事に関係しない記録を読む・変える機会を減らす'],
  ['再現性','同じ入力を独立した環境で作り、成果物のハッシュを比較','一致すれば、この入力と設定の組で同じ成果物を得られた'],
  ['内容の検証','成果物の実行を仕様と照合し、境界と誤りの場合も試す','同じハッシュの成果物でも、依頼の約束を守るか別に調べられる'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCompilerChecksTrials={
 validate:single([
  '使う札が最後まで規則に合うか調べ、0から8の範囲も確かめてから灯りを記録します。',
  '先頭に lamp と書いてあれば、余った数字や文字があってもそのまま帳面に書きます。',
  '読めない数は0に置き換え、作業が成功したと記録します。',
 ],0,[
  '字の形、文を最後まで読めたか、値が範囲に入るかを分けます。誤りなら元の数を残します。',
  '全部読めたかを見ないと、意図と違う指示を受理することがあります。',
  '診断が必要な指示を成功扱いにすると、書いた人が訂正できません。',
 ],validation),
 preserve:single([
  '正しい巻物で結果が出れば、不正な巻物が受理されても同じ翻訳とみなします。',
  '翻訳の前後で、正しい入力の結果と、拒否すべき入力で状態が残ることを両方確認します。',
  '速くなったかだけ測り、拒否するはずだった入力は実行を試さなくてよいです。',
 ],1,[
  '誤りの場合の拒否も、変換後に残したい振る舞いです。',
  '仕様を直接試す方法と生成した命令を実行する方法で、受理・拒否と状態を照合できました。',
  '範囲を確かめる命令を保たないと、速くても元の仕様と変わる場合があります。',
 ],comparison),
 build:single([
  '同じハッシュが取れたら、成果を作った道具の出どころも自動的に確認済みになります。',
  '作成用の道具に、工房のすべての帳面を読み書きできる権限を渡します。',
  '承認した道具の出どころを確認し、必要な場所だけで作ります。独立した作成結果と、実際の仕様も照合します。',
 ],2,[
  '再現したかと、承認した相手が作ったかは、別に提供元や署名で確かめます。',
  '不必要な場所まで書けると、翻訳と関係ない記録まで変わる可能性があります。',
  '出どころ、作る環境の権限、同じ成果になるか、仕様どおり動くかを分けました。',
 ],environments),
};

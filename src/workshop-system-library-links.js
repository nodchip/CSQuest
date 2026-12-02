const encoder=new TextEncoder();
const inputs=['lamp','灯','A\0B'];
export function externalLength(text){
 const bytes=encoder.encode(text);
 const zero=bytes.indexOf(0);
 return [Array.from(text).length,bytes.length,zero===-1?bytes.length:zero].map(String);
}
const representation={
 caption:'文字の数、UTF-8のバイト数、Cの関数が数えた長さ',
 columns:['渡したもの','文字数','UTF-8のバイト数','strlen の結果'],
 rows:inputs.map((text,i)=>[i===2?'A、ゼロ、B':text,...externalLength(text)]),
};
const call={
 caption:'別の言語にある関数を呼び出すためにそろえる情報',
 columns:['段階','渡すもの','確かめたこと'],
 rows:[
  ['関数を探す','OSの共通ライブラリーと名前 strlen','ライブラリーが読み込め、関数が見つかる'],
  ['呼出しを準備する','ゼロで終わるUTF-8の領域と、C側の型','渡す番地の札と、size_t で返す答えを受け取る場所'],
  ['値を受け取る','領域を呼出しが終わるまで保つ','返る値は、先頭から最初のゼロまでのバイト数'],
 ],
};
const portability={
 caption:'別の環境で同じ機能を使うときの確認',
 columns:['観点','確認すること'],
 rows:[
  ['機能の共用','既存のライブラリーやOSの機能を、別の言語からも利用できる'],
  ['実装上の約束','借りる道具の名前、値の種類、受け渡しの置き場、文字と記憶の扱いを確認する'],
  ['試験','使える環境と見つからない場合、返す答えの意味と使う文字を区別して試す'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopSystemLibraryLinksTrials={
 call:step([
  '関数の名前が読めれば、どんなデータの形でも渡せます。',
  '関数を見つけ、渡す型、メモリーの形、返す答えの種類を合わせてから呼びます。',
  'ライブラリーと関数名が違っていても、実行を始めてから同じ関数が自動で作られます。',
 ],1,[
  '名前が同じでも、渡す値や返す答えをどう解釈するかを合わせる必要があります。',
  '名前の解決と、値を安全に渡し受け取る約束を確かめられました。',
  'どのライブラリーに必要な関数があるかを、呼出し前に確認します。',
 ],call),
 representation:step([
  '灯は一文字なので、strlenでも1になります。途中のゼロは数えます。',
  'A、ゼロ、Bを渡すと、ゼロの後のBだけを数えます。',
  '灯はUTF-8で3バイト、A、ゼロ、Bを渡すと最初のゼロまでの1バイトを数えます。',
 ],2,[
  '文字とバイトは同じ数とは限らず、strlenは最初のゼロで止まります。',
  '先頭から読み、最初のゼロに届いたところで止まります。',
  '外部の関数が入力をどの単位と区切りで読むかを確かめられました。',
 ],representation),
 portability:step([
  '外の機能を共用しつつ、別の環境ではライブラリーの場所と型の約束、失敗の扱いを確かめます。',
  '一度呼べれば、同じライブラリー名がどのOSでも使えると分かります。',
  '外の機能を使うときは、どの環境でも文字数だけを確認すれば足ります。',
 ],0,[
  '共用できる理由と、別の言語や環境をつなぐ時に調べる点を説明できました。',
  'OSが変わると、名前や読み込める場所が変わる場合があります。',
  '文字の変換に加え、読込みや関数の型も確認します。',
 ],portability),
};

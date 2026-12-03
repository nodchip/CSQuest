export const encoder=new TextEncoder();
const decoder=new TextDecoder('utf-8',{fatal:true});
export const segmenter=new Intl.Segmenter('ja',{granularity:'grapheme'});
const names=[
 {label:'A',text:'A'},
 {label:'灯',text:'灯'},
 {label:'合成済みのé',text:'é'},
 {label:'eと結合アクセント',text:'e\u0301'},
 {label:'人とパソコンの絵文字',text:'👩‍💻'},
];
const measurements={
 caption:'同じ名前でも、何を一つとして数えるかが違う',
 columns:['名前の例','UTF-8のバイト数','コードポイント数','見た目のまとまりの数'],
 rows:names.map(({label,text})=>[
  label,String(encoder.encode(text).length),String(Array.from(text).length),String(Array.from(segmenter.segment(text)).length),
 ]),
};
export function decode(data){
 try{return decoder.decode(data);}
 catch(error){if(error instanceof TypeError)return 'UTF-8として読めない';throw error;}
}
const transport={
 caption:'保存先と読む側で、同じUTF-8を使う',
 columns:['内容','印の列の扱い','読み直した結果'],
 rows:[
  ['日本語の名前','UTF-8で書き、UTF-8として読む',decode(encoder.encode('灯花'))],
  ['アクセント付きの名前','UTF-8で書き、UTF-8として読む',decode(encoder.encode('café'))],
  ['途中のバイトが形式に合わない','誤りを知らせる設定で読む',decode(Uint8Array.of(0xc3,0x28))],
 ],
};
const first='café';
const second='cafe\u0301';
const equality={
 caption:'同じように見える二つの名前を照合する',
 columns:['比較の仕方','結果','何が分かるか'],
 rows:[
  ['元のコードポイントの並び',first===second?'同じ':'異なる','アクセントの表し方が異なる'],
  ['決めた正規化でそろえる',first.normalize('NFC')===second.normalize('NFC')?'同じ':'異なる','この二つは標準の等価な表現'],
 ],
};
const support={
 caption:'いろいろな言語を使えるか確かめる',
 columns:['何を調べるか','すること'],
 rows:[
  ['名前の保存と再開','複数の言語の名前を書き、同じUTF-8で読み直す'],
  ['表示と選択','各言語の文字や読み方が伝わるか。長さの制限で使う単位を決める'],
  ['名前を同じとして照合','標準と実際の仕様で扱いを決め、正規化の影響を試す'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopLettersInSharedRecordsTrials={
 measurements:step([
  'どの言葉でも、見える一文字は必ずUTF-8の1バイトです。',
  '見た目のまとまり、コードポイント、保存のバイト数を分けて数えます。',
  'コードポイントが違えば、見た目のまとまりも必ず別です。',
 ],1,[
  'UTF-8では文字によって使うバイト数が変わります。',
  '同じ値を異なる単位で数えることを確認できました。',
  '複数のコードポイントをまとめて一つのまとまりとして読む場合もあります。',
 ],measurements),
 transport:step([
  '同じUTF-8で保存し読み直して名前を確認します。形式に合わないバイトはエラーとして扱います。',
  '日本語やアクセントを先に落とし、残った名前だけを保存します。',
  'どんなバイトでも必ずUTF-8の名前として読めます。',
 ],0,[
  '異なる言語の名前を保ち、読み取れない入力を区別できました。',
  '文字の種類が違っていても、同じUTF-8で保存して読み直せます。',
  'バイトが決められたUTF-8の形に合うかを確かめます。',
 ],transport),
 equality:step([
  '同じに見えるなら、元の並びも必ず同一です。',
  'アクセントは必ず消して比較します。',
  '元の並びは異なります。同じ名前として扱う仕様なら、正規化して比べます。',
 ],2,[
  '同じように見える場合も、保存された並びが違うことがあります。',
  '標準の正規化は、ここで比べるアクセントそのものを取り去りません。',
  '文字の表示と、名前を同一とするための処理を区別できました。',
 ],equality),
 support:step([
  'UTF-8にすれば、表示や読み方もどの言語で同じになります。',
  '保存と読み直しに加え、表示、読み方、長さの単位が使う人に合うか確認します。',
  '一つの名前を読み直せば、他の言語やすべての文字について検査は済みます。',
 ],1,[
  '符号化は文字を保存する方法です。表示や操作には別の条件もあります。',
  '複数の言語の文字を使うとき、保存以外にも確かめることを選べました。',
  '複数の文字の種類と表し方を試し、比べたい範囲を決めます。',
 ],support),
};

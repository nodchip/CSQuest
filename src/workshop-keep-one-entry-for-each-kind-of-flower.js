function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const setOperationsAndRepresentations={
 unique:step(["同じ種類Cを二回見つけても、種類の集合には一回だけ入れる","Cが二枚あれば、Cという種類を二種類として数える","種類が同じでも、順番を変えると別の集合になる"],0,["同じ種類は重ならないという集合の条件を守れました。","見つけた回数と種類は別です。","並び順と集まっている種類を区別します。"],{caption:"同じ花を何度も見つけた",columns:["場所","花の記録","集合に並べた種類"],rows:[["東","A、C、C、E","A、C、E"],["西","B、C、E","B、C、E"]]}),
 operations:step(["東と西に共通する花はAとB","両方にある花はCとE、東にだけある花はAとする","どちらかにある花を集めると、種類はCとEだけ"],1,["Aは東だけ、Bは西だけです。","共通する集合と差を正しく選べました。","どちらか一方にある種類も集めます。"],{caption:"二つの集合を使う",columns:["何を求めるか","種類"],rows:[["どちらかにある花","A、B、C、E"],["両方にある花","C、E"],["東にだけある花","A"]]}),
 layout:step(["どの入力でも、ビットもハッシュ表もいつも同じ記憶量","花の種類が増えても、A〜E以外を表す位置は要らない","候補の範囲や要素の少なさに合わせ、持つ形を選んでも集合の演算は保つ"],2,["扱うものや数で違います。","候補を増やすなら、置く形や範囲も考えます。","要素の種類と保管方法を区別できました。"],{caption:"集合を機械で保存する",columns:["方式","今回の特徴"],rows:[["記号A〜Eの有無を各1ビットで持つ","有限で位置を決められる場合、小さく表せる"],["ある種類だけを照合印で振り分けて記録する","すべての候補分の位置はまとめて作らない"]]}),
};

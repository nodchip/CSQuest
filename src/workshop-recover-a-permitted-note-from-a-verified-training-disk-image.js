function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const readOnlyDiskEvidence={
 observe:step(["確認した写しを読取り専用で開き、AGENCY の範囲だけを検索する","先に全ての記録を取り出し、関係のない人の内容も公開してから絞る","原本を直接見て、検索しやすいようにファイルの名前と中身を付け替える"],0,["取得と検索の範囲を先に決め、写しを読取り専用で調べます。","調べる必要のない資料を余分に扱いません。","原本の名前と内容を変えないようにします。"],{caption:"指定された検索の範囲",columns:["材料","扱う条件"],rows:[["原本と写し","違う取り扱いにし、照合して写しから読む"],["AGENCY の２ファイル","許可された案内の記録を検索できる"],["その他の資料","許可に含まれないので内容を読まない"]]}),
 review:step(["語が見つかった行から、検索していない全資料の内容も分かったとする","一致した記録の文章だけを抜き出し、元の場所と検索の範囲は消す","一致した元の場所と行、記録時刻、検索した範囲と原本の照合を残す"],2,["検索対象外や、語だけでは分からない事実が残ります。","何をどこから得たかを確認できるようにします。","元の場所と範囲、原本・写しの照合を残すと、この結果を再確認できます。"],{caption:"FAT12 のイメージでの検索結果",columns:["範囲と照合","結果"],rows:[["AGENCY/EAST.TXT","２行目 09:12 FERRY re-open が一致"],["AGENCY/WEST.TXT","一致なし"],["写しと原本","検索前後のSHA-256は一致"]]}),
};

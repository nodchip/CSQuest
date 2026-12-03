const structure={
 caption:'入れ子の決まりを、画面と読み上げで追える形にする',
 columns:['コードの形','隠れている情報','道具が伝えられること'],
 rows:[
  ['字下げで範囲を示す','何段内側か','条件の中にある操作と、外に戻る場所'],
  ['記号で区切る','始まりと終わりがどの組か','対応する記号、内側の文、区切りを越えた場所'],
  ['構造も一緒に伝える','どの条件の下で操作するか','条件、成立時、当てはまらない時の操作を見出しで区別'],
 ],
};
export const fixture=new Date(Date.UTC(2026,0,2));
export const dateFormatter=locale=>new Intl.DateTimeFormat(locale,{dateStyle:'short',timeZone:'UTC'});
export const numberFormatter=locale=>new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2});
export const currency=(locale,unit)=>new Intl.NumberFormat(locale,{style:'currency',currency:unit,currencyDisplay:'code'}).format(1234.5);
const formats={
 caption:'同じ日や数が、地域に合わせて違う形に見える',
 columns:['同じ値','表示の例1','表示の例2','確かめること'],
 rows:[
  ['2026年1月2日',dateFormatter('en-US').format(fixture),dateFormatter('en-GB').format(fixture),'月と日の順'],
  ['1234.5',numberFormatter('en-US').format(1234.5),numberFormatter('de-DE').format(1234.5),'小数点と桁を区切る記号'],
  ['1234.5の通貨表示',currency('en-US','USD'),currency('ja-JP','JPY'),'通貨を示す名と、表示の小数桁。表示によって換算はしない'],
 ],
};
const pacing={
 caption:'使う人や場面によって、必要な支援は違う',
 columns:['困りやすい状況の例','選べるようにすること','確認すること'],
 rows:[
  ['手順を同時に覚えにくい','順を付けた短い手順と、繰り返し見られる説明','途中でも次の操作が分かる'],
  ['すぐに次の画面に移ると読みづらい','自分の速さで進む、戻る、続きから始める','急がなくても最後まで操作できる'],
  ['見た目の同じ合図を見分けにくい','一貫した操作名と、色以外の手掛かり','複数の使い方で意味が取れるか'],
 ],
};
const evaluation={
 caption:'一つの利用者像だけで動きを決めない',
 columns:['確認','調べる例'],
 rows:[
  ['構造が伝わる','見出し、条件、範囲が目と耳で一致'],
  ['文化や地域の規則に合う','明示した日付・小数の区切り・通貨'],
  ['自分の速さで使える','中断しても再開できる。表示を戻せる'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopReadableStructureAndFormatsTrials={
 structure:step([
  'どの構文でも、記号の音だけで必ず入れ子を理解できます。',
  '字下げや記号が表す範囲を、道具で条件と操作に分けて伝え、読み方を確かめます。',
  '見た目を同じにするため、内側と外側を区別する情報も消します。',
 ],1,[
  '記号の名前だけで、その記号が示す範囲まで分かるかを考えます。',
  '見た目の手掛かりを、構造としても受け取れる形にできました。',
  '内側と外側は、どの処理が条件付きで動くかに関わります。',
 ],structure),
 formats:step([
  '日、月、小数点、通貨が何を指すか明示し、表示を地域に合わせます。値は同じです。',
  '見た目の表記が違えば、同じ日や値として扱えません。',
  '通貨名だけ変えて、別の通貨へ換算済みとします。',
 ],0,[
  '同じ日や値を保ち、表示で理解するための違いを確認できました。',
  '同じ値の表し方でも、地域の決まりで記号や順が変わります。',
  '値を換算する操作と、通貨の名前を付けて表示することを分けます。',
 ],formats),
 pacing:step([
  '一つの短い制限時間を決め、同じ速さで進めることを条件にします。',
  '迷わないようにと、戻る操作と途中の保存を省きます。',
  '同じ操作の名前を保ち、手順を見直せ、自分の速さで進んで再開できるようにします。',
 ],2,[
  '使う人によって、確認や操作に必要な時間は変わります。',
  '途中の記録や説明は、時間をおいて再開するときにも役立ちます。',
  '異なる状況で使える選択肢と、確かめる条件を選べました。',
 ],pacing),
 evaluation:step([
  '選んだ一つの使い方で迷わなければ、他の利用者にも合うと判断します。',
  '表示の地域や読み方、学ぶ人の進み方を変え、同じ作業を行えるか試します。',
  '色と字下げで見やすくしたら、構造や名前を確認しません。',
 ],1,[
  '使う状況を変え、実際の手順を完了できるかを確かめます。',
  '構造、文化、進め方をそれぞれ選び、同じ作業をできるか調べられました。',
  '見た目に加えて、名前や構造の手掛かりも必要です。',
 ],evaluation),
};

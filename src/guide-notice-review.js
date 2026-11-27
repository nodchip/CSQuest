const table=(caption,columns,rows)=>({caption,columns,rows});
const checklist=table('試行の前の確認欄',['確認すること','残す根拠'],[
 ['情報の扱い','出す項目と、本人が公開に同意した範囲'],
 ['届き方','昼も夜も利用できる経路と、調べた人・時間'],
 ['訂正','誤りを知らせる手段と、直す担当'],
 ['再確認','どの影響をいつ誰が調べ、何が起きたら止めるか'],
]);
const scale=table('案内の評価表',['段階','届き方','訂正'],[
 [0,'閉まった窓口の中だけ','受付先がない'],
 [1,'窓口外にもあるが夜は未確認','受付先はあるが、訂正は未確認'],
 [2,'窓口外で使え、夜に当事者と確認した','誤りの受付から反映まで確認した'],
]);

export function guideNoticeReview(evidence){
 const {permission,outside,nightVerified,contact,changeVerified}=evidence;
 if(permission==='denied')return {status:'blocked'};
 if(permission!=='confirmed')return {status:'hold'};
 return {status:'review',access:outside?(nightVerified?2:1):0,correction:contact?(changeVerified?2:1):0};
}

const drafts=[
 ['一つの画面',{permission:'denied',outside:true,nightVerified:true,contact:true,changeVerified:true}],
 ['地区ごとの写し',{permission:'unknown',outside:true,nightVerified:false,contact:true,changeVerified:false}],
 ['通路だけの絵と音',{permission:'confirmed',outside:true,nightVerified:false,contact:true,changeVerified:true}],
];
const ready=table('三案の前提の確認',['案','情報の許可','次にできること'],drafts.map(([name,evidence])=>[name,
 {confirmed:'通路の事実のみ',denied:'拒否された記録を含む',unknown:'写しの許可が不明'}[evidence.permission],
 {review:'段階を付ける',blocked:'今のままでは進めない',hold:'根拠を確かめる'}[guideNoticeReview(evidence).status],
]));
const original=drafts[2][1];
const revised={...original,nightVerified:true,changeVerified:false};
const ratings=table('根拠が変わったときの段階',['確認した時点','届き方','訂正'],[
 ['初め',original],['点検のあと',revised],
].map(([name,evidence])=>{const result=guideNoticeReview(evidence);return [name,result.access,result.correction];}));

function trial(choices,answer,hints,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる札を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[hints[selected[0]]],plot};
 }};
}

function cards(choices,answer,review,plot){
 return {choices,answer,run(selected){
  const ok=selected.length===answer.length&&answer.every(card=>selected.includes(card));
  return {ok,lines:[ok?review:'誰に影響があるかと、あとから見直せる根拠を残しましょう。'],plot};
 }};
}

export const guideReviewTrials={
 checklist:cards([
  '案内に載せる項目と本人が公開を認めた範囲を照合する',
  '紙の縁が金色なら、昼と夜のどちらにも情報が届くと判断する',
  '窓口が閉まった夜にも通れる道が分かるか、当事者と試す',
  '誤りを受け付け、直す担当と次の点検日を確認する',
  '公開まで日がないので、まだ確かめていないことも確認済みにする',
 ],[0,2,3],
 '許可、届き方、訂正の担当と再確認を、根拠と一緒に残します。チェックリストは確認を忘れないための道具です。根拠が足りない欄は、誰に何を確かめるか残します。',checklist),
 gates:trial([
  '場所が分かりやすい案なら、本人が拒んだ記録が出ても評点を続ける',
  '許可が不明な案は確認まで保留する。拒否された記録を含む案は見直し、通路の事実だけの案には評点を付けられる',
  '公開の許可を聞けなかった案は、拒否された案と同じと記録し、問い合わせもしない',
 ],1,[
  '本人が拒んだ記録を外へ出さないことは、この試行を進める条件です。他の長所で埋め合わせできません。',
  '三案の扱いが違います。拒否は今の案を変更する理由です。不明なら資料の扱いを調べます。通路の事実だけの案は、次に段階を付けて確かめられます。',
  '許可がないか、まだ調べていないかは分けて記録します。写しを提案するなら描き手への確認が要ります。',
 ],ready),
 scoring:trial([
  '届き方 2、訂正 2。外に案内を置いた時点でどちらも十分',
  '届き方 1、訂正 1。夜に試していない間は訂正も確認した扱いにできない',
  '届き方 1、訂正 2。外へ出したが夜は未確認で、訂正は受付から掲示への反映まで試した',
 ],2,[
  '窓口外にあるだけでは、夜に当事者が使えることを確かめていません。届き方の段階 2 は夜の確認も必要です。',
  '届き方と訂正を別々の根拠で確かめます。訂正は受付から反映まで試したので 2 です。',
  'ルーブリックは観点ごとに、何ができれば各段階になるかを決めた表です。この案の届き方は 1、訂正は 2 です。',
 ],scale),
 reevaluate:trial([
  '届き方 2、訂正 1 に変える。届き方の新しい根拠と、訂正でまだ確かめていないことを残す',
  '最初の評点は変えず、あとで出た記録は添えない',
  '合計がどちらも 3 なので、二つの案内の状態は全部同じだと書く',
 ],0,[
  '夜の利用は確かめられたので 2。訂正先はあっても、新しい案内への反映はまだ試していないので 1 です。変化を観点ごとに残します。',
  '段階を付ける条件に関わる事実が変わりました。評点だけでなく、根拠を更新しましょう。',
  '初めの 1 と 2 が、あとでは 2 と 1 です。合計は同じでも、後から調べるべきことが変わります。',
 ],ratings),
 debt:trial([
  '夜の確認の先送りは今の評点だけに関わる。案内所が増えても、見落とす人には影響しない',
  '夜の影響を調べず、昼だけの記録で翌年も同じ道具を増やすと、届きにくさが続き、別の手段を戻すのも難しくなる',
  'その日に故障を直して再確認したことも、人に与える影響を先送りしたことになる',
 ],1,[
  '新しく置いた所でも夜の利用を考えないと、同じ人が繰り返し知らせを得られず、道具が増えて直す負担も増えます。',
  '人への影響を考えることを先送りする状態を、倫理的負債と呼びます。使い続ける前提や設備が固まると、見落とされた影響が続き、選び直しにくくなります。',
  '故障がその日に解消され、影響や訂正まで確認しているなら、この場面の先送りとは別です。',
 ]),
 next:trial([
  '現時点では前の紙の案内を外し、試した人数は後で集計できたらする',
  '今後は配慮するとだけ残し、いつ見るかや、試行を続ける条件は決めない',
  '夜にも使える既存の知らせを残す。次の雨までに当番が夜の利用と訂正を確かめ、届かない場合は拡大を止めて直す',
 ],2,[
  '今の段階では、新しい方法で届かない人がいるかもしれません。代わりになる案内を残して試します。',
  '期限や担当が決まらなければ、影響を繰り返し後回しにできます。観察することと、続ける条件を決めます。',
  '試す期限、確認する人、止める条件を決めると、あとで影響を見直せます。見送った確認も帳面に残し、夜に使う人と試して必要なら変えます。',
 ]),
};

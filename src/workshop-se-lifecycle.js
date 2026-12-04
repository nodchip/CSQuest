import { changingConditions, measurement } from './workshop-measurements.js';

const cost = measurement('二つの窓口の同じ決まりを直すたび、10分使います。共通の紙にまとめるには45分、そのあと一度直すのに2分かかります。何回直すかで、合計が変わるか調べよう。',
 [['changes','今後の変更',{one:'一度だけ変える',five:'五回変える',six:'六回変える'}],
  ['plan','紙の置き方',{same:'別々の紙のまま',joined:'先に共通の紙を作る'}]],
 ({changes,plan})=>{
  const count={one:1,five:5,six:6}[changes];
  const setup=plan==='same'?0:45, update=plan==='same'?10:2;
  return [['初めに使う時間',setup+'分'],['一回の手直し',update+'分'],['手直しを終えるまでの合計',setup+count*update+'分']];
 },[{changes:'one',plan:'same'},{changes:'one',plan:'joined'},{changes:'five',plan:'joined'},
  {changes:'six',plan:'joined'},{changes:'six',plan:'same'}]);

const costReview=measurement('この決まりをもう変えない時と、翌月も使い続ける時では、まとめる理由が違うね。改めて測る時の控えも調べよう。',
 [['future','窓口が分かっていること',{retire:'次の祭りで使ったら、この決まりはもう使わない',
  longer:'来月からも同じ紙を何度も直す見込み',observed:'二つの係から、前回の時間と誤りの控えが来た'}]],
 ({future})=>[['次に確かめること',{retire:'使い終えるまでは、まとめる手間を含めて考える',
  longer:'旧い窓口の試しを先に用意し、小さな範囲でまとめる',
  observed:'実際にかかった時間と誤った箇所から、見積りを直す'}[future]]],
 [{future:'retire'},{future:'longer'},{future:'observed'}]);

const edits={
 fix:['返事の文の誤りを直した', [1,4,3]],
 add:['今の頼み方のままで、新しい知らせを選べるようにした',[1,5,0]],
 break:['以前と同じ頼み方で、案内の返事が変わるようにした',[2,0,0]],
};
const version=measurement('案内箱の印はいま1.4.2です。手直し、今までの動きに影響しない追加、以前の頼み方が変わる変更で、どの印に変えるか調べよう。',
 [['change','案内箱を変えたところ',Object.fromEntries(Object.entries(edits).map(([key,[label]])=>[key,label]))]],
 ({change})=>[['次の印',edits[change][1].join('.')],['前の札で開いたとき',change==='break'?'以前と同じ返事は保証できない':'従来と同じ頼み方で開ける']],
 Object.keys(edits).map(change=>({change})));
const share=measurement('仲間の工房も同じ箱を作っています。小さい手直しを合わせた版と、前の頼み方を変える箱をどう渡すか、札を見比べよう。',
 [['change','仲間に持って行く箱',{small:'今までの頼み方を保つ小さな手直し',large:'古い頼み方を変える案内箱',trial:'まだ出来上がる前と印を付けた箱'}]],
 ({change})=>[['渡した後に確かめること',{small:'共通の控えへすぐに合わせ、そろえた版で試す',
  large:'以前の頼み方を残せるか調べ、内部の小さな直しと分ける',
  trial:'今は試しの箱。前の頼み方が保たれるかは別に調べる'}[change]]],
 [{change:'small'},{change:'large'},{change:'trial'}]);

const migration = measurement('以前の窓口は人数を書かない札を二人分として扱います。新しい窓口では一人分にしたいそうです。二つの入口へ、人数を書かない札と三人と書いた札を渡そう。',
 [['desk','札を届ける窓口',{old:'いつもの窓口',next:'新しく用意した窓口'}],
  ['request','渡した札',{implicit:'人数が空欄の札',three:'三人と明記した札'}]],
 ({desk,request})=>[
  ['札へ押した印の人数',(request==='three'?3:desk==='old'?2:1)+'人'],
  ['窓口が読んだ約束',request==='three'?'書いてある人数を使う':desk==='old'?'空欄は二人':'空欄は一人'],
 ],[{desk:'old',request:'implicit'},{desk:'next',request:'implicit'},{desk:'next',request:'three'},{desk:'old',request:'three'}]);
const transition = measurement('今日は窓口を一つだけ新しくします。準備、両方の窓口が開く日、いつもの窓口を閉じるか決める日で、旅人に渡す札を考えよう。',
 [['phase','窓口を替える日',{prep:'まだ前の窓口だけ開く',both:'前と新しい窓口が開く',finish:'前の窓口を閉じてもよいか調べる'}]],
 ({phase})=>[['渡すこと',{prep:'今は空欄なら二人。人数を明記する札の使い方も示す',
  both:'どちらへ出したか分かる札と、空欄の人数の違いを示す',
  finish:'前の窓口を使う人と残った控えを確かめ、閉めた後に困った時の戻し方を残す'}[phase]]],
 [{phase:'prep'},{phase:'both'},{phase:'finish'}]);

export const seLifecycle={
 'workshop-decide-when-repeated-change-costs-justify-a-small-refactor':changingConditions([cost,costReview]),
 'workshop-choose-semantic-versions-and-integrate-small-changes-on-the-trunk':changingConditions([version,share]),
 'workshop-migrate-an-api-default-in-small-steps-while-old-and-new-entry-points-coexist':changingConditions([migration,transition]),
};

import {lifecycleStages} from './lifecycle-expedition.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
const deliveries=[
 {id:'V1',village:'北の村',quantity:2},
 {id:'V2',village:'南の村',quantity:3},
];
const lateDelivery={id:'V3',village:'北の村',quantity:1};
function summarize(items){
 const unique=[...new Map(items.map(item=>[item.id,item])).values()];
 return {unique,total:unique.reduce((sum,item)=>sum+item.quantity,0)};
}
const initial=summarize([...deliveries,deliveries[0]]);
const updated=summarize([...deliveries,lateDelivery]);
const copies=table('保存分を見直す時の記録',['記録','今使う理由','次に調べること'],[
 ['配達の確認に使う台帳','遅れた配達と照合する必要がある','確認が続く間に使える権限と、もう一度見直す日'],
 ['集計と報告の控え','訂正前後で何が変わったか確かめる','どの版が今の報告か、公開先と保存の条件'],
 ['確認が終わった別の仕事の重複した控え','使う目的・保管の必要や義務がないと確かめた','台帳で消すだけか、別にある写しや媒体をどう扱うか'],
]);
const staged=table('データを扱う五つの段階',['段階','配達の記録で行うこと'],[
 [lifecycleStages.create,'現実の配達を記録にする'],
 [lifecycleStages.process,'目的に合わせて整え、数えたり変換したりする'],
 [lifecycleStages.review,'相違や欠けを確認し、必要な人へ結果を報告する'],
 [lifecycleStages.retain,'必要な期間だけ使える条件で保管し、あとから読み出す'],
 [lifecycleStages.destroy,'保存する必要がなくなった対象を、決めた方法で廃棄する'],
]);
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const records=items=>items.map(({id,village,quantity})=>`${id} ${village} ${quantity}束`).join('、');
const lookups=table('集計の前後で記録を読み出す',['記録の時点','届け先の記録','合計'],[
 ['最初の集計',records(initial.unique),`${initial.total} 束`],
 ['遅れて届いた記録を含む集計',records(updated.unique),`${updated.total} 束`],
]);
const stageAnswer=[1,4,3,0,2];
const stageOrder={
 choices:[lifecycleStages.retain,lifecycleStages.create,lifecycleStages.destroy,lifecycleStages.review,lifecycleStages.process],
 answer:stageAnswer,
 run(selected){
  const ok=selected.length===stageAnswer.length&&stageAnswer.every((choice,i)=>choice===selected[i]);
  return {ok,lines:[ok?'この例の五段階を確かめました。報告のあとに追加があり、処理や確認に戻る場合もあります。':'最初に記録を作り、目的に合わせて処理し、結果を確認してから扱いを決めます。'],plot:staged};
 }
};
export const valleyRecordLifecycleTrials={
 stages:stageOrder,
 creation:trial([
  '番号と届け先、数量に加えて、今の集計に関係しない旅人の私的な記録も毎回まとめて控える',
  '同じ品物を受け取った人の見た目を手がかりに場所と数量を決め、実際に届いたときの記録は残さない',
  'どの配達か後で確かめるため番号を付け、届け先、数量、確かめた時を記録する。集計に関係のない個人データは集めない',
 ],2,[
  '目的を確認し、どんな記録がないと数えられないかを考えます。',
  '実際に確かめた内容と、推測したことを分けて記録します。',
  '配達番号を付けると、遅れた報告と二重になった控えを調べられます。目的に必要な情報だけを作成します。',
 ],staged),
 process:trial([
  '最初に届いた控えは V1・V2・V1 の三枚。V1 の二枚が同じ配達だと確認し、V1 の2束と V2 の3束を合わせて5束と集計する',
  'V1 の二枚が同じと分かっても、紙が三枚あるので2・3・2を足して7束と記録する',
  '重複が一件見つかったため、北の村の記録は全部消して南の村の3束だけを報告する',
 ],0,[
  '同じ番号で内容も同じ控えは、配達一件として数えます。この例の合計は5束です。異なる内容で番号が重なる場合は、内容を確かめるまで別に扱います。',
  '控えの枚数と実際の配達の件数が違います。元の番号と届け先を照合します。',
  '重複を一件にまとめ、各村で実際にあった配達は残します。',
 ],lookups),
 report:trial([
  '先に下書きの7束を全員へ送り、届いた記録を確かめてから修正できるか考える',
  '下書きの7束と重複を除いた5束を照合し、正しい5束を届ける。誰がいつ確認したかと、後で確認に必要な控えを保管する',
  '5束だと分かったら、報告を出す前に配達記録や元の控えを全部消してしまう',
 ],1,[
  '報告する前に何を数えたかを照合します。',
  '記録と集計、報告の数字を確認します。後で問い合わせがあれば、保管した版と配達番号を検索して根拠を示せます。',
  '必要な期間、元になる記録を保ってから廃棄するかを決めます。',
 ],lookups),
 late:trial([
  '前に作った報告は変えられないので、遅れて届く配達を今後も集計に入れない',
  '保管されていた5束の参照結果を消し、どう変わったかを残さず合計を6束に上書きする',
  '保存した報告と元の台帳を読み出し、V3 を記録して5束と1束を足し直す。訂正した報告を出し、必要なら前の版との差が分かるようにする',
 ],2,[
  '新しい記録が届いて、すでに行った処理に戻ることがあります。',
  'どの版がいつの記録に基づいたかを明確にすると、報告が変わった理由も調べられます。',
  '集計は6束になりました。保管・検索の後に、作成、処理と確認・報告に戻る場合があります。',
 ],lookups),
 disposition:trial([
  '必要な記録を使える間は守り、保管の理由・期限や異議を確認する。廃棄する控えは写しと媒体を特定し、決めた方法で処理して確認する',
  '文字をいくつか消せば、別の写しや取り出せる媒体があっても復元できないとみなす',
  '理由がなくなってもすべて保管し、確認が残る記録と消してよい記録は分けない',
 ],0,[
  '保管と廃棄は、使う目的や決まりと関係します。台帳の表示から消すことと、媒体から情報を安全に処理することを分けます。',
  '画面に表示されなくても、写し、控え、以前の版が残る場合があります。対象と方法を確かめます。',
  '保持する必要のある記録を選び、保管の必要がなくなったものは担当が廃棄する条件を調べます。',
 ],copies),
};

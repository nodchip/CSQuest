import {createLineage,lineageSources,lineageStep} from './data-lineage.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const before=['a1','b1','build'].reduce(lineageStep,createLineage());
const after=['correct','inspect','a1','b2','build'].reduce(lineageStep,before);
const timeline=table('古い報告と訂正後の報告',['報告','基にした二つの版','処理','合計'],
 after.reports.map((report,index)=>[
  index===0?'最初の報告':'訂正後の報告',report.sources.map(id=>lineageSources[id].name).join('・'),'両畑の値を一回ずつ加える',report.total+'かご',
 ]));
const metadata=[
 ['source','東と西の記録の番号・版、記録した係、日時、かごという単位'],
 ['run','どの版を使い、どの規則で集計し、どの報告を作ったか'],
 ['correct','西の差し替え理由、確認した人、影響した報告と再集計の時刻'],
 ['unrelated','集計に関わらない人の連絡先と家族の名簿をすべて記録する'],
];
function reviewMetadata(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>metadata[index]===undefined)){
  return {ok:false,lines:['残す説明を選びましょう。']};
 }
 const chosen=new Set(selected.map(index=>metadata[index][0]));
 const all=chosen.size===3&&!chosen.has('unrelated');
 return {ok:all,lines:[all?'元の資料、集計の手順、訂正の理由が残り、最初の報告の値をたどれます。':'元の版、処理の途中、訂正の理由や影響した報告を残し、必要のない個人の情報は記録しません。'],
  plot:table('報告の来歴と系譜を残す項目',['記録すること','これで確かめられること'],[
   ['担当と日時・版・単位',chosen.has('source')?'元の記録がいつ誰から出たか':'元の記録が確かめられない'],
   ['入力と処理と出力',chosen.has('run')?'報告の数がどの記録から作られたか':'同じ処理をたどれない'],
   ['訂正の記録',chosen.has('correct')?'見直す必要のある報告が分かる':'訂正がどの報告に影響するか分からない'],
   ['関係しない連絡先',chosen.has('unrelated')?'公開に必要ない個人の情報まで残る':'個人に関する余分な項目を記録しない'],
  ])};
}
const safeguards=table('台帳が役立つところと新しく起きる問題',['仕組み','守れること','確かめたい点'],[
 ['制約と取引','値の条件や関連した更新を保つ','事実に合わない入力でも、条件を通ることがある'],
 ['閲覧の役割と監査','必要な情報だけを見せて操作をたどる','管理の権限や、監査の控えに集まる情報を点検する'],
 ['保管と復元','故障から仕事を再開できる','復元した版が正しいか、控えにも同じ保護があるか調べる'],
 ['集めた記録の結合','畑をまたいだ出荷の計画を作る','まとめて閲覧できることや他資料との照合で影響が広がる'],
]);
export const valleyHarvestReportsTrials={
 rebuild:single([
  '西の版２が来れば、処理しなくても最初の報告の値が12に変わり、使った版も最新版になる',
  '最初の報告は東の版１と西の版１から15。西の訂正後は東の版１と西の版２から12を作って別の報告にする',
  '訂正があったので東の値も消し、版２の西の値だけを全体として書く',
 ],1,[
  '公開した報告には、作った時点の値と版が残ります。訂正に合わせて新しい報告を作ります。',
  '元の報告15は残り、使った西の版が1から2になったため、集計し直すと12です。利用した人に訂正を届けます。',
  '訂正したのは西だけです。対象に含まれる東の値も集計に使います。',
 ],timeline),
 fields:{choices:metadata.map(([,label])=>label),answer:[0,1,2],run:reviewMetadata},
 quality:single([
  'どの資料から作られたか分かれば、測り方、単位、数値の入力は正しいと証明できる',
  '値がだいたい合えば、いつ測り、どんな単位で、どこを省いたかは確かめない',
  '元の札と別の控えを照合し、日時・単位・漏れや訂正の理由を確かめて、残る違いを明記する',
 ],2,[
  '来歴は信頼性を調べる手掛かりです。集計する前の測定や元の値も確かめます。',
  '同じ数字でも、日付や単位が違うと報告の意味が変わります。',
  '来歴で資料の出所、系譜で処理の流れを追い、元の値の正確さは別の控えなどと照合します。',
 ],timeline),
 controls:single([
  '役割と権限、記録の制約と監査、別の控えからの復元を役目ごとに使い、結合や保存先に情報が集中する影響も確かめる',
  '台帳が一か所になれば、どんな人でもすべての項目を読める方が安全で、誤入力が起こらなくなる',
  '監査やバックアップは安全を助けるので、控えや監査の名簿を広く公開してよい',
 ],0,[
  '台帳は権限、制約、監査、復元を提供できます。集約した情報や広すぎる権限、古い控えが新しい危険を作る場合も点検します。',
  '集めたことで調べやすくなっても、必要のない項目が読めると影響する範囲が広がります。',
  '復元する控えや監査に残る情報にも、閲覧、変更、保存期間の規則が必要です。',
 ],safeguards),
};

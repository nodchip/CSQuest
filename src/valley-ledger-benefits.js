import {benefitCases} from './db-benefits.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
const options=[
 ['atomic','二つの在庫更新の両方がそろう時だけ確定する'],
 ['concurrent','二人の更新の結果が失われないように実行を調整する'],
 ['irrelevant','台帳の題名を大きく印刷しておく'],
 ['unique','村番号で同じ値を二度登録できないようにする'],
 ['access','非公開の記録を読める役割を限る'],
];
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
function tryProtections(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>options[index]===undefined)){
  return {ok:false,lines:['試す台帳の仕組みを選びましょう。']};
 }
 const settings=new Set(selected.map(index=>options[index][0]));
 const rows=Object.entries(benefitCases).map(([id,test])=>[
  test.name,settings.has(id)?test.on:test.off,settings.has(id)?test.good:test.issue,
 ]);
 const passed=Object.keys(benefitCases).filter(id=>settings.has(id)).length;
 const ok=passed===rows.length&&!settings.has('irrelevant');
 return {
  ok,
  lines:[`四つの条件のうち ${passed} つを守りました。`,
   ok?'一意性、閲覧権限、原子性、同時更新の調整を別々に使いました。':'守れなかった台帳の条件を見て選び直しましょう。題名はこの試験の条件に影響しません。'],
  plot:table('四つの台帳の条件を試した結果',['試験','仕組み','結果'],rows),
 };
}
const comparison=table('保存する仕組みを使う状況の比較',['状況','明らかにすること','仕組みを選ぶ根拠'],[
 ['一人で控えをまとめる','繰り返して使う記録か、後で誰が見直すか','簡単なファイルで足りる場合もある'],
 ['複数の窓口で予約・数量を共有する','同じ番号・権限・同時更新や停止で起きること','規則や問い合わせを複数の仕事で使えるようにする'],
 ['会社や村の記録を長く使う','保管、復旧、変更する手順、誰が維持するか','運用と費用、どの保証を使えるかを確かめる'],
]);
export const valleyLedgerBenefitsTrials={
 purpose:trial([
  '何人かが同じ注文の記録を検索し更新します。データベースで記録と共通の規則を管理し、どの人がどんな情報を使うか決めると、複数の窓口で仕事を続けやすい',
  'データベースを使うことは、紙を読めない形に変えることと同じで、記録を調べる方法が減る',
  '道具の名前をデータベースにすれば、何を設定しても矛盾や間違いは起きなくなる',
 ],0,[
  '保存するだけでなく、必要な項目を取り出し、複数の人が共有し、更新や権限の規則を管理できます。どの仕組みが必要かは仕事で変わります。',
  '必要な条件で読んだり、違う仕事から同じ記録を使ったりすることも目的です。何を共有できるかを決めます。',
  'データベースを選んだ後に、記録を守る規則や作業の仕方を設定して試す必要があります。',
 ],comparison),
 protections:{choices:options.map(option=>option[1]),answer:[0,1,3,4],run:tryProtections},
 atomic:trial([
  '倉庫の10束から3束を引いた7束が帳面に残れば、受け取る側が2束のままでも取引は完了したとする',
  '10束と2束の倉庫で、差引きと追加を一つの取引にする。確定前に止まったら両方とも元の10束と2束。成功なら7束と5束になる',
  '二つの帳面に同じ番号を書けば、どちらだけ更新が残っても、元の状態には必ず戻る',
 ],1,[
  '一方だけを変更すると、二つの倉庫を合わせた数量が変わります。両方をひとまとまりの取引にします。',
  '10＋2と7＋5はどちらも12束です。原子性により両方が確定するか、両方を取り消すかを選べます。',
  '番号は対象を識別しますが、変更が二つとも確定することは取引が扱います。',
 ]),
 concurrent:trial([
  '人を二人にすれば、同じ古い記録の値を両方が更新した場合でも、常に新しい値は2になる',
  '二人が同じ作業をする時は、一人の閲覧をいつでも全部拒めば、どんな仕事にも同じように役立つ',
  '二人が0を読んで各自1を書けば一方の更新が失われ、最後は1。順に更新する場合、後の人が更新済みの1を使うので最後は2',
 ],2,[
  '読みと書きの順番によって、一方が行った更新は残らない場合があります。',
  '何を同時に行えるかを決めます。使う権限と、正しく同時に記録を更新できることは別の役割です。',
  'この例の直列の順番では0、1、2と変わります。実際には取引や更新の仕方に応じて、取り消して再試行することもあります。',
 ]),
 choose:trial([
  '何にでもデータベースを使えばよいので、維持する人、保存と復旧、使える権限、必要な保証を決めなくてよい',
  '複数の窓口で照合や同時更新が必要なら共有した規則のある台帳が役立つ。一人の少量の控えでは、扱う人や維持の費用も見て選ぶ',
  '一人で使う控えと多くの窓口で読み書きする仕組みの違いは、紙を印刷できる枚数だけで決まる',
 ],1,[
  '道具の費用と運用、確認できる動作を記録します。どの選択にも作業が必要です。',
  'データベースの利点を、使う人、条件で調べること、守るべき情報、必要な更新と費用に合わせて比べます。',
  '複数の仕事で共通に使う場合は、どう共有し、誰が更新でき、安全に戻せるかも判断に関わります。',
 ],comparison),
};

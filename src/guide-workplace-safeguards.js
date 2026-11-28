import {inspectLogPolicy,logFields} from './log-policy.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
const responsibilities=table('案内所と他の仕事で守る方針',['担当','知る必要があること','続けられるようにすること'],[
 ['案内を作る人と窓口','担当ごとに記録を使う範囲、相談先、決まりの意味','人が使える説明、例外の承認、使わなくなった権限を返す'],
 ['安全を調べる係','調べる目的と見てよい記録、誤った疑いに対応する方法','記録の保存期限、閲覧の記録、問い合わせと見直し'],
 ['別の係・委託する相手','扱う記録と必要な契約、事故の連絡と秘密を守る条件','受け取る情報を必要な範囲にし、役割や事業が変わったら見直す'],
]);
const fields=[
 {label:'アカウント',field:'account'},
 {label:'各操作の時刻',field:'time'},
 {label:'操作の成功・失敗',field:'result'},
 {label:'1日間保管',days:1},
 {label:'7日間保管',days:7},
 {label:'30日間保管',days:30},
 {label:'私的な伝言の本文',field:'message'},
];
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
function tryLogs(selected){
 if(!selected.length||new Set(selected).size!==selected.length||selected.some(index=>fields[index]===undefined)){
  return {ok:false,lines:['試したい記録と保管期間を選びましょう。']};
 }
 const choices=selected.map(index=>fields[index]);
 const periods=choices.filter(choice=>choice.days!==undefined);
 if(periods.length!==1)return {ok:false,lines:['保管期間は一つ選びましょう。']};
 const days=periods[0].days;
 const which=choices.map(choice=>choice.field).filter(Boolean);
 const {visible,missing,detected,excess}=inspectLogPolicy({fields:which,days});
 const report=detected===null?'記録の項目が不足':detected?'条件に合う記録がある':'残っている記録には見つからない';
 const lines=[report+'。'];
 if(missing.length)lines.push('必要な項目は '+missing.map(field=>logFields[field]).join('、')+' です。');
 if(excess)lines.push('使う目的に比べて、伝言の内容か保存期間が多すぎます。');
 if(detected)lines.push('調べる条件に合ったことと、その人が不正をしたことは別です。担当者が事情を確認します。');
 return {ok:detected===true&&!excess,lines,plot:table('調査に使う記録と期限',['確認したこと','結果'],[
  ['記録を保管する期間',`${days} 日`],['保管範囲に入る記録',`${visible.length} 件`],['調べる条件',report],
  ['調査に要らない記録や保管',excess?'あり':'この例ではなし'],
 ])};
}
export const guideWorkplaceSafeguardsTrials={
 roles:trial([
  '方針は一部の部署だけで使い、他部署や委託する相手に記録を渡す時は誰も責任を持たなくてよい',
  '安全に関わる責任を各部署で決め、職員や委託先にも目的と扱う範囲を知らせる。守秘、報告、役割が変わった時に記録や権限を見直す方法も決める',
  '紙に守るよう書いてあれば、説明や相談、仕事の手順を練習する必要はない',
 ],1,[
  '情報を扱う場所全体で、誰が何を使い、困った時にどこへ知らせるかを決めます。',
  '人が守れる手順、責任、情報を扱ってよい範囲と秘密を守る約束を一緒に設計します。',
  '働く人が手順を使えるか、分からない時に相談・報告できるかも確認します。',
 ],responsibilities),
 password:trial([
  '合言葉を単独で使う窓口では、この方針案は15文字以上で、漏えい済みの候補を拒否し、管理道具と貼り付けを使えるようにする。用途に合う別の本人確認方法も考える',
  '短い合言葉で十分なので、すべての部署で一つを使い、辞めた職員も同じものを知っていてよい',
  '合言葉の使い方を難しくし、漏えいの証拠がなくても毎週替える。管理道具や貼り付けは使えないようにする',
 ],0,[
  'NIST の指針は一要素での合言葉には長さ15文字以上を求めます。漏えいした候補を防ぐこと、管理する道具を使えること、危険に応じた本人確認も考えます。',
  '個人ごとにどの情報や操作が必要かを分けます。退職や役割の変更で不要になった権限は見直します。',
  '思い出せなくなる負担や使い回しも考えます。漏えいの証拠がある時に変更を求めることは、理由なく定期的に変えさせることとは別です。',
 ]),
 compromise:trial([
  '漏えいが確認されたら次の定期点検を待ち、その間に使われた可能性は記録しない',
  '漏えいが確認されたら、誰のどの合言葉かを確認せず、全員の合言葉を公開し、新しいものを作るよう求める',
  '漏えいした合言葉での利用を止め、安全な手続きで変更する。使われた範囲や処理の影響、必要な連絡、本人が戻れる手順を確認する',
 ],2,[
  '漏えいが確かめられた時は、追加の被害を防げるよう、回復と調査を早めに進めます。',
  '漏えいした情報をさらに広めず、影響した人や仕組みを確認しながら変更します。',
  '合言葉の変更、安全な利用の回復、記録で影響を確かめることを分けます。不明なことは調べて知らせます。',
 ]),
 monitoring:trial([
  '職員が安心して使えるように、まず全ての伝言と作業を長く保存し、いつ使うかは知らせない',
  '不審なログインを調べるために必要な内容、保管の期間、見る人を決める。職員に理由や相談先を伝え、ほかの方法や本人への影響も調べる',
  '監視することを伝えれば、どの地域でもすべての記録を勤務評価に回してよい',
 ],1,[
  '行動を広く集めることには監視を受ける人への影響があります。目的の達成に必要か調べて範囲を決めます。',
  '必要な範囲に絞り、目的・期間・閲覧の担当を見えるようにします。説明に加え、根拠や必要性、別の方法との比較が必要です。',
  '説明と、法的な根拠や必要性は別に点検します。別の目的に使う案も改めて調べます。',
 ],responsibilities),
 logs:{choices:fields.map(field=>field.label),answer:[0,1,2,4],run:tryLogs},
 rollout:trial([
  '窓口と職員で試し、使いにくい場面や回復の相談を記録する。変更を事前に伝えて練習し、例外の承認や違う役割への引き継ぎを決める',
  '読めるかと使えるかは確認せず、全員に翌日から新しいやり方を求める',
  '守りにくいという相談に対して、理由を調べずに、相談者だけが注意すればよいとして終える',
 ],0,[
  '新しい方針を続けられるか、小さく試して説明や道具を直し、遅れて使う人や異なる職場の回復経路も残します。',
  '導入前に試し、困る人が相談できる手段と、変更できる時間を用意します。',
  '守りにくさを見つけ、方針と実際の仕事が両立するか調べます。相談しやすくすることも対策です。',
 ],responsibilities),
 review:trial([
  '記録に印が付けば誰が不正をしたかは自動で確定する。職員に確認する手順は要らない',
  '方針を渡せば必ず守られるので、職員や委託先の権限や記録の利用を次から確かめなくてよい',
  '必要な時に相談や回復ができたか、記録の範囲や削除、閲覧の履歴、想定と異なる結果を見直す。目的を変える場合は改めて判断する',
 ],2,[
  '調べる条件と合うことは手がかりです。誤りへの異議や訂正を行えるようにします。',
  '方針と運用の実際を比べ、困ることを直します。期限を過ぎた保存がないかも確かめます。',
  '守り方を伝えること、守りやすい環境にすること、記録から確認することを組み合わせます。',
 ],responsibilities),
};

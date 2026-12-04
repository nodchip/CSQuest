import {inspectLogPolicy} from './log-policy.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
const responsibilities=table('案内所と他の仕事で守る方針',['担当','知る必要があること','続けられるようにすること'],[
 ['案内を作る人と窓口','担当ごとに記録を使う範囲、相談先、決まりの意味','人が使える説明、例外の承認、使わなくなった権限を返す'],
 ['安全を調べる係','調べる目的と見てよい記録、誤った疑いに対応する方法','記録の保存期限、閲覧の記録、問い合わせと見直し'],
 ['別の係・委託する相手','扱う記録と必要な契約、事故の連絡と秘密を守る条件','受け取る情報を必要な範囲にし、役割や事業が変わったら見直す'],
]);
const fields=[
 {label:'窓口を使った時の札の印',field:'account'},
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
 if(missing.length)lines.push('必要な項目は '+fields.filter(item=>missing.includes(item.field)).map(item=>item.label).join('、')+' です。');
 if(excess)lines.push('使う目的に比べて、伝言の内容か保存期間が多すぎます。');
 if(detected)lines.push('調べる条件に合ったことと、その人が不正をしたことは別です。担当者が事情を確認します。');
 return {ok:detected===true&&!excess,lines,plot:table('調査に使う記録と期限',['確認したこと','結果'],[
  ['記録を保管する期間',`${days} 日`],['保管範囲に入る記録',`${visible.length} 件`],['調べる条件',report],
  ['調査に要らない記録や保管',excess?'あり':'この例ではなし'],
 ])};
}
export const guideWorkplaceSafeguardsTrials={
 roles:trial([
  '案内所で記録の使い方を決め、他の工房なら、その工房のいつもの決まりに任せる',
  '案内所と各工房で誰がどの記録を読み、仕事が変わる時に誰へ相談するか決める',
  '案内所と各工房で同じ約束を掲示し、人が交代する時は前の係の札を渡す',
 ],1,[
  '別の工房へ帳面を渡した後も、誰に何を読ませるか、困った時に誰へ知らせるかを書いておきます。',
  '人が守れる手順、責任、情報を扱ってよい範囲と秘密を守る約束を一緒に設計します。',
  '札をそのまま渡すと、新しい係には要らない前の仕事の帳面も読めます。誰がどの仕事の札を持つか確かめます。',
 ],responsibilities),
 password:trial([
  '一人ずつ15文字以上にし、知られた言葉を避ける。合言葉を控える道具も使える',
  '係ごとに長い合言葉を一つ決め、係が代わるたびに、その係の合言葉を作り直す',
  '一人ずつ長い合言葉を決める。忘れないよう控えずに覚え、毎週別の言葉にする',
 ],0,[
  'この窓口は、一人ずつ15文字以上の合言葉と、使える控えの道具をそろえます。すでに知られた言葉は、長くても合言葉に選べません。',
  '個人ごとにどの情報や操作が必要かを分けます。退職や役割の変更で不要になった権限は見直します。',
  '思い出せなくなる負担や使い回しも考えます。漏えいの証拠がある時に変更を求めることは、理由なく定期的に変えさせることとは別です。',
 ]),
 compromise:trial([
  '本人に合言葉を替えるよう伝え、次に窓口へ来た時に、前の合言葉が使えたか聞く',
  'すぐに全員の受付を一度止め、知られた合言葉の持ち主が分かってから再開する',
  '知られた合言葉を止め、変更できる窓口を案内する。使われた範囲も調べる',
 ],2,[
  '本人が次に来るまでは前の合言葉を使えてしまいます。確認できた分から先に利用を止めます。',
  '影響していない係も窓口が使えなくなります。分かった分を止めて、人や道具への影響を調べます。',
  '合言葉の変更、安全な利用の回復、記録で影響を確かめることを分けます。不明なことは調べて知らせます。',
 ]),
 monitoring:trial([
  '入口を使った時刻と係の伝言を残し、入口で何があったか案内係が調べられるようにする',
  '入口の調べに必要な控えと保管の期限を決め、誰が見るかと、理由や相談先を伝える',
  '入口の控えを使い、館の仕事の評価にも使えるように、評価する係にまとめて渡す',
 ],1,[
  '入口で何があったかは、伝言を読まずに時刻と通ったかどうかで調べられます。',
  '必要な範囲に絞り、目的・期間・閲覧の担当を見えるようにします。説明に加え、根拠や必要性、別の方法との比較が必要です。',
  '入口で見つかったことと、仕事をどれだけ丁寧にしたかは別です。仕事の評価は目的と必要な資料を改めて調べます。',
 ],responsibilities),
 logs:{choices:fields.map(field=>field.label),answer:[0,1,2,4],run:tryLogs},
 rollout:trial([
  '小さな窓口で先に試し、札を失った時の手順や交代の時に迷った点を直して知らせる',
  'すべての窓口に説明を配り、初めて試す日は相談係を一人だけ置いて仕事を続ける',
  '今の係に説明して試してもらい、次に係が代わる時には前の係から口頭で伝える',
 ],0,[
  '新しい方針を続けられるか、小さく試して説明や道具を直し、遅れて使う人や異なる職場の回復経路も残します。',
  '導入前に試し、困る人が相談できる手段と、変更できる時間を用意します。',
  '口頭の引き継ぎだけでは、いつまで前の係の札が使えるかが曖昧です。札を返す手順や相談先も控えに残します。',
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

import {truthInputs} from './normal-forms.js';
import {noticeImplies} from './garden-notice-logic.js';

export function loanValidity(){
 return truthInputs.map(([p,q])=>[
  p+','+q,
  noticeImplies(noticeImplies(p,q)&&p,Boolean(q)),
  noticeImplies(noticeImplies(p,q)&&q,Boolean(p)),
 ]);
}

export function combinedWitnesses(items){
 return {
  dry:items.some(item=>item.dry),
  tagged:items.some(item=>item.tagged),
  both:items.filter(item=>item.dry&&item.tagged).map(item=>item.name),
 };
}

const bags=[{name:'白',dry:true,tagged:false},{name:'緑',dry:false,tagged:true}];
const table=(caption,columns,rows)=>({caption,columns,rows});
const witnessTable=table('二つの袋から証拠を探す',['袋','乾く','札あり'],bags.map(item=>[item.name,item.dry?'真':'偽',item.tagged?'真':'偽']));
const validityTable=table('二つの推論を含意にした真理値表',['P,Q','前件','後件'],loanValidity().map(([row,proper,reverse])=>[row,proper?'真':'偽',reverse?'真':'偽']));

function order(choices,answer,hint){
 return {choices,answer,run(selected){
  const ok=selected.length===answer.length&&answer.every((card,index)=>selected[index]===card);
  return {ok,lines:ok?answer.map(index=>choices[index]):[hint]};
 }};
}

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const gardenLoanTrials={
 model:trial([
  '∀x ((P(x) ∧ Q(x)) → L(x))。乾いていて札がある袋には、貸し出せるという結論を出せる',
  '∀x (L(x) → (P(x) ∧ Q(x)))。貸し出せるという結果があれば、元の文から必ず乾いていると分かる',
  '∃x ((P(x) ∨ Q(x)) → L(x))。少なくとも片方の条件だけで十分で、どれか一つの袋に適用する',
 ],0,index=>({lines:[
  ['どの袋にもこの決まりを使います。二つの条件がそろったときの向きを式にします。','書いてある決まりは、乾いて札があることから始めます。結果から条件を推測できるという逆は書かれていません。','この決まりを使うには、乾くことと札の両方を確認します。対象はどの袋でも同じです。'][index],
  'P(x) は乾いている、Q(x) は札が付いている、L(x) は貸し出せる。袋の状態と、条件から判断を導く規則を分けて記録します。',
 ]})),
 chain:order([
  '事実 P と P→Q を使って Q。袋を台に出せる',
  '最初に結論 R を置き、台に出たことを理由に P を作る',
  '帳面で事実 P と、二つの規則 P→Q、Q→R を確かめる',
  '得られた Q と Q→R を使って R。袋を受取口に届ける予定にできる',
 ],[2,0,3],'帳面に書かれた事実から始めます。それを最初の含意の前提に使い、得た結果を次の含意に使います。'),
 reverse:trial([
  'P→Q と ¬P から ¬Q。前提がないときは結果もない',
  'P→Q と Q から P。結果があるなら必ずこの前提があった',
  'P→Q と ¬Q から ¬P。P が真なら Q も真になるため、Q が偽なら P は真にできない',
 ],2,index=>({lines:[
  ['P が偽でも、ほかの理由で Q が真になることがあります。','結果 Q のための理由が P だけだとは書かれていません。','結果を否定して前提の否定を導く方法を、後件否定と呼びます。'][index],
  '押さえる規則は、P と P→Q なら Q、¬Q と P→Q なら ¬P。「前件否定」と「後件肯定」が使えないことは、P が偽、Q が真の例で確かめられます。',
 ]})),
 valid:trial([
  'それぞれの結論がこの一回で真になれば、推論に使った式はどちらも妥当',
  '全ての前提が真で結論が偽になる場合が一つでもあれば、その推論は妥当でない。P が偽、Q が真の行が後件肯定の反例',
  '前件肯定も後件肯定も、P と Q が異なるときは意味がないため比較できない',
 ],1,index=>({lines:[
  ['一回の正しい結論だけでなく、前提が真の全ての場合を確かめます。','結論を前提の連言からの含意にすると、妥当な場合は全行で式が真になります。','実際に P と Q が異なる行でも、前提と結論をそれぞれ調べられます。'][index],
  '前件肯定 ((P→Q) ∧ P) → Q は全行で真。後件肯定 ((P→Q) ∧ Q) → P は P が偽、Q が真で偽。真理値表で反例を探し、前提から必ず結論が出るかを判定します。',
 ],plot:validityTable})),
 witnessIntroduction:order([
  '青い袋で P∧Q が真なので、この含意から L(青) を得る',
  '青い袋を具体例として、∃x L(x) を結論する',
  '青い袋一つが貸し出せるので、∀x L(x) を結論する',
  '全ての袋の規則に青い袋を当てはめ、(P(青) ∧ Q(青)) → L(青) を得る',
 ],[3,0,1],'全称の規則から青い袋の場合を取り出し、実際の状態を使って結論を出します。一つの例から言えるのは「ある」です。'),
 witnesses:trial([
  '乾いた袋と札付きの袋がそれぞれ存在しても、両方を満たす袋がいるとは限らない。表では白と緑が別の例になる',
  '乾いた袋が一つ、札付きが一つあれば、同じ袋が両方を満たす',
  'この表では乾いた袋がなければよい。そうすればどちらの存在も真になる',
 ],0,index=>({lines:[
  ['二つの「ある」が、それぞれ別の具体例で成り立つ場合を確認します。','二つの存在の証拠を、一つの同じ袋として使う根拠がありません。','乾いた袋が存在するという文には、乾いた袋の具体例が必要です。'][index],
  '白は乾いているだけ。緑には札があるだけ。それぞれについて「ある」は真ですが、「両方を満たす袋がある」は '+(combinedWitnesses(bags).both.length?'真':'偽')+'。一つの表が、常に結論できるという主張の反例になります。',
 ],plot:witnessTable})),
 records:trial([
  '乾いたことを帳面でまだ確認できなければ、自動的に「濡れている」としてよい',
  '条件を満たすか未確認でも、推論の形式が正しければ、この袋について結論は必ず真',
  '形式が妥当でも、この袋で前提を確かめる必要がある。乾いたか未確認なら、確認してから決まりを使う',
 ],2,index=>({lines:[
  ['記録がないことと、濡れているという記録があることを区別します。','妥当な推論が結論を保証するのは、前提が全て真の場合です。','論理の式が正しく結論をつなぐかと、事実として前提がそろったかを別々に確かめます。'][index],
  '貸し出せる袋が現実に一つあっても、誤った推論が妥当になるわけではありません。実際の判断では、帳面から規則と確認済みの事実を取り出し、まだない事実は測り直します。',
 ]})),
};

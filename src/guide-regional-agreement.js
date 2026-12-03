import {changingConditions,measurement} from './workshop-measurements.js';

const scope=measurement('川向こうの町々が、帳面を預かる約束を結びました。町にある案内所の仕事か、町にいる人へ届ける仕事か、町の中で人の足取りを調べる仕事か、帳面を守る決まりを調べよう。',
 [['work','案内所が行う仕事',{base:'約束を結んだ町の案内所の仕事',
  offer:'外から町にいる人へ宿を案内する',visit:'外から町の中で旅人が歩く道を調べる',heritage:'外の案内所を、町出身の旅人が外で使う'}]],({work})=>[
   ['約束とのつながり',{base:'町の案内所の仕事に使うため、保管する場所が外でも確かめる',
    offer:'案内の相手が町にいるので確かめる',visit:'足取りを調べる場所が町の中なので確かめる',
    heritage:'町の出身だというだけでは、どの約束が関わるか決まらない'}[work]],
 ],[{work:'base'},{work:'offer'},{work:'visit'},{work:'heritage'}]);

const targeted=measurement('町の外の案内所が掲示を始めます。町の人が案内を見るだけの場合と、町の人を相手に申し込みを受ける場合を比べよう。',
 [['place','案内の出し方',{seen:'外の掲示を町からも読める',target:'町の旅人向けに申し込みを受ける'}],
  ['fee','申し込み代',{free:'取らない',pay:'銅貨を受け取る'}]],({place,fee})=>[
   ['町の人に向けた仕事か',place==='target'?'町の人を申し込みの相手にしている':'掲示を読めるだけでは相手が決まらない'],
   ['代金と帳面の決まり',place==='target'?'銅貨を取るかどうかと別に、帳面の決まりを確かめる':
     fee==='pay'?'代金があるだけでは町向けとは分からない':'無料でも相手にした人の場所を確かめる'],
 ],[{place:'seen',fee:'free'},{place:'target',fee:'free'},{place:'target',fee:'pay'}]);

const handoff=measurement('町の案内所の帳面を預ける案が二つあります。自分たちが外の倉庫で読む場合と、外の別の組合へ帳面を預ける場合で、何を追加で確かめるか比べよう。',
 [['owner','外の倉庫を使う人',{inside:'今の案内所の係だけ',other:'保管を請け負う別の組合の係'}]],({owner})=>[
   ['案内所が守る約束','町の仕事で預かった帳面なので今の約束を確かめる'],
   ['帳面が別の人へ渡るか',owner==='other'?'組合の役割と渡してよい条件、保管の約束を別に確かめる':
    '別の組合には渡さない。保管する場所の約束は確かめる'],
 ],[{owner:'inside'},{owner:'other'}]);

const request=measurement('外の町の係が帳面を探しています。「消さずに置いてほしい」と「帳面を渡してほしい」は、同じ頼みではありません。いつ何をするか係の控えから確かめよう。',
 [['sender','頼みを持ってきた人',{friend:'用件を聞いた旅の人',office:'二つの町の協力を取り持つ当番'}],
  ['request','頼まれたこと',{hold:'必要な控えを消さずに保つ',send:'控えを外の町へ渡す'}]],({sender,request})=>[
   ['先に確かめること',sender==='office'?'頼める役割と、どの控えにどんな根拠があるか':'正式な窓口と頼んだ人の権限が分からない'],
   ['帳面の扱い',sender==='friend'?'確認できる窓口からの返事を待つ':
    request==='hold'?'必要な控えを守って置き、外へは渡さない':'渡せる範囲と別の手続きを確認する'],
 ],[{sender:'friend',request:'send'},{sender:'office',request:'hold'},{sender:'office',request:'send'}]);

const town=measurement('一部の旅人が困っていると分かりました。外の町の窓口を調べる手が止まっても、旅人に相談先を伝える手順は別に進めたいそうです。三つの仕事をどう進めるか確かめよう。',
 [['plan','用件を処理する順',{together:'渡してよい帳面が決まるまで、全員への知らせを待つ',
  separate:'必要な控えを守り、旅人への案内と外の町への対応を別々に進める'}]],({plan})=>[
   ['旅人が相談できるか',plan==='separate'?'必要な相談先を先に聞けた':'まだ相談先を知らない'],
   ['外の町へ渡す帳面',plan==='separate'?'頼んだ範囲と根拠を確かめてから扱う':'渡す範囲は検討中'],
 ],[{plan:'together'},{plan:'separate'}]);

export const guideRegionalAgreement={
 'guide-cross-border-safeguards':changingConditions([scope,targeted,handoff,request,town]),
};

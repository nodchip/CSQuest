import {changingConditions,measurement} from './workshop-measurements.js';

const settings={
 shelves:{name:'棚に置いた控え',guard:'鍵を別に預け、控えを封じる'},
 road:{name:'保管所へ送る袋',guard:'受け取る保管所の印を確かめ、袋を封じる'},
 desk:{name:'係が仕事で開く控え',guard:'担当だけが必要な欄を読めるようにする'},
};
const phases=measurement('帳面は棚に預ける時、保管所へ運ぶ時、受け取った係が読む時で置かれる場所が違います。それぞれで必要な守りを試そう。',
 [['phase','帳面がある所',Object.fromEntries(Object.entries(settings).map(([key,{name}])=>[key,name]))],
  ['guard','帳面に使う守り',Object.fromEntries(Object.entries(settings).map(([key,{guard}])=>[key,guard]))]],({phase,guard})=>[
   ['帳面を守れたか',phase===guard?{shelves:'棚から控えを取った人には鍵がない',
    road:'係の印を確かめてから袋を渡せた',desk:'担当は仕事に使う欄だけ読めた'}[phase]:
    '今の場所で読む人を守るには別の手立てが要る'],
 ],[{phase:'shelves',guard:'shelves'},{phase:'road',guard:'shelves'},{phase:'road',guard:'road'},{phase:'desk',guard:'desk'}]);

const opened=measurement('保管所の係が、旅人の荷を渡すために封を開けます。封を開けたあとの控えを机に並べた時と、その人の一件だけを見る時で何が違うか比べよう。',
 [['plan','封を開けた後の控え',{all:'帳面を全部開き、窓口に置いたまま',only:'受け取りを確かめる欄だけ開き、仕事のあと閉じる'}],
  ['person','帳面を見に来た人',{staff:'荷を渡す係',guest:'別の荷を待っていた旅人'}]],({plan,person})=>[
   ['見えたこと',plan==='all'?'別の旅人の荷と連絡先も見えた':person==='staff'?
     '荷と受け取りの確認に要る欄だけ見えた':'ほかの人の控えは見えなかった'],
   ['封だけで分かったか','開けた後に誰が使うかは、封をすることとは別に決める'],
 ],[{plan:'all',person:'guest'},{plan:'only',person:'guest'},{plan:'only',person:'staff'}]);

const agreements=measurement('二つの土地から帳面を預ける約束が届きました。片方は無くした時に戻せることを、もう片方は頼んだ仕事を誰がどう見るかを確かめます。預ける前にどちらの控えも開こう。',
 [['rule','帳面を預ける約束',{repair:'無くした帳面を戻す手順の取り決め',entrust:'預ける係と、頼んだ相手の仕事を確かめる取り決め'}],
  ['evidence','先に確かめる控え',{repair:'写しで戻し、正しく読めるか試した記録',entrust:'預けた範囲と、何をしたか確認する当番'}]],({rule,evidence})=>[
   ['預ける前に分かったこと',rule===evidence?(rule==='repair'?'帳面を失っても読み直せる例を確かめた':'頼んだ範囲と確かめる当番が分かった'):
    'その控えだけでは、この約束をどう守るか分からない'],
 ],[{rule:'repair',evidence:'repair'},{rule:'entrust',evidence:'repair'},{rule:'entrust',evidence:'entrust'}]);

const end=measurement('荷は届きました。預かった控えには、まだ引き継ぐものと、もう置く必要のないものがあります。保管所の棚を見て、仕事を続けられる備えと期限の両方を決めよう。',
 [['plan','保管の決まり',{ever:'頼まれた仕事が終わっても帳面を置く',empty:'写しを作らず片付ける',
  clean:'必要な間は別の棚の写しを試し、期限が来たら役目を終えた控えを片付ける'}]],({plan})=>[
   ['必要な間に棚からなくした時',plan==='empty'?'読み直しに使える控えがない':'必要な控えに戻れるか確かめる'],
   ['役目を終えた控え',plan==='ever'?'次の仕事がなくても残っている':'今の仕事に不要な控えは残さない'],
 ],[{plan:'ever'},{plan:'empty'},{plan:'clean'}]);

export const valleyRecordRoad={
 'valley-record-protection':changingConditions([phases,opened,agreements,end]),
};

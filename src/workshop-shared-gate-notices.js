import {changingConditions,measurement} from './workshop-measurements.js';

const editions=[
  {number:10,words:'東門は開いている'},
  {number:11,words:'東門は掃除中'},
];
const draft='東門は閉鎖';
const noticeCopies=measurement('東門の担当が閉鎖の下書きを作っているあいだに、西門の担当から別の知らせが出ました。どちらの控えがどこに残っているか確かめよう。',
  [['time','どこまで進めるか',{first:'朝は同じ知らせを持っている',local:'東門の担当が通信のない所で書く',remote:'西門の担当が新しい知らせを出す'}],
   ['desk','どの窓口から読むか',{east:'東門の控え',west:'町全体が読む掲示'}]],({time,desk})=>{
    const own=desk==='east'&&time!=='first';
    const release=desk==='west'&&time==='remote'?editions[1]:editions[0];
    return [['手元の下書き',own?draft:'まだない'],['読めた共通の版',release.number+'版、'+release.words]];
  },[{time:'first',desk:'east'},{time:'local',desk:'east'},{time:'remote',desk:'east'},{time:'remote',desk:'west'}]);
const reconcile=measurement('東門から便が届くようになりました。東門の担当は朝の知らせを元にしましたが、すでに昼の知らせも出ています。何を比べて出すか調べよう。',
  [['steps','二通を受け取ってすること',{paste:'東門の下書きですぐ上書きする',read:'東門の下書きと昼の知らせを両方読む',confirm:'両方を比較し、担当が今の状況と時刻を確かめる'}]],({steps})=>{
    const details=steps==='paste'?'掃除中の知らせが掲示から消えた':
      steps==='read'?'下書きは10版が元。共有の11版は「掃除中」':'東門が閉まったことを確かめ、夕の鐘と担当名を残して12版を出した';
    return [['町に出す知らせ',details]];
  },[{steps:'paste'},{steps:'read'},{steps:'confirm'}]);

const voices={
  visitor:{need:'来る前に閉鎖を知りたい',slot:'朝に読める掲示を出す'},
  keeper:{need:'一度の書き直しをほかの札にも届けたい',slot:'元の帳面を一緒に見られる'},
  neighbor:{need:'予定と急な変更を見分けたい',slot:'予定と急な変更の札を分ける'},
};
const bringPeople=measurement('門の知らせを作る会に旅人と門番が来ました。完成した札の好みを聞く場合と、どこで困るか一緒に決める場合を比べます。',
  [['stage','話し合いを始める時点',{last:'札を作り終えたあと',first:'何を直すか相談する最初',listen:'案を決めてから困りごとを聞く'}],
   ['record','出した案を残す帳面',{spoken:'話したことだけ',keep:'どの人の提案と確認で、どこを直したか'}]],({stage,record})=>{
    return [['参加した人ができること',stage==='last'?'札の好みを伝える':stage==='first'?'困りごとと、試したい案を一緒に決める':'困る所を伝えるが、案は既に決まっている'],
      ['次の係が分かること',record==='keep'?'提案と直す箇所を結びつけて読める':'どの案を選んだかは分からない']];
  },[{stage:'last',record:'spoken'},{stage:'listen',record:'spoken'},{stage:'first',record:'spoken'},{stage:'first',record:'keep'}]);
const readVoices=measurement('困ったところを確かめると、遠くから来る人と、閉鎖の日に札を直す人では、欲しい知らせが違いました。一人ずつの話を次に作る札に結びつけよう。',
  [['who','案を伝えに来た人',{visitor:'朝早く遠くから来る旅人',keeper:'町で札を直す係',neighbor:'日頃から門を通る人'}]],({who})=>{
    return [['その人が話したこと',voices[who].need],['案内に入れた案',voices[who].slot]];
  },Object.keys(voices).map(who=>({who})));

const observations={name:'最初に門の名前が分からない',floor:'分かれ道に着いた時、閉鎖の札が見えない',time:'前の日の知らせと今日の変更が紛らわしい'};
const needs=measurement('祭りの入口で迷った旅人に、困った場所を聞きます。まずいくつかの話を聞き、その中で次に確かめたい所を選ぼう。',
  [['stage','係がしていること',{collect:'何人かに話を聞く',choose:'繰り返し出た困りごとを選ぶ'}],
   ['focus','調べるきっかけ',observations]],({stage,focus})=>{
    return [['手元に残ること',stage==='collect'?'名前、分かれ道、知らせの時刻に関する三つの話':observations[focus]],
      ['次に確かめること',stage==='collect'?'どの場所で同じ困りごとが続くか':'この困りごとに合わせた案を作る']];
  },[{stage:'collect',focus:'name'},{stage:'choose',focus:'floor'},{stage:'choose',focus:'time'}]);
const alternatives=measurement('分かれ道で閉鎖を見落とさない工夫を考えます。少し離れた二か所に違う札を置き、今日の閉鎖が分かった人を数え、どの案を残すか調べよう。',
  [['layout','試してみる場所',{entry:'町の入口だけ',turn:'分かれ道の手前',both:'入口と分かれ道の両方'}]],({layout})=>{
    const sawSign=[{entry:true,turn:true},{entry:false,turn:true},{entry:false,turn:true}];
    const found=sawSign.filter(p=>layout==='both'?p.entry||p.turn:p[layout]).length;
    return [['今日の閉鎖に気づいた人',found+'／'+sawSign.length],['尋ね直したいこと',found<3?'見落とした人はどこを通ったか':'急な変更にも同じ場所で気づけるか']];
  },[{layout:'entry'},{layout:'turn'},{layout:'both'}]);

export const workshopSharedGateNotices={
  'workshop-keep-a-pending-notice-distinct-from-a-synced-route-update':changingConditions([noticeCopies,reconcile]),
  'workshop-let-travelers-co-design-a-notice-and-share-decisions':changingConditions([bringPeople,readVoices]),
  'workshop-widen-and-narrow-the-design-questions-in-a-double-diamond':changingConditions([needs,alternatives]),
};

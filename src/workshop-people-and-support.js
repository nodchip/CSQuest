import {changingConditions,measurement} from './workshop-measurements.js';

const models={
  closed:{name:'壊れたら台を替える道具',buy:4,energy:2,repair:false},
  open:{name:'部品を取り替えられる道具',buy:5,energy:2,repair:true},
  heavy:{name:'使う灯りが少なく、部品を取り替えられる道具',buy:6,energy:1,repair:true},
};
const options=Object.fromEntries(Object.entries(models).map(([key,x])=>[key,x.name]));
const buyForThree=measurement('祭りで使う台を三年借りるか買うか決めます。二年目と三年目に小さな部品を替える必要があるとすると、台を何台用意することになるでしょう。',
  [['model','仕入れたい台',options],['return','使い終えた台の扱い',{trash:'まとめて引き取ってもらう',reuse:'次に使える部品を分けて戻す'}]],({model,return:handling})=>{
    const params=models[model],units=params.repair?1:3,parts=params.repair?2:0;
    return [['用意した台',units],['取り替えた部品',parts],['三年で使った灯りの量',3*params.energy],
      ['台と部品の支払い',units*params.buy+parts],['使い終えた台',handling==='reuse'?'使える部品の行き先を控えに残す':'まとめて渡した先だけ分かる']];
  },[{model:'closed',return:'trash'},{model:'open',return:'trash'},{model:'heavy',return:'trash'},{model:'heavy',return:'reuse'}]);
const workingRecords=measurement('台を作った場所から点検の札が届きました。働く人が自分で話せる相談先と、見つかった困りごとが直ったか確かめる控えも探そう。',
  [['record','工房と仕入れの係が用意したもの',{paper:'点検の札だけ',talk:'点検した時期、働く人が使える相談の窓口',checks:'点検の範囲、相談、対処とあとから見直した記録'}]],({record})=>{
    const results={paper:'どこでいつ誰を点検したかが残っていない',talk:'誰が何を調べたか、相談する先が分かる',checks:'対処を確かめ、必要なら改めて相談を受ける'};
    return [['係に分かったこと',results[record]],['働く人に確かめられること',record==='paper'?'話を聞く場所がまだない':'旅券を自分で持てるか、仕事を離れるときに困らないか']];
  },[{record:'paper'},{record:'talk'},{record:'checks'}]);

const applicants=[
  {sees:true,options:['read','show'],needsAllowance:false},
  {sees:false,options:['show'],needsAllowance:true},
  {sees:false,options:['read','show'],needsAllowance:true},
  {sees:true,options:['show'],needsAllowance:false},
];
const invite=measurement('工房では見習いを募集します。知らせを貼る場所、見本を提出する方法、手当の案内を替えて、誰まで申し込めるか数えよう。',
  [['reach','募集の知らせを貼る場所',{one:'今いる職人だけの控え',all:'どの村からでも読める掲示'}],
   ['method','見本の出し方',{write:'帳面で出す',both:'帳面か、同じ基準で実物を見せる'}],
   ['allow','手当',{none:'書いていない',paid:'手当と働く時間を前もって知らせる'}]],({reach,method,allow})=>{
    const notified=applicants.filter(person=>reach==='all'||person.sees);
    const handed=notified.filter(person=>method==='both'||person.options.includes('read'));
    const ready=handed.filter(person=>allow==='paid'||!person.needsAllowance);
    return [['募集を知った人',notified.length],['見本を出せる人',handed.length],['手当の条件も合って参加できる人',ready.length]];
  },[{reach:'one',method:'write',allow:'none'},{reach:'all',method:'write',allow:'none'},
    {reach:'all',method:'both',allow:'none'},{reach:'all',method:'both',allow:'paid'}]);
const later=measurement('見習いが始まったあと、一人ずつの名前を出さず、どこで参加できなくなったかを係が確かめます。どの段階で声を聞くか選ぼう。',
  [['time','調べる段階',{entry:'募集と選考',working:'見習いをしている間',after:'見習いを終えたあと'}]],({time})=>{
    return [['確かめること',time==='entry'?'どこで知らせを読めず、見本を出せなかったか':time==='working'?'担当の助けと学ぶ時間があったか':'次の仕事や練習に進む道があったか']];
  },[{time:'entry'},{time:'working'},{time:'after'}]);

const firstConsent=measurement('腕を動かすのを助ける台を、練習用の人形で見せます。使う前に、係は何を説明し、本人がどこまで選べるでしょう。',
  [['information','本人に伝えること',{short:'台で腕を動かすことだけ',choices:'手伝えることと、別のやり方や途中で止める方法'}],
   ['person','説明を聞いた人の希望',{try:'台を試したい',other:'台を使わない方法を選びたい',ask:'止める方法を見たい'}]],({information,person})=>{
    const known=information==='choices';
    return [['係がいま行うこと',!known?'使う前に説明を足す':person==='try'?'希望を確かめて見本を動かす':
      person==='other'?'台を使わない方法を用意する':'動く前に、止める札と係への合図を練習する']];
  },[{information:'short',person:'try'},{information:'choices',person:'try'},{information:'choices',person:'other'},{information:'choices',person:'ask'}]);
const stopMotion=measurement('見本を動かしているときに、止めたい合図がありました。本人の手が札に届くか、係が合図を受け取るかを替えて、本人が望んだ所で止められるか試そう。',
  [['reach','本人が止める方法',{far:'手の届かない札しかない',near:'手元の札に触れられる',signal:'本人が係に合図を送れる'}]],({reach})=>{
    return [['見本の動き',reach==='far'?'本人の手では止められなかった':'動きを止めた'],
      ['次に係がすること',reach==='far'?'届く位置を本人と確かめる':'本人の希望を聞き、続けるか別の方法にするか選べるようにする']];
  },[{reach:'far'},{reach:'near'},{reach:'signal'}]);

const duty=measurement('下書きを用意する台について、頼む係と道具を作る係が集まりました。同じ間違いを見つけたとき、誰が何を調べられるでしょう。',
  [['role','帳面を調べる係',{ask:'何を書いてほしいか頼む係',makers:'台を作る係',release:'新しい知らせを出す係'}],
   ['issue','届いた知らせ',{source:'元の帳面の番が違っていた',public:'広間に誤った内容が出た'}]],({role,issue})=>{
    const verdict=role==='ask'?'使ってよい原簿と、頼んだ条件を確かめる':role==='makers'?'違う条件でも再現するかと、送った内容が残る範囲を調べる':
      issue==='public'?'該当の知らせを止め、確認のあとに出し直す':'公開する前に、原簿に沿ったか係へ確認する';
    return [['その係が行うこと',verdict]];
  },[{role:'ask',issue:'source'},{role:'makers',issue:'source'},{role:'release',issue:'source'},{role:'release',issue:'public'}]);
const correctNotice=measurement('元の帳面は朝の鐘、台の下書きは昼の鐘でした。頼む人だけで直した場合、作る人にも渡した場合、公開前に二人で確認した場合を見よう。',
  [['review','その場で調べる係',{only:'頼む人がこの便だけ直す',both:'作る係も、同じ違いが出る条件を調べる',hold:'係が確認をそろえるまで、公開しない'}]],({review})=>{
    return [['この知らせ',review==='only'?'朝の鐘に直した':review==='both'?'朝の鐘に直し、原因を元の帳面と照合':'確認できるまで留めた'],
      ['別の知らせで起きるか',review==='only'?'同じ間違いが出るかまだ分からない':'似た帳面に替えて調べる']];
  },[{review:'only'},{review:'both'},{review:'hold'}]);

const guildNotice=measurement('広間で、知らせの下書きを台が助けていると説明します。古い時刻を書いた下書きが見つかったら、初めて使う人はどう確かめられるでしょう。',
  [['post','広間の掲示',{bare:'台が知らせを書くとだけ載せる',example:'台が用意した下書きと、係が確かめた正式な知らせを分ける',route:'下書きと正式な知らせを分け、相談先も添える'}]],({post})=>{
    return [['旅人ができること',post==='bare'?'どの時刻を使うか分からない':post==='example'?'正式な掲示を探して確かめられる':'正式な掲示を確かめ、違いは係の窓口へ知らせられる']];
  },[{post:'bare'},{post:'example'},{post:'route'}]);
const receiveAnswer=measurement('旅人から、渡し舟の時刻が古いという便が来ました。係が同じ広間だけを直す場合と、読み方の違う知らせも直す場合で、誰まで届くか試そう。',
  [['correction','直したあとにすること',{once:'広間の今の札だけ直す',version:'新しい日付を付けて、係が便に返事をする',readable:'日付と返事をそろえ、読み聞かせの案内も直す'}],
   ['reader','知らせを受け取る人',{page:'広間で札を読む人',voice:'窓口で聞いて確かめる人'}]],({correction,reader})=>{
    const known=reader==='page'||correction==='readable';
    return [['新しい時刻を確認できたか',known?'朝の鐘と確認できた':'窓口ではまだ古い時刻が聞こえた'],
      ['係の案内',correction==='once'?'いつ直したか書かれていない':'新しい日付と返事を残した']];
  },[{correction:'once',reader:'page'},{correction:'once',reader:'voice'},{correction:'version',reader:'voice'},{correction:'readable',reader:'voice'}]);

export const workshopPeopleAndSupport={
  'workshop-compare-repairable-game-devices-and-check-worker-protection-before-purchase':changingConditions([buyForThree,workingRecords]),
  'workshop-offer-an-accessible-paid-game-placement-and-review-how-applicants-progress':changingConditions([invite,later]),
  'workshop-design-a-voluntary-rehabilitation-robot-session-with-a-reachable-stop-control':changingConditions([firstConsent,stopMotion]),
  'workshop-assign-professional-duties-to-prompt-authors-and-developers-of-a-notice-helper':changingConditions([duty,correctNotice]),
  'workshop-show-the-public-what-a-notice-assistant-can-do-and-where-to-challenge-it':changingConditions([guildNotice,receiveAnswer]),
};

import {changingConditions,measurement} from './workshop-measurements.js';

const letterCases=[
  {letter:'橋の札に「朝」とある',note:'朝の鐘に橋が開く',sort:'道の棚',region:'川辺'},
  {letter:'荷の札に「夕」とある',note:'夕の鐘に荷が着く',sort:'荷の棚',region:'川辺'},
  {letter:'通り道の札に「白鐘」とある',note:'朝の鐘に橋が開く',sort:'道の棚',region:'丘'},
];
function teachingResult(job,region,guide){
  const rows=letterCases.filter(x=>x.region===region);
  const clue=guide==='more';
  const visits=rows.map(row=>{
    if(guide==='none'||row.region==='丘'&&!clue)return job==='sort'?'保留の棚':'時刻は不明';
    return row[job];
  });
  return [['試した札',rows.map(r=>r.letter).join('、')],['返ってきたもの',visits.join('、')],
    ['注文に合った札',visits.filter((v,i)=>v===rows[i][job]).length+'／'+rows.length]];
}
const adapt=measurement('同じ台を、手紙を書き直す仕事と、札を棚に分ける仕事で使います。何を返せばよいか書いた仕事札を添える前と後を見よう。',
  [['job','頼む仕事',{note:'札を短い手紙に直す',sort:'札を棚に分ける'}],
   ['guide','添える仕事札',{none:'台に渡す作業札はない',task:'仕事のやり方を書いた札'}]],
  ({job,guide})=>teachingResult(job,'川辺',guide),[{job:'note',guide:'none'},{job:'note',guide:'task'},{job:'sort',guide:'task'},{job:'sort',guide:'none'}]);
const words=measurement('丘では朝の鐘を白鐘と呼びます。川辺のことばで使った二つの仕事に丘からの札を入れ、丘の札も教えたらどう変わるか見よう。',
  [['job','頼む仕事',{note:'札を短い手紙に直す',sort:'札を棚に分ける'}],
   ['guide','台に置く見本',{task:'川辺の札だけ',more:'川辺と丘の札'}]],
  ({job,guide})=>teachingResult(job,'丘',guide),[{job:'note',guide:'task'},{job:'sort',guide:'task'},{job:'sort',guide:'more'},{job:'note',guide:'more'}]);

const weighWork=measurement('二つの仕事が工房に来ました。別の台をもう一つ作るときと、同じ台を手入れして使うときで、支度と使える仕事がどう変わるか比べよう。',
  [['plan','台の支度',{separate:'仕事ごとに台を用意',same:'一台で両方の仕事をする',check:'一台で両方の仕事をする前に、丘の札も調べる'}]],({plan})=>{
    return [['台の数',plan==='separate'?2:1],['丘の言い方での動き',plan==='check'?'両方の仕事で試した':'台を用意しただけでは分からない']];
  },[{plan:'separate'},{plan:'same'},{plan:'check'}]);

const testedGroups=[{side:'river',kind:'cart',total:60,err:1},{side:'river',kind:'walk',total:18,err:1},
  {side:'hill',kind:'cart',total:12,err:2},{side:'hill',kind:'walk',total:10,err:4}];
const countGroups=measurement('会場の札で、案内板の矢印が違う方向を示した回数を調べます。通りかかった人をまとめて数える場合と、場所や通り方を分けた場合を比べよう。',
  [['span','どこで試したか',{all:'両方の道',river:'川辺の道',hill:'丘の道'}],
   ['kind','どの通り方か',{all:'歩きと荷車',cart:'荷車',walk:'歩き'}]],({span,kind})=>{
    const groups=testedGroups.filter(r=>(span==='all'||r.side===span)&&(kind==='all'||r.kind===kind));
    const total=groups.reduce((s,r)=>s+r.total,0),errors=groups.reduce((s,r)=>s+r.err,0);
    return [['間違った案内',errors+'／'+total],['間違った割合',(100*errors/total).toFixed(1)+'%']];
  },[{span:'all',kind:'all'},{span:'hill',kind:'all'},{span:'hill',kind:'walk'},{span:'river',kind:'walk'}]);
const ask=measurement('会場に来た人が、持っている札に合う入口を探しています。見た目で決めたときと、本人が選んだ入口を案内するとき、希望の門に着くか調べよう。',
  [['visitor','来た人',{new:'東の門を希望する人',returning:'西の門を希望する人'}],
   ['notice','入口を決める方法',{guess:'持ち物を見て係が入口を決める',ask:'どちらの入口へ行くか本人に尋ねる'}]],({visitor,notice})=>{
    const wanted=visitor==='returning'?'西の門':'東の門';
    const actual=notice==='ask'?wanted:'西の門';
    return [['希望の入口',wanted],['案内板が指した入口',actual],['案内のあと',actual===wanted?'希望の門に案内できた':'入口を間違えたので聞き直しが必要']];
  },[{visitor:'new',notice:'guess'},{visitor:'returning',notice:'guess'},{visitor:'new',notice:'ask'},{visitor:'returning',notice:'ask'}]);

const knowWhy=measurement('案内板の間違いの内訳が分かりました。係がどう門を決めたかと、来た人が希望した入口に着くかも別の方法で調べます。',
  [['check','集める材料',{counts:'場所と通り方ごとの間違いを数えた帳面',reason:'係が門を決めるときに見た札',arrival:'来た人に希望を聞き、実際に着いた門も確認'}]],({check})=>{
    return [['確かめたこと',check==='counts'?'間違いが多い通り方':check==='reason'?'門を決めた際に使った札':'本人の希望と実際に着いた門が合うか']];
  },[{check:'counts'},{check:'reason'},{check:'arrival'}]);

const access=measurement('道を案内する台には、道の様子と、旅人の相談を記した別々の帳面があります。台に使う帳面と、できた案内を読む人を替えて残る情報を調べよう。',
  [['ledger','台に渡す帳面',{everything:'道の記録と旅人の相談',routes:'道の記録だけ'}],
   ['actor','できた案内を見る人',{workers:'係だけ',public:'広間にいる誰もが見られる'}]],({ledger,actor})=>{
    const readsStory=ledger==='everything';
    return [['道の案内','作れる'],['相談の内容が控えに残るか',readsStory?'含まれる場合がある':'相談の帳面は使っていない'],
      ['案内を開ける人',actor==='public'?'広間の利用者':'係']];
  },[{ledger:'everything',actor:'workers'},{ledger:'everything',actor:'public'},{ledger:'routes',actor:'public'}]);
const intervention=measurement('橋が閉まったという便が来たとき、台は開いているという案内を掲示しようとしました。係が間に合う段取りと、あとで確かめられる記録をそろえよう。',
  [['timing','係の確認が入る時点',{late:'掲示してから知らせる',before:'掲示する前に確認する'}],
   ['response','係が使える手段',{see:'読むだけ',modify:'止めて原簿を照合し、理由を残す'}]],({timing,response})=>{
    const guard=response==='modify';
    return [['誤案内が広間に出たか',guard&&timing==='before'?'出なかった':'一度出た'],
      ['あとから辿れること',guard?'止めた理由と原簿の時刻':'係が案内を読んだことだけ']];
  },[{timing:'late',response:'see'},{timing:'late',response:'modify'},{timing:'before',response:'see'},{timing:'before',response:'modify'}]);

const reviewLog=measurement('係が案内を止めた日のことを、次の当番が調べています。広間の古い知らせ、係の記録、照合した原簿のどこが要るか確かめよう。',
  [['record','次の係が開ける帳面',{draft:'案内の控えだけ',decision:'止めた理由もある',source:'止めた理由と、照合した原簿の版もある'}]],({record})=>{
    return [['その日の案内',record==='draft'?'案内の文だけを確認した':'止めた理由を確認した'],
      ['その日に参照した原簿',record==='source'?'同じ版を開き、道が閉じた時刻を確認した':'その日の版は分からない']];
  },[{record:'draft'},{record:'decision'},{record:'source'}]);

const usage={text:{name:'届け先ごとに知らせを分ける',perThousand:.002},image:{name:'絵の下描きを作る',perThousand:2.907}};
const runTotals=measurement('知らせを分ける台と、絵の下描きを作る台で灯りを量りました。同じ回数を頼んだ場合と、回数や灯りの出どころが変わる場合を比べよう。',
  [['task','台に頼む仕事',Object.fromEntries(Object.entries(usage).map(([k,v])=>[k,v.name]))],
   ['count','頼む回数',{small:'千回',large:'一万回'}],['location','灯りを作る場所',{near:'一目盛りあたり煙0.4の場所',far:'一目盛りあたり煙0.1の場所'}]],({task,count,location})=>{
    const n=count==='large'?10:1;
    const energy=usage[task].perThousand*n;
    return [['頼まれた仕事に使う灯り',energy.toFixed(3)],['この灯りを作るときの煙の見込み',(energy*(location==='near'?.4:.1)).toFixed(4)]];
  },[{task:'text',count:'small',location:'near'},{task:'image',count:'small',location:'near'},
    {task:'image',count:'large',location:'near'},{task:'image',count:'large',location:'far'}]);
const wholeUse=measurement('灯りの帳面には、台が頼まれた仕事をしたときの量があります。台を作る場所や、台が熱くなったときの水も調べたいと言われました。何がまだ帳面にないか見よう。',
  [['scope','見積もりに入れる範囲',{work:'台が仕事をした間',train:'台を調整する間も含む',full:'台を作るところと冷やす水まで'}]],({scope})=>{
    return [['この帳面から分かる量','依頼された仕事の灯り'],['別の計測が要るもの',scope==='work'?'今回頼まれた仕事についてはなし':scope==='train'?'台を調整する間の灯り':'台を調整する灯り、材料、設備、冷やす水']];
  },[{scope:'work'},{scope:'train'},{scope:'full'}]);

const enoughLight=measurement('もらった仕事は、知らせ一万枚と絵の下描き千枚です。今日の灯りは三目盛りあります。絵の頼まれ方が変わると、灯りを追加する必要があるでしょうか。',
  [['request','下描きの注文',{small:'千枚',large:'一万枚'}]],({request})=>{
    const energy=10*usage.text.perThousand+(request==='small'?1:10)*usage.image.perThousand;
    return [['二つの仕事に使う灯り',energy.toFixed(3)],['今日の備えで足りるか',energy<=3?'足りる':'足りない']];
  },[{request:'small'},{request:'large'}]);

export const workshopSharedWorkshopReviews={
  'workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone':changingConditions([adapt,words,weighWork]),
  'workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it':changingConditions([countGroups,ask,knowWhy]),
  'workshop-audit-data-access-and-make-human-supervision-able-to-intervene':changingConditions([access,intervention,reviewLog]),
  'workshop-compare-inference-energy-emissions-and-the-rest-of-the-lifecycle':changingConditions([runTotals,enoughLight,wholeUse]),
};

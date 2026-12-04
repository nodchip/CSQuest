import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const repairStart=()=>({step:0});
const repair={
  prompt:'修理の知らせを掲示して、今使っている道具も変わったか記そう。直した道具を見本で確かめて届けたときと、工房で取り付けた後でも、前の道具が残っているか確かめてね。',
  controls:{post:'修理の知らせを掲示する',verify:'見本で修理を試す',deliver:'直した道具を工房へ届ける',apply:'工房の道具と取り替える',reset:'最初の道具に戻す'},
  start:repairStart,
  send(s,a){
    if(a==='reset')return {...repairStart(),note:'修理の知らせを出す前に戻しました。'};
    const actions=['post','verify','deliver','apply'];
    if(actions[s.step]!==a)return {...s,note:'掲示し、見本で試し、届けてから取り替えましょう。'};
    return {step:s.step+1,note:['修理の知らせを掲示しました。','直した道具を見本で試しました。','道具は届きました。まだ取り替えていません。','今使っている道具を取り替えました。'][s.step]};
  },
  read:s=>[['掲示',s.step?'読める':'まだ出していない'],['届けた道具',s.step>=3?'工房に届いた':'まだ届いていない'],['工房で動く道具',s.step>=4?'修理した道具':'まだ前のまま']],
  checks:{'掲示だけでは道具は変わらない':s=>s.step===1,'届いた時点では道具は変わらない':s=>s.step===3,'取り替えたら道具が変わった':s=>s.step===4},
};

const notices=measurement('元の設計では三番で直りました。工房は楡の二番を使います。元の設計と楡の知らせを読み、楡の二番に直しを入れた道具を使う場合で、工房の状態を比べよう。',
  [['source','確認する知らせ',{original:'元の設計の掲示',elm:'楡の貸し手の掲示'}],['tool','工房で使う道具',{old:'楡の二番、直しを取り込む前',updated:'楡の二番、直しを取り込んだ後'}]],({source,tool})=>{
    const bulletin=source==='original'?'元の設計の三番から直した':'楡の二番にも直しを取り込んだ';
    return [['掲示の内容',bulletin],['工房の道具',tool==='updated'?'楡の二番に直しが入っている':'修理前']];
  },[{source:'original',tool:'old'},{source:'elm',tool:'old'},{source:'elm',tool:'updated'}]);

const reports=measurement('公開された修理、まだ掲示にない疑い、直した後に使えなくなった仕事があります。それぞれ、どの係なら調べたことを次の作業につなげられるか試そう。',
  [['case','渡す知らせ',{known:'すでに掲示された修理',new:'まだ掲示にない疑い',regression:'修理後にできなくなった仕事'}],
    ['route','届け先',{keeper:'工房の当番',maker:'道具の作り手',test:'試験係'}]],({case:issue,route})=>{
    const outcomes={known:['keeper','公開済みの直しを工房の当番に届けた'],new:['maker','新しい疑いを道具の作り手に伝えた'],
      regression:['test','修理後にできなくなった仕事を試験係に伝えた']};
    const [recipient,reply]=outcomes[issue];
    return [['渡した知らせ',route===recipient?reply:'この係では続きの仕事を引き受けられない']];
  },[{case:'known',route:'keeper'},{case:'new',route:'maker'},{case:'regression',route:'test'}]);

const fittings=measurement('ほつれを防ぐ修理を試した後で、いつもの厚い布を一枚裁ちます。元の設計どおりの直しと、工房の台に合わせた直しで、二つの結果を確かめよう。',
  [['candidate','試す直し',{original:'掲示のとおりに直した道具',adapted:'工房の台に合わせて直した道具'}]],({candidate})=>{
    const thickness=2;
    const bladeClearance=candidate==='adapted'?2:1;
    return [['修理は効いた','はい'],['いつもの布を裁てる',thickness<=bladeClearance?'はい':'いいえ']];
  },[{candidate:'original'},{candidate:'adapted'}]);

const publicConditions=changingConditions([notices,reports,fittings]);
const publicEvents=playEvents([repair]);
const publicType=i=>i===0?publicEvents:publicConditions;
const publicIndex=i=>Math.max(0,i-1);

const archiveStart=()=>({found:[]});
const archive={
  prompt:'書庫の記録に、仲間と土台を作る知らせ、公開された最初の土台、配り方を変える告知があります。仲間を集める知らせを先に置き、そのあとに続く記録を順に並べよう。',
  controls:{start:'共同で作る知らせを置く',draft:'最初の土台の記録を置く',terms:'配り方の変更を置く',reset:'記録を棚に戻す'},
  start:archiveStart,
  send(s,a){
    if(a==='reset')return {...archiveStart(),note:'記録を棚に戻しました。'};
    const order=['start','draft','terms'];
    if(order[s.found.length]!==a)return {...s,note:'仲間を集める知らせ、最初の土台、配り方の変更の順です。'};
    const records={start:'共同で作る知らせ',draft:'最初の土台',terms:'配り方の変更'};
    return {found:[...s.found,records[a]],note:'次の記録を並べました。'};
  },
  read:s=>[['並べた記録',s.found.join('、')||'まだ置いていない']],
  checks:{'共同で作る知らせを並べた':s=>s.found.length===1,'初めの土台と配り方を確かめた':s=>s.found.length===3},
};

const releases=measurement('柳と杉の貸し手は、同じ図面から道具を作っています。どんな道具が付いているか、直しが届いたか、それぞれの知らせを開こう。',
  [['supplier','道具を借りた先',{willow:'柳の貸し手',cedar:'杉の貸し手'}]],({supplier})=>{
    const supplies={willow:['布を裁つ道具','取り込み済み'],cedar:['糸をよる道具','試験中']};
    const [tool,repair]=supplies[supplier];
    return [['借りた道具',tool],['修理の知らせ',repair]];
  },[{supplier:'willow'},{supplier:'cedar'}]);

const maintenance={
  prompt:'建物の土台を手入れして、東と西の部屋の道具はそのままか記そう。次に東の部屋だけ手入れし、西の道具がどうなったか確かめてね。',
  controls:{host:'建物の土台を手入れする',east:'東の部屋の道具を手入れする',west:'西の部屋の道具を手入れする',reset:'手入れの前に戻す'},
  start:()=>({host:false,east:false,west:false}),
  send(s,a){
    if(a==='reset')return {...maintenance.start(),note:'手入れの前に戻しました。'};
    return {...s,[a]:true,note:'選んだ場所だけを手入れしました。'};
  },
  read:s=>[['建物の土台',s.host?'新しくなった':'前のまま'],['東の部屋',s.east?'新しくなった':'前のまま'],['西の部屋',s.west?'新しくなった':'前のまま']],
  checks:{'土台だけを手入れした':s=>s.host&&!s.east&&!s.west,'東だけを手入れし、西はそのまま':s=>s.host&&s.east&&!s.west},
};

const inspection=measurement('土台は手入れ済みです。手入れした部屋の道具も見て、どこに直しが残っているか確かめよう。',
  [['scope','土台のほかに手入れした場所',{none:'まだどちらも手入れしていない',east:'東の部屋',all:'東と西の部屋'}]],({scope})=>{
    const rooms=[['東の部屋',scope!=='none'],['西の部屋',scope==='all']];
    const pending=rooms.filter(([,fixed])=>!fixed).map(([name])=>name);
    return [['手入れが残る場所',pending.join('、')||'なし'],['試せる仕事',rooms.filter(([,fixed])=>fixed).map(([name])=>name+'の道具').join('、')||'まだない']];
  },['none','east','all'].map(scope=>({scope})));

const hostConditions=changingConditions([releases,inspection]);
const hostEvents=playEvents([archive,maintenance]);
const hostType=i=>i%2===0?hostEvents:hostConditions;
const hostIndex=i=>Math.floor(i/2);

const payment=measurement('誰でも修理の図面を受け取れます。工房まで来る手入れ係を頼んだ場合と、頼まない場合で、銀貨と頼める仕事を比べよう。',
  [['plan','約束',{free:'掲示の図面を受け取る',paid:'図面を受け取り、係も頼む'}]],({plan})=>{
    const paid=plan==='paid';
    return [['必要な銀貨',paid?'3枚':'0枚'],['工房での修理',paid?'係に頼める':'係に頼めない'],['修理の図面','どちらでも受け取れる']];
  },[{plan:'free'},{plan:'paid'}]);
const responseTimes=measurement('係の返事は2刻で届きます。それから見本を試し、道具を取り付けます。見本で試す時間を増やすと、どこが変わるか測ろう。',
  [['test','見本を試す時間',{short:'4刻',long:'7刻'}]],({test})=>{
    const response=2,work=test==='short'?4:7,mount=1;
    return [['返事まで',response+'刻'],['直しを使えるまで',response+work+mount+'刻']];
  },[{test:'short'},{test:'long'}]);
const crew=measurement('修理の知らせが届きました。知らせを読む人、見本で試す人、工房で取り付ける人を用意すると、どこまで確かめられるか試そう。',
  [['plan','用意する係',{read:'知らせを読む人だけ',review:'見本で試す人も用意',apply:'取り付ける人まで用意'}]],({plan})=>{
    const outcome={read:'知らせを受け取ったが、試す人がいない',review:'直しを見本で試せた',apply:'工房の道具で仕事まで試せた'};
    return [['結果',outcome[plan]]];
  },['read','review','apply'].map(plan=>({plan})));
const contract=measurement('古い針台を夜にも使います。銀貨は5枚あります。手入れの約束を替え、夜に古い針台を見てもらえる条件を探そう。',
  [['plan','手入れの約束',{day:'昼だけ相談できる',night:'夜も相談できるが新しい道具だけ',old:'夜も古い針台の相談を受ける'}]],({plan})=>{
    const {fee,night,old}={day:{fee:2,night:false,old:true},night:{fee:4,night:true,old:false},old:{fee:5,night:true,old:true}}[plan];
    const missing=[!night?'夜の受付がない':null,!old?'古い道具が対象外':null,fee>5?'銀貨が足りない':null].filter(Boolean);
    return [['必要な銀貨',fee+'枚'],['足りない条件',missing.join('、')||'なし']];
  },['day','night','old'].map(plan=>({plan})));

const endOfSupport=measurement('古い針台の貸し手は、雨の季節の十四日まで修理の知らせを届けます。日を進めて、道具と知らせがどうなるか確かめよう。',
  [['date','いつ試すか',{before:'雨の季節の十三日',after:'雨の季節の十五日'}]],({date})=>{
    const day=date==='before'?13:15;
    return [['道具の仕事','動く'],['貸し手の修理の知らせ',day<=14?'届く':'届かない']];
  },[{date:'before'},{date:'after'}]);

const dependencies=measurement('次の工房に来ました。受付を開く、針台を動かす、台帳を読む、伝言を送り返す仕事を一つずつ試してね。',
  [['check','試す仕事',{office:'受付を開く',tool:'古い針を台に取り付ける',ledger:'台帳を読む',road:'伝言を送り返す'}]],({check})=>{
    const result={office:'受付を始められた',tool:'針を動かす台が合わない',ledger:'古い台帳の印を読めない',road:'前の工房にしか伝言が届かない'};
    return [['試した仕事',result[check]]];
  },['office','tool','ledger','road'].map(check=>({check})));

const startMove=()=>({copy:null,arrived:false,adapted:false,checked:false,mismatch:false,moved:false});
const move={
  prompt:'台帳の写しを取り、次の工房へ運んで開こう。古い印が読めない場合はその結果を記します。印の読み方をそろえてもう一度開き、同じ数が読めてから受付を移そう。',
  controls:{save:'台帳の写しを取る',bring:'写しを次の工房へ運ぶ',read:'次の工房で台帳の写しを読む',adapt:'古い印の読み方をそろえる',switch:'次の工房へ受付を移す',reset:'移す前に戻す'},
  start:startMove,
  send(s,a){
    if(a==='reset')return {...startMove(),note:'台帳を移す前に戻しました。'};
    if(a==='save')return {...s,copy:6,note:'六つと書いた台帳の写しを取りました。'};
    if(a==='bring'&&s.copy!==null)return {...s,arrived:true,note:'写しを次の工房へ運びました。'};
    if(a==='read'&&s.arrived)return {...s,mismatch:!s.adapted,checked:s.adapted,note:s.adapted?'写しの六つを読みました。':'古い印を読めませんでした。'};
    if(a==='adapt'&&s.mismatch)return {...s,adapted:true,note:'古い印を読めるよう、道具の目盛りを合わせました。'};
    if(a==='switch'&&s.checked)return {...s,moved:true,note:'同じ数を確かめ、次の工房へ受付を移しました。'};
    return {...s,note:'写しを取り、次の工房で同じ数を読んでから受付を移しましょう。'};
  },
  read:s=>[['台帳の照合',s.checked?'同じ数を読めた':s.mismatch?'古い印を読めない':'まだ読んでいない'],
    ['受付の場所',s.moved?'次の工房':'前の工房'],['前の工房の台帳','残っている']],
  checks:{'古い印を読めない時点では移せない':s=>s.mismatch&&!s.moved,'正しい控えを読んで受付を移した':s=>s.checked&&s.moved},
};

const information=measurement('新しい工房の台帳を開きます。知らせを送らない、故障の記録を送る、台帳の控えを送る場合で、誰に何が届くか見よう。',
  [['sharing','知らせるもの',{none:'送らず手元に置く',checks:'道具の故障の知らせ',copy:'台帳の控え'}]],({sharing})=>{
    const outlets={none:['だれにも送らない','工房の机だけに置く'],checks:['道具の当番','調子の悪い道具の確認に使う'],
      copy:['離れた蔵の担当','台帳が読めなくなったときの控えにする']};
    const [to,purpose]=outlets[sharing];
    return [['送り先',to],['使い道',purpose]];
  },['none','checks','copy'].map(sharing=>({sharing})));
const moveConditions=changingConditions([endOfSupport,dependencies,information]);
const moveEvents=playEvents([move]);
const moveType=i=>i===2?moveEvents:moveConditions;
const moveIndex=i=>[0,1,0,2][i];

export const workshopRepairNotices={
  'workshop-check-the-public-repair-notice':{
    prompts:[repair.prompt,notices.prompt,reports.prompt,fittings.prompt],
    start:i=>publicType(i).start(publicIndex(i)),
    controls:i=>publicType(i).controls(publicIndex(i)),
    apply:(s,a,i)=>publicType(i).apply(s,a,publicIndex(i)),
    view:(s,i)=>publicType(i).view(s,publicIndex(i)),
    complete:(i,s)=>publicType(i).complete(publicIndex(i),s),
    pending:(i,s)=>publicType(i).pending(publicIndex(i),s),
  },
  'workshop-maintain-the-host-and-each-guest':{
    prompts:[archive.prompt,releases.prompt,maintenance.prompt,inspection.prompt],
    start:i=>hostType(i).start(hostIndex(i)),
    controls:i=>hostType(i).controls(hostIndex(i)),
    apply:(s,a,i)=>hostType(i).apply(s,a,hostIndex(i)),
    view:(s,i)=>hostType(i).view(s,hostIndex(i)),
    complete:(i,s)=>hostType(i).complete(hostIndex(i),s),
    pending:(i,s)=>hostType(i).pending(hostIndex(i),s),
  },
  'workshop-decide-what-maintenance-to-pay-for':changingConditions([payment,responseTimes,crew,contract]),
  'workshop-move-before-the-old-support-ends':{
    prompts:[endOfSupport.prompt,dependencies.prompt,move.prompt,information.prompt],
    start:i=>moveType(i).start(moveIndex(i)),
    controls:i=>moveType(i).controls(moveIndex(i)),
    apply:(s,a,i)=>moveType(i).apply(s,a,moveIndex(i)),
    view:(s,i)=>moveType(i).view(s,moveIndex(i)),
    complete:(i,s)=>moveType(i).complete(moveIndex(i),s),
    pending:(i,s)=>moveType(i).pending(moveIndex(i),s),
  },
};

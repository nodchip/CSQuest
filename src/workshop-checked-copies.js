import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const scope=measurement('台帳には封をしました。原本と、封をせずに作った持ち出し用の写しを、運ぶ係と読む許しがある係で見比べよう。',
  [['place','調べるもの',{original:'封のある原本',copy:'封をせず作った写し'}],['look','見に来る人',{carry:'運ぶ係',staff:'鍵と読む許しを持つ係'}]],
  ({place,look})=>[['見えること',place==='copy'||look==='staff'?'荷が四つ':'大きさだけ']],
  [{place:'original',look:'carry'},{place:'original',look:'staff'},{place:'copy',look:'carry'}]);

const seal=measurement('離れた蔵の写しを開きます。封をそのままにして正しい鍵で開く場合、届くまでに封が変わった場合、鍵を取り違えた場合を試そう。',
  [['seal','届いた写し',{intact:'封は変わっていない',changed:'封に変化がある'}],['key','使う鍵',{right:'この写しに合う鍵',other:'別の台帳の鍵'}]],({seal,key})=>{
    const accepted=seal==='intact'&&key==='right';
    const reply=accepted?'封と鍵が合った':'封を確かめられず開けない';
    return [['返事',reply],['開いた控え',accepted?'荷が四つ':'なし']];
  },[{seal:'intact',key:'right'},{seal:'changed',key:'right'},{seal:'intact',key:'other'}]);

const layers=measurement('台帳をしまう蔵、棚にある特定の台帳、離れた蔵に届ける写し。それぞれどこまで封が付くか、置き場所を替えて見よう。',
  [['layer','封をする場所',{store:'蔵の一角',records:'選んだ台帳と名札',export:'持ち出す写し'}]],({layer})=>{
    const places={store:'蔵の一角',records:'選んだ台帳と名札',export:'持ち出す写し'};
    return [['封が付く場所',places[layer]],['離れた蔵に置く写し',layer==='export'?'封が付いている':'別に封を付ける必要がある']];
  },['store','records','export'].map(layer=>({layer})));

const keys=measurement('普段の鍵をなくしたとします。預けてある鍵で控えを開き、今の係と、係の仕事を終えた人に使えるか試そう。',
  [['who','開きに来る人',{staff:'今の係',former:'係の仕事を終えた人'}],['key','探す鍵',{missing:'なくした普段の鍵',spare:'預けてある鍵'}]],({who,key})=>{
    const allowed=who==='staff'&&key==='spare';
    return [['戻せた記録',allowed?'荷が四つ':'開けない'],['理由',who==='former'?'今の係にだけ鍵を渡す':allowed?'預けた鍵を受け取った':'普段の鍵が見つからない']];
  },[{who:'staff',key:'missing'},{who:'staff',key:'spare'},{who:'former',key:'spare'}]);
const protection=changingConditions([scope,seal,layers,keys]);

const faults=measurement('蔵の片方が開かない、台帳の値が途中で変わった、間違った値を書いてしまった。三つの場合を試し、戻せる備えと、調べるだけの備えを見分けよう。',
  [['fault','困りごと',{device:'蔵の片方が開かない',change:'台帳の値が途中で変わった',mistake:'間違った値を書いた'}],
    ['method','使う備え',{mirror:'今の台帳をもう一つの蔵に写した',check:'正常なときの照合の印を残した',older:'前の版を別の蔵に残した'}]],({fault,method})=>{
    const outcomes={
      device:{mirror:'もう片方の写しを開けた',check:'印はあるが台帳を読めない',older:'前の版の台帳を開けた'},
      change:{mirror:'もう片方も調べ、正常か確かめよう',check:'印が合わない。正しい写しが必要',older:'前の版の台帳を開けた'},
      mistake:{mirror:'間違いも写しに移っていた',check:'印が違っても前の値は戻せない',older:'前の版の台帳を開けた'},
    };
    return [['返事',outcomes[fault][method]]];
  },[{fault:'device',method:'mirror'},{fault:'change',method:'check'},{fault:'mistake',method:'mirror'},{fault:'mistake',method:'older'}]);

const intact='銅4、墨2';
const startCheck=()=>({working:'銅8、墨2',restored:null,result:null});
const checked={
  prompt:'工房の台帳の値が変わりました。正常だったときの印と照合して記そう。それから別の蔵の控えを空いている机に戻し、内容と印を確かめてね。',
  controls:{compare:'工房の台帳の印を照合する',restore:'控えを空いている机へ戻す',verify:'戻した台帳を照合する',reset:'台帳を戻す前に戻る'},
  start:startCheck,
  send(s,a){
    if(a==='reset')return {...startCheck(),note:'台帳を戻す前の状態にしました。'};
    if(a==='restore')return {...s,restored:intact,result:null,note:'別の蔵の控えを空いている机へ移しました。'};
    const record=a==='compare'?s.working:s.restored;
    const result=record===null?'先に控えを戻す':record===intact?'合った':'合わない';
    return {...s,result,note:'印の照合の結果は「'+result+'」です。'};
  },
  read:s=>[['工房の台帳',s.working],['戻した本文',s.restored??'まだ戻していない'],['印の照合',s.result??'まだ照合していない']],
  checks:{'工房の台帳の印が合わない':s=>s.result==='合わない','戻した控えの印が合った':s=>s.restored===intact&&s.result==='合った'},
};

const times=measurement('11時20分に窓口が止まりました。写しを取った時刻を変えると、戻せない更新は何分あるでしょう。次に復旧を手伝う係を呼び、窓口が止まっている時間も変えてみよう。',
  [['copy','写しを取った時刻',{early:'10時',late:'11時'}],['crew','手伝う係',{usual:'今いる係で戻す',early:'応援を呼んで戻す'}]],({copy,crew})=>{
    const incident=11*60+20;
    const backup=copy==='late'?11*60:10*60;
    return [['戻せない更新の範囲',incident-backup+'分'],['仕事を止めた時間',crew==='early'?'15分':'35分']];
  },[{copy:'early',crew:'usual'},{copy:'late',crew:'usual'},{copy:'late',crew:'early'}]);

const startWindow=()=>({failed:false,copied:false,checked:false,last:null});
const window={
  prompt:'工房の蔵が使えなくなった場合を試します。同じ蔵の控えを探して記し、別の蔵から台帳を戻してね。数を照合できたら窓口を開きましょう。',
  controls:{fail:'工房の蔵を使えない状態にする',near:'同じ蔵の控えを探す',far:'別の蔵の控えを机へ戻す',verify:'銅と墨の数を照合する',reopen:'注文を受ける窓口を開く',reset:'蔵を調べる前に戻す'},
  start:startWindow,
  send(s,a){
    if(a==='reset')return {...startWindow(),note:'蔵を調べる前に戻しました。'};
    let next=s;
    let last;
    if(a==='fail'){
      next={...s,failed:true};
      last='工房の蔵が使えなくなった';
    }else if(a==='near')last=s.failed?'同じ蔵の控えは使えない':'同じ蔵の控えが見つかった';
    else if(a==='far'){
      next={...s,copied:true,checked:false};
      last='別の蔵の控えを戻した';
    }else if(a==='verify'){
      next={...s,checked:s.copied};
      last=s.copied?intact+'と確認した':'先に控えを机に戻そう';
    }else last=s.checked?'注文を受けられるようになった':'台帳の数を先に照合しよう';
    return {...next,last,note:last+'。'};
  },
  read:s=>[['工房の蔵',s.failed?'使えない':'使える'],['別の蔵の控え',s.copied?intact:'まだ戻していない'],['返事',s.last??'まだ試していない']],
  checks:{'工房の蔵の控えを開けなかった':s=>s.last==='同じ蔵の控えは使えない',
    '別の蔵の控えを使い窓口を開いた':s=>s.failed&&s.checked&&s.last==='注文を受けられるようになった'},
};
const recoveryConditions=changingConditions([faults,times]);
const recoveryEvents=playEvents([checked,window]);
const recoveryType=i=>i%2===0?recoveryConditions:recoveryEvents;
const recoveryIndex=i=>Math.floor(i/2);

export const workshopCheckedCopies={
  'workshop-keep-the-spare-ledger-encrypted':protection,
  'workshop-restore-the-archive-from-a-checked-copy':{
    prompts:[faults.prompt,checked.prompt,times.prompt,window.prompt],
    start:i=>recoveryType(i).start(recoveryIndex(i)),
    controls:i=>recoveryType(i).controls(recoveryIndex(i)),
    apply:(s,a,i)=>recoveryType(i).apply(s,a,recoveryIndex(i)),
    view:(s,i)=>recoveryType(i).view(s,recoveryIndex(i)),
    complete:(i,s)=>recoveryType(i).complete(recoveryIndex(i),s),
    pending:(i,s)=>recoveryType(i).pending(recoveryIndex(i),s),
  },
};

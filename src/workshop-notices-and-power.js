import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const messageNotes={
  bridge:{name:'橋の知らせ',facts:[['通れる時刻','朝の鐘','昼の鐘'],['渡り方','一台ずつ','一台ずつ']]},
  cart:{name:'荷車の知らせ',facts:[['集合する所','東の門','東の門'],['荷を置く日','明日','未記載']]},
};
const fresh=measurement('書記から知らせの下書きが届きました。村の原簿を開く前と後で、どこまで読めるか確かめよう。',
  [['note','読みたい下書き',{bridge:messageNotes.bridge.name,cart:messageNotes.cart.name}],
   ['check','そばに置く帳面',{draft:'下書きだけ',ledger:'村の原簿も開く'}]],({note,check})=>{
    const facts=messageNotes[note].facts;
    return [...facts.map(([key,trueText,draft])=>[key+'（下書き）',draft]),
      ['照合の結果',check==='draft'?'原簿を開くまで分からない':facts.filter(([,a,b])=>a!==b).map(([key,a,b])=>key+'は「'+a+'」。下書きは'+b).join('、')]];
  },[{note:'bridge',check:'draft'},{note:'bridge',check:'ledger'},{note:'cart',check:'ledger'}]);
const distribute=measurement('お祭りの案内と、荷車を出すための案内では、伝える内容が違います。下書きと原簿に合わせた知らせをそれぞれ届け、支度が合うか確かめよう。',
  [['purpose','知らせの用途',{invite:'祭りの飾りを相談',trip:'荷車を出す時間を伝える'}],
   ['send','届ける知らせ',{draft:'時刻は昼、橋の飾りの案あり',proof:'原簿で照合した朝の時刻、橋の飾りの案あり'}]],({purpose,send})=>{
    const accurate=send==='proof';
    return [['案内の用途',purpose==='invite'?'飾りの相談':'渡る時間の連絡'],
      ['案内を受け取った人',purpose==='invite'?'飾りの案について話せた':accurate?'朝の鐘で出て橋を渡れた':'昼に着いたときには通れなかった']];
  },[{purpose:'invite',send:'draft'},{purpose:'trip',send:'draft'},{purpose:'trip',send:'proof'}]);

const imageSigns=measurement('挿絵も届きました。矢印の向きが違うと、道を尋ねる人がどちらへ向かうでしょう。絵を替えて、その結果を見よう。',
  [['card','門の絵',{decoration:'赤い門を正面から描いた絵',draft:'西向きの矢印が添えられた下絵',proof:'原簿と照合して東向きに直した案内'}]],({card})=>{
    return [['矢印',card==='decoration'?'描かれていない':card==='draft'?'西':'東'],
      ['案内を見た旅人',card==='decoration'?'門の目印が分かった':card==='draft'?'西へ出て橋に着かなかった':'東から橋に着いた']];
  },[{card:'decoration'},{card:'draft'},{card:'proof'}],({card})=>workshopCanvasPicture('赤い門と道案内。絵のどちらを指すかを比べる',ctx=>{
    const {width:w,height:h}=ctx.canvas;
    ctx.fillStyle='#e5d3a4';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#903b32';ctx.fillRect(w*.40,h*.35,w*.05,h*.55);ctx.fillRect(w*.55,h*.35,w*.05,h*.55);ctx.fillRect(w*.35,h*.30,w*.3,h*.09);
    if(card==='decoration')return;
    const x=card==='draft'?.26:.74, side=card==='draft'?-1:1;
    ctx.fillStyle='#231d27';ctx.beginPath();ctx.moveTo(w*x,h*.46);
    ctx.lineTo(w*(x-side*.10),h*.32);ctx.lineTo(w*(x-side*.10),h*.6);ctx.closePath();ctx.fill();
  }));

const registryFields={route:'道の名と曲がり角',house:'届け先の人の名前',visit:'家を訪ねたときの詳しい事情'};
const minimize=measurement('荷を運ぶための道案内を写します。帳面にはほかの知らせも入っています。どの頁があれば、道を案内できるでしょう。',
  [['fields','写しに入れる頁',{all:'道、名前、訪ねた事情',path:'道と曲がり角だけ',houses:'名前と訪ねた事情'}]],({fields})=>{
    const pages=fields==='all'?Object.keys(registryFields):fields==='path'?['route']:['house','visit'];
    return [['使う頁',pages.map(k=>registryFields[k]).join('、')],['荷車を道案内できるか',pages.includes('route')?'曲がる場所が分かる':'曲がる場所が分からない'],
      ['この仕事には要らない頁',pages.filter(k=>k!=='route').length]];
  },[{fields:'all'},{fields:'path'},{fields:'houses'}]);
const keepSeparate=measurement('案内の写しは広間に置きます。担当だけが見る原簿や、そこから先に作った控えもあります。原簿を片づけたあと、どれを見直す必要があるか調べよう。',
  [['source','管理する帳面',{original:'担当だけが開く原簿',derived:'先に作った案内の控え',both:'原簿と案内の控え'}],
   ['policy','今回の扱い',{move:'原簿を閉じ、案内の控えはそのまま',replace:'原簿を閉じ、使う頁だけで案内の控えを作り直す'}]],({source,policy})=>{
    const fields=source==='original'?'保管庫を担当だけが開ける':policy==='move'?'以前の控えに余分な頁が残る':'広間には道案内の頁だけが残る';
    return [['確かめるもの',source==='both'?'保管庫と広間の別々の帳面':source==='original'?'保管庫':'広間'],['残る情報',fields]];
  },[{source:'original',policy:'move'},{source:'derived',policy:'move'},{source:'both',policy:'replace'}]);

const publishCopy=measurement('できた道案内を広間に出す前です。係は、先に使った帳面と、広間に置く写しを別々に見ます。名前が見つかったとき、どこまで戻って直すでしょう。',
  [['copy','広間に出す控え',{old:'名前の欄もあった古い控え',new:'道の頁だけで作った新しい控え'}],
   ['review','出す前の点検',{skip:'今すぐ広間に出す',verify:'相談の内容が載る欄を係が確認する'}]],({copy,review})=>{
    const containsName=copy==='old';
    const stop=containsName&&review==='verify';
    return [['広間に控えが出たか',stop?'係が止めた':'広間に出た'],['控えで読める名前',stop||!containsName?'名前は広間から見えない':'以前の控えにあった名前が見える']];
  },[{copy:'old',review:'skip'},{copy:'old',review:'verify'},{copy:'new',review:'verify'}]);

const crews={long:{power:2,hours:3},short:{power:3,hours:1},other:{power:1,hours:7}};
const runHours=measurement('同じ数の札を読む三つの台を使います。台が動く間の力と、仕事を終えるまでの時間を見て、使った灯りの量を調べよう。',
  [['crew','動かす台',{long:'一刻に2目盛り、三刻で終わる台',short:'一刻に3目盛り、一刻で終わる台',other:'一刻に1目盛り、七刻で終わる台'}]],({crew})=>{
    const {power,hours}=crews[crew];
    return [['一刻あたりに使う量',power],['かかった刻',hours],['全部で使った量',power*hours]];
  },[{crew:'long'},{crew:'short'},{crew:'other'}]);
const steward=measurement('台が薪の便を出そうとしていますが、送り先や途中の道が合わない知らせが届きました。担当は知らせを読めますが、見直す権限や止める札が足りないこともあります。便が出る前に間に合うか調べよう。',
  [['policy','担当ができること',{see:'案と理由を読む',edit:'案を見る、送り先を直す',stop:'案を見る、訂正する、便が出る前に止める'}],
   ['problem','届いた知らせ',{wrong:'送り先の読み違い',unknown:'通れるか分からない道が含まれる'}]],({policy,problem})=>{
    const action=policy==='see'?'そのまま便が出た':problem==='wrong'?'係が送り先を訂正した':policy==='stop'?'確認できるまで便を止めた':'止める手段がなく便が出た';
    return [['便のゆくえ',action]];
  },[{policy:'see',problem:'wrong'},{policy:'edit',problem:'wrong'},{policy:'edit',problem:'unknown'},{policy:'stop',problem:'unknown'}]);

const chooseRunner=measurement('薪の便を止めたあと、待っている家に新しい時刻を知らせます。係に任せる段取りと家に選んでもらう段取りを、短い便で試そう。',
  [['handoff','誰に次の時刻を決めてもらうか',{instant:'台が決めた時刻で送り直す',worker:'係が道を照合して時刻を知らせる',home:'係が確認した時刻の中から家が受け取れる時刻を選ぶ'}]],({handoff})=>{
    const pass=handoff!=='instant';
    const chooses=handoff==='home';
    return [['道を確認したか',pass?'係が照合した':'まだ確かめていない'],['家の人の都合',chooses?'受け取れる時刻を選べた':'まだ家の都合を聞いていない']];
  },[{handoff:'instant'},{handoff:'worker'},{handoff:'home'}]);

const fields={home:{title:'一軒の次の一刻',spot:true},town:{title:'町の来年の合計',spot:false},peak:{title:'同時に必要な灯りの上限',spot:false}};
const scope=measurement('備えを決めたいのは、ある一軒の次の一刻です。帳面には一軒が使った灯りを短い間隔で書いています。ほかの頼まれ事にもこの帳面で答えられるでしょうか。',
  [['field','出したい見込み',Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.title]))]],({field})=>{
    return [['帳面に載っている範囲','一軒の時刻ごとの記録'],['判断できること',fields[field].spot?'次の一刻の平均を、後から同じ家の実測と比べられる':
      field==='town'?'町のほかの家を測った記録がない':'短い瞬間の最大の強さは、この帳面の平均からは決められない']];
  },[{field:'home'},{field:'town'},{field:'peak'}]);
const available=measurement('いま朝の鐘が鳴りました。次の一刻の備えに使う数字を一つ選びます。帳面が手元に来る時刻も見よう。',
  [['record','使いたい記録',{day:'昨日の同じ刻の記録',week:'先週の同じ日の記録',later:'これから一刻を測って届く記録'}]],({record})=>{
    return [['備えを決める時にあるか',record==='later'?'一刻を終えた後に届く':'すでに届いている'],['この記録の使い道',record==='later'?'後から予想と照らし合わせる':(record==='day'?'昨日':'先週')+'の使い方を今日の目安にする']];
  },[{record:'day'},{record:'week'},{record:'later'}]);
const misses=measurement('四回分の予想と、その刻が終わって届いた記録を比べます。使う量を少なく見積もった刻だけ探すと、平均のずれを見た場合と違うことが分かるでしょうか。',
  [['method','備えを決めた手がかり',{day:'昨日の同じ刻',week:'先週の同じ刻'}],['focus','調べる刻',{all:'四回を全部見る',busy:'いつもより使った刻だけ'}]],({method,focus})=>{
    const values=[{actual:1,day:2,week:1},{actual:3,day:2,week:1},{actual:2,day:1,week:3},{actual:2,day:3,week:2}];
    const filtered=values.filter(r=>focus==='all'||r.actual>=3);
    const errs=filtered.map(r=>r[method]-r.actual);
    return [['比べた刻',filtered.length],['見込んだ量と実際の量の差の平均',errs.reduce((a,b)=>a+b,0)/errs.length],
      ['ずれの大きさの平均',errs.reduce((a,b)=>a+Math.abs(b),0)/errs.length],['少なすぎた刻',errs.filter(e=>e<0).length]];
  },[{method:'day',focus:'all'},{method:'day',focus:'busy'},{method:'week',focus:'busy'},{method:'week',focus:'all'}]);

export const workshopNoticesAndPower={
  'workshop-verify-language-drafts-and-explain-where-image-and-text-generation-fail':changingConditions([fresh,imageSigns,distribute]),
  'workshop-use-only-the-records-needed-and-protect-the-training-data':changingConditions([minimize,publishCopy,keepSeparate]),
  'workshop-leave-a-human-able-to-stop-an-ai-decision-and-count-its-energy':changingConditions([chooseRunner,steward,runHours]),
  'workshop-define-what-the-next-hours-power-forecast-must-answer':changingConditions([scope,available,misses]),
};

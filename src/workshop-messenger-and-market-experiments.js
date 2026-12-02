import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const replies={first:{dock:'橋を渡って右へ。近道です。',rain:'橋を渡って右へ。近道です。'},
  second:{dock:'橋を渡る。橋まで二杯。',rain:'雨で橋を閉めたので、峠へ。'}};
const request=['request','書状',{dock:'港までの道を聞く',rain:'橋が閉じたと伝えてから聞く'}];
const replyView=measurement('姿の見えない二人の返事を見比べます。はじめは港への道を聞き、次に橋が閉じていると伝えてみよう。どちらが手紙の条件に合わせて道を変えるかな。',
  [['from','書状を送る相手',{first:'一人目',second:'二人目'}],request],
  ({from,request})=>[['届いた返事',replies[from][request]],['道が開いているか',request==='rain'&&from==='first'?'閉じた橋を勧めている':'閉じた橋への案内はない'],
    ...(request==='rain'?[['返事を書いた相手',from==='first'?'返事を写す箱':'港の案内係']]:[])],
  [{from:'first',request:'dock'},{from:'second',request:'dock'},{from:'first',request:'rain'},{from:'second',request:'rain'}],
  ({from,request})=>picture('書状の束と、選んだ相手からの返事',ctx=>{
    ctx.fillStyle=from==='first'?'#a4c3b1':'#dbb07a';ctx.fillRect(28,45,294,83);
    ctx.fillStyle='#274337';ctx.fillText(from==='first'?'一人目の返事':'二人目の返事',41,72);
    ctx.fillText(replies[from][request],41,102);
  }));

const signals=measurement('荷の絵には緑のひもが描いてあり、係の声からは赤と聞こえます。ひもの色で積む棚が変わります。どの手掛かりで知らせを出すか試そう。',
  [['source','行き先の決め方',{image:'絵の色を使う',voice:'声で聞こえた色を使う',check:'食い違いを知らせて係に聞く'}]],
  ({source})=>{
    const evidence={image:'緑',voice:'赤',check:'赤'};
    return [['見聞きした色','絵は緑、声は赤'],['積んだ棚',evidence[source]+'の棚'],
      ['倉庫の係の確認',source==='check'?'ひもは赤。絵は前の荷だった':'元のひもは確かめていない']];
  },
  [{source:'image'},{source:'voice'},{source:'check'}]);

const copyRule=measurement('港という言葉を見たら橋を勧める箱を動かします。知らせのどこを見るかを替えて、同じ港への質問でも返事が変わるか試そう。',
  [request,['rule','箱に渡す決まり',{keyword:'「港」の字だけ見る',status:'橋が閉じたという知らせも見る'}]],
  ({request,rule})=>[['箱から届いた案内',request==='rain'&&rule==='status'?'峠へ向かってください':'近くの橋を渡ってください']],
  [{request:'dock',rule:'keyword'},{request:'rain',rule:'keyword'},{request:'rain',rule:'status'}]);

const signs={moon:{reply:'三角',errand:'井戸へ運ぶ'},star:{reply:'四角',errand:'納屋へ運ぶ'}};
const sealedRoom=measurement('部屋の係は外の言葉を読めませんが、印を書き換える見本を持っています。印を渡し、返事の見本だけを見る場合と、運び先まで知らせる場合を比べよう。',
  [['sign','外から届く印',{moon:'月',star:'星'}],['key','係に渡す見本',{reply:'返す印だけ',meaning:'返す印と運び先'}]],
  ({sign,key})=>[['印の見本どおりの返事',signs[sign].reply],['係が知っている運び先',key==='meaning'?signs[sign].errand:'運び先は見本に書いていない']],
  [{sign:'moon',key:'reply'},{sign:'star',key:'reply'},{sign:'star',key:'meaning'}]);

const doors=measurement('通り抜けるには手前と奥の扉がどちらも開いている必要があります。奥の扉を開け閉めし、手前だけが見えるときと、奥の状態も板に出るときで案内が変わるか試そう。',
  [['rear','奥の扉',{open:'開いている',shut:'閉じている'}],
    ['view','門にある板',{front:'手前の扉だけ',both:'両方の扉が見える'}]],
  ({rear,view})=>[['板で見える開いた扉',view==='both'&&rear==='open'?'手前と奥':'手前'],
    ['通り抜けられるか',view==='front'?'手前からは分からない':rear==='open'?'通れる':'奥の扉で止まる']],
  [{rear:'open',view:'front'},{rear:'shut',view:'front'},{rear:'shut',view:'both'},{rear:'open',view:'both'}],
  ({rear,view})=>picture('手前と奥の扉の状態が出る板',ctx=>{
    for(const [i,open] of [true,rear==='open'].entries()){
      const x=34+i*151,hidden=i===1&&view==='front';
      ctx.fillStyle=hidden?'#d8ded6':open?'#9fbeab':'#cfaa7e';ctx.fillRect(x,54,127,69);
      ctx.fillStyle='#274337';ctx.fillText((i?'奥':'手前')+'の扉',x+13,78);
      ctx.fillText(hidden?'見えない':open?'開いている':'閉じている',x+13,103);
    }
  }));

const otherCart=measurement('細い道の両側から二台の荷車が来ます。こちらの荷車を進めたまま、相手が待つ場合と、両方が進む場合を試そう。',
  [['other','相手の荷車',{wait:'よけ場所で待つ',enter:'同時に進む'}]],
  ({other})=>{
    const entering=[true,other==='enter'].filter(Boolean).length;
    return [['細い道に入る荷車',entering+'台'],['こちらの荷車',entering>1?'道の中で出会い止まった':'細い道を抜けた']];
  },
  [{other:'wait'},{other:'enter'}]);

const rain=measurement('同じ場所から荷車を一歩進めます。乾いた道と濡れた道で試そう。濡れた道では五枚ある見本札のうち一枚が滑る場合に当たります。',
  [['surface','道の様子',{dry:'乾いている',wet:'濡れている'}]],
  ({surface})=>{
    const outcomes=Array.from({length:5},(_,i)=>surface==='wet'&&i===4?'横へ滑る':'前に進む');
    return [['五つの見本で出た結果',outcomes.join('・')],['横へ滑る札',outcomes.filter(value=>value==='横へ滑る').length+'枚']];
  },
  [{surface:'dry'},{surface:'wet'}]);

const wait=measurement('こちらが行き先を決める間に、向こうの荷車を動かす場合と止めておく場合を比べます。鐘を待つ長さを替えると、道はどうなるかな。',
  [['market','向こうの荷車',{still:'動かさない',live:'鐘ごとに一つ進む'}],
    ['beats','待つ間の鐘',{0:'待たない',2:'二回待つ'}]],
  ({market,beats})=>{
    const position=1+(market==='live'?Number(beats):0);
    return [['向こうの荷車の位置',position+'番'],['交差点',position===3?'向こうの荷車がいる':'空いている']];
  },
  [{market:'live',beats:0},{market:'live',beats:2},{market:'still',beats:2}]);

const position=measurement('荷車が二つ目の目印から次の目印に進みます。区画の番号だけで記す場合と、目盛りの間の場所も記す場合で、途中の控えを比べよう。',
  [['model','場所の残し方',{cells:'区画の番号だけ',scale:'目盛りの間も記録'}],
    ['tick','記録を取る場所',{half:'二つの目印の間',next:'次の目印'}]],
  ({model,tick})=>{
    const distance=tick==='half'?2.5:3;
    return [['目印から測った位置',model==='cells'?Math.floor(distance)+'番の区画':distance+'目盛り']];
  },
  [{model:'cells',tick:'half'},{model:'scale',tick:'half'},{model:'scale',tick:'next'}]);

const street=measurement('雨の市を見回ります。角の向こうで別の荷車が進み、濡れた石で車輪が滑る場合があります。見張りが知らせる範囲と、待つ時間を替えてから進もう。',
  [['sight','見張りからの知らせ',{near:'角の手前だけ',wide:'角の向こうも見る'}],
    ['beats','判断する間の鐘',{0:'すぐ進む',2:'二回待つ'}]],
  ({sight,beats})=>{
    const other=1+Number(beats);
    return [['相手の荷車',sight==='wide'?other+'番の目印':'角の先は分からない'],
      ['進んだ位置の候補',other===3?'交差点で待つ':'前へ1目盛り、または横へ0.5目盛り滑る']];
  },
  [{sight:'near',beats:0},{sight:'wide',beats:0},{sight:'wide',beats:2}]);

export const workshopMessengerAndMarketExperiments={
  'workshop-check-the-messenger-when-words-and-pictures-disagree':changingConditions([replyView,signals,copyRule,sealedRoom]),
  'workshop-read-five-separate-features-of-a-moving-market':changingConditions([doors,otherCart,rain,wait,position,street]),
};

import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const tools=['ひも','灯り','筆'];
const places=['広場','裏口'];
const menu={
  prompt:'札を選ぶ手順を模型で試そう。道具の一覧を開き、矢印で次の道具へ移って閉じます。それから灯りを選ぼう。広場へ行くときは行き先の札に切り替え、Tabで順に進んでね。',
  controls:{open:'道具の一覧を開く',next:'下の矢印で次の道具へ移る',back:'上の矢印で前の道具へ移る',escape:'一覧を閉じる',
    choose:'目印のある道具を使う',route:'行き先の札を並べる',tab:'Tabで次の行き先へ移る',follow:'今の行き先へ進む'},
  start:()=>({panel:'entry',index:-1,outcome:null}),
  send(s,a){
    if(a==='open')return {panel:'tools',index:0,outcome:null,note:'一番上の道具に目印が移った。'};
    if(a==='route')return {panel:'routes',index:-1,outcome:null,note:'行き先が並んだ。Tabで先頭に進める。'};
    if(s.panel==='tools'){
      if(a==='next'||a==='back')return {...s,index:(s.index+tools.length+(a==='next'?1:-1))%tools.length};
      if(a==='escape')return {panel:'entry',index:-1,outcome:'closed',note:'一覧を閉じて、開いた札に目印を戻した。'};
      if(a==='choose')return {panel:'entry',index:-1,outcome:tools[s.index],note:'目印の札の道具を使った。'};
    }
    if(s.panel==='routes'){
      if(a==='tab')return {...s,index:(s.index+1)%places.length};
      if(a==='follow'&&s.index>=0)return {panel:'away',index:s.index,outcome:places[s.index],note:'目印のある行き先に進んだ。'};
    }
    return {...s,note:'今はその手順を使えない。開いている一覧を確かめよう。'};
  },
  read(s){
    const next=s.panel==='tools'?tools[s.index]:s.panel==='routes'?places[s.index]??'まだ札を選んでいない':s.panel==='entry'?'道具の一覧を開く札':'到着した場所';
    const outcome={closed:'一覧を閉じた',灯り:'灯りをつけた',ひも:'ひもを取った',筆:'筆を取った',広場:'広場へ進んだ',裏口:'裏口へ進んだ'};
    return [['続ける場所',next],['起きたこと',outcome[s.outcome]??'まだ選んでいない']];
  },
  checks:{'道具の一覧を閉じて元の札に戻る':s=>s.outcome==='closed',
    '一覧で灯りまで移り、使う':s=>s.outcome==='灯り',
    '行き先の札から広場へ進む':s=>s.outcome==='広場'},
};

const offsets={finger:[-8,-4,-2,2,7,11],mouse:[0,2,-2,5,-4]};
const layouts={narrow:{width:6,neighbor:8},wide:{width:24,neighbor:28}};
const nearby=(tap,center,width)=>Math.abs(tap-center)<=width/2;
const pointers={
  prompt:'灯りの札を狙っても、押した位置はいくらかずれます。控えておいた着点を使い、小さい札と、隣から離した大きい札で何回押し外すか比べよう。マウスで押した控えもあります。',
  controls:{narrow:'小さく近い札を置く',wide:'広く押せる札を離して置く',finger:'指で押した控えを使う',mouse:'マウスで押した控えを使う',try:'控えの位置を一つずつ当てる'},
  start:()=>({layout:'narrow',input:'finger',hits:null}),
  send(s,a){
    if(a==='try'){
      const {width,neighbor}=layouts[s.layout];
      const hits=offsets[s.input].map(tap=>nearby(tap,0,width)?'target':nearby(tap,neighbor,width)?'neighbor':'miss');
      return {...s,hits,note:'押した位置を同じ札の配置に当てて、どこに届いたか数えた。'};
    }
    return {...s,...(a in layouts?{layout:a}:{input:a}),hits:null,note:'札の配置か、押した位置の控えを替えた。'};
  },
  read:s=>[['押す道具',s.input==='finger'?'指':'マウス'],['押せる幅',String(layouts[s.layout].width)],
    ['押し間違い',s.hits?s.hits.filter(hit=>hit!=='target').length+' / '+s.hits.length:'未確認'],
    ['隣の札を押した回数',s.hits?String(s.hits.filter(hit=>hit==='neighbor').length):'未確認']],
  draw:s=>s.hits?workshopCanvasPicture('左の枠が灯りの札、右の枠が隣の札。印は控えに残った、押した位置です。',ctx=>{
    const {width,neighbor}=layouts[s.layout],x=value=>107+4*value;
    ctx.strokeStyle='#325461';
    ctx.lineWidth=3;
    for(const center of [0,neighbor])ctx.strokeRect(x(center-width/2),24,4*width,126);
    for(const [i,tap] of offsets[s.input].entries()){
      ctx.fillStyle=s.hits[i]==='target'?'#285e49':'#9e482a';
      ctx.beginPath();
      ctx.arc(x(tap),38+i*19,4,0,2*Math.PI);
      ctx.fill();
    }
  }):undefined,
  checks:{'小さい札に、指で押した控えを当てる':s=>s.hits!==null&&s.input==='finger'&&s.layout==='narrow',
    '大きい札に、同じ指の控えを当てる':s=>s.hits!==null&&s.input==='finger'&&s.layout==='wide',
    'マウスで押した控えも小さい札に当てる':s=>s.hits!==null&&s.input==='mouse'&&s.layout==='narrow'},
};

const pick={
  prompt:'舞台で使う灯りの札を選びます。指で直接選ぶ場合と、キーで札に目印を移して選ぶ場合を試そう。選んだ札が、色を見なくても分かるように伝え方も替えてね。',
  controls:{pointer:'灯りの札を指で選ぶ',key:'キーで二枚目の灯りの札へ移って選ぶ',
    named:'どの札を選んだか名前で伝える',color:'札の色だけを変える',listen:'読み上げる言葉を確かめる'},
  start:()=>({path:null,selected:null,named:false,heard:null}),
  send(s,a){
    if(a==='pointer'||a==='key')return {...s,path:a,selected:tools[1],heard:null,note:'灯りの札を選んだ。'};
    if(a==='listen'){
      const heard=s.named&&s.selected?s.selected+'、選択済み':'選んだ札を伝える言葉がない';
      return {...s,heard,note:'読み上げに渡す言葉を確かめた。'};
    }
    return {...s,named:a==='named',heard:null,note:'選んだ札を伝える方法を変えた。'};
  },
  read:s=>[['決まった道具',s.selected??'まだ選んでいない'],['札の目印',s.path==='key'?'灯りの札に枠が付いた':'キーではまだ移動していない'],
    ['読み上げに渡す言葉',s.heard??'未確認']],
  checks:{'指で灯りを選ぶ':s=>s.path==='pointer'&&s.selected==='灯り',
    'キーでも同じ灯りを選ぶ':s=>s.path==='key'&&s.selected==='灯り',
    '読み上げにも、名前と選んだ状態が伝わるようにする':s=>s.heard==='灯り、選択済み'},
};

const request={
  prompt:'灯りを舞台袖に届ける控えを出します。初めは置き場所が空欄です。まず控えを出して、赤い枠だけの案内を確かめよう。道具を選び直し、直す欄を言葉で知らせる方法を試してから、置き場所だけ足して出してね。',
  controls:{select:'届ける道具に灯りを選ぶ',place:'置き場所に舞台袖を選ぶ',forget:'置き場所の控えを空欄に戻す',
    explain:'足りない欄と直し方を言葉で知らせる',red:'赤い枠だけを出す',submit:'届ける控えを出す'},
  start:()=>({tool:'灯り',place:null,words:false,result:null,copy:null}),
  send(s,a){
    if(a==='submit'){
      if(s.tool&&s.place)return {...s,result:'sent',copy:s.tool+'を'+s.place+'へ',note:'名前と置き場所がそろったので、控えを出した。'};
      const issue=!s.tool?'届ける道具を選んでください':'置き場所を選んでください';
      return {...s,tool:s.words?s.tool:null,place:s.words?s.place:null,result:s.words?issue:'赤い枠だけ',
        copy:null,note:'足りない欄があり、控えはまだ届いていない。'};
    }
    const changes={select:{tool:'灯り'},place:{place:'舞台袖'},forget:{place:null},explain:{words:true},red:{words:false}};
    return {...s,...changes[a],result:null,copy:null,note:'控えの書き方か案内を変えた。'};
  },
  read:s=>[['届ける道具',s.tool??'空欄'],['置き場所',s.place??'空欄'],['案内',s.result==='sent'?'受け取った':s.result??'未確認'],
    ['届けた控え',s.copy??'まだ届いていない']],
  checks:{'空欄のまま出し、赤い枠だけの案内を確かめる':s=>s.result==='赤い枠だけ',
    '直す欄が分かり、選んだ道具も残ると確かめる':s=>s.result==='置き場所を選んでください'&&s.tool==='灯り',
    '残した道具に置き場所だけ足して出す':s=>s.words&&s.copy==='灯りを舞台袖へ'},
};

export const workshopInputAndRecoveryExperiments={
  'workshop-make-a-list-of-commands-easy-to-select-with-different-pointing-devices':playEvents([menu,pointers]),
  'workshop-make-an-error-and-its-recovery-visible-without-relying-on-color':playEvents([pick,request]),
};

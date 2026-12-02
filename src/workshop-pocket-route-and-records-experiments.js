import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const ports={west:{name:'西の灯台の港',time:'09:35'},east:{name:'東の石橋の港',time:'10:10'}};
const route={
  prompt:'近い港だけ知りたいときは、だいたいどの辺りにいるか分かれば案内できます。居場所を知らせず港を選ぶ場合と、近い港を出してもらう場合を試し、札を閉じたあとに何が残るか確かめよう。',
  controls:{near:'近い港を探す',deny:'居場所を知らせない',allow:'辺りの目印だけを渡す',
    manual:'一覧から西の灯台の港を選ぶ',close:'旅の札を閉じる'},
  start:()=>({position:false,request:'none',port:null,note:''}),
  send(state,action){
    switch(action){
      case 'near':return {...state,request:'asked',note:'近い港を出すため、だいたいの居場所を尋ねた。'};
      case 'deny':return {...state,request:'denied',position:false,note:'居場所は渡さなかった。港の一覧は開ける。'};
      case 'manual':return {...state,port:'west',note:'地図の一覧から港を選んだ。'};
      case 'allow':return state.request==='asked'?
        {...state,request:'allowed',position:true,port:'west',note:'辺りの目印で近い港を出した。'}:{...state,note:'近い港を探すときだけ辺りの目印を尋ねる。'};
      case 'close':return {...state,request:'none',position:false,port:null,note:state.position?'札を閉じ、辺りの目印を消した。':'札を閉じた。辺りの目印は残っていない。'};
    }
  },
  read:({position,port,note})=>[['札が覚えている居場所',position?'灯台の近く':'なし'],
    ['選んだ港',port?ports[port].name+' '+ports[port].time:'まだ選んでいない'],['したこと',note]],
  checks:{
    '居場所を知らせず、一覧から港を選んで記す':s=>s.request==='denied'&&!s.position&&s.port==='west',
    '辺りの目印だけで近い港を出したことを記す':s=>s.request==='allowed'&&s.position&&s.port==='west',
    '近い港を出したあと、札を閉じて目印を消したことを記す':s=>!s.position&&s.note==='札を閉じ、辺りの目印を消した。',
  },
};

const archive={
  prompt:'以前の旅の札は、目印を係の帳面にも送りました。手元の札を閉じたあとに、帳面を見てください。余計な写しを送らないようにし、帳面に残った写しは担当の係が消せるか試そう。',
  controls:{finish:'手元の札を閉じて、目印を消す',inspect:'係の帳面に写しが残っているか確かめる',
    stop:'居場所の写しを帳面に送る仕掛けを止める',use:'辺りの目印で近い港を探し直す',
    visitor:'案内を読む係に帳面の写しを消してもらう',keeper:'帳面を預かる担当が写しを消す'},
  start:()=>({local:true,forward:true,copies:1,note:''}),
  send(state,action){
    switch(action){
      case 'finish':return {...state,local:false,note:'手元の札からは消えた。'};
      case 'inspect':return {...state,note:state.copies===0?'係の帳面にも写しはない。':state.copies+'枚の写しが係の帳面に残っている。'};
      case 'stop':return {...state,forward:false,note:'近い港を示すとき、目印の写しを帳面へ送らなくなった。'};
      case 'use':return {...state,local:true,copies:state.copies+Number(state.forward),note:state.forward?'港を出し、係の帳面へも写しを送った。':'港を出した。係の帳面には何も送らなかった。'};
      case 'visitor':return {...state,note:'案内を読む係には帳面の写しを消す役目がない。'};
      case 'keeper':return {...state,copies:0,note:'帳面を預かる担当が写しを消し、処理を記した。'};
    }
  },
  read:({local,forward,copies,note})=>[['手元にある目印',local?'あり':'なし'],['新しい写しを送る仕掛け',forward?'動いている':'止めた'],
    ['係の帳面の写し',copies+'枚'],['したこと',note]],
  checks:{
    '手元から消しても帳面に写しが残ることを記す':s=>!s.local&&s.copies>0&&s.note.endsWith('係の帳面に残っている。'),
    '写しを送らずに近い港を探せたことを記す':s=>s.note==='港を出した。係の帳面には何も送らなかった。',
    '担当が消したあと、手元と帳面に写しがないことを記す':s=>!s.local&&!s.forward&&s.copies===0&&s.note==='係の帳面にも写しはない。',
  },
};

const labelTest={
  prompt:'携帯札の港の印には、はじめ色しかありません。小さな札で文字を大きくしたときも、港の名が入るか見よう。名前を折り返し、押す場所を離し、名前を伝える札を添えたときも試します。',
  controls:{tight:'押す場所が並んだ紋章の札を使う',large:'文字を大きくする',
    roomy:'名前を折り返せる、間隔のある札にする',inspect:'二つの港の押す場所と名前を確かめる'},
  start:()=>({roomy:false,large:false,trial:false,note:''}),
  send(state,action){
    if(action==='inspect')return {...state,trial:true,note:'案内の試し札を確かめた。'};
    if(action==='large')return {...state,large:true,trial:false,note:'文字を大きくした。'};
    return {...state,roomy:action==='roomy',trial:false,note:'札の並べ方を替えた。'};
  },
  read({roomy,large,trial,note}){
    if(!trial)return [['札','まだ確かめていない'],['したこと',note]];
    return [['拡大した港の名',roomy?'折り返して最後まで読める':large?'横一行に収まらず最後が見えない':'最後まで見える'],
      ['押す場所',roomy?'二つの港の間に間隔がある':'港の印どうしが隣り合う'],
      ['読み上げに渡す名前',roomy?ports.west.name+'／'+ports.east.name:'二つとも「紋章」'],['したこと',note]];
  },
  draw({roomy,large,trial}){
    if(!trial)return;
    return workshopCanvasPicture('携帯札の並べ方を比べる見本',ctx=>{
      const boxes=roomy?[[48,22],[48,95]]:[[48,52],[160,52]];
      ctx.font=large?'21px sans-serif':'14px sans-serif';
      for(const [i,[x,y]] of boxes.entries()){
        const width=roomy?224:112;
        ctx.strokeStyle='#315a50';ctx.strokeRect(x,y,width,roomy?52:32);
        ctx.save();ctx.beginPath();ctx.rect(x+3,y+1,width-6,roomy?50:30);ctx.clip();
        ctx.fillStyle='#30291d';
        const port=Object.values(ports)[i].name;
        if(roomy&&large){ctx.fillText(port.slice(0,5),x+12,y+22);ctx.fillText(port.slice(5),x+12,y+44);}
        else ctx.fillText(port,x+10,y+23);
        ctx.restore();
      }
    });
  },
  checks:{
    '元の並びでは大きな文字の末尾が見えないことを記す':s=>s.trial&&s.large&&!s.roomy,
    '文字を大きくしたまま全て読める並びを記す':s=>s.trial&&s.large&&s.roomy,
  },
};

const trip={
  prompt:'西の灯台の港へ行きたい旅人が、東の石橋の港を選んでしまいました。読まれる港名と時刻を確かめ、選び直して西の船の時刻を出そう。大きな文字と読み上げの両方で、西の時刻までたどります。',
  controls:{text:'大きな文字で使う',voice:'札が読む言葉で確かめる',east:'東の石橋の港を選ぶ',west:'西の灯台の港を選ぶ',
    inspect:'選んだ港と出航の時刻を確かめる',back:'港の一覧へ戻って訂正する'},
  start:()=>({mode:'text',port:null,verified:false,corrected:false,note:''}),
  send(state,action){
    if(action==='text'||action==='voice')return {...state,mode:action,verified:false,note:'使い方を替えた。'};
    if(action==='east'||action==='west')return {...state,port:action,verified:false,note:'港を選んだ。'};
    if(action==='back')return {...state,port:null,verified:false,corrected:state.corrected||(state.port==='east'&&state.verified),note:'港の一覧へ戻った。'};
    if(!state.port)return {...state,note:'先に港を選ぼう。'};
    const port=ports[state.port];
    return {...state,verified:true,note:port.name+'が選ばれています。出航は'+port.time+'です。'};
  },
  read:({mode,port,note})=>[['使い方',mode==='text'?'大きな文字':'札が読む言葉'],
    ['選んだ港',port?ports[port].name:'選んでいない'],['札に出た言葉',note]],
  checks:{
    '東の港が選ばれたと確かめて記す':s=>s.port==='east'&&s.verified,
    '一覧へ戻り、文字で西の時刻を確かめて記す':s=>s.corrected&&s.port==='west'&&s.verified&&s.mode==='text',
    '札が読む言葉でも西の時刻を確かめて記す':s=>s.corrected&&s.port==='west'&&s.verified&&s.mode==='voice',
  },
};

export const workshopPocketRouteAndRecordsExperiments={
  'workshop-design-a-mobile-location-data-lifecycle-with-a-manual-route':playEvents([route,archive]),
  'workshop-design-a-pocket-route-view-for-larger-text-touch-and-screen-reading':playEvents([labelTest,trip]),
};

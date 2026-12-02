import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const title='港の案内',section='出航の時刻',label='港の詳しい時刻を開く';
const help={
  prompt:'案内の表題と時刻の文字は、見た目だけ大きくしてあります。見出しを読む道具で拾えるか試そう。見出しの印を付けた場合と、詳しい時刻を開く札にも名前を付けた場合を比べてね。',
  controls:{scan:'見出しと札の名前を拾う',mark:'表題と時刻の項目を見出しにする',label:'開く札に詳しい名前を付ける',reset:'見た目だけ大きい案内に戻す'},
  start:()=>({marked:false,named:false,result:null}),
  send(s,a){
    if(a==='reset')return help.start();
    if(a==='scan'){
      const nodes=[
        {kind:s.marked?'heading':'text',name:title},
        {kind:s.marked?'heading':'text',name:section},
        {kind:'button',name:s.named?label:'開く'},
      ];
      return {...s,result:{headings:nodes.filter(node=>node.kind==='heading').map(node=>node.name),control:nodes[2].name},
        note:'見出しとして扱える印と、開く札の名前を拾った。'};
    }
    return {...s,...(a==='mark'?{marked:true}:{named:true}),result:null,note:'案内の印か、札に付けた名前を替えた。'};
  },
  read:s=>[['表題と時刻の文字','どちらも大きい'],['読み取った見出し',s.result?s.result.headings.join('、')||'なし':'未確認'],
    ['操作の名前',s.result?.control??'未確認']],
  checks:{'文字を大きくしただけでは見出しが拾えないと確かめる':s=>s.result?.headings.length===0,
    '表題と時刻の見出しを順に拾う':s=>s.result?.headings.length===2,
    '何を開く札なのか名前で分かることを確かめる':s=>s.result?.control===label},
};

const times='東の船は09:10、西の船は09:35に出航します。';
const boarding={
  prompt:'時刻の札を開いて、東と西の出航を確かめよう。キーならTabで札に進み、SpaceかEnterで開きます。読んだあと、もう一度閉じてね。',
  controls:{toggle:label},
  disclosure:s=>({action:'toggle',open:s.open,text:times}),
  start:()=>({open:false,seen:false}),
  send(s){
    const open=!s.open;
    return {open,seen:s.seen||open,note:open?times:'時刻の札を閉じた。'};
  },
  read:s=>[['時刻の札',s.open?'開いている':'閉じている']],
  checks:{'時刻の札を開いて、時刻を読む':s=>s.open,'時刻の札を閉じる':s=>!s.open&&s.seen},
};

function grayRatio(gray){
  const v=gray/255;
  const luminance=v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;
  return 1.05/(luminance+0.05);
}
const contrast={
  prompt:'白い板にいつもの大きさの字を書きます。薄い字と濃い字をそれぞれ選び、白とどれくらい違うか測ろう。目安は4.5対1です。',
  controls:{pale:'薄い灰色の字にする',dark:'濃い灰色の字にする',measure:'白地と字の対比を測る'},
  start:()=>({shade:148,ratio:null}),
  send(s,a){
    return a==='measure'?{...s,ratio:grayRatio(s.shade),note:'字と白地を組にして、対比を求めた。'}:
      {shade:a==='dark'?51:148,ratio:null,note:'案内の文字の濃さを替えた。'};
  },
  read:s=>[['文字',s.shade===148?'薄い灰色':'濃い灰色'],
    ['対比',s.ratio===null?'未確認':s.ratio.toFixed(2)+'対1'],
    ['目安4.5対1',s.ratio===null?'まだ測っていない':s.ratio>=4.5?'届いた':'届かなかった']],
  draw:s=>s.ratio===null?undefined:workshopCanvasPicture('白地に灰色で「出航予定 09:10」と書いた試し書き。対比と判定は上に表示します。',ctx=>{
    ctx.fillStyle='#fff';
    ctx.fillRect(22,49,276,75);
    ctx.fillStyle='rgb('+[s.shade,s.shade,s.shade].join(',')+')';
    ctx.font='17px sans-serif';
    ctx.fillText('出航予定 09:10',69,94);
  }),
  checks:{'薄い字では目安に届かないと確かめる':s=>s.ratio!==null&&s.ratio<4.5,
    '濃い字なら目安に届くと確かめる':s=>s.ratio>=4.5},
};

const names=['時刻を開く','乗り場を開く'];
const spreads=['時刻の札','乗り場の札'];
const keys={
  prompt:'同じ「開く」と書いた札が二枚あります。それぞれの名前を読んで見分けられるか試そう。名前を付け直したら、キーで一枚目と二枚目へ順に移る様子を模型で試してね。',
  controls:{name:'二枚の用途が分かる名前にする',inspect:'二枚の名前を点検する',tab:'キーで次の札へ移る',
    activate:'目印のある札を開く',reset:'名前と目印を最初に戻す'},
  start:()=>({labeled:false,inspected:false,index:-1,opened:null}),
  send(s,a){
    if(a==='reset')return keys.start();
    if(a==='name')return {...s,labeled:true,inspected:false,note:'時刻と乗り場の札に別々の名前を付けた。'};
    if(a==='inspect')return {...s,inspected:true,note:'二枚の札に付いた名前を調べた。'};
    if(a==='tab')return {...s,index:(s.index+1)%names.length,opened:null,note:'目印を次の札へ移した。'};
    return {...s,opened:spreads[s.index]??null,note:s.index<0?'先にどの札か選ぼう。':'目印のある札を開いた。'};
  },
  read:s=>[['札の名前',s.inspected?(s.labeled?names.join('、'):'両方とも「開く」'):'未確認'],
    ['目印',s.index<0?'まだ札にない':s.labeled?names[s.index]:'開く'],
    ['開いたもの',s.opened??'まだ開いていない']],
  checks:{'同じ名前では開く中身が分からないと確かめる':s=>s.inspected&&!s.labeled,
    '二枚の札に別々の名前が付いたと確かめる':s=>s.inspected&&s.labeled,
    '名前を手がかりに、最初の時刻の札を開く':s=>s.labeled&&s.opened===spreads[0],
    '次の乗り場の札に移って開く':s=>s.labeled&&s.opened===spreads[1]},
};

export const workshopNoticeAccessibilityExperiments={
  'workshop-choose-a-semantic-document-structure-and-a-native-control-for-a-notice':playEvents([help,boarding]),
  'workshop-review-a-web-notice-for-text-contrast-keyboard-focus-and-control-names':playEvents([contrast,keys]),
};

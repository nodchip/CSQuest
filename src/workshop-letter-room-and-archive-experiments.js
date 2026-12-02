import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const signs={moon:{reply:'丸',place:'井戸'},star:{reply:'三角',place:'納屋'}};
const letter=['letter','小窓から入れる印',{moon:'月',star:'星'}];
const view=['view','話を聞く相手',{clerk:'部屋の係',whole:'外で荷を受け取る係'}];
const room=measurement('部屋の係は、見本と同じ印を見つけて返します。外の係は返事の印を使って、届いた荷を運びます。印を替え、部屋の中と外で何を確かめられるか見よう。',
  [letter,view],
  ({letter,view})=>{
    const {reply,place}=signs[letter];
    return [['小窓から戻った印',reply],['聞き取れたこと',view==='clerk'?'見本の'+reply+'を返した。運び先は知らない':reply+'の印を受け取り、荷を'+place+'へ運んだ']];
  },
  [{letter:'moon',view:'clerk'},{letter:'moon',view:'whole'},{letter:'star',view:'whole'}],
  ({letter,view})=>picture('小窓と、話を聞いた係',ctx=>{
    ctx.fillStyle='#d3ac7f';ctx.fillRect(144,42,63,64);
    ctx.fillStyle='#274337';ctx.fillText(signs[letter].reply,165,80);
    const x=view==='clerk'?48:227;
    ctx.fillStyle='#a5c2b0';ctx.fillRect(x,112,101,27);
    ctx.fillStyle='#274337';ctx.fillText(view==='clerk'?'部屋の係':'外の係',x+10,130);
  }));

const conditions=['map','地図の状態',{old:'いつもの地図',new:'橋が閉じた地図'}];
const check=['check','案内の確かめ方',{reply:'返事だけを読む',walk:'係と現地を歩く'}];
const checkRoute=measurement('いつも川橋を案内する部屋に、橋が閉じた日の地図も見せます。書状の返事を読み、案内どおり現地を歩くと何が分かるか試そう。',
  [conditions,check],
  ({map:condition,check})=>{
    const open=condition==='old';
    return [['部屋が勧めた道','川橋'],['案内の確認',check==='reply'?'まだ歩いていない':open?'手当て所まで3分で着いた':'閉じた橋で引き返した']];
  },
  [{map:'old',check:'walk'},{map:'new',check:'reply'},{map:'new',check:'walk'}]);

const evidence=measurement('部屋は挨拶に自然に返事をしました。雨の日の案内では、閉じた橋を勧めました。どの記録を展示に添えるか決めて、来場者がその記録から何を確かめられるか見よう。',
  [['record','展示に添える記録',{words:'挨拶の書状',trip:'雨の日の足取り',both:'書状と足取りの両方'}]],
  ({record})=>{
    const readings=[];
    if(record!=='trip')readings.push(['書状','この挨拶には自然に返事をした']);
    if(record!=='words')readings.push(['足取り','雨の日には手当て所まで着かなかった']);
    return [...readings,['部屋の中で何を感じたか','今回の記録からは分からない']];
  },
  [{record:'words'},{record:'trip'},{record:'both'}]);

const fragments=[{name:'返事を見比べる記録',written:1,event:1},{name:'見本を持ち寄る計画',written:2,event:3},{name:'集いを開いた記録',written:3,event:3}];
const dating=measurement('書庫の古い札を並べます。返事を見比べたのは最初の年。次の年に「来年は見本を持ち寄ろう」と書かれ、その翌年に集いが開かれました。札を書いた年と、その札に書かれた出来事の年を照らそう。',
  [['order','書棚に記す時期',{written:'札を書いた年',event:'出来事の年'}]],
  ({order})=>fragments.map(record=>[record.name,record[order]+'年目']),
  [{order:'written'},{order:'event'}],
  ({order})=>picture('書いた年と出来事の年で並べた書庫の札',ctx=>{
    for(const [i,record] of fragments.entries()){
      const y=31+i*38;
      ctx.fillStyle='#d6b182';ctx.fillRect(27,y,285,31);
      ctx.fillStyle='#274337';ctx.fillText(record[order]+'年目　'+record.name,39,y+21);
    }
  }));

const stock={lamp:['油','芯'],bell:['鈴','ひも']};
const orderCheck=measurement('職人は、注文ごとに添える品を書き残しました。荷に入っている物を帳面の決まりと照らし、渡した注文の種類によって不足する物が変わるか見てね。',
  [['order','受け取った注文',{lamp:'明かり',bell:'呼び鈴'}],
    ['pack','箱の中',{lamp:'油と芯',bell:'鈴とひも'}]],
  ({order,pack})=>{
    const missing=stock[order].filter(item=>!stock[pack].includes(item));
    return [['注文で必要な品',stock[order].join('と')],['箱に足りない品',missing.join('と')||'なし']];
  },
  [{order:'lamp',pack:'lamp'},{order:'bell',pack:'lamp'},{order:'bell',pack:'bell'}]);

const display=measurement('一つの箱は絵札を見分け、もう一つの箱は土地の言葉を別の土地の言い方に直します。渡す見本を替えて、どちらの仕事で何を答え合わせに使うか試そう。',
  [['tool','使う箱',{shape:'絵を見分ける箱',word:'言葉を写す箱'}],
    ['sample','渡す見本',{shape:'屋根を描いた絵札',word:'山の言葉で宿を表す札'}]],
  ({tool,sample})=>{
    const result={shape:'屋根の絵',word:'「宿」を港の言葉で写した札'};
    return [['箱からの返事',tool===sample?result[tool]:'この箱の見本ではない'],
      ['比べる相手',tool==='shape'?'絵に描かれたもの':'同じ意味を伝える港の言い方']];
  },
  [{tool:'shape',sample:'shape'},{tool:'word',sample:'shape'},{tool:'word',sample:'word'}]);

const links={red:['短いひも','丸のひも'],gold:['丸のひも','金のひも']};
const mixed=measurement('短いひもと金のひもが等しいかを確かめます。見本の箱が出した「途中に使うひも」を、長さの決まりと照らし合わせよう。',
  [['clue','見本の箱が勧めたひも',{round:'丸のひも',long:'長いひも'}]],
  ({clue})=>{
    const tag=clue==='round'?'丸のひも':'長いひも';
    const verified=links.red.includes(tag)&&links.gold.includes(tag);
    return [['候補のひも',tag],['長さの記録',verified?'両側で等しい長さが確認できた':'両側に結び付く記録がない']];
  },
  [{clue:'round'},{clue:'long'}]);

export const workshopLetterRoomAndArchiveExperiments={
  'workshop-ask-what-it-means-for-the-letter-room-to-understand':changingConditions([room,checkRoute,evidence]),
  'workshop-arrange-the-archive-of-ideas-about-intelligent-machines':changingConditions([dating,orderCheck,display,mixed]),
};

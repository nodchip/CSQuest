import {changingConditions, measurement} from './workshop-measurements.js';

const paper = '#fcf4e5', ink = '#244b46', pale = '#efe0c5', gold = '#a35328';
export const workshopCanvasPicture = (caption, draw) => ({
  width: 320, height: 176, caption,
  readPixels(document) {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 176;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 320, 176);
    ctx.font = '14px sans-serif';
    draw(ctx);
    return ctx.getImageData(0, 0, 320, 176).data;
  },
});
function bars(rows, max, caption) {
  return workshopCanvasPicture(caption, ctx => {
    rows.forEach(([label, value], i) => {
      const y = 15 + i * 36;
      ctx.fillStyle = ink;
      ctx.fillText(label, 8, y + 16);
      ctx.fillRect(82, y, 190 * value / max, 23);
      ctx.fillText(String(value), 88 + 190 * value / max, y + 16);
    });
  });
}
function histogram(counts, overlaps = false) {
  return workshopCanvasPicture('水位の範囲（横）と件数（縦）', ctx => {
    const baseline = 144;
    counts.forEach((count, i) => {
      const left = 42 + i * 119, height = 14 * count;
      ctx.fillStyle = ink;
      ctx.fillRect(left, baseline - height, 119, height);
      ctx.strokeStyle = paper;
      ctx.strokeRect(left, baseline - height, 119, height);
      ctx.fillText(count + '件', left + 39, baseline - height - 6);
      ctx.fillText(i === 0 ? (overlaps ? '0以上4以下' : '0以上4未満') : '4以上8以下', left + 17, 164);
    });
  });
}
function points(rows, {xMax, yMax, xTitle, yTitle, connect}) {
  return workshopCanvasPicture(xTitle + '（横）と' + yTitle + '（縦）', ctx => {
    const x = value => 29 + 255 * value / xMax;
    const y = value => 143 - 114 * value / yMax;
    ctx.fillStyle = ctx.strokeStyle = ink;
    ctx.fillText(yTitle, 8, 17);
    ctx.fillText(xTitle, 140, 165);
    ctx.fillText('0', 15, 146);
    ctx.fillText(String(yMax), 12, 32);
    ctx.fillText(String(xMax), 273, 164);
    ctx.beginPath();
    ctx.moveTo(x(0), y(yMax));
    ctx.lineTo(x(0), y(0));
    ctx.lineTo(x(xMax), y(0));
    ctx.stroke();
    if (connect) {
      ctx.beginPath();
      rows.forEach(([a,b], i) => {
        if (i === 0) ctx.moveTo(x(a), y(b));
        else ctx.lineTo(x(a), y(b));
      });
      ctx.stroke();
    }
    for (const [a,b] of rows) {
      ctx.beginPath();
      ctx.arc(x(a), y(b), 4, 0, 2 * Math.PI);
      ctx.fill();
    }
  });
}

const places = [
  {key: '北西', x: 0, y: 0, heat: 4}, {key: '北東', x: 1, y: 0, heat: 2},
  {key: '南西', x: 0, y: 1, heat: 6}, {key: '南東', x: 1, y: 1, heat: 9},
];
const packages = [['門',8],['倉',3],['橋',5]];
function heatMap(places, caption) {
  return workshopCanvasPicture(caption, ctx => {
    for (const {key,x,y,heat} of places) {
      const left = 37 + 127 * x, top = 8 + 82 * y;
      ctx.fillStyle = pale;
      ctx.fillRect(left, top, 119, 74);
      const span = heat === null ? 0 : heat * 7;
      ctx.fillStyle = heat === null ? gold : ink;
      ctx.fillRect(left + 12, top + 53, span, 6);
      ctx.fillText(key + ' ' + (heat ?? '未測定'), left + 12, top + 34);
    }
  });
}
const dimensions = [
  ['dataset','作る掲示',{heat:'四か所の観測値', cargo:'荷物の受け取り数'}],
  ['diagram','並べ方',{map:'方角のまま地図に置く', ranks:'数の多い順に棒で並べる'}],
];
function posted(dataset) {
  if (dataset === 'heat') return places;
  return packages.map(([key,heat], i) => ({key,heat,x:i % 2,y:Math.floor(i / 2)}));
}
function ordered(records) {
  return [...records].sort((a,b) => b.heat - a.heat);
}
const earlyRecords = places.map(place => ({...place, day:'early'}));
const lateRecords = places.map(place => ({...place, heat: place.heat - 1, day:'late'}));
const reports = [...earlyRecords,...lateRecords];
const views = [
  ['month','帳面の時期',{all:'月初と月末',early:'月初だけ'}],
  ['window','地図に出す場所',{all:'四方を見渡す',west:'西二か所を拡大',east:'東二か所へ移る'}],
  ['chosen','読み直す札',{none:'札を選ばない',south:'南東の札'}],
];
function shownReports(month, window) {
  return reports.filter(place => (month === 'all' || place.day === month) &&
    (window === 'all' || place.x === Number(window === 'east')));
}
const maps = changingConditions([
  measurement('観測係が四か所のぬくもりを記録し、荷運びの係は受け取り数を数えました。地図と、多い順の棒の両方で掲示を作ります。方角ごとの隣り合いと、数の比べやすさを見てみよう。',
    dimensions, settings => {
      const records = posted(settings.dataset);
      const rows = (settings.diagram === 'map' ? records : ordered(records)).map(({key,heat}) => key + ' ' + heat);
      return [[settings.diagram === 'map' ? '地図の位置順' : '数の多い順',rows.join('、')],
        ['場所どうしの関係', settings.dataset === 'cargo' ? '受け取り所の位置は帳面にない' :
          settings.diagram === 'map' ? '北西の東隣は北東' : '数の順からは東隣を読めない']];
    }, [{dataset:'heat',diagram:'map'},{dataset:'heat',diagram:'ranks'},{dataset:'cargo',diagram:'ranks'}],
    settings => settings.diagram === 'ranks' ? bars(ordered(posted(settings.dataset)).map(({key,heat}) => [key,heat]), 9,'数が大きい順。棒はどれも0から描く') :
      settings.dataset === 'heat' ? heatMap(places,'観測場所の方角と、測ったぬくもり') : undefined),
  measurement('南西の知らせが二度届き、北東は測れなかったとのことです。南東は0と実際に測っています。そのまま数える場合と、写しを一枚にまとめ、測れなかった印を残す場合で、掲示に入る数を比べよう。',
    [['clean','受け取った札の扱い',{raw:'写しも数え、測れないときは0を書く',edited:'写しは一枚にし、未測定を記す'}]],
    ({clean}) => {
      const records = [...places.map(place => ({...place, heat: {北西:4,北東:null,南西:6,南東:0}[place.key]})), places[2]];
      const rows = clean === 'raw' ? records.map(row => ({...row, heat:row.heat??0})) :
        [...new Map(records.map(row => [row.key,row])).values()];
      return [['札の数',rows.length+'枚'],['0と記した場所',rows.filter(row => row.heat === 0).map(row=>row.key).join('、')],
        ['未測定と記した場所',rows.filter(row => row.heat === null).map(row=>row.key).join('、') || 'なし']];
    }, [{clean:'raw'},{clean:'edited'}]),
  measurement('北東は未測定で、南東では0を測りました。北東を空白にする掲示と、未測定と書く掲示を作り比べよう。',
    [['label','未測定の札の書き方',{blank:'数も文字も書かない',written:'未測定と書く'}]],
    ({label}) => [['北東の表示',label === 'blank' ? '空白' : '未測定'],['南東の表示','0']],
    [{label:'blank'},{label:'written'}],
    ({label}) => heatMap(places.map(place=>({...place,heat:{北西:4,北東:label === 'written' ? null : '',南西:6,南東:0}[place.key]})),
      '北東は未測定。南東は測って0だった')),
  measurement('掲示を拡大したり、月初の札だけに絞ったり、南東だけを読み直したりできます。表示を切り替えても、元の帳面の数は変わらないか確かめよう。',
    views, ({month,window,chosen}) => {
      const visible = shownReports(month, window);
      return [['元の帳面',reports.length+'枚'],['表示している札',visible.length+'枚'],
        ['南東の札',chosen === 'none' ? 'まだ選んでいない' :
          visible.filter(place=>place.key === '南東').map(place=>place.heat).join('、') || '今の範囲にはない'],
        ['見える範囲の観測',visible.map(({key,day,heat})=>key+(day==='early'?'月初':'月末')+' '+heat).join('、')]];
    }, [{month:'all',window:'west',chosen:'none'},{month:'early',window:'west',chosen:'none'},
      {month:'early',window:'east',chosen:'south'}], ({month,window,chosen}) => workshopCanvasPicture('表示範囲の観測。選んだ札は枠を太くする', ctx => {
        const visible = shownReports(month, window);
        const width = window === 'all' ? 137 : 268;
        for (const cell of new Set(visible.map(place=>place.key))) {
          const entries = visible.filter(place=>place.key===cell);
          const {x,y,key} = entries[0];
          const left = window === 'all' ? 18+x*147 : 26, top = 8+y*82;
          ctx.fillStyle = pale;
          ctx.fillRect(left,top,width,72);
          ctx.strokeStyle = ctx.fillStyle = ink;
          ctx.lineWidth = chosen === 'south' && key === '南東' ? 4 : 1;
          ctx.strokeRect(left,top,width,72);
          ctx.fillText(key,left+12,top+22);
          entries.forEach(({day,heat},i)=>ctx.fillText((day==='early'?'月初 ':'月末 ')+heat,left+12,top+42+i*17));
        }
      })),
]);

const readings = [3,3,3,8,3,3,3,3].map((value,i)=>[i+1,value]);
const rain = [0,0,2,5,3,1,0,0];
const waterByRain = readings.map(([,value],i)=>[rain[i],value]);
const notices = [['上流',4],['中州',2],['下流',6]];
const bins = ['edge','ちょうど4の値',{once:'4以上の側に入れる',twice:'両側に入れる'}];
const bucketed = edge => {
  const values = [2,2,3,4,5,8];
  return [values.filter(value=>value < 4 || (value === 4 && edge === 'twice')),
    values.filter(value=>value >= 4 && value <= 8)];
};
function thin(method) {
  if (method === 'all') return readings;
  if (method === 'skip') return readings.filter(([time])=>time % 2);
  return [readings.slice(0,4),readings.slice(4)].flatMap(group=>{
    const sorted = [...group].sort((a,b)=>a[1]-b[1]);
    const low = sorted[0], high = group.find(row=> row[1] === sorted.at(-1)[1]);
    return low === high ? [low] : [low,high].sort((a,b)=>a[0]-b[0]);
  });
}
const river = changingConditions([
  measurement('番小屋では、水位の変化、雨量との関係、水位の範囲ごとの件数、番所ごとの知らせの数を別々に知りたいそうです。四つの図を作り、横と縦が何を表すか確かめよう。',
    [['chart','掲示に出すもの',{hours:'時刻と水位', rain:'雨量と水位', count:'水位の範囲と件数', stations:'番所と知らせの数'}]],
    ({chart}) => ({
      hours:[['横と縦','時刻と水位'],['最も高かった時刻',readings.reduce((max,row)=>row[1]>max[1]?row:max)[0]+'刻目']],
      rain:[['横と縦','同じ時刻の雨量と水位'],['図に出した組',waterByRain.map(([a,b])=>a+'と'+b).join('、')]],
      count:[['横と縦','水位の範囲と件数'],['高さ4以上の点',readings.filter(([,b])=>b>=4).length+'件']],
      stations:[['横と縦','知らせの数と番所の名'],['知らせが一番多い番所',notices.reduce((max,row)=>row[1]>max[1]?row:max)[0]]],
    })[chart],
    [{chart:'hours'},{chart:'rain'},{chart:'count'},{chart:'stations'}],
    ({chart}) => ({
      hours:()=>points(readings,{xMax:8,yMax:8,xTitle:'時刻',yTitle:'水位',connect:true}),
      rain:()=>points(waterByRain,{xMax:5,yMax:8,xTitle:'雨量',yTitle:'水位'}),
      count:()=>histogram([readings.filter(([,b])=>b<4).length,readings.filter(([,b])=>b>=4).length]),
      stations:()=>bars(notices,8,'番所ごとの知らせの数'),
    })[chart]()),
  measurement('6枚の水位札を、0から4までと、4から8までの箱に分けます。値が4の札を両方に入れた場合と、後ろの箱だけに入れた場合を比べよう。8の札は後ろの箱に入れます。',
    [bins], ({edge}) => {
      const [low,high] = bucketed(edge);
      return [['前の箱',low.length+'件'],['後ろの箱',high.length+'件'],['二つの箱で数えた札',low.length+high.length+'件']];
    }, [{edge:'twice'},{edge:'once'}], ({edge})=>histogram(bucketed(edge).map(bin=>bin.length), edge === 'twice')),
  measurement('8刻分の水位から、掲示に残す点を選びます。全部残す、1刻おきに残す、4刻ずつ区切って低い点と高い点を残す、の三通りを比べよう。短い掲示でも増水の刻が分かるかな。',
    [['thin','残し方',{all:'全部残す',skip:'1・3・5・7刻の点を残す',peaks:'4刻ごとに最低と最高を残す'}]],
    ({thin:method}) => {
      const selected = thin(method);
      const peak = Math.max(...selected.map(([,height])=>height));
      return [['図に残した点', selected.length+'点'],['残った時刻と水位',selected.map(([t,h])=>t+'刻に'+h).join('、')],
        ['図で一番高い水位',peak]];
    }, [{thin:'all'},{thin:'skip'},{thin:'peaks'}], ({thin:method})=>
      points(thin(method),{xMax:8,yMax:8,xTitle:'時刻',yTitle:'水位',connect:true})),
]);

const parchment = [
  {name:'短い知らせ', words:[...Array(8).fill('増水'),...Array(32).fill('岸')]},
  {name:'長い記録', words:[...Array(12).fill('増水'),...Array(108).fill('岸')]},
];
const wordStats = parchment.map(({name,words})=>{
  const count = words.filter(word=>word === '増水').length;
  return {name,count,total:words.length,rate:100*count/words.length};
});
const phrases = ['川は 増水 して いない','川が 増水 した ので 道を 閉じた'];
const useView = ['view','掲示に書くこと',{count:'言葉の回数', context:'言葉の前後も書く'}];
const archive = {
  table: {rows:[['門',8],['橋',5]],unit:'箱'},
  nested: {shelf:{top:['薬草'],bottom:['道具']}},
  route: {trail:[[1,2],[2,3]],origin:'門',unit:'歩'},
  image: {pixels:[[0,1],[1,0]],origin:'橋',unit:'1ます'},
  series: {measurements:[[1,0,[3,5]],[2,0,[4,6]]],axes:['時刻','高さ','地点'],unit:'目盛り'},
};
const fieldsInJapanese = {
  rows:'行と列', unit:'単位', shelf:'棚ごとの品', trail:'道の目盛り', origin:'出発点の目印',
  pixels:'絵のます目', measurements:'観測値の並び', axes:'時刻・高さ・地点の区別',
};
function copyArchive(data, style) {
  const fields = Object.entries(data);
  const copy = JSON.parse(JSON.stringify(style === 'numbers' ? Object.fromEntries(fields.slice(0,1)) : data));
  const copied = Object.keys(copy);
  return [['移した内容',copied.map(key=>fieldsInJapanese[key]).join('、')],['保てた項目の数',copied.length+' / '+fields.length]];
}
const books = changingConditions([
  measurement('書庫に長さが違う知らせが二枚届きました。「増水」と書いた回数と、100語あたりの回数の両方を数えて、どちらの紙に多いと言えるか考えよう。',
    [['mode','数え方',{count:'出てきた回数', rate:'100語あたりの回数'}]], ({mode}) =>
      wordStats.map(row=>[row.name,mode === 'count' ? row.total+'語のうち'+row.count+'回' : '100語あたり'+row.rate+'回（全'+row.total+'語）']),
    [{mode:'count'},{mode:'rate'}], ({mode}) => bars(wordStats.map(row=>[row.name,row[mode]]),20,'「増水」の' + (mode === 'count' ? '回数' : '100語あたりの回数'))),
  measurement('二つの文には同じ言葉が一度ずつ出てきます。掲示を回数だけにした場合と、前後の言葉も写した場合で、川がどうなったと読めるか比べよう。',
    [useView], ({view}) => phrases.map((line,i)=>['知らせ'+(i+1),
      view === 'count' ? line.split(' ').filter(word=>word==='増水').length+'回' : line.replaceAll(' ','')]),
    [{view:'count'},{view:'context'}]),
  measurement('書庫では帳面、棚の内訳、道の地図、地面を写した絵、時刻ごとの観測を別の紙に写します。例の地図と絵と観測を、先頭の項目だけ写したときと、単位や地図の基準も含めて写したときで比べよう。',
    [['source','写す資料',{table:'箱を数えた帳面',nested:'棚の内訳',route:'道を描いた地図',image:'地面を写した絵',series:'時刻と高さごとの観測'}],
      ['style','写し方',{numbers:'最初の項目だけ', structure:'入れ子や基準の札も一緒に写す'}]],
    ({source,style}) => copyArchive(archive[source],style),
    [{source:'route',style:'numbers'},{source:'route',style:'structure'},
      {source:'image',style:'numbers'},{source:'image',style:'structure'},{source:'series',style:'numbers'},{source:'series',style:'structure'}]),
]);

export const workshopObservationChartsExperiments = {
  'workshop-show-a-spatial-measurement-and-a-category-count-in-different-views': maps,
  'workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points': river,
  'workshop-compare-word-rates-and-select-formats-that-preserve-the-data': books,
};

import { changingConditions, measurement } from './workshop-measurements.js';
import { workshopCanvasPicture } from './workshop-observation-charts-experiments.js';

const requests = {
 one: { label: '一席を新しく頼む', seats: 1, id: '青' },
 zero: { label: '人数が0と書かれた札を渡す', seats: 0, id: '白' },
 three: { label: '三席を新しく頼む', seats: 3, id: '白' },
 replay: { label: 'すでに一席を取った藍の札をもう一度渡す', seats: 1, id: '藍' },
};
const requestOptions = Object.fromEntries(Object.entries(requests).map(([name, {label}]) => [name, label]));

function reserve({ request, time }, available = 2) {
  const { seats, id } = requests[request];
  if (id === '藍') return ['最初と同じ受け付けの印を渡す', available, '前と同じ'];
  if (seats < 1) return ['人数を1以上にして渡し直してほしい', available, '追加なし'];
  if (time < 9 || time >= 17) return ['今は新しい札を受け付けられない', available, '追加なし'];
  if (seats > available) return ['希望の席数が空いていない', available, '追加なし'];
  return ['新しい受け付けの印を渡す', available - seats, '1枚追加'];
}

function showReservation({request, hour}) {
  const [notice, seats, updates] = reserve({request, time: Number(hour ?? 12)});
  return [['係の返事', notice],['残った席', seats + '席'],['預ける申込札', updates]];
}

const request = measurement('受付に残席が2席あります。申込札を替えて、旅人への返事、残席、預ける札がどう変わるか見よう。',
  [['request', '渡す申込札', requestOptions]], showReservation,
  [{request:'one'},{request:'zero'},{request:'three'},{request:'replay'}]);

const opening = measurement('この窓口は朝9時から夕方5時の直前まで、新しい申込札を受け付けます。受付済みの札をもう一度見せると、前と同じ返事を受けられます。',
  [['hour','時計の時刻',{early:'朝8時',start:'朝9時',end:'夕方5時'}],
   ['request','渡す札',{one:requests.one.label,replay:requests.replay.label}]],
   ({hour,request})=>showReservation({request,hour:{early:8,start:9,end:17}[hour]}),
   [{hour:'early',request:'one'},{hour:'start',request:'one'},{hour:'end',request:'one'},{hour:'end',request:'replay'}]);

const replies = measurement('窓口では、印を受け取って帰った旅人に「便が変わったら知らせる」と約束できるようにします。新しい欄を作る時、旧い札を渡した人がいつもの印を使えるか試そう。',
 [['form','窓口の新しい決まり',{must:'すべての申込札に知らせの希望を書く',optional:'希望の欄が空いた申込札も受ける'}],
  ['card','旅人が渡す札',{old:'知らせの欄がない古い様式の札',yes:'知らせがほしいと書いた札',no:'知らせはいらないと書いた札'}]],
 ({form,card})=>{
  const accepted=form==='optional'||card!=='old';
  return [['受け付けの返事',accepted?'今までと同じ印を渡す':'欄がないため札を返す'],
   ['便が変わった時',!accepted?'予約を受けていない':card==='yes'?'知らせる':'知らせは送らない']];
 },[{form:'must',card:'old'},{form:'optional',card:'old'},{form:'optional',card:'yes'},{form:'optional',card:'no'}]);

const reload = measurement('翌朝、前の様式で受け付けた申込と、新しい知らせの札を帳面から読み返します。昨日の希望を残す場合も取り消す場合も、便の申込は続くか試そう。',
 [['card','棚から読み直す申込',{old:'以前の様式の申込',yes:'知らせを頼んだ申込'}],
  ['change','旅人から届いた連絡',{keep:'新しい連絡なし',undo:'知らせを取り消したい'}]],
 ({card,change})=>[['便の申込','受け付けた印は変わらない'],
  ['読み直した後の希望',card==='yes'&&change==='keep'?'知らせる':'知らせは送らない']],
 [{card:'old',change:'keep'},{card:'yes',change:'keep'},{card:'yes',change:'undo'}]);

const failures = measurement('受付の係を交代します。空いた席、札に書かれた人数、もう渡した印を見ながら、旅人に返す言葉と残席を比べよう。',
 [['request','持って来た申込札',{zero:requests.zero.label,one:requests.one.label,replay:requests.replay.label}],
  ['free','窓口にある空席',{empty:'空きはない',some:'空きが2席ある'}]],
 ({request,free})=>{
  const [notice,seats]=reserve({request,time:12},free==='empty'?0:2);
  return [['旅人への返事',notice],['残席',seats+'席']];
 },[{request:'zero',free:'empty'},{request:'one',free:'empty'},{request:'replay',free:'empty'},{request:'one',free:'some'}]);

const settle = measurement('舟の印が戻らず、申し込んだ旅人が待っています。同じ申込札を読み直し、控えの状態に応じて案内を返そう。',
 [['evidence','窓口で分かったこと',{stamped:'印を押した控えと申込札が一致した',unknown:'船着き場と連絡できず、控えを確認できない',fault:'窓口の道具が途中で動かなくなった'}]],
 ({evidence})=>[
  ['旅人に伝えること',{stamped:'前と同じ印を渡す',unknown:'受付済みか確認中。控えが読める窓口を案内する',fault:'今は結果を確認できない。窓口の係に相談できる'}[evidence]],
  ['係が残す控え',evidence==='fault'?'起きた時刻と、どの作業中だったかを点検用に記す':'最後に確かめた状態を記す'],
  ['新しく席を取ったか','取っていない'],
 ],[{evidence:'stamped'},{evidence:'unknown'},{evidence:'fault'}]);

const diagrams = {
 parts: ['道具の役割とできる操作', '便には時刻、申込札には取り消しの仕事がある。札は便一つに属する'],
 records: ['帳面に残しておく内容', '申込札は便番号を記し、同じ番号の便が便の帳面にあることを確かめる'],
 flow: ['札が手元へ戻るまでの順番', '旅人 → 窓口 → 帳面の係。結果は帳面の係 → 窓口 → 旅人'],
};
function diagramPicture({figure}) {
  return workshopCanvasPicture(diagrams[figure][0], context => {
    context.strokeStyle = '#305c50';
    context.fillStyle = '#244b46';
    const box = (x,y,width,labels) => {
      const height = 15 + labels.length * 21;
      context.strokeRect(x,y,width,height);
      for (const [index,label] of labels.entries()) context.fillText(label,x+9,y+20+index*21);
    };
    if (figure === 'flow') {
      box(11,35,70,['旅人']);
      box(124,35,70,['窓口']);
      box(237,35,73,['帳面の係']);
      context.fillText('→',95,55);
      context.fillText('→',208,55);
      context.fillText('←',95,96);
      context.fillText('←',208,96);
      context.fillText('申込札を送り、受け付けの印を戻す',29,126);
    } else if (figure === 'parts') {
      box(11,35,100,['舟の便','時刻を読む']);
      box(208,35,102,['申込札','取り消す']);
      context.fillText('1 — 0以上',122,68);
    } else {
      box(11,35,100,['便の帳面','便番号・時刻']);
      box(202,35,108,['申込の帳面','札番号・便番号']);
      context.fillText('← 同じ番号',122,68);
    }
  });
}

const diagram = measurement('窓口を引き継ぐ人に、道具の役割、帳面に書くこと、札を渡す順を伝えます。相談に合わせて、開く見取り図を替えよう。',
 [['figure','机で開く見取り図',Object.fromEntries(Object.entries(diagrams).map(([key,[label]])=>[key,label]))]],
 ({figure})=>[['見取り図で確かめたこと',diagrams[figure][1]]],Object.keys(diagrams).map(figure=>({figure})),diagramPicture);

const relation = measurement('帳面には朝の便と夕方の便があります。窓口は一枚の申込札を必ず一つの便に結び、どちらにも申込が0件以上あってよいと決めました。札の置き方を試そう。',
 [['booking','藍の申込札を結び付ける先',{both:'朝の便と夕方の便',none:'まだ結び付けない',single:'朝の便だけ'}]],
 ({booking})=>{
  const chosen={both:2,none:0,single:1}[booking];
  return [['藍の札で朝と夕方の何便を押さえたか',chosen+'便'],
   ['この置き方で受付を続けられるか',chosen===1?'一便の正式な申込として引き継げる':'札と便の関係を直す必要がある'],
   ['取り消しを受け付ける場所','便の時刻の欄ではなく、藍の申込札']];
 },[{booking:'both'},{booking:'none'},{booking:'single'}]);

export const ferryOfficeModels = {
 'workshop-write-an-operation-contract-and-check-data-and-time-invariants': changingConditions([request,opening]),
 'workshop-extend-a-reservation-api-without-changing-older-callers': changingConditions([replies,reload]),
 'workshop-choose-clear-errors-and-recover-internally-when-the-contract-allows-it': changingConditions([failures,settle]),
 'workshop-choose-class-entity-and-sequence-diagrams-for-a-ferry-reservation': changingConditions([diagram,relation]),
};

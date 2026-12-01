import {changingConditions, measurement} from './workshop-measurements.js';

const sailings = [
  {id:'east',name:'東便',time:'09:10',notice:'東の桟橋で待つ'},
  {id:'west',name:'西便',time:'09:35',notice:'西の桟橋で待つ'},
];
const bookings = [
  {id:'赤',sailing:'east'},
  {id:'青',sailing:'east'},
  {id:'白',sailing:'west'},
];

const reservationExperiments = changingConditions([
  measurement('東便の出発を「09:20」に変更します。予約札は東便に二枚、西便に一枚あります。時刻を便の台帳だけに書く場合と、予約札にも書く場合で、一か所だけ直したあとに何と読めるでしょう？',
    [['store','時刻を書く場所',{lookup:'便の台帳だけに書く',copy:'予約札にも写す'}]], ({store}) => {
      const before = new Map(sailings.map(sailing => [sailing.id,sailing.time]));
      const current = new Map(before).set('east','09:20');
      const seen = bookings.map((booking,i) => {
        const followsCurrentTime = store === 'lookup' || i === 0;
        return [booking.id,(followsCurrentTime ? current : before).get(booking.sailing)];
      });
      const old = bookings.filter((booking,i) => seen[i][1] !== current.get(booking.sailing)).length;
      return [...seen.map(([id,time]) => [id + 'の予約札から読める時刻',time]),['古い時刻を案内する予約札',old + '枚']];
    }, [{store:'lookup'},{store:'copy'}]),
  measurement('旅人が「東便の案内を一枚ください」と頼みます。次の旅人は、九時半以降に出る便を知りたいそうです。便の番号で一枚取る棚と、時刻を順に調べる棚を使い分けましょう。',
    [['request','旅人の頼み',{named:'東便の案内',late:'九時半以降の便'}],
     ['way','探し方',{number:'便の番号で棚から取る',scan:'案内を順に調べる'}]], ({request,way}) => {
      const notices = new Map(sailings.map(sailing => [sailing.id,sailing]));
      const examined = way === 'scan' ? [...notices.values()] : request === 'named' ? [notices.get('east')] : [];
      const found = examined.filter(sailing => request === 'named' ? sailing.id === 'east' : sailing.time >= '09:30');
      return [['読んだ案内の枚数',examined.length],
        ['渡した案内',found.map(sailing => [sailing.name,sailing.time,sailing.notice].join(' ')).join('、') || '便の番号が分からない']];
    }, [{request:'named',way:'number'},{request:'named',way:'scan'},{request:'late',way:'number'},{request:'late',way:'scan'}]),
]);

const locationLots = [
  {place:'東',kind:'薬草',copies:25000,amount:4},
  {place:'東',kind:'布',copies:25000,amount:6},
  {place:'西',kind:'薬草',copies:25000,amount:5},
  {place:'西',kind:'布',copies:25000,amount:7},
  {place:'北',kind:'薬草',copies:25000,amount:4},
  {place:'北',kind:'布',copies:25000,amount:6},
  {place:'南',kind:'薬草',copies:25000,amount:5},
  {place:'南',kind:'布',copies:25000,amount:7},
];
function tallyLots(lots) {
  const count = lots.reduce((sum,lot) => sum + lot.copies,0);
  const sum = lots.reduce((total,lot) => total + lot.copies * lot.amount,0);
  return {count,sum,mean:sum / count};
}
const groupExperiments = changingConditions([
  measurement('四つの荷置き場から、薬草と布の荷札が届きました。全部で二十万枚あります。調べたい場所と品を決め、札を数えた枚数とひと荷あたりの平均を比べましょう。',
    [['place','調べる場所',{all:'四か所すべて',east:'東',west:'西'}],
     ['item','調べる品',{all:'薬草と布',herbs:'薬草だけ'}]], ({place,item}) => {
      const lots = locationLots.filter(lot => (place === 'all' || lot.place === {east:'東',west:'西'}[place])
        && (item === 'all' || lot.kind === '薬草'));
      const {count,sum,mean} = tallyLots(lots);
      return [['札の枚数',count],['荷物の合計',sum],['ひと荷あたりの平均',mean]];
    }, [{place:'all',item:'all'},{place:'east',item:'all'},{place:'west',item:'all'},{place:'east',item:'herbs'}]),
  measurement('見本として、東の係は二枚、西の係は八枚の札を数えました。係ごとの平均だけを受け取った場合と、合計と枚数を受け取った場合で、十枚全体の平均がどうなるか試しましょう。',
    [['method','係からもらうもの',{means:'それぞれの平均だけ',totals:'合計と枚数'}]], ({method}) => {
      const eastLots = [{copies:2,amount:4}];
      const westLots = [{copies:8,amount:9}];
      const east = tallyLots(eastLots);
      const west = tallyLots(westLots);
      const answer = method === 'means' ? (east.mean + west.mean) / 2 : (east.sum + west.sum) / (east.count + west.count);
      return [['東の集計',east.count + '枚で合計' + east.sum],['西の集計',west.count + '枚で合計' + west.sum],
        ['出した平均',answer],['十枚の札をまとめて数えた平均',tallyLots([...eastLots,...westLots]).mean]];
    }, [{method:'means'},{method:'totals'}]),
]);

const supportNotes = [
  {id:'1',elapsed:6,unit:'days'},
  {id:'2',elapsed:48,unit:'hours'},
  {id:'2',elapsed:48,unit:'hours'},
  {id:'3',elapsed:null,unit:'days'},
];
const supportExperiments = changingConditions([
  measurement('三人からの相談を帳面にまとめます。二番は二つの窓口に同じ連絡があり、三番は連絡日が空欄です。時間を日に直すか、空欄と重複をどう扱うか選び、分かった値で平均を出しましょう。',
    [['unit','時間で書かれた値',{convert:'日に直す',keep:'数字をそのまま使う'}],
     ['blank','空欄',{unknown:'不明のまま残す',zero:'ゼロと数える'}],
     ['duplicate','同じ相談の札',{fold:'一枚にまとめる',keep:'両方を数える'}]], ({unit,blank,duplicate}) => {
      const notes = duplicate === 'fold' ? [...new Map(supportNotes.map(note => [note.id,note])).values()] : supportNotes;
      const days = notes.map(note => note.elapsed === null ? blank === 'zero' ? 0 : null
        : unit === 'convert' && note.unit === 'hours' ? note.elapsed / 24 : note.elapsed);
      const known = days.filter(value => value !== null);
      return [['数えた札',notes.length + '枚'],['分からない記録',days.length - known.length + '枚'],
        ['平均として出た数字',Number((known.reduce((a,b) => a+b,0) / known.length).toFixed(2))]];
    }, [{unit:'keep',blank:'unknown',duplicate:'fold'},{unit:'convert',blank:'zero',duplicate:'keep'},
      {unit:'convert',blank:'unknown',duplicate:'fold'}]),
  measurement('窓口では、相談の日にどんな手伝いが要りそうか見積もります。前の月の札で空欄の扱いを決めた場合と、後から結果が分かった札まで使った場合で、その日の係が使える情報を比べましょう。',
    [['source','やり方を決める札',{early:'その日までに届いた札',late:'一か月後の結果も書いた札'}]], ({source}) => {
      const available = [{day:0,value:2},{day:0,value:6},{day:30,value:1}].filter(note => source === 'late' || note.day === 0);
      return [['集めた札',available.length + '枚'],['相談の日にまだなかった札',available.filter(note => note.day > 0).length + '枚'],
        ['空欄に入れる数字',Number((available.reduce((sum,note) => sum + note.value,0) / available.length).toFixed(2))]];
    }, [{source:'early'},{source:'late'}]),
  measurement('北と南には百人ずついます。窓口へ来た人の記録だけで、地区全体のことが分かるでしょうか？ 南の別の窓口で聞いた二十人分を加える前と後で、何人分の記録が足りないか、記録上で手伝いが必要だった割合と一緒に見ましょう。',
    [['source','集める窓口',{desk:'最初の窓口だけ',extra:'南の別の窓口も足す'}]], ({source}) => {
      const south = source === 'extra' ? {seen:40,need:14} : {seen:20,need:4};
      return [['北の記録で手伝いが必要だった割合','20％'],['南の記録で手伝いが必要だった割合',south.need * 100 / south.seen + '％'],
        ['南でまだ記録がない人',100 - south.seen + '人']];
    }, [{source:'desk'},{source:'extra'}]),
]);

export const workshopRecordExperiments = {
  'workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service':reservationExperiments,
  'workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis':groupExperiments,
  'workshop-clean-support-records-and-keep-track-of-whose-data-is-missing':supportExperiments,
};

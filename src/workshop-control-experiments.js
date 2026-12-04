import {changingConditions, measurement} from './workshop-measurements.js';
import {lanternSampleStatus} from './workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band.js';

const lampNames = {on:'点灯',off:'消灯',unknown:'未確認'};
const lamps = changingConditions([
  measurement('橋の灯りが、雲の通るたびにちらつきます。一つの境目で点けたり消したりする場合と、暗くなって点ける境目と、明るくなって消す境目を離した場合を試しましょう。',
    [['rule','灯りの決まり',{single:'400を境にする',band:'350未満で点け、450を超えたら消す'}],
     ['sky','空の様子',{cloud:'雲が出たり消えたりする',dusk:'夕方から夜明けまで'}]], ({rule,sky}) => {
      const input = sky === 'cloud' ? [300,395,405,395,405,460] : [500,400,300,400,500];
      let state = 'off';
      let changes = 0;
      const trace = input.map(value => {
        const next = rule === 'band' ? lanternSampleStatus(value,state) : value < 400 ? 'on' : 'off';
        changes += Number(next !== state);
        state = next;
        return lampNames[state];
      });
      return [['測った明るさ',input.join(' → ')],['灯りの様子',trace.join(' → ')],['点灯と消灯を切り替えた回数',changes]];
    }, [{rule:'single',sky:'cloud'},{rule:'band',sky:'cloud'},{rule:'band',sky:'dusk'}]),
  measurement('暗くなれば点灯の合図を出します。測る道具の返事がおかしい場合と、合図は届いても灯りが壊れている場合を試しましょう。',
    [['sensor','測る道具',{dark:'暗さを測れた',bad:'決めた範囲の外の値が出た'}],
     ['lamp','灯りの部品',{works:'つながっている',broken:'壊れている'}]], ({sensor,lamp}) => {
      const signal = lanternSampleStatus(sensor === 'dark' ? 300 : -1,'off');
      return [['灯りに出した指示',signal === 'unknown' ? '測り直すまで指示なし' : lampNames[signal]],
        ['目で見た灯り',signal === 'on' && lamp === 'works' ? '点いた' : '点いていない']];
    }, [{sensor:'dark',lamp:'works'},{sensor:'dark',lamp:'broken'},{sensor:'bad'}]),
]);

function bellTrace(duration) {
  let available = 0;
  const caught = [];
  for (const time of [0,1,3]) {
    if (time < available) continue;
    caught.push(time);
    available = time + duration;
  }
  return caught;
}

const bells = changingConditions([
  measurement('鐘が時刻0、1、3に鳴ります。係が応じている間に次の鐘が鳴ると、この見本では聞き逃します。鐘が鳴ったときに時刻だけ控える場合と、その場で報告まで書く場合を試しましょう。',
    [['work','鐘が鳴った直後',{report:'その場で報告を全部書く（三拍）',note:'時刻だけ控える（一拍）'}]], ({work}) => {
      const heard = bellTrace(work === 'note' ? 1 : 3);
      return [['控えた時刻',heard.join('、')],['聞き逃した回数',3 - heard.length],
        ['後で書く報告',work === 'note' ? heard.length + '件' : 'なし']];
    }, [{work:'report'},{work:'note'}]),
  measurement('帳面の二行目で作業が途切れました。鐘が鳴った場合、二行目に手伝いを呼ぶ印があった場合、二行目に読めない文字があった場合を試します。途中の行を控えるかも選び、どこから続けられるか確かめましょう。',
    [['cause','止まった理由',{bell:'外で鐘が鳴った',ask:'二行目に手伝いを呼ぶ印があった',damaged:'二行目が読めなかった'}],
     ['save','途中の行',{keep:'行番号を控える',lose:'控えない'}]], ({cause,save}) => {
      const line = 2;
      const resumed = save === 'lose' ? '続きの行が分からない' : cause === 'ask' ? line + 1 : line;
      return [['先にしたこと',{bell:'鐘の時刻を記録',ask:'呼ばれた手伝いを済ませた',damaged:'文字を直した'}[cause]],
        ['再開する行',resumed]];
    }, [{cause:'bell',save:'keep'},{cause:'ask',save:'keep'},{cause:'damaged',save:'keep'},{cause:'bell',save:'lose'}]),
]);

function sharedDesk(rule, holdTime) {
  let remaining = holdTime;
  let ordinary = 3;
  const timeline = [];
  while (remaining) {
    if (rule === 'boost' || ordinary === 0) {
      remaining--;
      timeline.push('台帳を使っていた係');
    } else {
      ordinary--;
      timeline.push('片づけの係');
    }
  }
  return timeline;
}
const resources = changingConditions([
  measurement('工房は五拍以内に点検を終え、結果の札を棚に残します。いつもの点検は三拍で札を二枚、忙しい日は点検が五拍で札を四枚使います。先に空けておく時間と棚を変え、忙しい日も収まるか試しましょう。',
    [['day','点検の日',{calm:'いつもの日',busy:'忙しい日'}],
     ['plan','先に空けるもの',{small:'三拍と二枚分',room:'五拍と四枚分'}]], ({day,plan}) => {
      const [time,count] = day === 'busy' ? [5,4] : [3,2];
      const [minutes,slots] = plan === 'room' ? [5,4] : [3,2];
      const missing = [time > minutes ? '時間' : '',count > slots ? '棚' : ''].filter(Boolean);
      return [['点検にかかる時間',time + '拍'],['棚に置く札',count + '枚'],['足りないもの',missing.join('と') || 'なし']];
    }, [{day:'calm',plan:'small'},{day:'busy',plan:'small'},{day:'busy',plan:'room'}]),
  measurement('急ぎの係は、別の係が使っている台帳を待っています。台帳を持っている係は、片づけの係にも先を譲る決まりです。待たせている間だけ台帳を持つ係を優先する場合や、記入を短くする場合を試しましょう。',
    [['rule','係に渡す順',{usual:'いつもの順',boost:'台帳を持つ係を先にする'}],
     ['hold','台帳を使い終えるまで',{'1':'一拍','2':'二拍'}]], ({rule,hold}) => {
      const trace = sharedDesk(rule,Number(hold));
      return [['台帳が空くまでの順',trace.join(' → ')],['急ぎの係が待った時間',trace.length + '拍']];
    }, [{rule:'usual',hold:2},{rule:'boost',hold:2},{rule:'boost',hold:1}]),
]);

function periodicWork(load,order) {
  const plans = load === 'busy' ? [[3,2],[4,2]] : [[4,1],[5,2]];
  const tasks = [];
  const timeline = [];
  for (let time = 0; time < 20; time++) {
    plans.forEach(([period,duration],i) => {
      if (time % period === 0) tasks.push({i,release:time,deadline:time + period,left:duration,start:null,finish:null});
    });
    const ready = tasks.filter(task => task.left > 0).sort((a,b) =>
      (order === 'short' ? a.i - b.i : b.i - a.i) || a.release - b.release);
    const current = ready[0];
    timeline.push(current ? ['灯','水'][current.i] : '休');
    if (!current) continue;
    current.start ??= time;
    if (--current.left === 0) current.finish = time + 1;
  }
  const misses = tasks.filter(task => task.deadline <= 20 && (task.finish === null || task.finish > task.deadline)).length;
  const starts = tasks.filter(task => task.i === 1 && task.start !== null).map(task => task.start - task.release);
  return [['各拍の作業',timeline.join(' ')],['締切に遅れた仕事',misses + '件'],
    ['水車係が取りかかるまでの待ち',starts.join('、') + '拍'],
    ['水車係の待ちの幅',Math.max(...starts) - Math.min(...starts) + '拍']];
}
const jobs = changingConditions([
  measurement('灯りの点検は四拍ごとに一拍、水車の見回りは五拍ごとに二拍かかります。一人で二十拍動きます。灯りを先にする場合と、水車を先にする場合を試して、最初にどちらへ行くかと締切を比べましょう。',
    [['order','二件が重なったら',{short:'灯りを先にする',long:'水車を先にする'}]],
    ({order}) => periodicWork('normal',order), [{order:'short'},{order:'long'}]),
  measurement('忙しい日は灯りが三拍ごと、水車が四拍ごとになります。どちらも一回に二拍かかります。いつもの日と比べ、締切に遅れた回数と、水車係が取りかかるまで待った時間を調べましょう。',
    [['load','点検の日',{normal:'いつもの日',busy:'忙しい日'}]],
    ({load}) => periodicWork(load,'short'), [{load:'normal'},{load:'busy'}]),
]);

export const workshopControlExperiments = {
  'workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band':lamps,
  'workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record':resources,
  'workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop':bells,
  'workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter':jobs,
};

import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const blue = [58, 116, 145];
const gold = [205, 140, 62];
const pale = [230, 222, 201];
const strip = (colors, caption) => colorGrid(colors, colors.length, caption, 33);

const target = 5;
const shortage = (shelf, timely) => Math.max(0, target - shelf - timely);
const supply = changingConditions([
  measurement('倉には朝、箱が4つありました。今日はまだ出していないときと、3箱を送り出したときで、明朝までに頼む箱の数を比べよう。',
    [['sent', '倉から送り出した箱', {0: '0箱', 3: '3箱'}]], ({sent}) => {
      const shelf = 4 - Number(sent);
      return [['今ある箱', shelf + '箱'], ['翌朝までに頼む箱', shortage(shelf, 0) + '箱']];
    }, [{sent: 0}, {sent: 3}], ({sent}) => strip(Array.from({length: target}, (_, index) =>
      index < 4 - Number(sent) ? blue : pale), '今ある箱と明朝までの空き')),
  measurement('今は倉に1箱あります。4箱の便をすでに頼んだ場合と、まだ頼んでいない場合を試そう。頼んだ荷を数えず、同じ便を重ねて頼んだ場合も確かめてね。',
    [['pending', '先に頼んだ箱', {0: 'まだない', 4: '4箱が翌朝までに届く'}],
      ['order', '次の注文', {check: '届く予定を見て決める', repeat: '予定を見ずに4箱頼む'}]],
    ({pending, order}) => {
      const incoming = Number(pending);
      const added = order === 'check' ? shortage(1, incoming) : 4;
      return [['今ある箱', '1箱'], ['新しく頼む箱', added + '箱'], ['明朝そろう見込み', 1 + incoming + added + '箱']];
    }, [{pending: 0, order: 'check'}, {pending: 4, order: 'check'}, {pending: 4, order: 'repeat'}]),
  measurement('頼んだ4箱が翌朝の荷出しに間に合わなくなりました。近くの倉なら4箱を貸せますが、運び賃が銅貨2枚かかります。係に渡す知らせと、係が支払いを認めた前後の帳面を確かめよう。',
    [['authority', '倉の係の返事', {wait: '返事を待っている', yes: '運び賃を払って借りる', no: '今は借りない'}]],
    ({authority}) => {
      const lent = authority === 'yes' ? shortage(1, 0) : 0;
      const remaining = shortage(1, lent);
      return [['倉の係への知らせ', '船の4箱は遅れる。近くの倉から借りるには銅貨2枚が必要'],
        ['運び賃', (lent ? 2 : 0) + '枚'], ['借りる箱', lent + '箱'], ['翌朝に使える箱', 1 + lent + '箱'],
        ['明朝までに', remaining ? 'あと' + remaining + '箱必要' : '必要な箱がそろう']];
    }, [{authority: 'wait'}, {authority: 'yes'}, {authority: 'no'}]),
]);

const appearances = {missing: '見つからなかったことを小さな声と伏せた顔で知らせる', found: '見つかったことを明るい声で知らせる'};
const deliveryOptions = {right: '右の荷を運ぶ', hatch: '右の受け取り口で受け取る', wait: 'ここで待つ'};
const talk = changingConditions([
  measurement('人形が探し物の結果を知らせます。荷があるときとないときで、どんな声や顔の印を出すか見てね。知らせを聞いた旅人は黙っています。',
    [['result', '棚を探した結果', {missing: '荷がない', found: '荷があった'}]], ({result}) => [
      ['人形の知らせ', appearances[result]], ['旅人から確かめられたこと', '返事はまだない。助けが要るか尋ねる'],
    ], [{result: 'missing'}, {result: 'found'}], ({result}) =>
      strip([result === 'found' ? blue : gold, pale], '荷を探した結果と、旅人の返事')),
  measurement('旅人が右を指し「そちら」と言いました。手を上げるのは待ってほしい合図にもなります。人形が何をするつもりか先に伝え、旅人の返事を変えて試そう。',
    [['reply', '人形が聞き返したときの返事', {none: 'まだ返事がない', right: '右の荷を運んで', hatch: '右の受け取り口へ', wait: 'そこで待って'}]],
    ({reply}) => {
      const candidates = reply === 'none' ? Object.values(deliveryOptions) : [deliveryOptions[reply]];
      return [['身ぶりと言葉から残る候補', candidates.join('、')],
        ['人形がすること', candidates.length === 1 ? candidates[0] : '荷は動かさず、どれか選んでもらう']];
    }, [{reply: 'none'}, {reply: 'right'}, {reply: 'hatch'}, {reply: 'wait'}]),
  measurement('人形が運び先を知らせます。声だけで案内する場合と、同じ内容を文字札にも出す場合を試そう。鐘が鳴って声が届かないときも、運ぶ前に確かめられるかな。',
    [['method', '人形の知らせ方', {voice: '声だけ', both: '声と文字札'}],
      ['hearing', '周りの音', {clear: '声が届く', noisy: '鐘で声が届かない'}]],
    ({method, hearing}) => {
      const heard = hearing === 'clear';
      const read = method === 'both';
      return [['旅人が受け取った知らせ', heard || read ? '右の荷を受け取り口へ運んでよいですか' : '運び先は分からない'],
        ['その場でできること', heard || read ? '運んでよいか選ぶ・やめる' : '荷は動かさず、別の伝え方を頼む']];
    }, [{method: 'voice', hearing: 'clear'}, {method: 'voice', hearing: 'noisy'}, {method: 'both', hearing: 'noisy'}]),
]);

const services = {
  path: {record: '今いる広場と、行きたい場所', offer: '通れる道を二つ示す', pending: '道を選ぶ'},
  boat: {record: '乗りたい時刻と人数', offer: '空いている便を一つ示す', pending: '予約を入れるか決める'},
  person: {record: '相談したい用件', offer: '係の札を示す', pending: '人に相談する'},
};
const shops = [
  {name: '楡の店', walk: 3, price: 6, sponsor: false},
  {name: '舟の店', walk: 7, price: 3, sponsor: true},
];
const adviser = changingConditions([
  measurement('案内所には、道を調べる札、舟を探す札、係につなぐ札があります。旅人の用件を切り替え、人形が何を聞き、旅人がその後何を選べるか試そう。',
    [['request', '相談したいこと', {path: '道を探す', boat: '乗る舟を探す', person: '係と話す'}]],
    ({request}) => {
      const answer = services[request];
      return [['人形が尋ねること', answer.record], ['人形がすること', answer.offer], ['旅人が決めること', answer.pending]];
    }, [{request: 'path'}, {request: 'boat'}, {request: 'person'}],
    ({request}) => strip(Object.keys(services).map(key => key === request ? blue : pale), '道、舟、係の札')),
  measurement('二つの店を案内します。近い店を尋ねた旅人と、安い店を尋ねた旅人がいます。舟の店が案内所へ銅貨を出していることを優先すると、勧める店や理由はどう変わるかな。',
    [['aim', '旅人が大事にすること', {walk: '近さ', price: '安さ'}],
      ['rule', '人形が先に見ること', {visitor: '旅人の希望', sponsor: '案内所への銅貨'}]],
    ({aim, rule}) => {
      const ranked = [...shops].sort((a, b) => rule === 'sponsor' ? Number(b.sponsor) - Number(a.sponsor) : a[aim] - b[aim]);
      const reason = rule === 'sponsor' ? '案内所へ銅貨を出している' : aim === 'walk' ? '広場から近い' : '品が安い';
      return [['先に勧める店', ranked[0].name], ['勧めた理由', reason], ['旅人が選べる店', shops.map(shop => shop.name).join('、')]];
    }, [{aim: 'walk', rule: 'visitor'}, {aim: 'price', rule: 'visitor'}, {aim: 'walk', rule: 'sponsor'}]),
  measurement('案内人形は奥の小窓にいて、旅人からは誰が返事をしたか分かりません。初めに人形だと伝える場合と、相談を受けた後で伝える場合を比べます。旅人が人の係を頼む手順も試そう。',
    [['when', '人形だと伝える時', {early: '最初に返事する時', late: '相談を受けた後'}],
      ['choice', '旅人の選び方', {stay: 'ここで相談する', handoff: '人の係と話す'}]],
    ({when, choice}) => [['初めの返事', when === 'early' ? '案内人形です。係とも話せます' : 'ご用件は何ですか'],
      ['誰が答えたか分かった時', when === 'early' ? '用件を話す前' : '用件を話した後'],
      ['その後', choice === 'handoff' ? '人の係が用件を聞く' : '人形が相談を受け、旅人が提案を確かめる']],
    [{when: 'late', choice: 'stay'}, {when: 'early', choice: 'stay'}, {when: 'early', choice: 'handoff'}]),
]);

export const workshopWarehouseAndHelpExperiments = {
  'workshop-account-for-the-crates-already-due-before-ordering-more': supply,
  'workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you': talk,
  'workshop-show-who-is-answering-and-keep-the-choice-with-the-person': adviser,
};

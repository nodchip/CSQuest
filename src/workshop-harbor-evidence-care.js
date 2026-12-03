import { changingConditions, measurement } from './workshop-measurements.js';

const cases = [
 {name:'ミナ', use:'東', status:'延期'},
 {name:'セイ', use:'東', status:'受付'},
 {name:'ユイ', use:'東', status:'受付'},
 {name:'アキ', use:'西', status:'延期'},
];
const audience = measurement('三人が東の窓口、一人が西の窓口を使いました。係の控えを作る時と、広場に数だけを出す時で、読む人に何が分かるかを比べよう。',
 [['place','知らせを載せる場所',{log:'案内の道具を点検する帳面',export:'窓口から集計係へ渡す控え',public:'広場の掲示'}],
  ['detail','添えること',{all:'数のほかに、一枚ずつ名前も出す',summary:'使った人の数を出す'}]],
 ({place,detail})=>{
  const many=cases.filter(person=>person.use==='東').length, few=cases.length-many;
  const listed=detail==='all'?cases.map(person=>person.name).join('、'):'名前を出さない';
  return [['載った情報',listed],
   ['数えた人',place==='public'&&detail==='summary'?cases.length+'人。西だけの数字は掲示しない':'東 '+many+'人、西 '+few+'人'],
   ['読む範囲',{log:'道具を調べる係',export:'頼まれた人数を数える係',public:'広場へ来た旅人'}[place]]];
 },[{place:'log',detail:'all'},{place:'export',detail:'all'},{place:'export',detail:'summary'},{place:'public',detail:'summary'}]);
const retention = measurement('掲示の名前は取り除きました。けれど、先月の写しはまだ違う棚にあります。係ごとに棚を確かめ、古い控えを片付ける前後で何が見えるか調べよう。',
 [['age','控えの状態',{old:'先月の全員の写しが保管棚に残っている',cleared:'期限の過ぎた先月の写しを処分した'}],
  ['role','棚を確かめる係',{clerk:'人数の集計を頼まれた係',keeper:'期限が来た写しを管理する係'}]],
 ({age,role})=>[
  ['今の集計',cases.length+'人'],
  ['今開ける写し',role==='clerk'?'集計の紙だけ。名簿は開けない':
   age==='cleared'?'期限の過ぎた先月の写しはもうない':'先月の写しが一冊残っているので、期限を調べる'],
 ],[{age:'old',role:'clerk'},{age:'old',role:'keeper'},{age:'cleared',role:'keeper'}]);

const restore = measurement('13時に港の窓口が止まりました。台帳の写しを開いて、失った仕事は6時間以内か、窓口は45分以内に戻せるかを確かめよう。',
 [['copy','取り出す写し',{dawn:'朝6時の写し',morning:'朝8時の写し'}],
  ['plan','受付を開ける準備',{ready:'33分で窓口を開ける手順',late:'52分掛かる手順'}]],
 ({copy,plan})=>{
  const lost=13-(copy==='dawn'?6:8);
  const minutes=plan==='ready'?33:52;
  return [['この写しで戻せない時間',lost+'時間'],
   ['戻る時刻まで',minutes+'分'],
   ['両方の約束を守れたか',lost<=6&&minutes<=45?'二つとも間に合った':'目標を超えたものがある']];
 },[{copy:'dawn',plan:'ready'},{copy:'morning',plan:'late'},{copy:'morning',plan:'ready'}]);

const backups = [
 { id:1, hour:6 },{ id:2, hour:8 },{ id:3, hour:11 },
];
const inspect = measurement('朝8時に台帳を二件写してから、11時にもう一件を受け付けました。別の棚の台帳を開き、開けたとしてもどこまで戻ったか確かめよう。',
 [['source','開く帳面',{main:'港で使っていた元の台帳',copy:'朝8時の写し',expired:'期限が来て処分した古い写し'}]],
 ({source})=>{
  const restored=backups.filter(record=>source==='main'||(source==='copy'&&record.hour<=8));
  return [['読める控えの番号',restored.map(record=>record.id).join('、')||'なし'],
   ['確かめること',restored.length?'控えが読めるか、足りない番号がないか点検する':'棚にない写しでは窓口を開けない']];
 },[{source:'main'},{source:'copy'},{source:'expired'}]);

const roles = {
 host:['保管庫を預かる係','棚の用意、手入れ、決めた早さで控えを戻す'],
 port:['港で台帳を持つ係','渡す行と、読む人、期限が切れた控えを選ぶ'],
 both:['両方の係が集まる机','止まった時の知らせ方と、どこで控えを試すかを決める'],
};
const custody=measurement('川辺の保管庫に、港の台帳を置けることになりました。預かった係と港の係がそれぞれ何をするか、受け渡しの控えを開こう。',
 [['role','控えを開く係',Object.fromEntries(Object.entries(roles).map(([key,[label]])=>[key,label]))]],
 ({role})=>[['引き受ける仕事',roles[role][1]]],Object.keys(roles).map(role=>({role})));

const move = measurement('川辺の保管庫が閉まる日を決めました。別の棚へ移した場合と、元の棚だけにある場合を試し、必要な控えの引き継ぎと期限後の扱いを確かめよう。',
 [['copies','港が読める予備の控え',{one:'川辺の棚だけにある',second:'控えと開く人の決まりを別の棚にも移した'}],
  ['event','今日の状況',{closed:'川辺の保管庫が止まった',end:'約束した期間が終わった'}]],
 ({copies,event})=>[['港が使える台帳',copies==='second'?'別の棚にある、港の係が開ける控え':event==='closed'?'控えは今読めない':'契約を終える前に控えを用意する必要がある'],
  ['次に確かめること',event==='end'?'前の保管庫の残りの写し、取り扱う係と処分の控え':'別の棚から必要な番号を読み直せるか']],
 [{copies:'one',event:'closed'},{copies:'second',event:'closed'},{copies:'second',event:'end'}]);

export const harborEvidenceCare = {
 'workshop-reduce-data-exposure-in-program-logs-and-database-exports':changingConditions([audience,retention]),
 'workshop-restore-a-harbor-backup-and-check-its-recovery-and-retention-limits':changingConditions([restore,inspect]),
 'workshop-compare-the-benefits-and-responsibility-of-outsourcing-a-harbor-archive':changingConditions([custody,move]),
};

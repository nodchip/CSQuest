import {changingConditions,measurement} from './workshop-measurements.js';

const agreements=[
 ['広場の工房','名前と約束を書いた札を残せば、書き直して配れる。発明の許しは札にない。'],
 ['橋の工房','名前と約束、変えた所を添えて渡す。作り手が許せる仕掛けの発明も、決めた範囲で使える。'],
 ['川の工房','手を加えて渡す巻物は、相手が書き替えられる形で手に取れるようにする。'],
 ['山の工房','改めた道具を配り直すときは、対応する巻物と約束を次の人にも渡す。'],
];
const available=measurement('案内の道具を受け取る工房から、自分で手を加えて配りたいと頼まれました。使う仕掛けについて、発明を使える約束まで見たいそうです。',
 [['guild','どこの約束を読むか',{square:'広場の工房',bridge:'橋の工房',river:'川の工房',hill:'山の工房'}],
  ['purpose','受け取る人が確かめたいこと',{reuse:'直した道具をまた配る',patent:'仕掛けの発明も使う'}]],({guild,purpose})=>{
  const [label,terms]=agreements[{square:0,bridge:1,river:2,hill:3}[guild]];
  return [['読んだ約束',label],['札に書いてあること',terms],
   ['頼まれた使い方に必要なこと',purpose==='reuse'?'札にある同じ約束を守って作業できる':guild==='bridge'?'発明の許しの範囲を、この札で確かめられる':'この札だけでは発明の許しが分からない']];
 },[{guild:'square',purpose:'reuse'},{guild:'square',purpose:'patent'},{guild:'bridge',purpose:'patent'},{guild:'river',purpose:'reuse'},{guild:'hill',purpose:'reuse'}]);

const bridge=measurement('橋の工房の曲がり札を直しました。元の名前、約束、改めた所、それから元から入っていた別の知らせを、箱へ一緒に入れる必要があります。',
 [['bundle','付ける札',{names:'名前と約束だけ',repair:'名前・約束と、変えた箇所',all:'名前、約束、変えた箇所と元の知らせ'}],
  ['part','使う発明',{included:'曲がり札を作った人がその札で許した仕掛け',other:'別の工房の別の仕掛け'}]],({bundle,part})=>{
  return [['渡す箱の控え',bundle==='all'?'必要な札がそろった':bundle==='repair'?'元から入っていた知らせがない':'改めた所と元の知らせがない'],
   ['仕掛けを使えるか',part==='included'?'この札の許しの範囲':'別の工房の許しが要る']];
 },[{bundle:'names',part:'included'},{bundle:'repair',part:'included'},{bundle:'all',part:'included'},{bundle:'all',part:'other'}]);

const river=measurement('川の工房から預かった巻物だけを手直ししました。庭の模様の巻物も同じ箱で渡します。川の工房の約束がどこまでか確かめよう。',
 [['copy','相手に渡す形',{used:'使える形の道具だけ',scope:'川の巻物を、書き直せる形でも渡す',together:'庭の巻物も同じ条件にして渡す'}]],({copy})=>{
  return [['川の巻物を受け取った人',copy==='used'?'道具を使えても、どこをどう直すか読めない':'直せる巻物も受け取れる'],
   ['庭の巻物の扱い',copy==='together'?'庭の作者に尋ねず約束を変えてしまった':'庭の作者の約束は別に確かめる']];
 },[{copy:'used'},{copy:'scope'},{copy:'together'}]);

const hill=measurement('山の工房から届いた道具は、書き替えた版を配り直す人へ、同じ版の巻物と約束を読めるようにします。山に出す箱と自分で使う箱を分けて、入れる巻物を試そう。',
 [['deliver','この箱をどう使うか',{gift:'直した道具を配る',here:'案内所の机で使う'}],
  ['version','手元にある巻物',{prior:'修理前の版',current:'配る道具と同じ、修理後の版'}]],({deliver,version})=>[
   ['次の人が道具の直し方を読めるか',version==='prior'?'修理したところは巻物にない':'修理した版を読める'],
   ['この箱の約束',deliver==='here'?'案内所で使うだけなので、箱を配る時の約束は生じない':version==='prior'?'渡す道具の版に合う巻物が必要':'渡す方も受け取る方も同じ版を読める']
  ],[{deliver:'gift',version:'prior'},{deliver:'gift',version:'current'},{deliver:'here',version:'prior'}]);

const versions=measurement('山の巻物の約束が二種類あります。「第二版だけ」と「第二版より後もよい」です。合わせる道具は第三版の約束で使うことになっています。',
 [['notice','山の作者の札',{only:'第二版だけ',later:'第二版と、それより後も選べる'}],
  ['edition','今回、一緒に使う版',{two:'第二版を選ぶ',three:'第三版を選ぶ'}]],({notice,edition})=>{
  const component=notice==='later'||edition==='two',workshop=edition==='three';
  return [['山の作者が許している版か',component?'許している':'許していない'],
   ['組み合わせる道具の約束に合うか',workshop?'第三版でそろう':'一緒に使う条件と合わない'],
   ['配る前に確認が取れたか',component&&workshop?'両方の札で確認できた':'同じ版で二つはそろわなかった']];
 },[{notice:'only',edition:'two'},{notice:'only',edition:'three'},{notice:'later',edition:'three'}]);

const art=measurement('風車の絵を描いた二人から、使っていいと札を受け取りました。片方は売る地図にも使えます。もう片方は、銅貨を受け取らない案内に使えます。',
 [['picture','使う絵',{open:'売る地図にも使える絵',free:'銅貨を受け取らない案内だけに使える絵'}],
  ['market','地図を渡す所',{sale:'店で銅貨を受け取る',gift:'非営利の案内所で無料で渡す'}],
  ['credit','絵の下の書き付け',{none:'案内所の名前だけ',shown:'絵の作者、約束、変えたところ'}]],({picture,market,credit})=>{
  const permission=market==='gift'||picture==='open';
  return [['その渡し方を作者が認めたか',permission?'認めている':'別の許しが要る'],
   ['地図を渡す準備',!permission?'このままでは売る地図に使えない':credit==='none'?'絵の作者と約束の表示を足す必要がある':'絵の作者の約束を添えて渡せる']];
 },[{picture:'open',market:'sale',credit:'none'},{picture:'open',market:'sale',credit:'shown'},{picture:'free',market:'sale',credit:'shown'},{picture:'free',market:'gift',credit:'shown'}]);

const passOn=measurement('箱には、直した橋の道具と、庭で描いた挿絵が入っています。受け取った工房が、あとから作者と出所、直した所や使い方を調べられるよう、渡す控えを確かめよう。',
 [['inventory','箱に入れる控え',{box:'箱の名前と今日の日付だけ',parts:'道具と絵ごとに、作者と版、使い方を記した控え',complete:'部品ごとの控えに、出所と直した所も添える'}],
  ['scroll','使う道具の巻物',{tool:'届いた道具だけ',source:'直すための巻物も添える'}]],({inventory,scroll})=>{
  return [['受け取った後に探せること',inventory==='box'?'どの人の絵か分からない':inventory==='parts'?'作者は分かるが、元の絵と変えた所は分からない':'作者、出所、版と直した所を探せる'],
   ['使う道具のために読むもの',scroll==='tool'?'直すための巻物は箱にない':'今回の版を直す巻物もある']];
 },[{inventory:'box',scroll:'tool'},{inventory:'parts',scroll:'tool'},{inventory:'complete',scroll:'source'}]);

export const guideFantasyRights={ 'guide-license-choices':changingConditions([available,bridge,river,hill,versions,art,passOn]) };

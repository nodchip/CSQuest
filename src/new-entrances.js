import {linkArrival,linkChoices} from './link-choice.js';
import {transportRecovery} from './transport-needs.js';
import {deviceTransmission} from './network-devices.js';

// Each request carries the facts needed to solve its situations.
const scenario=(prompt,choices,answer,hint)=>({prompt,choices,answer,hint});
const sequence=(prompt,choices,answer,hint)=>({...scenario(prompt,choices,answer,hint),mode:'sequence'});
const smallNear=linkArrival('small','near').arrival;
const smallWide=linkArrival('small','wide').arrival;
const largeNear=linkArrival('large','near').arrival;
const largeWide=linkArrival('large','wide').arrival;
const live=transportRecovery('datagram',false,false).delivered.join('・');
const complete=transportRecovery('stream',false,true).delivered.join('・');
const internetStops=['書庫の配信元','相互接続点（IXP）','村の接続事業者（ISP）','近くの配信拠点（CDN）','中継事業者'];
const devicePorts=['Ｂの口だけ','ルーターの口だけ','Ｂとルーターの両方の口'];
const localPortAnswer=kind=>[deviceTransmission(kind,'B').ports-1];
const forwardedTtl=deviceTransmission('remote','G').ttl;
export const newEntrances={
 'workshop-steps':{region:'workshop',title:'ノノへのお願いを並べる',goal:'お願いを順番にたどって目的地を確かめる',person:'lira',
  endingAlt:'矢印の札を並べたリラの横で、ノノが目印の灯りまでたどり着く',
  intro:'ノノは一歩進むお願いで１マス進み、右を向くお願いではその場で向きだけ変えるわ。札を上から順に試してみましょう。',
  lesson:'指示を順番に実行すると、場所や向きが変わります。これはプログラムの制御の流れと状態の入門です。',
  scenarios:[
   scenario('ノノは東向き。「一歩進む、右を向く、一歩進む」とお願いすると、始めの場所からどこへ着く？',['東に２マス','東に１マス、南に１マス','南に２マス'],[1],'東へ進んでから、右に向きを変えて進みます。'),
   scenario('ノノは南向き。「右を向く、一歩進む」とお願いすると、始めの場所からどこへ着く？',['西に１マス','東に１マス','南に１マス'],[0],'南を向いているノノが右を向くと西向きになります。')]},
 'archive-searches':{region:'archive',title:'二つの棚を調べる',goal:'順番に並んだ棚から探す範囲をしぼる',person:'aoi',
  endingAlt:'アオイが、目印で範囲をしぼった本棚から探していた本を取り出す',
  intro:'番号順に並んだ棚なら、選んだ番号と目的の番号を比べて、調べる範囲をしぼれます。',
  lesson:'順序づけられた記録を比較し、候補を減らしました。探索アルゴリズムの考え方の一例です。',
  scenarios:[
   scenario('棚の番号は左から10、20、30、40、50。40を探し、中央の30を見た。次に探す範囲は？',['30より左','30より右','すべての棚を最初から'],[1],'40は30より大きく、番号は小さい順に並んでいます。'),
   scenario('棚の番号は左から10、20、30、40、50。20を探し、中央の30を見た。次に探す範囲は？',['30より右','すべての棚を最初から','30より左'],[2],'20は30より小さいので、左側にあります。')]},
 'valley-records':{region:'valley',title:'届け先の記録を選ぶ',goal:'記録の条件に合う荷物を選ぶ',person:'yuno',
  endingAlt:'ユノが、村の印と準備済みの印が付いた荷物を発送台に載せる',
  intro:'荷物の札には行き先と準備の状態が書いてあるの。両方の条件に合う札だけを集めましょう。',
  lesson:'決めた条件を満たす記録を選びました。データの問い合わせで行う選択の小さな例です。',
  scenarios:[
   scenario('山行きで準備済みの荷物はどれ？',['山行き・準備中','村行き・準備済み','山行き・準備済み'],[2],'山行きと準備済みの両方を確かめます。'),
   scenario('村行きで準備済みの荷物はどれ？',['村行き・準備済み','山行き・準備済み','村行き・準備中'],[0],'村行きと準備済みの両方を確かめます。')]},
 'station-sharing':{region:'station',title:'仕事の順番を決める',goal:'順番に仕事を進める',person:'haru',
  endingAlt:'一人が仕事を終えて作業台を空け、次の人が仕事を始めようとする',
  intro:'駅の一台の作業台では、一度に一人の仕事だけ進められる。今回は届いた順番に作業するよ。',
  lesson:'一つの作業台を順番に使いました。OS が複数の仕事の実行順を決めるスケジューリングにつながる例です。',
  scenarios:[
   scenario('仕事Ｂが先、仕事Ａが後に届いた。先に作業するのは？',['Ａ','Ｂ','同時に両方'],[1],'届いた順番に一つずつ作業します。'),
   scenario('仕事Ｃが先、仕事Ｄが後に届いた。Ｃが終わった後に作業するのは？',['Ｃをもう一度','同時に両方','Ｄ'],[2],'先に届いたＣが終わったら、残ったＤです。')]},
 'windmill-signals':{region:'windmill',title:'風車の合図を確かめる',goal:'合図を受けた灯りの動きを確かめる',person:'toma',
  endingAlt:'丈夫な橋の向こうで合図の旗が上がり、ゲンのそばで安全灯がともる',
  intro:'橋の安全灯は、橋が安全で、向こうから合図も来たときだけ点くんだ。二つの状態を確かめよう。',
  lesson:'二つの入力から決まる灯りの出力を考えました。システムを部品と入出力の関係で考える入口です。',
  scenarios:[
   scenario('橋は安全、向こうからの合図はまだない。灯りはどうする？',['点ける','消したままにする','条件だけでは決められない'],[1],'二つの条件が両方そろうまでは点けません。'),
   scenario('橋は安全で、向こうからの合図も来た。灯りはどうする？',['消したままにする','条件だけでは決められない','点ける'],[2],'安全と合図の両方がそろいました。')]},
 'river-signals':{region:'river',title:'水門への合図',goal:'合図の意味と順番を確かめる',person:'mizuho',
  endingAlt:'ミズホが青い札を掲げ、開いた水門から水が流れる',
  intro:'水門には、青い札なら開く、赤い札なら閉じると伝えています。札の意味を知っていれば、違う順番でも動きをたどれるよ。',
  lesson:'記号に意味を与え、並びが表す動きを考えました。プログラミング言語でも、書き方と意味を区別します。',
  scenarios:[
   scenario('水門は最初閉じている。青、赤の順に札を出すと、最後はどうなる？',['開いている','閉じている','札だけでは分からない'],[1],'青で開き、その後に赤で閉じます。'),
   scenario('水門は最初閉じている。赤、青の順に札を出すと、最後はどうなる？',['閉じている','札だけでは分からない','開いている'],[2],'最後の青は、水門を開く合図です。')]},
 'harbor-parallel':{region:'harbor',title:'二人で運ぶ荷物',goal:'同時に使えない台車を譲り合う',person:'ren',
  endingAlt:'二人が台車を譲り合って届けた荷物がレンのそばに並び、空の台車が返されている',
  intro:'二人はそれぞれ荷物を運ぶけれど、台車は一台だけ。一人が借りて運んで返してから、次の人が使う順番を作ろう。',
  lesson:'同時に進む仕事が共有する道具を、ぶつからないよう順番に使いました。並行処理の調整の小さな例です。',
  scenarios:[
   sequence('アオから先に荷物を運ぶ。二人がそれぞれ借りて運び、返すまでの作業を順番に選ぼう。',['アオが借りる','ビーが運ぶ','アオが運ぶ','ビーが借りる','アオが返す','ビーが返す'],[0,2,4,3,1,5],'アオが借り、運び、返してから、ビーが借ります。'),
   sequence('今度はビーから先に荷物を運ぶ。二人の作業を順番に選ぼう。',['アオが返す','ビーが借りる','アオが借りる','ビーが返す','アオが運ぶ','ビーが運ぶ'],[1,5,3,2,4,0],'ビーが借り、運び、返してから、アオが借ります。')]},
 'garden-mosaic':{region:'garden',title:'花壇の絵をつくる',goal:'小さな色のマスで絵を表す',person:'nagi',
  endingAlt:'花壇の縁に並んだ赤い二枚のタイルの右に、ナギが白いタイルを置く',
  intro:'花壇の絵を、色を塗った小さなマスの集まりで作ろう。一つのマスには一つの色を置くよ。',
  lesson:'マスの位置と色の集まりで絵を表しました。画面の画像を画素の集まりで表す方法に通じます。',
  scenarios:[
   scenario('左から３マスを「青・黄・青」にしたい。黄色を置く場所は？',['右のマス','真ん中のマス','左のマス'],[1],'青の間に黄が来ます。'),
   scenario('左から「赤・赤・白」にしたい。白を置く場所は？',['左のマス','真ん中のマス','右のマス'],[2],'最後のマスだけが白です。')]},
 'guide-privacy':{region:'guide',title:'旅人の知らせを預かる',goal:'必要な情報と本人の希望を確かめる',person:'marta',
  endingAlt:'マルタが落とし物の袋を返すため、旅人から連絡先を書いた紙を預かる',
  intro:'旅人の情報を預かるときは、何のために必要かを伝え、本人の希望を確かめましょう。',
  lesson:'情報を集める目的と、共有してよい範囲を考えました。状況に応じて、プライバシーへの配慮が必要です。',
  scenarios:[
   scenario('落とし物を本人へ返すため連絡先を尋ねる。まず伝えることは？',['連絡先の利用目的','すべての記録を公開する約束','好きな色の質問だけ'],[0],'何に使う情報か、本人が分かるようにします。'),
   scenario('旅人は連絡先を落とし物の返却にだけ使ってほしいと言った。案内板に連絡先を載せる？',['人目につく場所に載せる','本人の希望を確かめず配る','返却以外に公開しない'],[2],'預かった目的と本人の希望を大切にします。')]},
 'observatory-devices':{region:'observatory',title:'旅先の観測道具',goal:'持ち歩く道具に必要な機能を選ぶ',person:'sena',
  endingAlt:'セナが旅人と一緒に、山で見た雲と場所の札を持ち運び用の観測道具にしまう',
  intro:'旅先で観測を記録できる携帯道具を作りたいの。使う場所と旅人の希望に合う機能を選んでね。',
  lesson:'持ち運ぶ端末に、許可を得た位置情報や通信がない間の保存を考えました。実際の開発では、端末や利用者に合わせた配慮が必要です。',
  scenarios:[
   scenario('旅人は観測した場所を記録したい。携帯道具に用意する機能は？',['何も確認せず常に位置を公開する','旅人の許可を得て、現在地を記録する','場所を記録せず色だけ変える'],[1],'本人に確認し、現在地を記録できるようにします。'),
   scenario('山では通信が届かない。観測を後から届けるための機能は？',['通信がない間は記録しない','端末に記録を保存し、通信できたら送る','通信がないことを隠して記録を消す'],[1],'通信できない間も端末に保存し、後で送ります。')]},
 'tower-network-needs':{region:'sky',title:'知らせに合う届け方を選ぶ',goal:'天気の合図と地図に合う回線と受け取り方を選ぶ',person:'alto',
  endingAlt:'中継塔でアルトが天気の札を手にする。灯りのそばに、そろった地図の束が置いてある',
  intro:`近い細道は１刻に${linkChoices.near.rate}枚送り、出た札は${linkChoices.near.propagation}刻で着く。遠い広道は１刻に${linkChoices.wide.rate}枚送り、出た札は${linkChoices.wide.propagation}刻で着くよ。回線は空いているとしよう。束が着くまでの時間は、全部を送り出す時間に、最後の札が進む時間を足したものだよ。`,
  lesson:`天気の合図は近い細道で${smallNear}刻、遠い広道で${smallWide}刻。新しい合図が古い合図に取って代わるので、欠けた札を待ちません。地図の束は損失がなければ細道で${largeNear}刻、広道で${largeWide}刻。広い帯域で、１刻に多くの札を送り出せます。地図のように欠けを復旧して順序をそろえたいときには、たとえば TCP の再送と順序制御が役立ちます。実際の到着時刻は混雑や再送の成否でも変わります。`,
  scenarios:[
   scenario('２枚の天気の合図は４刻以内に届けたい。別の試験では、番号２の合図が落ち、番号３が届いた。次々と変わる天気を知りたいので、古い合図が欠けても新しいものはすぐ見たい。回線と受け取り方は？',
    ['近い細道。２の再送を待ってから３を見る','近い細道。２を待たずに３を見る','遠い広道。２を待たずに３を見る'],
    [1],`細道なら${smallNear}刻、広道では${smallWide}刻です。この試験では届いた${live}を見て、欠けた２を待たなくても天気を更新できます。`),
   scenario('地図の束は12枚。損失がなければ８刻以内に届けたい。別の試験では、地図を３組に分けると２組目が落ち、３組目が届いた。地図を使うには全部が必要で、欠けがあれば復旧を待てる。回線と受け取り方は？',
    ['近い細道。欠けを再送して順序をそろえる','遠い広道。届いた組だけで作業を始める','遠い広道。欠けを再送して順序をそろえる'],
    [2],`細道では${largeNear}刻、広道なら${largeWide}刻です。欠けた２組目が再送で届けば、${complete}の順でそろいます。`)]},
 'tower-internet-networks':{region:'sky',title:'書庫の地図が届く網をたどる',goal:'接続事業者・中継事業者・配信拠点の役割を見分ける',person:'alto',
  endingAlt:'中継塔のバルコニーでアルトが届いた地図を広げ、谷の向こうに幾つもの集落が見える',
  intro:'村の端末は接続事業者（ISP）を通って外の網につながるよ。遠い書庫の地図を取り寄せる道筋を、接続の取り決めと地図の写しがある場所から考えよう。',
  lesson:'インターネットでは、さまざまな組織が運営する網がつながっています。各自律システム（AS）は網の外へどの経路を知らせるかを決めます。中継事業者を通る方法や、相互接続点（IXP）で網同士が合意して通信を直接交換する方法があります。配信サービス（CDN）は、利用者に近い拠点から有効な写しを配れます。',
  scenarios:[
   sequence('地図の写しはまだありません。村の ISP と書庫の網は同じ相互接続点にいますが、直接交換する取り決めはありません。村の ISP が契約した中継事業者は書庫への経路を知らせています。端末の次から、通る順に選びましょう。',
    internetStops,[2,4,0],'同じ相互接続点にいるだけでは直接交換できません。この場面では、接続事業者から中継事業者を経由し、書庫に着きます。'),
   sequence('村の ISP と書庫は、相互接続点で互いの経路を交換する取り決めを結びました。村の ISP は書庫へ直接渡す経路を優先します。地図の写しはまだありません。端末の次から、通る順に選びましょう。',
    internetStops,[2,1,0],'この場面では相互接続点の設備を通り、接続事業者と書庫の網が直接通信を交換します。中継事業者は経由しません。'),
   sequence('同じ地図をもう一度頼みます。今回は村の ISP の近くにある CDN の拠点が、有効な写しを持っていて、その拠点へ要求が案内されました。端末の次から、通る順に選びましょう。',
    internetStops,[2,3],'端末から接続事業者を通って近くの配信拠点へ行けば、写しを受け取れます。今回の要求を遠い書庫へ送る必要はありません。'),
   scenario('村の ISP と書庫の網には、それぞれ何台ものルーターがあります。２つの網は相互接続点でつながりましたが、外へ知らせる経路の方針は別々に決めます。このとき、自律システム（AS）はどうなりますか？',
    ['相互接続点でつながったので１つの AS にまとまる','ルーター１台ごとに別の AS になる','外向けの経路方針を別々に持つので、２つの網は別々の AS のまま'],
    [2],'AS は外向けの経路方針を共通にする網のまとまりです。各 AS は、その方針に従う複数のルーターを持てます。')]},
 'tower-network-devices':{region:'sky',title:'知らせをつなぐ機器を見分ける',goal:'同じ LAN の通信と、別のネットワークへの通信を区別する',person:'alto',
  endingAlt:'中継塔の作業台でアルトが光る灯りを見守る。窓の向こうでも中継の灯りがともる',
  intro:'端末Ａが、塔の端末Ｂや、別の網にいる端末Ｃへ知らせを送るよ。区間ごとの届け先には MAC アドレスを使い、最終届け先は IP アドレスで表す。機器によって、どの情報を見て届けるかが違うんだ。',
  lesson:`端末は知らせを作ったり受け取ったりし、アクセスポイントは無線の端末を LAN につなぎます。ハブは信号をほかの口へ繰り返し、スイッチは MAC アドレスを見てフレームを転送します。別の網へ送るときはルーターが宛先 IP アドレスを見て次の区間を決めます。この例の IPv4 パケットはルーターで TTL が５から${forwardedTtl}に変わり、新しいフレームで先へ進みました。`,
  scenarios:[
   scenario('無線で通信する端末Ａと有線の端末Ｂを同じ LAN につなぎたい。Ａから有線 LAN への入り口を用意する機器は？',
    ['有線の信号を繰り返すハブ','別の網へ渡すルーター','無線アクセスポイント'],
    [2],'この構成のアクセスポイントは、無線の端末と有線 LAN の間でフレームを渡します。'),
   scenario('有線 LAN を使う別の試験です。端末Ａの信号がハブに届きました。ハブにはＡ、Ｂ、ルーターの３本の線があります。知らせはＢ宛てです。信号はどの口から出ますか？',
    devicePorts,localPortAnswer('hub'),'ハブは入ってきた口以外の口に信号を繰り返します。それぞれの受け手は自分宛てのフレームか確かめます。'),
   scenario('ハブを同じ３本の線につながるスイッチに替えました。スイッチはＢの MAC アドレスがＢの口にあると知っています。このフレームはどこへ送られますか？',
    devicePorts,localPortAnswer('known'),'宛先 MAC が表にあるので、スイッチは覚えているＢの口へ送ります。'),
   scenario('ふたたびＡがＢ宛てのフレームを送ります。今度は同じスイッチの表に、Ｂの MAC アドレスがありません。この１つの LAN では、スイッチはどこへ送りますか？',
    devicePorts,localPortAnswer('unknown'),'宛先 MAC が表にないときは、入ってきた口以外の口へフレームを出します。Ｂから返事が来れば、その送信元 MAC と入ってきた口を覚えられます。'),
   scenario('今度はＡから別の網のＣへ送ります。Ａは同じ LAN につながるルーターを次の中継先に選びました。Ａが送る IP パケットとフレームには、どの宛先を書きますか？',
    ['宛先 IP はＣ、宛先 MAC もＣ','宛先 IP はＣ、宛先 MAC はルーターのＡ側','宛先 IP も宛先 MAC もルーターのＡ側'],
    [1],'最終届け先はＣです。最初の LAN では、その LAN にいるルーターへフレームを渡します。'),
   scenario('ルーターが受け取った IPv4 パケットは宛先Ｃ、TTL は５です。Ｃはルーターの向こう側の LAN につながっています。この模型では転送時に TTL を１減らします。ルーターは何を送りますか？',
    [`送信元 MAC をルーターのＣ側、宛先 MAC をＣ、宛先 IP をＣ、TTL を ${forwardedTtl} にしたもの`,
     `送信元 MAC をＡのまま、宛先 MAC をＣ、宛先 IP をＣ、TTL を ${forwardedTtl} にしたもの`,
     '送信元 MAC をルーターのＣ側、宛先 MAC をＣ、宛先 IP をＣ、TTL を５のままにしたもの'],
    [0],`ルーターは宛先 IP を見てＣ側に転送します。TTL を ${forwardedTtl} にし、その区間の送信元と宛先の MAC を使って新しいフレームで包みます。`)]},
};
export const newEntranceIds=Object.keys(newEntrances);
export function checkNewEntrance(id,index,selection){
 const expected=newEntrances[id]?.scenarios[index]?.answer;
 const ordered=newEntrances[id]?.scenarios[index]?.mode==='sequence';
 return !!expected&&Array.isArray(selection)&&selection.length===expected.length&&new Set(selection).size===selection.length&&selection.every((n,i)=>ordered?n===expected[i]:expected.includes(n));
}
export function validNewEntranceDrafts(drafts,selections){
 if(!drafts||typeof drafts!=='object'||Array.isArray(drafts)||!selections||typeof selections!=='object'||Array.isArray(selections))return false;
 for(const [id,draft] of Object.entries(drafts)){
  const q=newEntrances[id];
  if(!q||!Array.isArray(draft)||draft.length>q.scenarios.length||draft.some((answer,i)=>!checkNewEntrance(id,i,answer)))return false;
 }
 return Object.entries(selections).every(([id,selection])=>{
  const q=newEntrances[id],scenario=q?.scenarios[(drafts[id]??[]).length];
  return !!q&&Array.isArray(selection)&&new Set(selection).size===selection.length&&selection.every(n=>Number.isInteger(n)&&scenario&&n>=0&&n<scenario.choices.length)&&(!!scenario||selection.length===0);
 });
}

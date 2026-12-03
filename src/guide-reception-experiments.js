import {changingConditions,measurement} from './workshop-measurements.js';
import {contrastOnWhite} from './endgame-text-contrast.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const travelers={large:'文字を大きくして読む旅人',keys:'手元の鍵を順に押して進む旅人',audio:'読み上げを聞く旅人',newWords:'この町の言葉に慣れていない旅人'};
const barriers={large:'次の説明が札の外に隠れた',keys:'「申し込む」にたどり着けない',audio:'申し込みが済んだか聞こえない',newWords:'ここでしか使わない言い回しで止まった'};
const pass={large:'最後の行まで読めた',keys:'申し込みの札にたどり着けた',audio:'申し込みが済んだと聞こえた',newWords:'身近な言葉で手順が分かった'};
const revised={large:'札の幅に合わせて折り返す',keys:'鍵でも順にすべて押せる',audio:'受け付けた結果を声でも届ける',newWords:'短く分かりやすい言葉を添える'};
const early=measurement('新しい受付で、旅人の何人かが申し込みを途中でやめました。違う道具で来た四人を迎え、どこの札で進めなくなったか確かめよう。',
 [['visitor','試しに使ってもらう人',travelers]],({visitor})=>[['最後まで進めなかったところ',barriers[visitor]],['書き手の札が前提にしていたこと',
  {large:'小さな字なら一行に収まる',keys:'札は指で押して選ぶ',audio:'受付の結果を目で見る',newWords:'いつもの言い回しで伝わる'}[visitor]]],
 [{visitor:'large'},{visitor:'keys'},{visitor:'audio'},{visitor:'newWords'}]);

const ink={old:'#777777',dark:'#767676',soft:'#aaaaaa'};
const brightness=measurement('白い紙に文字を書く色を替えます。ここでは普通の大きさの字に4.5、大きい字に3の明るさの差が必要です。値を丸める前に目安と比べよう。',
 [['ink','使う墨',{old:'今までの薄い墨',dark:'少し濃い墨',soft:'淡い灰色の墨'}],
  ['letters','文字の大きさ',{normal:'いつもの字',large:'大きく書いた字'}]],state=>{
  const ratio=contrastOnWhite(ink[state.ink]),threshold=state.letters==='large'?3:4.5;
  return [['白い紙との明るさの比',ratio.toFixed(4)],['決めた目安',threshold],['比の目安を満たしたか',ratio>=threshold?'目安を満たした':'目安に届かなかった']];
 },[{ink:'old',letters:'normal'},{ink:'dark',letters:'normal'},{ink:'old',letters:'large'},{ink:'soft',letters:'large'}],state=>
  workshopCanvasPicture('白い紙に色を替えて書いた受付の札',ctx=>{
   ctx.fillStyle='#ffffff';ctx.fillRect(0,0,320,176);
   ctx.fillStyle=ink[state.ink];ctx.font=(state.letters==='large'?'30':'15')+'px sans-serif';
   ctx.fillText('渡し舟を申し込む',22,60);ctx.fillText('希望の刻を選ぶ',22,110);
  }));

const operation=measurement('案内を貼り替える前に、札を試します。どの部分を直して、誰に使ってもらうと最後まで進めるでしょう。',
 [['change','札で変えたこと',revised],['visitor','試しに使う人',travelers]],({change,visitor})=>[
  ['起きたこと',change===visitor?pass[visitor]:barriers[visitor]],['別の道具で最後まで使えるか',change===visitor?'渡した道具では申し込めた':'その人の手順に合う修理も要る']
 ],[{change:'large',visitor:'large'},{change:'large',visitor:'keys'},{change:'keys',visitor:'keys'},{change:'audio',visitor:'audio'},{change:'newWords',visitor:'newWords'}]);

const duty=measurement('紙の読みやすさの手引きは、東の市と西の市で同じです。案内所で守る時期と、適用される受付の範囲は、町の取り決めを開く必要があります。',
 [['town','尋ねられた町',{east:'東の市',west:'西の市'}],['book','開く巻物',{examples:'札の読みやすさを調べる手引き',ordinance:'各市の取り決めの控え'}]],({town,book})=>[
  ['開いた巻物から分かること',book==='examples'?'札の文字や手順をどう試すか分かる':town==='east'?'東の市で公の受付が備える範囲を読めた':'西の市で公の受付が備える範囲を読めた'],
  ['いつから誰が従う決まりか',book==='examples'?'この手引きには書かれていない':'市の控えで確かめられる']
 ],[{town:'east',book:'examples'},{town:'east',book:'ordinance'},{town:'west',book:'ordinance'}]);

const invite=measurement('案内の相談は昼の窓口で開きます。昼に旅に出る人と、読み上げを使う人の話がまだ届いていません。何を用意すると、二人の提案が次の札に反映されるでしょう。',
 [['invitation','意見を出せる場',{day:'昼だけの集まり',letter:'昼の話し合いと、後から読める相談の便',follow:'相談の便に返事し、別々に案内を試す'}]],({invitation})=>[
  ['昼に来られない旅人の声',invitation==='day'?'届かない':'便で届く'],
  ['提案が札に反映されたか',invitation==='follow'?'返事を受け取り、試して確かめられた':'提案した人にはまだ分からない']
 ],[{invitation:'day'},{invitation:'letter'},{invitation:'follow'}]);

const tryAgain=measurement('受付を直した後も、どこかで申し込めない人が来ます。町の案内係へ困りごとを話せる場所と、札が使えない時の受付を選ぼう。',
 [['desk','迷った人への連絡先',{same:'広場の札だけ',help:'文と窓口の両方で相談できる',route:'相談先と窓口での申し込みを用意'}],
  ['visit','今回の旅人',{read:'札は読めるけれど途中で失敗',cannot:'札の手順を使えない'}]],({desk,visit})=>[
  ['困ったときに係へ伝えられるか',desk==='same'?'札以外の連絡先が見つからない':'係に届けられる'],
  ['その日中に申し込めるか',visit==='read'||desk==='route'?'受付まで進める':'相談はできたが、別の受付がない']
 ],[{desk:'same',visit:'cannot'},{desk:'help',visit:'cannot'},{desk:'route',visit:'cannot'},{desk:'route',visit:'read'}]);

export const guideReceptionExperiments={ 'guide-accessible-services':changingConditions([early,brightness,operation,duty,invite,tryAgain]) };

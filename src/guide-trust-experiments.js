import {changingConditions,measurement} from './workshop-measurements.js';

const documents={
 class:'見習い講習の修了札',guild:'職人組合が腕を調べた証',permit:'橋の図面に名を記せる町の許し',degree:'学校で定めた学びを終えた証',program:'学校の学びが基準を満たした札'
};
const scope={
 class:['受講した本人','講習を最後まで受けたこと'],guild:['調べてもらった職人','組合が定めた腕や経験を確かめたこと'],
 permit:['許しを受けた職人','その町で図面に名を書けること'],degree:['学びを終えた本人','学校の課程を終えたこと'],
 program:['学校の課程','その学校の課程が基準に合ったこと']
};
const readPaper=measurement('橋の係と案内の係を新しく頼むため、五種類の証を机に並べました。それぞれ、誰のどんな仕事や学びを確かめた札でしょう。',
 [['record','読む証',documents]],({record})=>[['札に書かれた対象',scope[record][0]],['確かめたこと',scope[record][1]]],
  Object.keys(documents).map(record=>({record})));

const appoint=measurement('この町では、橋の図面に名を書けるのは町の許しを受けた職人だけです。案内札を取り替える係には、今の札を修理できる腕が必要です。',
 [['work','頼む仕事',{bridge:'橋の図面を確かめて名を書く',notices:'今の案内札を修理する'}],
  ['worker','引き受ける人',{permit:'この町の許しはあるが、今の札を修理したことはない',repair:'今の札を修理した記録はあるが、図面の許しはない',course:'案内を読む講習に参加した人'}]],({work,worker})=>[
   ['頼む条件を確かめられたか',work==='bridge'?(worker==='permit'?'この町で図面に名を書ける':'この町で図面に名を書く許しが確認できない'):
    worker==='repair'?'今の札の修理を確かめられた':'今の札を修理できるかはこの証から分からない']
 ],[{work:'bridge',worker:'permit'},{work:'bridge',worker:'repair'},{work:'notices',worker:'repair'},{work:'notices',worker:'course'}]);

const prove=measurement('案内を直したことがあるという二人に、どんな札で練習したか尋ねます。今の案内は、以前にはなかった迂回路も示せるはずです。',
 [['evidence','この人の控え',{cert:'前の案内で受けた講習の札',repair:'今の案内を直した控え'}],
  ['task','目の前で頼む仕事',{simple:'前からある出発時刻の札を読む',detour:'今の案内で迂回路を直して試す'}]],({evidence,task})=>{
  const succeeds=evidence==='repair'||task==='simple';
  return [['目の前の作業',succeeds?'頼んだ仕事ができた':'前の札には迂回路がなく、直す仕事を確かめられなかった'],
    ['証を使うときに残すこと',evidence==='cert'?'誰の講習をいつ、どの案内で受けたか':'どの案内のどこを直し、どんな場合を試したか']];
 },[{evidence:'cert',task:'simple'},{evidence:'cert',task:'detour'},{evidence:'repair',task:'detour'}]);

const handbooks={
 general:['案内に関わる者の手引き','町の人に与える影響、事実の説明、引き受ける仕事の腕'],
 makers:['道具を作る係の手引き','出来を調べる係、直した後の試験、公開を決める人'],
 learned:['見本から行き先を選ぶ台の手引き','見本を集める時の責任、選ばれにくい人への影響、使い始めた後の点検']
};
const duties=measurement('案内の板を替えるとき、誰への責任を何で調べますか。道具の手入れ、町での伝え方、見本から行き先を選ぶ仕掛けで、読む手引きを替えよう。',
 [['book','手引きの種類',Object.fromEntries(Object.entries(handbooks).map(([key,[name]])=>[key,name]))]],({book})=>[
  ['開いた手引き',handbooks[book][0]],['そこに書かれた責任',handbooks[book][1]]
 ],Object.keys(handbooks).map(book=>({book})));

const details=measurement('案内が届かず、旅人が閉じた門まで行ってしまいました。手引きで調べることと、現地に尋ねることを分けられますか。',
 [['evidence','調べたもの',{book:'手引きだけ',logs:'手引きと門番の記録',both:'手引き、門番の記録、町の取り決め'}]],({evidence})=>[
  ['旅人にどんな迷惑があったか',evidence==='book'?'現地のことはまだ分からない':'翌朝まで回り道が掲示されなかったと分かった'],
  ['町で誰が直す役目を負うか',evidence==='both'?'掲示を管理する係が当日中に点検する約束':'担当と期限はまだ分からない']
 ],[{evidence:'book'},{evidence:'logs'},{evidence:'both'}]);

const launch=measurement('試しの案内では、届いた札をもとに旅人の目的に合う道を選びます。どこまで調べれば、使い始めてよいかを相談できるでしょう。',
 [['checks','町へ出す前に行うこと',{skill:'職人が今の札を修理できると確認',travelers:'修理と、行き先が違う旅人の試し歩き',full:'試し歩きと、案内を直したり止めたりする係の確認'}]],({checks})=>[
  ['旅人が自分で行き先を選べたか',checks==='skill'?'一緒に使う試験をまだしていない':'違う行き先の旅人二人が試した'],
  ['間違った便が出たとき',checks==='full'?'窓口の係が止めて、別の案内を伝えられる':'誰が止めるかまだ決めていない']
 ],[{checks:'skill'},{checks:'travelers'},{checks:'full'}]);

export const guideTrustExperiments={ 'guide-credentials-codes':changingConditions([readPaper,appoint,prove,duties,details,launch]) };

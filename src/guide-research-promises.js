import {changingConditions,measurement} from './workshop-measurements.js';

const charters={
  delivery:['荷を届けるために預かった住所','荷の控えを預かる約束','必要な住所と新しい用途の確認'],
  care:['診察の控えを別の係に預ける','診療の控えを守る約束','診療所と預かり手の役割'],
  work:['働く人の顔から気持ちを当てる水晶','働く場で人を観察する約束','働く場か、医療や安全のためか'],
};
const agreement=measurement('案内所へ三つの相談が来ました。荷の住所、診察の控え、顔を見る水晶では、気をつける約束が違います。相談を一つずつ開き、決まりの札を添えよう。',
 [['visit','相談を持ってきた人',Object.fromEntries(Object.entries(charters).map(([key,[topic]])=>[key,topic]))],
  ['rule','先に読む約束',Object.fromEntries(Object.entries(charters).map(([key,[,rule]])=>[key,rule]))]],({visit,rule})=>[
   ['この相談で先に確かめること',charters[visit][2]],
   ['決まりの札を添えた結果',visit===rule?'相談で見たい条件が札にある':'別の仕事の札なので、この相談の条件が分からない'],
 ],[{visit:'delivery',rule:'delivery'},{visit:'care',rule:'care'},{visit:'work',rule:'work'}]);

const address=measurement('配達に使う住所を、店の案内にも使いたい商人が来ました。配達は止めず、新しい案内にその住所が要るかを考えよう。',
 [['purpose','住所を使う仕事',{delivery:'まだ届いていない荷を運ぶ',shop:'店の知らせを送る'}],
  ['actor','住所の扱い',{pass:'配達の台帳をそのまま使う',check:'使うわけと旅人への知らせを確かめる'}]],({purpose,actor})=>[
   ['住所を預かった理由','荷を届けるため'],
   ['使った結果',purpose==='delivery'?'配達の係が必要な住所を読めた':actor==='check'?'配達は続け、店の知らせ用の提供は確認を待つ':
    '配達のために預けた住所が、商人にも渡った'],
 ],[{purpose:'delivery',actor:'check'},{purpose:'shop',actor:'pass'},{purpose:'shop',actor:'check'}]);

const rights=measurement('旅人から、自分の住所を見たい、古い住所を直したい、終わった荷の控えを消したいと頼まれました。何を残す必要があるかを確かめながら答えよう。',
 [['wish','旅人の頼み',{read:'住所を読む',fix:'古い住所を直す',erase:'終わった控えを消す'}],
  ['hold','帳面を残す理由',{no:'荷は届き、別に残す約束もない',yes:'預かった荷の争いがあり、控えを残す約束がある'}]],({wish,hold})=>[
   ['窓口の返事',wish==='read'?'本人の住所の控えを見せる':wish==='fix'?'本人と確かめて正しい住所に直す':
    hold==='yes'?'残す理由を伝え、争いが済んだ後に見直す':'この仕事で要らない控えを消す'],
 ],[{wish:'read',hold:'no'},{wish:'fix',hold:'no'},{wish:'erase',hold:'no'},{wish:'erase',hold:'yes'}]);

const health=measurement('同じ薬草の名前が診療所の帳面にも、旅人自身の手帳にもあります。誰がどんな仕事で持つ控えかを変え、まず読む約束を確かめよう。',
 [['record','薬草を書いた控え',{clinic:'診療所が預かる診察の控え',keeper:'診療所から頼まれた帳面の見張り係',own:'旅人が自分で書いた手帳'}]],({record})=>[
   ['仕事をしている人',record==='clinic'?'診察する係':record==='keeper'?'診療所の代わりに控えを預かる係':'旅人本人'],
   ['まず読む約束',record==='own'?'診療所の仕事とは別に、手帳を誰に見せるかを考える':
    '診療所の帳面を預かる仕事の決まりを読む'],
 ],[{record:'clinic'},{record:'keeper'},{record:'own'}]);

const motives=measurement('工房の水晶は、人の表情から気持ちを当てようとします。職人の仕事を急がせる案、治療を助ける案、祭りで見せる案で、同じ約束を使えるか比べよう。',
 [['use','水晶を使いたい所',{speed:'職人を急がせたい工房',care:'治療を助ける診療所',festival:'祭りで自分から試す人が来る台'}]],({use})=>[
   ['どんな理由で置くか',{speed:'仕事の速さを上げる',care:'治療を助ける',festival:'祭りの見本を動かす'}[use]],
   ['先に確かめること',{speed:'働く場で、治療や安全のためでもないので使う案は止める',
    care:'医療のためか、役に立つ証拠と許可はあるか確かめる',festival:'働く場の決まりとは別に、説明と使う情報を確かめる'}[use]],
 ],[{use:'speed'},{use:'care'},{use:'festival'}]);

const prepareStudy=measurement('新しい案内を旅人に試してもらいます。参加を自分で決め、危ないことを減らし、同じ人ばかりに負担を頼まないようにしよう。',
 [['invite','参加の頼み方',{arrive:'今日すぐ試してほしいと頼む',choose:'目的と負担、断っても案内を使えることを伝える'}],
  ['risk','手伝う負担',{record:'名前を控え、長い間試す',brief:'名前を控えず、見本を使う時間を短くする'}],
  ['load','声をかける先',{short:'いつもの集落だけで募る',shared:'三つの集落で希望者を募る'}]],({invite,risk,load})=>[
   ['参加するか決める人',invite==='choose'?'説明を聞いて旅人が選べる':'どう断るか分からない'],
   ['試す人の負担',risk==='brief'?'名前を残さず、短い時間で試せる':'名を控え、長く手伝う'],
   ['誰が頼まれるか',load==='shared'?'三つの集落に声をかける':'毎回同じ集落に頼む'],
 ],[{invite:'arrive',risk:'record',load:'short'},{invite:'choose',risk:'record',load:'short'},
    {invite:'choose',risk:'brief',load:'short'},{invite:'choose',risk:'brief',load:'shared'}]);

const changed=measurement('試す途中、店の案内に使えるかも知りたいという相談が来ました。最初の承諾を控えているだけの場合と、変わった仕事を改めて説明する場合を比べよう。',
 [['plan','新しく相談された時の進め方',{before:'最初の控えだけで続ける',explain:'使い方と負担が変わることを伝え、各自に選び直してもらう'}]],({plan})=>[
   ['旅人が決められること',plan==='explain'?'店の案内への利用も自分で選べる':'店の案内に使うことは聞いていない'],
   ['引き継ぐ確認',plan==='explain'?'何が変わったかと、調べる係の確認を残す':'最初の承諾だけが残った'],
 ],[{plan:'before'},{plan:'explain'}]);

export const guideResearchPromises={
 'guide-research-privacy':changingConditions([agreement,address,rights,health,motives,prepareStudy,changed]),
};

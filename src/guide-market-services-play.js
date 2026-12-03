import { changingConditions, measurement } from './workshop-measurements.js';
import { marketServicePlans, marketServicePrice } from './guide-market-services.js';

const labels=['月ごとに借りる','読む分は無料、控えを出す月だけ払う','一度払って手元に置く'];
const spans={short:3,long:8};
const fee=measurement('工房の案内を使い、毎月予約の控えを出します。3か月だけ借りた時と8か月使った時で、支払いを比べよう。',
 [['period','使う月数',{short:'3か月',long:'8か月'}]],
 ({period})=>{
  const prices=marketServicePlans.map(plan=>marketServicePrice(plan,spans[period]));
  return [...prices.map((amount,i)=>[labels[i],amount+'枚']),['一番少ない額',Math.min(...prices)+'枚']];
 },[{period:'short'},{period:'long'}]);
const job=measurement('8か月のうち、案内を読むだけの人と、たまに予約の控えを出す人がいます。出した月だけ支払う案で、合計が変わるか調べよう。',
 [['use','予約の控えを出す月',{none:'一度も出さない',some:'2か月だけ出す',always:'毎月出す'}]],
 ({use})=>{
  const months={none:0,some:2,always:8}[use];
  return [['読むだけの月',8-months+'か月'],['支払いの合計',marketServicePrice(marketServicePlans[1],months)+'枚']];
 },[{use:'none'},{use:'some'},{use:'always'}]);

const terms={rent:['月ごとに借りる','契約中に読む。写しの差し替えと配布は許されていない'],
 keep:['一度払って手元に置く','版を手元で使える。直して配るには別の許しが要る'],
 free:['読む分は無料、控えを出す月は払う','無料で読める。希望の版に直して配れるとは限らない']};
const permission=measurement('案内係が使っていた古い控えに手を加えて、隣町にも配りたいそうです。三つの契約で何ができるか、添えた札を読もう。',
 [['terms','手元の契約',Object.fromEntries(Object.entries(terms).map(([key,[label]])=>[key,label]))]],
 ({terms:which})=>[['この契約で決まっていること',terms[which][1]]],Object.keys(terms).map(terms=>({terms})));

const income={
 sign:['店の広告を横に出す','広告を出す店が払う','どこからが町の案内か、何を記すか確かめる'],
 dues:['使う工房が毎月払う','借りる工房が払う','支払いを終えた時に使える範囲を確かめる'],
 partners:['改良の作り方を共有し、工房が修理を負担する','手を入れて保つ工房が払う','使う許しに加え、誰がいつ修理するかを確かめる'],
};
const incentives=measurement('案内を直す仕事を続けるため、費用を出す人を考えます。広告、借りる料金、工房が共同で払う方法で、誰に確かめるか比べよう。',
 [['income','手入れの費用を集める方法',Object.fromEntries(Object.entries(income).map(([key,[label]])=>[key,label]))]],
 ({income:which})=>[['費用を負担する人',income[which][1]],['読み手と作り手が確かめること',income[which][2]]],
 Object.keys(income).map(income=>({income})));

const lifetime={
 noPart:['交換する針が手に入らなくなった','部品の入手先と、別の針で安全に直せるかを聞く'],
 updates:['壊れていないが、工房が新しい書式を知らせなくなった','終了した時期と続けられない理由、残った案内の使い道を調べる'],
 purchase:['次の版だけで読めるよう案内を書き替えたと告知があった','買い替えが必要な理由と、古い控えを持ち出せるかを確かめる'],
};
const support=measurement('案内の道具を長く使った人が、困ったことを話してくれました。買い替えを急ぐ前に、修理の道具や案内の書式のどこを調べるか考えよう。',
 [['report','受け取った相談',Object.fromEntries(Object.entries(lifetime).map(([key,[label]])=>[key,label]))]],
 ({report})=>[['相談で確かめること',lifetime[report][1]]],Object.keys(lifetime).map(report=>({report})));

const needs={few:'読むだけ',write:'毎月控えを出す',collaborate:'控えを出し、他の窓口とも書き換える'};
const decide=measurement('8か月のあいだ使う道具を選びます。読む、控えを出す、一緒に書き換えるという仕事ごとに、できることと支払いを確かめよう。',
 [['work','町で必要な仕事',needs]],
 ({work})=>{
  const schedule=marketServicePlans.map((plan,i)=>marketServicePrice(plan,work==='few'&&i===1?0:8));
  return labels.map((label,i)=>[label,work==='collaborate'?'この札には共同で書き換える条件が載っていない':schedule[i]+'枚']);
 },Object.keys(needs).map(work=>({work})));

export const guideMarketServicesPlay={
 'guide-market-services':changingConditions([fee,job,permission,incentives,support,decide]),
};

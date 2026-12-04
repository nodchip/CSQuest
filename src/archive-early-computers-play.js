import { changingConditions, measurement } from './workshop-measurements.js';

const archive={
 earlier:['印の決まりを調べた最初の記録','どの印を扱えるか、先に調べた人の見つけたこと'],
 builders:['後の工房で作った仕掛けの説明','先の記録を使い、手間を減らすよう部品を組んだ人たち'],
 clerks:['仕掛けを使った係の作業帳','返ってきた札を受け取り、元の知らせと照らした人たち'],
};
const evidence=measurement('西の書庫に、古い印を読むための道具の記録が届きました。先に調べた人と、道具を作って確かめた人の仕事を分けよう。',
 [['record','開く帳面',Object.fromEntries(Object.entries(archive).map(([key,[label]])=>[key,label]))]],
 ({record})=>[['この帳面で分かること',archive[record][1]]],Object.keys(archive).map(record=>({record})));

const preparation=measurement('工房では、石の数を二つの籠から集める台を試します。二つ目の籠の札も読むよう、台の手順を誰かがそろえる必要があります。',
 [['method','台に渡す指示',{loose:'一つ目の籠の数を読むだけ',wired:'両方の籠を読み、二つの数を足す',twice:'一つ目の籠を読み直し、同じ数を二度足す'}]],
 ({method})=>{
  const baskets={first:3,second:2};
  const answer={loose:baskets.first,wired:baskets.first+baskets.second,twice:2*baskets.first}[method];
  return [['台が返した数',String(answer)],['二つの籠を数えられたか',answer===5?'二つの籠の紙の控えと合う':'二つを数えた控えとは違う']];
 },[{method:'loose'},{method:'wired'},{method:'twice'}]);

const villages=[
 {district:'東',family:'いろは',people:4,workers:2},{district:'西',family:'白い家',people:3,workers:1},
 {district:'東',family:'月見',people:2,workers:2},{district:'西',family:'杉',people:5,workers:2},
];
const census=measurement('役場に東と西の世帯の控えがまとまって届きました。元の控えはそのまま残し、全体の人数、東の人数、各家の仕事をする人の数を調べよう。',
 [['how','求める記録',{all:'すべての家の人数',east:'東の家の人数だけ',work:'仕事をする人の人数'}]],
 ({how})=>{
  const households=villages.filter(row=>how!=='east'||row.district==='東');
  const count=households.reduce((sum,house)=>sum+(how==='work'?house.workers:house.people),0);
  return [['読んだ家の控え',households.map(house=>house.family).join('、')],['該当する人',count+'人']];
 },[{how:'all'},{how:'east'},{how:'work'}]);
const parts={
 bulky:['大きな球を一つずつ置く台',12,18],
 small:['小さな部品を一つずつ置く台',8,12],
 joined:['切替の部品を一枚にまとめた台',5,6],
};
const switches=measurement('三つの試しの台は、同じ合図で灯をつけます。台を替え、大きさと使う力がどう変わったか、工房の測定を比べよう。',
 [['method','使った台',Object.fromEntries(Object.entries(parts).map(([key,[label]])=>[key,label]))]],
 ({method})=>[['同じ合図を渡すと','灯がつく'],['置く場所',parts[method][1]+'目盛り'],['使った力',parts[method][2]+'目盛り']],
 Object.keys(parts).map(method=>({method})));
const benches={
 old:['古い台と同じ印を読む台',true,1],
 fast:['古い台と同じ印を読む、大きな台',true,4],
 other:['同じ仕事を違う印で頼む台',false,3],
};
const move=measurement('書庫に、古い台へ数を足す指示書が残っています。別の台で、そのまま読めるかと、一度に数えられる束の数を比べよう。',
 [['bench','巻物を渡す台',Object.fromEntries(Object.entries(benches).map(([key,[label]])=>[key,label]))]],
 ({bench})=>[['古い巻物をそのまま読めるか',benches[bench][1]?'読める':'印を合わせる必要がある'],['一度に仕事を頼める束',benches[bench][2]+'束']],
 Object.keys(benches).map(bench=>({bench})));
const works={
 state:['村の人口を集めた仕事','集めた人、台に読み込ませる係、人数を照らした係'],
 craft:['部品を小さくした工房の仕事','切り替え方を考えた職人と、台の大きさや力を測った係'],
 public:['違う大きさの台に古い巻物を移した仕事','仕事を頼む窓口と、共通の印を決めた職人'],
};
const roles=measurement('展示に新しい台を置く前に、使った場所と人の仕事を札に書きます。三つの帳面に、誰と何を始めたか控えよう。',
 [['work','読む仕事の帳面',Object.fromEntries(Object.entries(works).map(([key,[label]])=>[key,label]))]],
 ({work})=>[['作る人、使う人の仕事',works[work][1]]],Object.keys(works).map(work=>({work})));

export const archiveEarlyComputersPlay={
 'archive-early-computers':changingConditions([evidence,preparation,census,switches,move,roles]),
};

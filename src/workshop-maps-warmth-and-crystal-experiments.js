import {changingConditions, measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';
import {mapProject} from './map-projection.js';

const paper = [236, 226, 200], green = [32, 98, 87], ochre = [187, 124, 52], dark = [76, 51, 38];
const pretty = (value, digits = 3) => String(Number(value.toFixed(digits)));
const percent = value => pretty(100 * value, 1) + '%';
const radians = degrees => degrees * Math.PI / 180;
const blend = (a,b,weight) => a.map((channel,i) => Math.round(channel * (1-weight) + b[i] * weight));

const band = ['band','測る帯',{base:'赤道から北へ30度',north:'北の45度から75度'}];
const heightMode = ['mode','地図の描き方',{equal:'南北の目盛りを等間隔にする',mercator:'小さな曲がり角の形を保つ'}];
function mapHeight(mode,band) {
  const [lower,upper] = band === 'base' ? [0,30] : [45,75];
  return mapProject(mode,0,upper).y - mapProject(mode,0,lower).y;
}
const patches = ['projection','地図の描き方',{area:'土地の広さの比を保つ',mercator:'小さな曲がり角の形を保つ'}];
function mapPatch(projection, latitude) {
  const cosine = Math.cos(radians(latitude));
  const east = 1 / cosine;
  const north = projection === 'area' ? cosine : 1 / cosine;
  return {east, north, area: east * north, angle: Math.atan(north / east) * 360 / Math.PI};
}
function patchPicture(projection) {
  const {east,north} = mapPatch(projection,60);
  return colorGrid(Array.from({length:240},(_,i) => {
    const x = i%20, y = Math.floor(i/20);
    const [cx,w,h] = x < 9 ? [4,4,4] : [14,4*east,4*north];
    return Math.abs(x-cx+.5)<w/2 && Math.abs(y-6+.5)<h/2 ? green : paper;
  }),20,'南の土地が左、北の土地が右。球の上では同じ広さ',12);
}
const districts = [
  {name:'川岸',cases:40,population:1000},
  {name:'山道',cases:80,population:4000},
];
const rate = (row, metric) => metric === 'count' ? row.cases : row.cases / row.population * 1000;
const maps = changingConditions([
  measurement('球に描いた遠征の地図を、平らな紙に写します。南北に同じ30度進む二本の帯を選び、二種類の描き方で、紙に写すとどれくらいの長さになるか測ろう。',
    [band,heightMode], ({mode,band}) => [['球の上での南北の差','30度'],['紙に描いた帯の高さ',pretty(mapHeight(mode,band))+'目盛り']],
    [{mode:'equal',band:'base'},{mode:'equal',band:'north'},{mode:'mercator',band:'base'},{mode:'mercator',band:'north'}],
    ({mode,band}) => {
      const high = Math.round(mapHeight(mode,band) * 10);
      return colorGrid(Array.from({length:48},(_,i) => 15-Math.floor(i/3)<high ? green : paper),3,'紙の下から上へ帯の高さを測る',11);
    }),
  measurement('球の上で同じ広さの小さな土地を、南と北から選びます。土地にある直角の道しるべも紙に写します。南と北で、広さと道しるべの角度がどう変わるか、二種類の地図で確かめよう。',
    [patches], ({projection}) => {
      const base = mapPatch(projection,0), north = mapPatch(projection,60);
      return [['南の土地を１としたときの北の広さ',pretty(north.area/base.area)+'倍'],
        ['南の道しるべの角度',pretty(base.angle,1)+'度'],['北の道しるべの角度',pretty(north.angle,1)+'度']];
    }, [{projection:'area'},{projection:'mercator'}], ({projection})=>patchPicture(projection)),
  measurement('地図には、川岸と山道から届いた連絡の多さを描きます。届いた件数と、住民千人あたりの件数で、それぞれ色を塗ろう。どちらの土地が濃くなるか、凡例の単位も見比べてね。',
    [['metric','色で表す数',{count:'届いた件数',per:'住民千人あたりの件数'}]], ({metric}) => {
      const values = districts.map(row=>rate(row,metric));
      return [['凡例',metric==='count'?'連絡の件数':'住民千人あたりの連絡の件数'],
        ...districts.map((row,i)=>[row.name,values[i]+'件（住民'+row.population+'人）']),
        ['色が濃い土地',districts[values.indexOf(Math.max(...values))].name]];
    }, [{metric:'count'},{metric:'per'}],
    ({metric}) => colorGrid(districts.map(row=>blend(paper,green,rate(row,metric)/(metric==='count'?80:40))),2,
      '左は川岸、右は山道。濃い側は選んだ単位での件数が多い',80)),
]);

const floors = [[2,8,1,5],[8,10,7,9]];
const layer = ['layer','調べる高さ',{0:'石床',1:'床から２歩の高さ'}];
const mark = ['target','探すぬくもり',{2:'２目盛り',5:'５目盛り',7:'７目盛り'}];
const corners = ['北西','北東','南西','南東'];
const display = value => value === null ? 'この間にはない' : pretty(value)+'歩';
function between(lo,hi,target,distance) {
  return target < Math.min(lo,hi) || target > Math.max(lo,hi) ? null : (target-lo)/(hi-lo)*distance;
}
const floorColors = values => values.map(value=>blend(paper,ochre,value/10));
const cornerHeights = target => floors[0].map((lower,i)=>between(lower,floors[1][i],Number(target),2));
const room = changingConditions([
  measurement('つむぎ工房の窯を使ううちに、部屋のどこが暖まるか知りたくなりました。石床と、床から２歩上の四隅で、一か所ずつぬくもりを測ろう。',
    [layer], ({layer}) => floors[Number(layer)].map((value,i)=>[corners[i],value+'目盛り']),
    [{layer:0},{layer:1}], ({layer})=>colorGrid(floorColors(floors[Number(layer)]),2,'上の段は北、下の段は南',72)),
  measurement('石床の北側では、左端が２目盛り、右へ１歩の端は８目盛りです。間でぬくもりが均等に変わると仮定して、２・５・７目盛りになるのは左端からどこか比べよう。',
    [mark], ({target}) => [['左端からの距離',display(between(...floors[0].slice(0,2),Number(target),1))],
      ['記録','二つの実測値の間から見込んだ位置']],
    [{target:2},{target:5},{target:7}]),
  measurement('石床から２歩上までの間で、同じぬくもりになる場所を探します。石床からの高さを四隅で求めよう。５目盛りの場所も７目盛りの場所も、高さがすべて同じになるかな。',
    [mark], ({target}) => cornerHeights(target).map((height,i) => [corners[i],display(height)]),
    [{target:5},{target:7}], ({target})=>colorGrid(cornerHeights(target).map(height=>height===null ? dark : blend(paper,ochre,height/2)),
      2,'上は北、下は南。茶色の濃い隅は目印が高く、こげ茶の隅にはそのぬくもりがない',72)),
]);

const colors = {red:[202,53,41],blue:[39,91,167],paper:[238,227,197]};
const layers = ['red','blue'];
function mix(samples,opacity) {
  const seen = {red:0,blue:0,paper:1};
  for (const color of samples) {
    const weight = seen.paper * opacity[color];
    seen[color] += weight;
    seen.paper -= weight;
  }
  return seen;
}
function swatch(seen,caption) {
  const color = colors.paper.map((_,i)=>Math.round(Object.keys(seen).reduce((sum,key)=>sum+seen[key]*colors[key][i],0)));
  const blocks = [8,8,8].flatMap((width,i)=>Array(width).fill(colors[['red','blue','paper'][i]]));
  return colorGrid([...blocks,...Array(24).fill(color),...Array(24).fill(color)],24,caption,12);
}
const seenValues = ({red,blue,paper}) => [['赤い層から見えた分',percent(red)],['青い層から見えた分',percent(blue)],['背景が見えた分',percent(paper)]];
const styles = ['style','赤い霧の描き方',{clear:'描かずに透かす',half:'半分隠す',solid:'すっかり隠す'}];
const firstSeen = ({style}) => mix(layers,{red:{clear:0,half:.5,solid:1}[style],blue:.5});
const orientation = ['first','のぞく側',{red:'赤が手前',blue:'青が手前'}];
const secondSeen = ({first}) => mix(first==='red' ? layers : [...layers].reverse(),{red:.5,blue:.5});
function probe(step) {
  const stride = Number(step), count = 1+Math.floor(1/stride);
  const positions = Array.from({length:count},(_,i)=>i*stride);
  const found = positions.filter(depth=>depth>=.35 && depth<=.45);
  return {positions,found};
}
const crystal = changingConditions([
  measurement('結晶に、淡い赤の霧と濃い青の霧が入っています。青は奥にあり、その後ろは白い台です。赤い霧で奥をどれだけ隠すかを変え、青い霧や台がどの程度見えるか確かめよう。',
    [styles], settings=>seenValues(firstSeen(settings)),
    [{style:'clear'},{style:'half'},{style:'solid'}],settings=>swatch(firstSeen(settings),'上は赤・青・背景の色。下は重ねて見えた色')),
  measurement('赤と青の霧はどちらも、そこから先の見え方を半分にします。結晶を裏返して、赤が手前と青が手前で、見える色を比べよう。',
    [orientation],settings=>seenValues(secondSeen(settings)),[{first:'red'},{first:'blue'}],
    settings=>swatch(secondSeen(settings),'上は赤・青・背景の色。下は重ねて見えた色')),
  measurement('結晶に新しく、奥行き0.35から0.45の間だけ光る薄い層が見つかりました。同じ間隔で奥を調べ、0.5ごとと0.2ごとで、層に当たる点がいくつあるか試そう。',
    [['stride','奥へ進める間隔',{'0.5':'0.5ずつ','0.2':'0.2ずつ'}]], ({stride}) => {
      const {positions,found} = probe(stride);
      return [['調べた点',positions.map(value=>pretty(value,1)).join('、')],['調べた回数',positions.length+'回'],
        ['薄い層に当たった回数',found.length+'回']];
    }, [{stride:.5},{stride:.2}]),
]);

export const workshopMapsWarmthAndCrystalExperiments = {
  'workshop-choose-a-map-projection-and-a-rate-that-matches-the-question': maps,
  'workshop-display-a-scalar-field-and-find-where-it-crosses-one-value': room,
  'workshop-combine-what-you-see-through-the-front-and-back-of-a-volume': crystal,
};

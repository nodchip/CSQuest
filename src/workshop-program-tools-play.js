import {runProgramTools, inspectProgramTool, compareProgramTools} from './workshop-program-tools.js';
import {changingConditions, measurement} from './workshop-measurements.js';

const tools={
 read:'巻物を読んで数を出す道具',
 punch:'刻みを入れ、機械に渡す帯を作る道具',
 check:'巻物の書き間違いを探す道具',
 copy:'使い方を案内札へ写す道具',
};
const written=measurement('リラは「渡した数を2と3の合計で掛ける」という巻物を用意した。巻物を四つの道具に渡し、同じ巻物から何ができるか見よう。',
 [['tool','巻物を渡す道具',tools]],
 ({tool})=>runProgramTools(tool),Object.keys(tools).map(tool=>({tool})));

const formats={ink:'人が読み直すための巻物',branches:'計算ごとに分けた札',band:'機械が読む帯',crate:'遠くの工房で開く箱'};
const use=measurement('巻物を見直す、機械を動かす、離れた工房に写しを届ける。どんな形で渡すと仕事ができるか、四つを比べよう。',
 [['format','渡す形',formats]],
 ({format})=>inspectProgramTool(format),Object.keys(formats).map(format=>({format})));

const samples={ok:'受け取った数に5を掛ける',wrong:'受け取った数に「はい」を掛ける',missing:'渡されたことがない数に5を掛ける'};
const correction=measurement('灯りの数を出す巻物には、何を受け取るかが最初に書いてあります。巻物を取り替え、掛け算に使えない値や、受け取っていない値を見つけよう。',
 [['sample','調べる巻物',samples]],
 ({sample})=>runProgramTools('check',sample),Object.keys(samples).map(sample=>({sample})));

const shorten=measurement('2＋3は受け取る数に関係なく5になります。帯にする前に、そこだけ5に書き換えよう。渡す数を変え、二つの帯の答えと長さを比べてね。',
 [['amount','渡す数',{'4':'4','7':'7'}]],
 ({amount})=>compareProgramTools(Number(amount)),[{amount:4},{amount:7}]);

export const workshopProgramToolsPlay={
 'workshop-program-tools':changingConditions([written,use,correction,shorten]),
};

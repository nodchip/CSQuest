import {kmpPrefix} from './kmp-runes.js';

export const prefixPatternCards=[
 'ABAB の表は 0・0・1・2',
 'ABAB の表は 1・2・3・4',
 'ABAB が一致しても、末尾の AB を次の先頭として使う',
 'ABAB が一致したら、その４文字とは重ならない場所から探す',
];
export const suffixShiftCards=['１文字送る','２文字送る','３文字送る','５文字送る'];
export const badCharacterCards=['右端を１文字だけずらす','右端が Z の範囲を５文字送る','文字が違う時点で探索全体をやめる'];
export const patternCostCards=[
 '巻物を前に進めたまま表を使う KMP 法は、準備込みで巻物と合図を合わせた長さに比例する',
 'Boyer–Moore 法は、合図の末尾から比べ、合図にない文字の近くをまとめて飛び越せる場合がある',
 '比較回数を比べるときは、合図ごとの表を作る手間と、巻物を調べる手間を分けて考える',
 'Boyer–Moore 法では、どんな巻物でも１文字ずつ探す方法より必ず比較が少ない',
];

export function traceKmp(text,pattern){
 const prefix=kmpPrefix(pattern),matches=[],fallbacks=[];
 let comparisons=0;
 for(let i=0,j=0;i<text.length;){
  comparisons++;
  if(text[i]===pattern[j]){
   i++;j++;
   if(j===pattern.length){matches.push(i-j);j=prefix[j-1];}
  }else if(j===0)i++;
  else{
   const next=prefix[j-1];
   fallbacks.push({textIndex:i,from:j,to:next});
   j=next;
  }
 }
 return {prefix,matches,fallbacks,comparisons};
}

export function goodSuffixTable(pattern){
 if(!pattern.length)throw new RangeError('空の合図は扱いません。');
 const length=pattern.length,shift=Array(length+1).fill(0),border=[];
 let left=length,right=length+1;
 border[left]=right;
 while(left>0){
  // Record the first shift that aligns this suffix with a different preceding character.
  while(right<=length&&pattern[left-1]!==pattern[right-1]){
   if(shift[right]===0)shift[right]=right-left;
   right=border[right];
  }
  border[--left]=--right;
 }
 // Remaining shifts align the longest reusable prefix with the end of the suffix.
 right=border[0];
 for(let start=0;start<=length;start++){
  if(shift[start]===0)shift[start]=right;
  if(start===right)right=border[right];
 }
 return shift;
}

export function traceBoyerMoore(text,pattern,firstShift=null){
 if(firstShift!==null&&(!Number.isInteger(firstShift)||firstShift<1))throw new RangeError('送り幅が不正です。');
 const suffix=goodSuffixTable(pattern),last=new Map();
 for(let i=0;i<pattern.length;i++)last.set(pattern[i],i);
 const matches=[],windows=[];
 let comparisons=0;
 for(let offset=0;offset+pattern.length<=text.length;){
  let j=pattern.length-1;
  while(j>=0){
   comparisons++;
   if(text[offset+j]!==pattern[j])break;
   j--;
  }
  if(j<0)matches.push(offset);
  const character=j<0?null:text[offset+j];
  const bad=j<0?1:Math.max(1,j-(last.get(character)??-1)),good=suffix[j+1];
  const shift=offset===0&&j>=0&&firstShift!==null?firstShift:Math.max(bad,good);
  windows.push({offset,j,character,bad,good,shift});
  offset+=shift;
 }
 return {matches,windows,comparisons};
}

function naiveComparisons(text,pattern){
 let comparisons=0;
 for(let i=0;i+pattern.length<=text.length;i++){
  for(let j=0;j<pattern.length;j++){
   comparisons++;
   if(text[i+j]!==pattern[j])break;
  }
 }
 return comparisons;
}

const matchesOnly=(selection,expected)=>selection.length===expected.length&&expected.every(card=>selection.includes(card));
const describe=matches=>matches.length?matches.map(i=>i+1).join('・')+'文字目':'なし';
const measure=(text,pattern)=>{
 const byOne=naiveComparisons(text,pattern),kmp=traceKmp(text,pattern),boyer=traceBoyerMoore(text,pattern);
 return `巻物 ${text}、合図 ${pattern}。すべての開始位置を左から調べる方法は ${byOne} 回、KMP は ${kmp.comparisons} 回、Boyer–Moore は ${boyer.comparisons} 回。`;
};

export function runArchivePrefixPattern(selection){
 const overlap=traceKmp('ABABAB','ABAB'),retry=traceKmp('AABAAAAB','AAAB');
 return {ok:matchesOnly(selection,[0,2]),lines:[
  `合図 ABAB の表は ${overlap.prefix.join('・')}。完全一致のあと、末尾の AB を先頭として残すと、${describe(overlap.matches)} で始まる重なった合図が両方見つかります。`,
  `別の巻物 AABAAAAB で AAAB を探すと、${retry.fallbacks.map(({textIndex,from,to})=>`巻物の ${textIndex+1} 文字目で合図の見直し ${from}→${to}`).join('、')}。巻物の位置は戻りません。`,
 ]};
}

export function runArchiveSuffixShift(selection){
 const shift=[1,2,3,5][selection[0]];
 if(selection.length!==1||!shift)return {ok:false,lines:['何文字送るかを１つ選びましょう。']};
 const trial=traceBoyerMoore('XBABABA','ABABA',shift);
 const first=trial.windows[0];
 return {ok:shift===Math.max(first.bad,first.good),lines:[
  `右から比べて BABA が一致し、左端で X と A が違います。違う文字の規則は ${first.bad}、一致した末尾の規則は ${first.good} 文字送れます。`,
  `${first.shift} 文字ずらした場合、調べた合図の開始位置は ${describe(trial.windows.map(({offset})=>offset))}。一致した位置は ${describe(trial.matches)}。`,
  '両方の規則で安全に除ける位置のうち、より遠くまで除ける方を使います。この場合は、末尾の ABA を合図の先頭の ABA に重ねられます。',
 ]};
}

export function runArchiveBadCharacter(selection){
 if(selection.length!==1)return {ok:false,lines:['今の位置からどう進むか選びましょう。']};
 const trial=traceBoyerMoore('ZZZZZABABA','ABABA',selection.includes(0)?1:null);
 const first=trial.windows[0];
 const stopped=selection.includes(2);
 return {ok:selection.includes(1),lines:[
  `右端の ${first.character} は合図のどこにもありません。違う文字の規則なら ${first.bad} 文字移動できます。右端で違ったので、一致した末尾はありません。`,
  stopped?'ここでやめると、その先にある合図を見逃します。':`調べた開始位置は ${describe(trial.windows.map(({offset})=>offset))}。一致した位置は ${describe(trial.matches)}。`,
 ]};
}

export function runArchivePatternCosts(selection){
 return {ok:matchesOnly(selection,[0,1,2]),lines:[
  measure('AAAAAAAAAAAAAAAAB','AAAAB'),measure('ZZZZZABABA','ABABA'),measure('AAAAAAA','AAAAA'),
  '比較回数は巻物を調べる分だけです。同じ合図を何度も使うときは、準備した表を使い回せます。Boyer–Moore のこの模型では、同じ文字の一致が多く重なると、同じ場所を繰り返し比べます。',
 ]};
}

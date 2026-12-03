import { changingConditions, measurement } from './workshop-measurements.js';
import { registers, virtualTrace, workshopMachineRunesTrials } from './workshop-machine-runes.js';

const encoded=workshopMachineRunesTrials.code.run([1]).plot.rows;
const tablets=measurement('同じ灯に数を五倍する指示をします。積み札の台と、小棚の台で、彫る印を比べよう。',
 [['model','台の仕掛け',{pile:'札を積んで計算する台',shelf:'一つずつ小棚に置く台'}]],
 ({model})=>{
  const row=encoded[model==='pile'?0:1];
  return [['台が読む短い印',row[2]],['同じ印を丸と線で書く',row[3].replaceAll('0','○').replaceAll('1','│')]];
 },[{model:'pile'},{model:'shelf'}]);

const readPile=measurement('積み札の台に数を入れます。一枚目を置いた時、五と書いた札を置いた時、二枚を使って計算した時を調べよう。',
 [['number','最初に渡す札',{small:'3',larger:'7'}],
  ['stage','台の仕事',{input:'最初の一枚を置く',forFive:'5の札をその上に置く',multiply:'二枚を取って積を置く'}]],
 ({number,stage})=>{
  const {trace}=virtualTrace(number==='small'?3:7);
  return [['積み重ねた札',trace[{input:0,forFive:1,multiply:2}[stage]][2]]];
 },
 [{number:'small',stage:'input'},{number:'small',stage:'forFive'},{number:'small',stage:'multiply'},{number:'larger',stage:'multiply'}]);

const readShelves=measurement('小棚の台には、数を受け取るところと、答えを返すところがあります。三つの時点で、どこに何があるか確かめよう。',
 [['step','台の仕事',{receive:'受け取る小棚へ3を入れる',action:'3と、3を4倍した数を足す',result:'答えの小棚から札を取り出す'}]],
 ({step})=>{
  const [received,answer]=registers(3);
  return [['受け取る小棚',received],['答えを返す小棚',step==='receive'?'まだ入っていない':answer],
   ['受け取った人の手',step==='result'?answer:'まだ届いていない']];
 },[{step:'receive'},{step:'action'},{step:'result'}]);

const values={small:3,larger:7,brim:4294967295};
const compareLights=measurement('三つの数を両方の台に入れて、返事を比べます。桁を置くところが一杯の数も試そう。',
 [['value','渡す数',{small:'3',larger:'7',brim:'台に入れられる最大の数（4,294,967,295）'}]],
 ({value})=>{
  const number=values[value];
  const pile=virtualTrace(number).result,shelf=registers(number)[1];
  return [['積み札の台の答え',String(pile)],['小棚の台の答え',shelf],
   ['二台の答え',String(pile)===shelf?'同じ数字':'違う数字']];
 },Object.keys(values).map(value=>({value})));

export const workshopMachineRunesPlay={
 'workshop-machine-runes':changingConditions([tablets,readPile,readShelves,compareLights]),
};

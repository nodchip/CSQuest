export const clusteringLevel={id:'archive-kmeans',number:'380',kind:'kmeans',name:'水晶の集まりを探す',tag:'教師なし学習・k-means',title:'水晶を近さで分けよう',story:'鑑定士は種類の分からない４つの水晶を、光の強さが近いもの同士に分けたいと考えています。二つの中心を置き、位置を直しながら集めましょう。'};
export const clusterPoints=[1,2,8,9];
export const clusterStarts={near:{name:'近くから始める',centers:[1,2]},far:{name:'離して始める',centers:[1,9]}};
export function clusterDistanceSquared(point,center){
 return point.reduce((sum,value,index)=>sum+(value-center[index])**2,0);
}
export function closestCluster(point,centers){
 const distances=centers.map(center=>clusterDistanceSquared(point,center));
 return distances.indexOf(Math.min(...distances));
}
export function createClusterTrial(id){if(!Object.hasOwn(clusterStarts,id))throw new RangeError('場面が不正です');return {centers:[...clusterStarts[id].centers],assignments:[null,null,null,null],history:[],done:false};}
export function clusterNearest(centers){
 const positions=centers.map(center=>[center]);
 return clusterPoints.map(x=>['a','b'][closestCluster([x],positions)]);
}
export function clusterAdvance(t){if(t.done||t.assignments.some(x=>x===null))return null;const expected=clusterNearest(t.centers);if(!expected.every((v,i)=>v===t.assignments[i]))return null;const centers=['a','b'].map(group=>{const points=clusterPoints.filter((_,i)=>t.assignments[i]===group);if(!points.length)throw new RangeError('空の群れです');return points.reduce((sum,x)=>sum+x,0)/points.length;});return {centers,assignments:[null,null,null,null],history:[...t.history,[...t.assignments]],done:centers.every((c,i)=>c===t.centers[i])};}
export function createClustering(){return {selected:'near',trials:{near:createClusterTrial('near'),far:createClusterTrial('far')},answer:null,checked:false};}
export function clusteringComplete(s){return s.trials.near.done&&s.trials.far.done&&s.answer==='unlabeled'&&s.checked;}
export function restoreClustering(s){if(!s||!Object.hasOwn(clusterStarts,s.selected)||!s.trials||![null,'unlabeled','guarantee','supervised'].includes(s.answer)||typeof s.checked!=='boolean')throw new RangeError('途中記録が不正です');const n=createClustering();n.selected=s.selected;n.answer=s.answer;n.checked=s.checked;for(const id of Object.keys(clusterStarts)){const t=s.trials[id];if(!t||!Array.isArray(t.history)||t.history.length>10||!Array.isArray(t.assignments)||t.assignments.length!==4||t.assignments.some(a=>![null,'a','b'].includes(a)))throw new RangeError('途中記録が不正です');let replay=createClusterTrial(id);for(const a of t.history){if(!Array.isArray(a)||a.length!==4||a.some(v=>!['a','b'].includes(v)))throw new RangeError('履歴が不正です');replay.assignments=[...a];replay=clusterAdvance(replay);if(!replay)throw new RangeError('履歴が不正です');}if(replay.done&&t.assignments.some(a=>a!==null))throw new RangeError('途中記録が不正です');replay.assignments=[...t.assignments];n.trials[id]=replay;}return n;}

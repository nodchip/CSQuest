import {unlocked} from './workshop-journey-data.js?v=world-finale1';
import {harborUnlocked} from './harbor-route.js';
import {midUnlocked,bridgeReady} from './midgame.js';
import {searchIds} from './adventure-expansion.js';
import {towerGateOpen,towerGateConverged} from './tower-gate.js';
import {forgeStationConverged} from './forge-station.js';
import {festivalReady} from './four-regions.js?v=world-finale1';
import {storyRegions,worldRegionProgress} from './world-progress.js?v=story-climax1';
// Percentage coordinates for the original mainland artwork.
export const travelPlaces=[
 {id:'sky',name:'空の中継塔',target:'sky',image:'sky-tower.webp',description:'雲の上で、各地からの知らせをつなぐ塔。',x:50,y:12,mx:50,my:11},
 {id:'mountain',name:'山の中継所',target:'mountain',image:'mountain-relay.webp',description:'山道の情報が集まり、知らせをつなぐ中継所。',x:36,y:26,mx:28,my:20},
 {id:'valley',name:'谷の記録所',target:'valley',image:'valley-hub.webp',description:'山を越えた谷で、荷物と届け先の記録を預かる場所。',x:68,y:27,mx:72,my:32},
 {id:'mist',name:'霧の関所',target:'mist',image:'mist-gate.webp',description:'霧の向こうから訪れる旅人と知らせを迎える関所。',x:88,y:23,mx:83,my:19},
 {id:'archive',name:'森の文庫',target:'mid-archive',image:'forest-library.webp',description:'木々に囲まれた、本と記録を大切に守る文庫。',x:14,y:36,mx:19,my:31},
 {id:'windmill',name:'風車の里',target:'mid-windmill',image:'windmill-village.webp',description:'風車が回り、道具や橋を手入れする人たちの里。',x:35,y:52,mx:48,my:42},
 {id:'forge',name:'星鉄の鍛冶街',target:'forge',image:'forge-town.webp',description:'山のふもとで星鉄を扱い、古い道具を直す街。',x:60,y:45,mx:43,my:58},
 {id:'station',name:'風待ちの駅',target:'station',image:'wind-station.webp',description:'人と荷物が集まり、風を待ちながら旅立つ駅。',x:87,y:56,mx:79,my:56},
 {id:'harbor',name:'風の港町',target:'harbor',image:'wind-harbor.webp',description:'海辺に船や飛行船が集まる、風の気持ちいい港町。',x:13,y:75,mx:17,my:81},
 {id:'workshop',name:'精霊の工房',target:'choices',image:'spirit-workshop.webp',description:'リラとノノが暮らす、森のそばの小さな工房。',x:21,y:58,mx:17,my:61},
 {id:'city',name:'灯花の街',target:'city',image:'festival-city.webp',description:'市場とギルドがにぎわい、祭りの準備が進む街。',x:49,y:79,mx:49,my:85},
 {id:'river',name:'水辺の村',target:'river',image:'river-village.webp',description:'川の向こうで、人と精霊が一緒に暮らす村。',x:75,y:79,mx:80,my:80},
 {id:'garden',name:'星読みの庭園',target:'garden',image:'four-garden.webp',description:'星と花が彩る、ナギの庭園。'},
 {id:'observatory',name:'夢見の観測所',target:'observatory',image:'four-observatory.webp',description:'雲を眺め、空の知らせを集める観測所。'},
 {id:'tailor',name:'願いをかなえる仕立て屋',target:'tailor',image:'four-tailor.webp',description:'ダリオが旅人の願いを聞く仕立て屋。'},
 {id:'guide',name:'旅人の案内所',target:'guide',image:'four-guide.webp',description:'マルタが旅人の声を聞き、道を案内する場所。'},
];
// [desktop x, desktop y, mobile x, mobile y] as percentages of the expanded art.
export const expandedTravelCoordinates={
 sky:[55,9,56,5],
 mountain:[43,17,32,10],
 valley:[72,22,70,18],
 mist:[88,16,83,10],
 archive:[15,22,17,16],
 windmill:[37,32,51,24],
 forge:[62,31,40,31],
 station:[86,32,77,30],
 harbor:[15,42,23,41],
 workshop:[21,32,16,29],
 city:[48,47,47,44],
 river:[81,45,82,45],
 garden:[31,70,31,65],
 observatory:[69,70,69,68],
 tailor:[34,82,33,78],
 guide:[65,84,60,85],
};
export const travelIds=travelPlaces.map(p=>p.id);
// Old saves may have unlocked a place without having visited it. Preserve the
// former rules once during migration, without marking those places visited.
export function legacyTravelIds(state){
 const c=state.completed??[];
 return travelPlaces.filter(p=>p.id==='workshop'||(['river','city'].includes(p.id)&&unlocked(c))||(p.id==='harbor'&&harborUnlocked(c))||(['archive','windmill'].includes(p.id)&&midUnlocked(c))||(p.id==='mountain'&&state.bridgeOpen)||(p.id==='valley'&&searchIds.every(id=>c.includes(id)))||(['sky','mist'].includes(p.id)&&towerGateOpen(c))||(['forge','station'].includes(p.id)&&state.towerGateSeen)||(['garden','observatory','tailor','guide'].includes(p.id)&&state.forgeStationSeen)).map(p=>p.id);
}
// The first three destinations open together. Each additional region helped
// reveals one more place, regardless of which places the player chose.
export const laterTravelIds=['archive','windmill','mountain','valley','sky','mist','forge','station'];
export const laterStoryRegions=['garden','observatory','tailor','guide'];
export function availableTravelPlaces(state){
 const c=state.completed??[];
 if(!unlocked(c))return travelPlaces.filter(p=>p.id==='workshop');
 const progress=worldRegionProgress(c);
 const count=Math.max(0,storyRegions.filter(id=>progress[id]===2).length-1);
 // Old visit history still preserves unlocked upper places, but the four new
 // places open together only after this version's story has been completed.
 const prior=[...(state.mapVisited??[]),...(state.legacyUnlocked??[])].filter(id=>!laterStoryRegions.includes(id));
 const available=new Set(['workshop','river','city','harbor',...laterTravelIds.slice(0,count),...prior,...(state.storyClimaxComplete?laterStoryRegions:[])]);
 return travelPlaces.filter(p=>available.has(p.id));
}
export function travelNotice(id,state){
 const c=state.completed??[];
 if(['archive','windmill'].includes(id)&&!state.bridgeOpen&&bridgeReady(c))return '橋の準備が整いました。開通を見届けましょう。';
 if(['sky','mist'].includes(id)&&towerGateConverged(c)&&!state.towerGateSeen)return '塔と関所の手がかりを谷で合わせられます。';
 if(['forge','station'].includes(id)&&forgeStationConverged(c)&&!state.forgeStationSeen)return '直した道具を待つ土地へ送り出せます。';
 if(['garden','observatory','tailor','guide'].includes(id)&&festivalReady(c)&&!state.fourFestivalSeen)return '四つの土地の準備がそろい、祭りの知らせが届いています。';
 return '';
}
export function validTravelVisits(value){return Array.isArray(value)&&new Set(value).size===value.length&&value.every(id=>travelIds.includes(id));}

// A baseline is recorded when an old save is first read, so past unlocks do
// not become notifications. Pending notifications and map marks are separate.
export function updateTravelUnlocks(state){
 const available=availableTravelPlaces(state).map(p=>p.id);
 if(state.travelKnown===undefined){state.travelKnown=available;state.travelPending=[];state.travelNew=[];return;}
 const known=new Set(state.travelKnown),fresh=available.filter(id=>!known.has(id));
 state.travelKnown=[...new Set([...state.travelKnown,...available])];
 state.travelPending=[...new Set([...(state.travelPending??[]),...fresh])];
 state.travelNew=[...new Set([...(state.travelNew??[]),...fresh.filter(id=>!(state.mapVisited??[]).includes(id))])];
}

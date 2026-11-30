import {ipMatchingRoutes,ipLongestRoute,ipPrefixCases,ipPrefixRoutes} from './prefix.js';

export const routePrefixTable=[{id:'default',prefix:'',to:'R'},{id:'one',prefix:'10',to:'A'},{id:'two',prefix:'101',to:'B'},{id:'zero',prefix:'0',to:'C'}];
export const routePrefixCases={specific:['1011'],fallback:['1110'],compare:['1011','1001','0110','1110']};
export const ipv4ForwardingCases=[
 {title:'詳しい経路を探す',packet:'east',specific:true,defaultRoute:true,ttl:5},
 {title:'最も詳しい経路を外す',packet:'east',specific:false,defaultRoute:true,ttl:5},
 {title:'別の網に既定経路を使う',packet:'other',specific:true,defaultRoute:true,ttl:5},
 {title:'既定経路も外す',packet:'other',specific:true,defaultRoute:false,ttl:5},
 {title:'残りの中継回数が１の知らせ',packet:'east',specific:true,defaultRoute:true,ttl:1}
];

export function ipv4ForwardingCase(index){
 const exercise=ipv4ForwardingCases[index];
 if(!exercise)return null;
 const {address,lastBits}=ipPrefixCases[exercise.packet];
 const available=id=>(id!=='quarter'||exercise.specific)&&(id!=='default'||exercise.defaultRoute);
 const rows=Object.entries(ipPrefixRoutes).filter(([id])=>available(id)).map(([id,route])=>({id,...route}));
 const matches=ipMatchingRoutes(address,exercise.specific).filter(available);
 const route=matches.length?ipLongestRoute(address,exercise.specific):null;
 const decision=route===null?'no-route':exercise.ttl===1?'expired':route;
 return {...exercise,address,lastBits,rows,matches,decision};
}

export function matchingPrefix(address){if(!/^[01]{4}$/.test(address))throw Error('invalid');return routePrefixTable.filter(r=>address.startsWith(r.prefix)).map(r=>r.id);}
export function choosePrefix(address){const matches=routePrefixTable.filter(r=>address.startsWith(r.prefix));return matches.reduce((a,b)=>a.prefix.length>b.prefix.length?a:b);}
export function replayRoutePrefix(kind,history){
 if(!Object.hasOwn(routePrefixCases,kind)||!Array.isArray(history))return null;
 const cases=routePrefixCases[kind],ipv4Count=kind==='compare'?ipv4ForwardingCases.length:0;
 let scene=0,selected=[],phase=kind==='compare'?'route':'match',results=[],ipv4Results=[];
 for(const action of history){
  if(typeof action!=='string')return null;
  if(scene===cases.length){
   const exercise=ipv4Results.length<ipv4Count?ipv4ForwardingCase(ipv4Results.length):null;
   if(!exercise||action!==`ipv4:${exercise.decision}`)return null;
   ipv4Results.push(exercise.decision);
   continue;
  }
  if(action==='reset'){selected=[];phase=kind==='compare'?'route':'match';continue;}
  const address=cases[scene];
  if(phase==='match'){
   const m=/^toggle:(default|one|two|zero)$/.exec(action);
   if(m){selected=selected.includes(m[1])?selected.filter(id=>id!==m[1]):[...selected,m[1]];continue;}
   if(action==='check'){const expected=matchingPrefix(address);if(selected.length!==expected.length||expected.some(x=>!selected.includes(x)))return null;phase='route';continue;}
   return null;
  }
  const route=choosePrefix(address);if(action!==`route:${route.to}`)return null;
  results.push({address,route:route.id,to:route.to});scene++;selected=[];phase=kind==='compare'?'route':'match';
 }
 return {scene,selected,phase,results,ipv4Results,done:scene===cases.length&&ipv4Results.length===ipv4Count};
}

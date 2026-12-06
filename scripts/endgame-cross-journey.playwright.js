async page=>{
 const results=[];
 for(const first of ['garden','harbor']){
  const c=await page.context().browser().newContext({viewport:{width:390,height:900}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(5000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async first=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:first,program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-image-fit','garden-image-pixels'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};},first);
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const press=async seq=>{
    for(const x of seq){
     await p.locator(`[data-coop="${x}"]`).click();
     const review=p.locator('#coop-next:visible');
     if(await review.count())await review.click();
    }
   };
   const open=async(region,groupName,questName)=>{
    await p.locator('#'+region+'-open-quests').click();
    const group=p.getByRole('button',{name:groupName});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();await p.getByRole('button',{name:questName}).click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('category missing');
   };
   const harborQuest=name=>open('harbor',/荷数の札と知らせをまとめる/,name);
   const finish=async prefix=>{
    await p.locator('#open-result').click();
    await p.locator(`#${prefix}-finish`).click();
    await p.locator(`#${prefix}-back`).click();
   };
   const garden=async()=>{
    await open('garden',/灯り絵を作る/,/消えた星を探す/);
    for(let n=0;n<3;n++){
     for(const i of [0,2,8,10])await p.locator(`[data-resample="cell:${i}"]`).click();
     for(const action of ['reduce','expand','next'])await p.locator(`[data-resample="${action}"]`).click();
    }
    await p.locator('[data-resample="ambiguous"]').click();
    await finish('resample');
   };
   const harbor=async()=>{
    await harborQuest(/荷数の札を調べる/);
    await press(['A','B','A','B','A','B','check','B','B','B','A','A','A','check','A','A','A','B','B','B','check']);
    await finish('coop');
    await harborQuest(/知らせがそろうまで待つ/);
    await press(['B','A','send','A','send','plan:all','C','B','A','send']);
    await finish('coop');
    await harborQuest(/荷数の札を鍵で守る/);
    await press(['A','A','A','A','A','B','B','B','B','B','check','B','B','B','B','B','A','A','A','A','A','check']);
    await finish('coop');
   };
   stage=first;if(first==='garden')await garden();else await harbor();await p.reload();await p.locator('#continue').click();
   const afterFirst=await p.evaluate(()=>JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')).completed);if(new Set(afterFirst).size!==afterFirst.length||afterFirst.includes('garden-image-resample')!==(first==='garden')||afterFirst.includes('harbor-lock')!==(first==='harbor'))throw Error('first completion contaminated other quest');
   stage='travel';
   const back=p.locator('#windmill-menu-back');
   while(await back.isVisible())await back.click();
   await p.getByRole('button',{name:'地図を開く',exact:true}).first().click();
   await p.locator('#travel-list').selectOption(first==='garden'?'harbor':'garden');
   await p.locator('#travel-depart').click();
   stage='second';if(first==='garden')await harbor();else await garden();await p.reload();await p.locator('#continue').click();
   const complete=await p.evaluate(()=>JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')).completed);if(new Set(complete).size!==complete.length||!['garden-image-resample','harbor-count','harbor-join','harbor-lock'].every(id=>complete.includes(id)))throw Error('cross-journey completion invalid');results.push({first,ok:errors.length===0,errors});
  }catch(e){results.push({first,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

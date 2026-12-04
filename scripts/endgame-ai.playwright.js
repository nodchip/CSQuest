async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/^雲の予測を比べる/});
    while(!await group.count())await p.getByRole('button',{name:'次の種類 →'}).click();
    await group.click();
   };
   const quest=title=>p.getByRole('button',{name:new RegExp('^'+title)});
   const advance=async()=>{
    const button=p.locator('.task-review button');
    if(await button.count()){
     if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');
     await p.keyboard.press('Enter');
    }
   };
   await open();
   const answer=async choice=>{await p.locator(`[data-forecast="${choice}"]`).click();await advance();};
   stage='forecast';await quest('雲の知らせを試す').click();await p.locator('[data-forecast="sun"]').click();if(!(await p.locator('#forecast-status').innerText()).includes('雲があるので雨'))throw Error('wrong choice not explained');
   await answer('rain');await p.reload();await p.locator('#continue').click();if(!(await p.getByText('進み具合：1 / 8',{exact:true}).innerText()).includes('進み具合：1 / 8'))throw Error('progress not restored');
   for(const choice of ['sun','rain','rain','rain','rain','cloud','uncertain'])await answer(choice);if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#forecast-finish').click();if(!(await p.locator('body').innerText()).includes('独立した最終評価'))throw Error('evaluation limit missing');await p.locator('#forecast-back').click();await open();
   stage='errors';await quest('見逃しと空振りを調べる').click();await p.locator('[data-forecast="miss"]').click();if(!(await p.locator('#forecast-status').innerText()).includes('予測も実際も雨'))throw Error('wrong classification not explained');for(const choice of ['hit','miss','false-alarm','clear'])await answer(choice);
   if(!(await p.locator('body').innerText()).includes('見逃しをゼロ'))throw Error('decision condition missing');await p.locator('[data-forecast="A"]').click();await answer('B');if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#forecast-finish').click();await p.locator('#forecast-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await quest('見逃しと空振りを調べる').getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

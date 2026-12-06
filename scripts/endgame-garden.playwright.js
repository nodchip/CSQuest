// Run against the local site through Playwright MCP, in isolated contexts.
async page=>{
 const results=[];
 for(const width of [390,1200]){
  const c=await page.context().browser().newContext({viewport:{width,height:900}}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const base=await p.evaluate(async()=>{
    const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');
    return {place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)))],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};
   });
   const save=async completed=>{await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),{...base,completed});await p.reload();await p.locator('#continue').click();};
   const find=async(id,title)=>{
    const menu=p.locator('.windmill-quest-menu');
    const back=p.locator('#windmill-menu-back');
    while(await back.isVisible())await back.click();
    await p.locator('#garden-open-quests').click();
    await menu.locator('#region-quest-search').fill(title);
    const group=menu.locator('.quest-nav-card:not([data-board-quest])').first();
    if(await group.isVisible())await group.click();
    return menu.locator(`[data-board-quest="${id}"]`);
   };
   const titles={'garden-shelter':'花を届ける札','garden-lantern-rule':'夜の庭を守る灯り'};
   const shown=async()=>await (await find('garden-shelter',titles['garden-shelter'])).count();
   const check=async()=>{
    await p.locator('#four-check').click();
    await p.locator('#new-next').click();
   };
   stage='four-region gate';await save([...base.completed,'garden-sets','garden-logic']);if(await shown())throw Error('other regions incomplete');
   const other=['observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
   stage='garden gate';await save([...base.completed,...other,'garden-sets']);if(await shown())throw Error('one garden basic');
   stage='open';await save([...base.completed,...other,'garden-sets','garden-logic']);if(!(await shown()))throw Error('request not shown');
   for(const [id,answers] of Object.entries({'garden-shelter':[[1,2,3],[2],[1]],'garden-lantern-rule':[[0,2,3],[1],[1,2,3]]})){
    stage=id;await (await find(id,titles[id])).click();
    await p.locator(`[data-four-choice="${answers[0][0]}"]`).click();await p.reload();await p.locator('#continue').click();
    if(await p.locator(`[data-four-choice="${answers[0][0]}"]`).getAttribute('aria-pressed')!=='true')throw Error('partial selection lost');
    for(const n of answers[0].slice(1))await p.locator(`[data-four-choice="${n}"]`).click();await check();
    for(const answer of answers.slice(1)){for(const n of answer)await p.locator(`[data-four-choice="${n}"]`).click();await check();}
    if(!await p.locator('#success-dialog').isVisible())throw Error('success dialog missing');
    await p.locator('#finish').click();await p.locator('#four-back').click();
    if(!(await (await find(id,titles[id])).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not shown');
   }
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

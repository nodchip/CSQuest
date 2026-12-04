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
    const group=p.getByRole('button',{name:/^探索機で光を探す/});
    while(!await group.count())await p.getByRole('button',{name:'次の種類 →'}).click();
    await group.click();
   };
   const climbQuest=p.getByRole('button',{name:/^近くの値を比べて進む/});
   const restartQuest=p.getByRole('button',{name:/^出発地点を変えて試す/});
   const plateauQuest=p.getByRole('button',{name:/^同じ値の道を試す/});
   await open();
   const act=async a=>{await p.locator(`[data-local-action="${a}"]`).click();const complete=p.locator('#open-result');if(await complete.count())await complete.click();if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},seq=async xs=>{for(const a of xs)await act(a);},finish=async()=>{if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#local-finish').click();await p.locator('#local-back').click();await open();};
   const climb=['inspect:A','inspect:B','move:A','inspect:S','check','next','inspect:A','move:A','inspect:S','inspect:G','move:G','check','next'];
   stage='climb';await climbQuest.click();await act('inspect:A');await act('move:A');if(!(await p.locator('#local-status').innerText()).includes('丘の道をまだ調べていません'))throw Error('incomplete inspection hint missing');await p.reload();await p.locator('#continue').click();if(!(await p.getByText(/隣の値：森の道 3/).innerText()).includes('森の道 3'))throw Error('inspection not restored');await seq(['inspect:B','move:B']);if(!(await p.locator('#local-status').innerText()).includes('森の道の 3 が最小'))throw Error('nonminimal move accepted');await seq(['move:A','inspect:S','check']);if(!(await p.locator('body').innerText()).includes('灯台 0'))throw Error('full map missing');await seq(climb.slice(5));await finish();if(await plateauQuest.count())throw Error('advanced opened after one');
   stage='replay';await climbQuest.click();await p.locator('#local-restart').click();await seq(climb);await finish();if(await plateauQuest.count())throw Error('replay opened advanced');
   stage='restart';await restartQuest.click();await seq(['inspect:A','inspect:B','move:A','inspect:S','check','next','inspect:S','inspect:G','move:G','check','next']);await finish();if(!await plateauQuest.isVisible())throw Error('advanced missing');
   stage='plateau';await plateauQuest.click();await seq(['inspect:A','check','next','inspect:A','move:A','inspect:S','inspect:G','move:G','check','next']);await finish();await p.reload();await p.locator('#continue').click();await open();if(!(await plateauQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

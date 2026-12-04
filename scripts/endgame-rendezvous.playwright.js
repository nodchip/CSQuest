async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#harbor-open-quests').click();for(let i=0;i<20;i++){const group=p.getByRole('button',{name:/精霊の待ち合わせを調べる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>{
    await p.locator(`[data-rendezvous-action="${x}"]`).click();
    const next=p.locator('#rendezvous-next');
    if(await next.count()){
     if(!/棚|二人とも5個/u.test(await p.locator('#inline-quest-reason').innerText()))throw Error('round reason missing');
     if(!await next.evaluate(e=>e===document.activeElement))throw Error('next focus missing');
     await p.keyboard.press('Enter');
    }
   },sequence=async xs=>{for(const x of xs)await act(x);},free=['step:A','step:A','step:B','step:B','next'],barrier=['step:A','step:A','step:B','step:B','step:A','step:B','next'];
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#rendezvous-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/二つの集計を比べる/}).count())throw Error('advanced opened early');
   stage='free';await p.getByRole('button',{name:/待たずに集計する/}).focus();await p.keyboard.press('Enter');await p.locator('[data-rendezvous-action="step:A"]').focus();await p.keyboard.press('Enter');await p.reload();await p.locator('#continue').click();await p.waitForFunction(text=>document.body.innerText.includes(text),'A 2 個、B 0 個',{timeout:8000});await sequence(free.slice(1));await review('棚が空だったので');await p.locator('#rendezvous-back').click();await open();if(await p.getByRole('button',{name:/二つの集計を比べる/}).count())throw Error('advanced opened after one');
   stage='barrier';await p.getByRole('button',{name:/待ち合わせて集計する/}).click();await sequence(['step:A','step:A']);await act('step:A');if(!(await p.locator('#rendezvous-status').innerText()).includes('待って'))throw Error('wait hint missing');await sequence(barrier.slice(2));await review('二人とも5個');await p.locator('#rendezvous-back').click();await open();
   stage='compare';await p.getByRole('button',{name:/二つの集計を比べる/}).click();await sequence(free);await sequence(barrier);await act('answer:fast');if(!(await p.locator('#rendezvous-status').innerText()).includes('2個と3個がそろいます'))throw Error('wrong answer hint missing');await act('answer:wait');await review('いつ到着したかに関係なく');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#rendezvous-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/二つの集計を比べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

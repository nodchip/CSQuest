async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'city',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#city-open-quests').click();for(let i=0;i<15;i++){const group=p.getByRole('button',{name:/品札の列を合わせる/});if(await group.count()){await group.first().click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-mergeruns-action="${x}"]`).click(),steps=['pick:right','pick:right','pick:left','pick:right','pick:left'];
   const next=async reason=>{
    if(!(await p.locator('#mergeruns-round-reason').innerText()).includes(reason))throw Error('round reason missing');
    if(!await p.locator('[data-mergeruns-action="next"]').evaluate(e=>e===document.activeElement))throw Error('next focus missing');
    await p.keyboard.press('Enter');
   };
   const finish=async reason=>{for(const x of steps)await act(x);await next(reason);};
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion review missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#mergeruns-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/二つの併合を比べる/}).count())throw Error('advanced opened early');
   stage='first';await p.getByRole('button',{name:/品札の列を合わせる/}).focus();await p.keyboard.press('Enter');await p.locator('[data-mergeruns-action="pick:left"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('#mergeruns-status').innerText()).includes('軽い1B'))throw Error('wrong choice hint missing');await act('pick:right');await p.reload();await p.locator('#continue').click();await p.getByText(/この段階ですでに合わせた列：［1B → 3A］/).waitFor();if(!(await p.locator('body').innerText()).includes('1B → 3A'))throw Error('partial state lost');for(const x of steps.slice(1,-1))await act(x);await act('pick:right');if(!(await p.locator('#mergeruns-status').innerText()).includes('順が逆'))throw Error('same weight mistake not explained');await act(steps.at(-1));await next('先頭の小さい方');await review('左のAを先に取った');await p.locator('#mergeruns-back').click();await open();if(await p.getByRole('button',{name:/二つの併合を比べる/}).count())throw Error('advanced opened after one');
   stage='second';await p.getByRole('button',{name:/同じ重さの札を合わせる/}).click();await finish('BはDより前');await review('AはCより前');await p.locator('#mergeruns-back').click();await open();
   stage='compare';await p.getByRole('button',{name:/二つの併合を比べる/}).click();await finish('先頭の小さい方');await finish('BはDより前');await act('answer:arbitrary');if(!(await p.locator('#mergeruns-status').innerText()).includes('重さ3のAがCより先'))throw Error('wrong answer hint missing');await act('answer:stable');await review('左の札を先に取る');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#mergeruns-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/二つの併合を比べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

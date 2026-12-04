async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mountain',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#mountain-open-quests').click();for(let i=0;i<25;i++){const group=p.getByRole('button',{name:/集落を道でつなぐ/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-primroads-action="${x}"]`).click(),sequence=async xs=>{for(const x of xs)await act(x);},forest=['edge:AC','edge:BC','edge:BD','edge:DE','next'],ties=['edge:AC','edge:AB','edge:CD','next'];
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#primroads-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/二つの道のつなぎ方を比べる/}).count())throw Error('advanced opened early');
   stage='forest';await p.getByRole('button',{name:/五つの集落をつなぐ/}).click();await act('edge:AB');if(!(await p.locator('#primroads-status').innerText()).includes('A・Cの道なら費用2'))throw Error('wrong cost hint missing');await p.locator('[data-primroads-action="edge:AC"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('#primroads-status').evaluate(e=>document.activeElement===e)))throw Error('selection focus lost');await p.reload();await p.locator('#continue').click();await p.waitForFunction(text=>document.body.innerText.includes(text),'費用の合計：2',{timeout:8000});await sequence(forest.slice(1,-1));if(!(await p.locator('#primroads-round-reason').innerText()).includes('つながりを保ち'))throw Error('round reason missing');await p.keyboard.press('Enter');await review('合計10');if(!(await p.locator('#primroads-status').evaluate(e=>document.activeElement===e)))throw Error('result focus lost');await p.locator('#primroads-back').click();await open();if(await p.getByRole('button',{name:/二つの道のつなぎ方を比べる/}).count())throw Error('advanced opened after one');
   stage='ties';await p.getByRole('button',{name:/同じ費用の道を選ぶ/}).click();await sequence(['edge:AB','edge:AC','edge:BD','next']);await review('合計5');await p.locator('#primroads-back').click();await open();
   stage='compare';await p.getByRole('button',{name:/二つの道のつなぎ方を比べる/}).click();await sequence(forest);await sequence(ties);await act('answer:shortest');if(!(await p.locator('#primroads-status').innerText()).includes('A・C・B・Eで9'))throw Error('wrong answer hint missing');await act('answer:spanning');await review('A・C・B・Eは9');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#primroads-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/二つの道のつなぎ方を比べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

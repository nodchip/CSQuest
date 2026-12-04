async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'city',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#city-open-quests').click();for(let i=0;i<20;i++){const group=p.getByRole('button',{name:/少ない枚数の品札を探す/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-coinplan-action="${x}"]`).click(),seq=async xs=>{for(const x of xs)await act(x);},greedy=['take:4','take:1','take:1'],table=['table:1','table:1','table:3','table:4','table:1','table:3'];
   const finish=async reason=>{
    if(await p.locator('#success-dialog').isVisible())throw Error('dialog opened before reason');
    const explained=p.locator('#inline-quest-reason'),openResult=p.locator('#open-result');
    if(!(await explained.innerText()).includes(reason))throw Error('specific reason missing');
    if(!await openResult.evaluate(e=>document.activeElement===e))throw Error('review focus lost');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#coinplan-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/二つの選び方を比べる/}).count())throw Error('advanced opened early');
   stage='greedy';await p.getByRole('button',{name:/大きい品札から選ぶ/}).click();await act('take:3');if(!(await p.locator('#coinplan-status').innerText()).includes('3より大きい4'))throw Error('wrong choice hint missing');for(let i=0;i<6;i++){await act('take:4');await act('reset');}await p.reload();await p.locator('#continue').click();await p.getByText('残り 6').first().waitFor({timeout:8000});await p.locator('[data-coinplan-action="take:4"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('[data-coinplan-action="take:4"]').evaluate(e=>document.activeElement===e)))throw Error('action focus lost');await p.reload();await p.locator('#continue').click();await p.getByText('残り 2').first().waitFor({timeout:8000});await seq([...greedy.slice(1),'answer:3']);await finish('1の札が2枚必要');if(!(await p.locator('#coinplan-status').evaluate(e=>document.activeElement===e)))throw Error('result focus lost');await p.locator('#coinplan-back').click();await open();if(await p.getByRole('button',{name:/二つの選び方を比べる/}).count())throw Error('advanced opened after one');
   stage='table';await p.getByRole('button',{name:/少ない枚数を表にする/}).click();await act('table:4');if(!(await p.locator('#coinplan-status').innerText()).includes('合計1を超えます'))throw Error('wrong table hint missing');await seq(table.slice(0,5));await act('table:4');if(!(await p.locator('#coinplan-status').innerText()).includes('合わせて3枚'))throw Error('non-minimal choice feedback missing');await seq(['table:3','answer:2']);await finish('6の札はなく');await p.locator('#coinplan-back').click();await open();
   stage='compare';await p.getByRole('button',{name:/二つの選び方を比べる/}).click();await seq([...greedy,...table]);await act('answer:greedy');if(!(await p.locator('#coinplan-status').innerText()).includes('1の札が2枚要ります'))throw Error('wrong comparison hint missing');await act('answer:table');await finish('残り3をもう1枚で');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#coinplan-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/二つの選び方を比べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

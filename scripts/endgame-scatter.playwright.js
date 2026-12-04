async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mid-windmill',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#windmill-open-quests').click();for(let i=0;i<15;i++){const group=p.getByRole('button',{name:/風と回転を図にする/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-scatter-action="${x}"]`).click(),sequence=async xs=>{for(const x of xs)await act(x);},up=['select:A','point:1:1','select:B','point:2:2','select:C','point:3:3','check'],down=['select:A','point:1:3','select:B','point:2:2','select:C','point:3:1','check'],mixed=['select:A','point:1:3','select:B','point:2:1','select:C','point:3:2','check'];
   const next=async reason=>{
    if(!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('round reason missing');
    if(!await p.locator('#scatter-next').evaluate(e=>e===document.activeElement))throw Error('next focus missing');
    await p.keyboard.press('Enter');
   };
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#scatter-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/二つの観測を比べる/}).count())throw Error('advanced opened early');
   stage='rising';await p.getByRole('button',{name:/風と回転を置く/}).focus();await p.keyboard.press('Enter');await p.locator('[data-scatter-action="select:A"]').focus();await p.keyboard.press('Enter');await act('point:1:3');if(!(await p.locator('#scatter-status').innerText()).includes('札Aは風1・回転1'))throw Error('wrong point hint missing');await act('point:1:1');await p.reload();await p.locator('#continue').click();await p.getByText('配置済み：1 / 3',{exact:false}).waitFor();if(!(await p.locator('body').innerText()).includes('配置済み：1 / 3'))throw Error('partial state lost');await sequence(up.slice(2));await review('縦の値も1、2、3');await p.locator('#scatter-back').click();await open();if(await p.getByRole('button',{name:/二つの観測を比べる/}).count())throw Error('advanced opened after one');
   stage='falling';await p.getByRole('button',{name:/逆向きの組を置く/}).click();await sequence(down);await review('縦の値は3、2、1');await p.locator('#scatter-back').click();await open();
   stage='compare';await p.getByRole('button',{name:/二つの観測を比べる/}).click();await sequence(up);await next('縦の値も1、2、3');await sequence(mixed);await next('横と縦の組み合わせが違います');await act('answer:same');if(!(await p.locator('#scatter-status').innerText()).includes('2組目のAは横1・縦3'))throw Error('comparison hint missing');await act('answer:different');await next('左下から左上');await act('answer:caused');if(!(await p.locator('#scatter-status').innerText()).includes('荷の重さをそろえた記録がありません'))throw Error('causation hint missing');await act('answer:no-cause');await review('風だけの影響とは区別できません');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#scatter-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/二つの観測を比べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#harbor-open-quests').click();for(let i=0;i<10;i++){const group=p.getByRole('button',{name:/札を分けて数える/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>{
    await p.locator(`[data-parallel-map-action="${x}"]`).click();
    const next=p.locator('#parallel-map-next');
    if(await next.count()){
     if(!/2倍|小計|括り方/u.test(await p.locator('#inline-quest-reason').innerText()))throw Error('round reason missing');
     if(!await next.evaluate(e=>e===document.activeElement))throw Error('next focus missing');
     await p.keyboard.press('Enter');
    }
   },sequence=async xs=>{for(const x of xs)await act(x);},maps=['map:0','map:1','map:2','map:3'],reduce=['pair:1','pair:0','combine','check'];
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#parallel-map-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/変えてから数を合わせる/}).count())throw Error('advanced opened early');
   stage='map';await p.getByRole('button',{name:/札をそれぞれ変える/}).focus();await p.keyboard.press('Enter');await p.locator('[data-parallel-map-action="map:0"]').focus();await p.keyboard.press('Enter');await act('map:0');if(!(await p.locator('#parallel-map-status').innerText()).includes('1から2に変わっています'))throw Error('duplicate hint missing');await p.reload();await p.locator('#continue').click();await p.getByText(/作業後の札：1番 2/).waitFor();if(!(await p.locator('body').innerText()).includes('1番 2'))throw Error('partial map lost');await sequence(['map:1','map:2','map:3','check',...maps,'check']);await review('0・4・2・4');await p.locator('#parallel-map-back').click();await open();if(await p.getByRole('button',{name:/変えてから数を合わせる/}).count())throw Error('advanced opened after one');
   stage='reduce';await p.getByRole('button',{name:/分けた数を合わせる/}).click();await act('combine');if(!(await p.locator('#parallel-map-status').innerText()).includes('小計'))throw Error('dependency hint missing');await sequence([...reduce,...reduce]);await review('括り方を変えても');await p.locator('#parallel-map-back').click();await open();if(!await p.getByRole('button',{name:/変えてから数を合わせる/}).isVisible())throw Error('advanced missing');
   stage='pipeline';await p.getByRole('button',{name:/変えてから数を合わせる/}).click();await act('pair:0');if(!(await p.locator('#parallel-map-status').innerText()).includes('4枚'))throw Error('barrier hint missing');await sequence([...maps,...reduce,...maps,...reduce]);await review('変えた札から求めます');if(!(await p.locator('body').innerText()).includes('小計 4と6、合計 10'))throw Error('duplicate value total missing');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#parallel-map-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/変えてから数を合わせる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

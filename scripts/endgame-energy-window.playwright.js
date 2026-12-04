async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mid-windmill',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#windmill-open-quests').click();for(let i=0;i<15;i++){const group=p.getByRole('button',{name:/装置の運転と待機を比べる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-energy-window-action="${x}"]`).click();
   const next=async reason=>{
    if(!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('round reason missing');
    if(!await p.locator('#energy-window-next').evaluate(e=>e===document.activeElement))throw Error('next focus missing');
    await p.keyboard.press('Enter');
   };
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#energy-window-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/期限と電力量を合わせて考える/}).count())throw Error('advanced opened early');
   stage='active';await p.getByRole('button',{name:/運転中の電力量を調べる/}).focus();await p.keyboard.press('Enter');await p.locator('[data-energy-window-action="answer:6"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('#energy-window-status').innerText()).includes('4 Whです'))throw Error('wrong answer hint missing');await act('answer:4');await next('4 Whです');await p.reload();await p.locator('#continue').click();await p.getByText('確認済み：1 / 2',{exact:false}).waitFor();if(!(await p.locator('body').innerText()).includes('確認済み：1 / 2'))throw Error('partial state lost');await act('answer:6');await review('6 Wh使います');await p.locator('#energy-window-back').click();await open();if(await p.getByRole('button',{name:/期限と電力量を合わせて考える/}).count())throw Error('advanced opened after one');
   stage='idle';await p.getByRole('button',{name:/待機を含めて調べる/}).click();await act('answer:8');await next('合わせて8 Wh');await act('answer:8');await review('どちらも8 Wh');await p.locator('#energy-window-back').click();await open();
   stage='compare';await p.getByRole('button',{name:/期限と電力量を合わせて考える/}).click();await act('try:long');await act('try:short');await act('answer:long');if(!(await p.locator('#energy-window-status').innerText()).includes('30分すぎます'))throw Error('wrong comparison hint missing');await act('answer:short');await review('1.5時間の期限内');const body=await p.locator('body').innerText();if(!body.includes('速い設定：全体 8 Wh')||!body.includes('ゆっくりの設定：全体 8 Wh'))throw Error('comparison result missing');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#energy-window-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/期限と電力量を合わせて考える/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'choices',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/花を数える装置を直す/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('debug quest group missing');
     await next.click();
    }
    await group.click();
   };
   const traceQuest=p.getByRole('button',{name:/装置の動きを追う/});
   const breakpointQuest=p.getByRole('button',{name:/途中で止めて調べる/});
   const repairQuest=p.getByRole('button',{name:/数え方を直して試す/});
   const act=async a=>p.locator(`[data-debug-action="${a}"]`).click(),finish=async()=>{if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes('色を見ずに'))throw Error('completion reason missing');await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#debug-finish').click();await p.locator('#debug-back').click();};
   const trace=async()=>{for(const x of ['step','step','mark','next','step','mark','next'])await act(x);};
   stage='trace';await open();await traceQuest.click();await act('step');await act('mark');if(!(await p.locator('#debug-status').innerText()).includes('装置の数が1で合っています'))throw Error('early mark feedback missing');await act('step');await p.reload();await p.locator('#continue').click();await p.getByText('装置は2枚と数えています。ここまでに赤い札は1枚あります。').waitFor({timeout:8000});for(const x of ['mark','next','step','mark','next'])await act(x);await finish();await open();if(await repairQuest.count())throw Error('advanced opened after one');
   await traceQuest.click();await p.locator('#debug-restart').click();await trace();await finish();await open();if(await repairQuest.count())throw Error('replay opened advanced');
   stage='breakpoint';await breakpointQuest.click();for(const x of ['point:1','run','step','mark'])await act(x);if(!(await p.locator('#debug-status').innerText()).includes('新しい食い違いは起きません'))throw Error('wrong stop feedback missing');for(const x of ['reset','point:2','run'])await act(x);if(!(await p.locator('body').innerText()).includes('処理する直前です。1枚調べました。装置は1枚と数えています。ここまでに赤い札は1枚あります。'))throw Error('before state incorrect');for(const x of ['step','mark','next','point:1','run','step','mark','next'])await act(x);await finish();await open();if(!await repairQuest.isVisible())throw Error('advanced missing');
   stage='repair';await repairQuest.click();
   for(const action of ['rule:all','test:0','test:1','test:2','review'])await act(action);
   if(!(await p.locator('#debug-status').innerText()).includes('赤の2枚より一枚多く'))throw Error('bad repair feedback missing');
   await act('rule:赤');
   if(!(await p.locator('body').innerText()).includes('まだ試していません'))throw Error('old test results remain');
   for(const action of ['test:0','test:1','test:2','review'])await act(action);
   if(await p.evaluate(()=>document.activeElement.id)!=='debug-next'||!(await p.locator('#inline-quest-reason').innerText()).includes('三つの試験が合いました'))throw Error('first test reason missing');
   await p.keyboard.press('Enter');
   if(await p.evaluate(()=>document.activeElement.id)!=='debug-review')throw Error('review heading lacks focus');
   await act('probe:0');
   if(!(await p.locator('#debug-probe-result').innerText()).includes('装置は2枚と数えました。赤い札は2枚です'))throw Error('matching example missing');
   await act('conclude:untested');
   if(await p.locator('#success-dialog').count())throw Error('finished without a mismatch');
   await p.locator('[data-debug-action="probe:2"]').focus();
   await p.keyboard.press('Space');
   if(await p.evaluate(()=>document.activeElement.id)!=='debug-probe-result')throw Error('probe result lacks focus');
   await p.reload();await p.locator('#continue').click();
   if(!(await p.locator('#debug-probe-result').innerText()).includes('装置は1枚と数えました。赤い札は2枚です'))throw Error('mismatch not restored');
   await act('conclude:all');
   if(await p.locator('#success-dialog').count()||!(await p.locator('#debug-status').innerText()).includes('装置は1枚と数えました'))throw Error('incorrect explanation accepted');
   await act('conclude:untested');
   if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes('赤が2枚続きます'))throw Error('final reason missing');
   await p.locator('#open-result').click();
   if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='debug-result');
   if(!(await p.locator('body').innerText()).includes('すべての入力で正しいとは証明できません'))throw Error('test limitation missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await p.locator('#debug-back').click();await p.reload();await p.locator('#continue').click();await open();
   if(!(await repairQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

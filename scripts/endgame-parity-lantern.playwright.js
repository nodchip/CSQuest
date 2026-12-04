async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','tower-http-request','tower-http-compare','tower-etagmap-unchanged','tower-etagmap-changed','tower-crypto-encrypt','tower-crypto-digest'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#sky-open-quests').click();for(let i=0;i<20;i++){const group=p.getByRole('button',{name:/^知らせの灯りを確かめる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>{await p.locator(`[data-paritylantern-action="${x}"]`).click();if(await p.locator('#paritylantern-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}},seq=async xs=>{for(const x of xs)await act(x);};
   await open();if(await p.getByRole('button',{name:/二つの変化を調べる/}).count())throw Error('advanced opened early');
   stage='make';await p.getByRole('button',{name:/確認の灯りを用意する/}).click();await act('check');if(!(await p.locator('#paritylantern-status').innerText()).includes('偶数'))throw Error('wrong choice hint missing');await p.locator('[data-paritylantern-action="flip:4"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('[data-paritylantern-action="flip:4"]').evaluate(e=>document.activeElement===e)))throw Error('action focus lost');await p.reload();await p.locator('#continue').click();await p.locator('#paritylantern-status').waitFor();if(!(await p.locator('body').innerText()).includes('点灯 4 灯'))throw Error('partial state lost');await act('check');await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#paritylantern-finish').focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.activeElement.id==='paritylantern-status',null,{timeout:3000});await p.locator('#paritylantern-back').click();await open();if(await p.getByRole('button',{name:/二つの変化を調べる/}).count())throw Error('advanced opened after one');
   stage='single';await p.getByRole('button',{name:/一つの変化を見つける/}).click();await seq(['flip:4','check']);await act('answer:undetected');if(!(await p.locator('#paritylantern-status').innerText()).includes('奇数'))throw Error('wrong answer hint missing');await act('answer:detected');await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#paritylantern-finish').click();await p.locator('#paritylantern-back').click();await open();
   stage='double';await p.getByRole('button',{name:/二つの変化を調べる/}).click();await seq(['flip:1','flip:4','check','answer:undetected']);
   stage='correction';const heading=p.locator('#paritylantern-heading');
   if(!(await heading.innerText()).includes('7灯'))throw Error('Hamming case missing');
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   if(width===1280){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-paritylantern-double');localStorage.setItem(key,JSON.stringify(saved));
    });
    await resume();
    if(!(await heading.innerText()).includes('7灯'))throw Error('old save did not open correction');
   }
   await act('hamming:check');
   if(!(await p.locator('#paritylantern-status').innerText()).includes('奇数'))throw Error('wrong groups not explained');
   await p.locator('[data-paritylantern-action="hamming:group:2"]').focus();await p.keyboard.press('Space');
   await resume();
   if(await p.locator('[data-paritylantern-action="hamming:group:2"]').getAttribute('aria-pressed')!=='true')throw Error('check selection not restored');
   await seq(['hamming:group:4','hamming:check']);
   if(await p.evaluate(()=>document.activeElement.id)!=='paritylantern-heading')throw Error('correction heading lacks focus');
   await act('hamming:correct:2');
   if(!(await p.locator('#paritylantern-status').innerText()).includes('検査2と4の合計6'))throw Error('wrong correction not explained');
   await seq(['hamming:correct:6','hamming:try','hamming:certain']);
   if(!(await p.locator('#paritylantern-status').innerText()).includes('元の並びとは違います'))throw Error('false correction not explained');
   await act('hamming:retry');
   await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#paritylantern-finish').click();await p.waitForFunction(()=>document.activeElement.id==='paritylantern-heading',null,{timeout:3000});await resume();await p.locator('#paritylantern-restart').waitFor();if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#paritylantern-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/二つの変化を調べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

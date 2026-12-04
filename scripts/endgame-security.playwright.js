async page=>{
 const results=[];
 for(const width of [320,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width:width===320?213:width,height:width===320?600:width===1280?800:844},deviceScaleFactor:width===320?1.5:1}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mist',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#mist-open-quests').click();for(let i=0;i<25;i++){const group=p.getByRole('button',{name:/^帳面を守る仕掛けを確かめる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   await open();
   const advance=async()=>{if(await p.locator('#access-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};
   stage='access';await p.getByRole('button',{name:/本人確認と権限を確かめる/}).click();await p.locator('[data-access="allow"]').click();
   if(!(await p.locator('#access-status').innerText()).includes('両方'))throw Error('missing checks not explained');
   await p.locator('[data-access="identity"]').click();await p.reload();await p.locator('#continue').click();await p.locator('[data-access="identity"]').waitFor();
   if(!(await p.locator('body').innerText()).includes('本人確認：成功'))throw Error('identity check not restored');
   await p.locator('[data-access="rights"]').click();await p.locator('[data-access="allow"]').click();await p.getByText(/期限より前/).waitFor();await advance();
   for(const answer of ['deny','deny','deny','deny','allow','deny']){await p.locator('[data-access="identity"]').click();await p.locator('[data-access="rights"]').click();await p.locator(`[data-access="${answer}"]`).click();await advance();}
   await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#access-finish').click();await p.locator('#access-back').click();await open();
   stage='paths';await p.getByRole('button',{name:/二つの入口を確かめる/}).click();await p.locator('[data-path="test:guest:back"]').click();
   if(!(await p.locator('#paths-status').innerText()).includes('どちらの入口でも、権限を確かめる'))throw Error('unguarded path not visible');
   await p.locator('[data-path="guard:back"]').click();await p.locator('[data-path="test:guest:front"]').click();await p.reload();await p.locator('#continue').click();await p.locator('#paths-status').waitFor();
   if(!(await p.locator('body').innerText()).includes('修理後の確認：1 / 4'))throw Error('path progress not restored');
   for(const action of ['test:guest:back','test:keeper:front','test:keeper:back'])await p.locator(`[data-path="${action}"]`).click();
   await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#paths-finish').click();await p.locator('#paths-back').click();await open();
   if(!(await p.getByRole('button',{name:/本人確認と権限を確かめる/}).getAttribute('aria-label')).includes('達成済み')||!(await p.getByRole('button',{name:/二つの入口を確かめる/}).getAttribute('aria-label')).includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

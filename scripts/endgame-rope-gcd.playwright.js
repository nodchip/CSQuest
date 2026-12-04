async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(5000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mountain',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#mountain-open-quests').click();for(let i=0;i<25;i++){const group=p.getByRole('button',{name:/二本の綱を同じ長さに切る/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const next=async()=>{
    if(!(await p.locator('#inline-quest-reason').innerText()).includes('余り'))throw Error('division reason missing');
    if(!await p.locator('#ropegcd-next').evaluate(e=>e===document.activeElement))throw Error('next focus missing');
    await p.keyboard.press('Enter');
   };
   const act=async x=>{await p.locator(`[data-ropegcd-action="${x}"]`).click();if(x.startsWith('remainder:')&&await p.locator('#ropegcd-next').count())await next();},seq=async xs=>{for(const x of xs)await act(x);};
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#ropegcd-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/長い綱を切り分ける/}).count())throw Error('advanced opened early');
   stage='first';await p.getByRole('button',{name:/二本の綱を切り分ける/}).click();await act('remainder:3');if(!(await p.locator('#ropegcd-status').innerText()).includes('合わせて39'))throw Error('wrong choice hint missing');for(let i=0;i<6;i++){await act('remainder:12');await act('reset');}await p.reload();await p.locator('#continue').click();await p.getByText('現在の組：48 と 18。',{exact:true}).waitFor();if(!(await p.locator('body').innerText()).includes('現在の組：48 と 18'))throw Error('reset state lost');await p.locator('[data-ropegcd-action="remainder:12"]').focus();await p.keyboard.press('Enter');await next();await p.reload();await p.locator('#continue').click();await p.getByText('現在の組：18 と 12。',{exact:true}).waitFor();if(!(await p.locator('body').innerText()).includes('現在の組：18 と 12'))throw Error('partial state lost');await seq(['remainder:6','remainder:0','answer:6']);await review('48 と 18');if(!(await p.locator('#ropegcd-status').evaluate(e=>document.activeElement===e)))throw Error('result focus lost');await p.locator('#ropegcd-back').click();await open();if(await p.getByRole('button',{name:/長い綱を切り分ける/}).count())throw Error('advanced opened after one');
   stage='second';await p.getByRole('button',{name:/別の綱を切り分ける/}).click();await seq(['remainder:11','remainder:1','remainder:0','answer:1']);await review('35 と 12');await p.locator('#ropegcd-back').click();await open();
   stage='third';await p.getByRole('button',{name:/長い綱を切り分ける/}).click();await seq(['remainder:6','remainder:0']);await act('answer:3');if(!(await p.locator('#ropegcd-status').innerText()).includes('6で切っても余りません'))throw Error('wrong answer hint missing');await act('answer:6');await review('54 と 24');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   stage='retry';
   await p.locator('#ropegcd-restart').click();
   const first=p.locator('[data-ropegcd-action="remainder:6"]');
   if(!await first.isVisible()||await p.locator('#success-dialog').count())throw Error('practice did not reset');
   const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')));
   if(saved.ropeGcdThirdHistory.length!==0||!saved.completed.includes('mountain-ropegcd-third'))throw Error('retry corrupted saved completion');
   await p.locator('#ropegcd-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/長い綱を切り分ける/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

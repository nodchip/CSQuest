async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'garden',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#garden-open-quests').click();for(let i=0;i<15;i++){const group=p.getByRole('button',{name:/5つの灯りを巡る/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   const act=async x=>{await p.locator(`[data-modulo-wheel-action="${x}"]`).click();await advance();},sequence=async xs=>{for(const x of xs)await act(x);};
   await open();if(await p.getByRole('button',{name:/二つの進み方を比べる/}).count())throw Error('advanced opened early');
   stage='positive';await p.getByRole('button',{name:/8歩進んでみる/}).focus();await p.keyboard.press('Enter');await p.locator('[data-modulo-wheel-action="step:-2"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('#modulo-wheel-status').innerText()).includes('この手番は「8歩進む」'))throw Error('wrong move hint missing');await act('step:8');await p.reload();await p.locator('#continue').click();if(!(await p.getByText(/現在の位置：3/).innerText()).includes('現在の位置：3'))throw Error('partial state lost');await act('position:3');await p.locator('#modulo-wheel-finish').click();await p.locator('#modulo-wheel-back').click();await open();if(await p.getByRole('button',{name:/二つの進み方を比べる/}).count())throw Error('advanced opened after one');
   stage='negative';await p.getByRole('button',{name:/2歩戻ってみる/}).click();await sequence(['step:-2','position:3']);await p.locator('#modulo-wheel-finish').click();await p.locator('#modulo-wheel-back').click();await open();
   stage='compare';
   const quest=p.getByRole('button',{name:/二つの進み方を比べる/});
   await quest.click();
   const comparison=['step:-2','step:4','position:2','step:8','step:4','position:2'];
   await sequence(comparison);
   await act('answer:different');
   const status=p.locator('#modulo-wheel-status');
   if(!(await status.innerText()).includes('ちょうど2周'))throw Error('wrong comparison hint missing');
   await act('answer:same');
   const heading=p.locator('#modulo-wheel-question');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   const assertFits=async()=>{
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   };
   stage='arithmetic';
   await assertFocused(heading);
   await act('practice:2');
   await assertFocused(status);
   const subtraction=p.locator('[data-modulo-wheel-action="practice:5"]');
   await subtraction.focus();
   await p.keyboard.press('Enter');await advance();
   if(!(await heading.innerText()).includes('繰り返す'))throw Error('subtraction did not advance');
   await sequence(['practice:2','practice:4','practice:3']);
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('逆元を掛けて割る'))throw Error('division question not restored');
   await assertFits();
   await sequence(['practice:6','practice:none']);
   stage='multiple solutions';
   await act('practice:2');
   await assertFocused(status);
   if(!(await status.innerText()).includes('すべて'))throw Error('multiple solution feedback missing');
   await act('practice:2,5');
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   const body=await p.locator('main').innerText();
   if(!body.includes('合計 2、位置 2')||!body.includes('合計 12、位置 2')||!body.includes('最大公約数'))throw Error('comparison or arithmetic review missing');
   if(await p.locator('main ol li').count()!==7)throw Error('incomplete review');
   await assertFits();
   await p.locator('#modulo-wheel-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   stage='older completed save';
   await p.evaluate(history=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='garden-modulo-compare';
    saved.moduloCompareHistory=history;
    localStorage.setItem(key,JSON.stringify(saved));
   },[...comparison,'answer:same']);
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('引く'))throw Error('could not resume an old save');
   await sequence(['practice:5','practice:2','practice:4','practice:3','practice:6','practice:none','practice:2,5']);
   await dialog.locator('#modulo-wheel-finish').click();
   await assertFocused(heading);
   await p.locator('#modulo-wheel-restart').click();
   await assertFocused(heading);
   if(!await p.locator('[data-modulo-wheel-action="step:-2"]').isVisible())throw Error('retry did not start at the wheel');
   await p.locator('#modulo-wheel-back').click();
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased completion');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

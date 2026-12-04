async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'guide',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/旅人の記録を守る/});
    for(let i=0;i<25;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('privacy group missing');
   };
   const collection=p.getByRole('button',{name:/薬草の受取帳を整える/});
   const identity=p.getByRole('button',{name:/番号の札を確かめる/});
   const safeguards=p.getByRole('button',{name:/受取帳の公開を考える/});
   await open();
   if(await safeguards.count())throw Error('advanced opened early');
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   const choose=async value=>{await p.locator(`[data-privacy-choice="${value}"]`).click();await p.locator('#privacy-check').click();await advance();};
   stage='collection';await collection.click();await choose('address');if(!(await p.locator('#privacy-status').innerText()).includes('受け取りには使わない住所'))throw Error('wrong answer guidance missing');await choose('ticket');await p.reload();await p.locator('#continue').click();if(!(await p.getByRole('heading',{name:/2つ目の場面/}).innerText()).includes('2つ目の場面'))throw Error('progress not restored');await choose('count');await choose('restricted');if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#privacy-finish').click();await p.locator('#privacy-back').click();await open();if(await safeguards.count())throw Error('advanced opened after one');await collection.click();await p.locator('#privacy-restart').click();await choose('ticket');await choose('count');await choose('restricted');await p.locator('#privacy-finish').click();await p.locator('#privacy-back').click();await open();if(await safeguards.count())throw Error('replay incorrectly opened advanced');
   stage='identity';await identity.click();await choose('anonymous');if(!(await p.locator('#privacy-status').innerText()).includes('対応表'))throw Error('linkability feedback missing');await choose('pseudonym');await choose('safe');if(!(await p.locator('#privacy-status').innerText()).includes('別の情報'))throw Error('inference feedback missing');await choose('infer');await choose('assumption');if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#privacy-finish').click();if(!(await p.locator('body').innerText()).includes('他の情報'))throw Error('limits missing');await p.locator('#privacy-back').click();await open();if(!await safeguards.isVisible())throw Error('advanced not opened');
   stage='safeguards';
   await safeguards.click();
   const status=p.locator('#privacy-status'),heading=p.locator('#privacy-step');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   await choose('public');
   if(!(await status.innerText()).includes('番号と名前を結びつけられます'))throw Error('safeguards guidance missing');
   for(const v of ['private','combine','risk'])await choose(v);
   await assertFocused(heading);
   await choose('locks-only');
   await assertFocused(status);
   if(!(await status.innerText()).includes('閲覧範囲'))throw Error('role feedback missing');
   await p.locator('[data-privacy-choice="roles"]').focus();
   await p.keyboard.press('Enter');
   await p.locator('#privacy-check').click();await advance();
   await assertFocused(heading);
   await p.locator('[data-privacy-choice="totals"]').click();
   await p.reload();
   await p.locator('#continue').click();
   if(await p.locator('[data-privacy-choice="totals"]').getAttribute('aria-pressed')!=='true')throw Error('warehouse choice not saved');
   await p.locator('#privacy-check').click();await advance();
   await choose('redact-only');
   await assertFocused(status);
   await choose('review');
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('advanced success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   if(!(await p.locator('main').innerText()).includes('データウェアハウス'))throw Error('warehouse conclusion missing');
   await p.locator('#privacy-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   for(const quest of [identity,safeguards]){
    if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   }
   stage='older completed save';
   await p.evaluate(()=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='guide-privacy-safeguards';
    saved.privacySafeguardsHistory=['choose:private','test','choose:combine','test','choose:risk','test'];
    localStorage.setItem(key,JSON.stringify(saved));
   });
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('4つ目'))throw Error('older history did not resume');
   for(const v of ['roles','totals','review'])await choose(v);
   await dialog.locator('#privacy-finish').click();
   await p.locator('#privacy-restart').click();
   if(!await p.locator('[data-privacy-choice="private"]').isVisible())throw Error('retry failed');
   await p.locator('#privacy-back').click();
   await open();
   if(!(await safeguards.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased achievement');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

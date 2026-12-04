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
    const group=p.getByRole('button',{name:/案内の使いやすさを調べる/});
    for(let i=0;i<25;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('usability group missing');
   };
   const access=p.getByRole('button',{name:/案内の操作を確かめる/});
   const quest=p.getByRole('button',{name:/旅人の迷いを調べる/});
   await open();
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   stage='accessibility';await access.click();await p.locator('[data-guide-choice="decoration"]').click();await p.locator('#guide-check').click();await advance();if(!(await p.locator('#guide-status').innerText()).includes('絵だけの飾りには Tab で移動できず'))throw Error('wrong choice not explained');
   await p.locator('[data-guide-choice="button"]').click();await p.locator('#guide-preview').focus();await p.keyboard.press('Enter');if(!(await p.locator('#guide-preview-status').innerText()).includes('使えました'))throw Error('keyboard activation failed');await p.locator('#guide-check').click();await advance();await p.reload();await p.locator('#continue').click();if(!(await p.getByRole('heading',{name:'2つ目の場面',exact:true}).innerText()).includes('2つ目の場面'))throw Error('progress not restored');
   await p.locator('[data-guide-choice="visible"]').click();await p.locator('#guide-check').click();await advance();await p.locator('[data-guide-choice="destination"]').click();if(await p.locator('#guide-preview').getAttribute('aria-label')!=='水辺の村へ')throw Error('accessible name incorrect');await p.locator('#guide-check').click();await advance();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#guide-finish').click();await p.locator('#guide-back').click();
   stage='usability';
   await open();
   await quest.click();
   const select=value=>p.locator('[data-guide-choice="'+value+'"]');
   const submit=async()=>{await p.locator('#guide-check').click();await advance();};
   const choose=async value=>{await select(value).click();await submit();};
   const status=p.locator('#guide-status'),heading=p.locator('#guide-step');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   await choose('vague');
   if(!(await status.innerText()).includes('次に進む先'))throw Error('wrong choice not explained');
   for(const value of ['specific','improve','judge'])await choose(value);
   await assertFocused(heading);
   stage='choose evaluation methods';
   await choose('timed');
   await assertFocused(status);
   await select('interview').focus();
   await p.keyboard.press('Enter');
   await submit();
   await assertFocused(heading);
   await choose('observe');
   await select('measure').click();
   await p.reload();
   await p.locator('#continue').click();
   if(await select('measure').getAttribute('aria-pressed')!=='true')throw Error('selected method not restored');
   await submit();
   await choose('all-users');
   await assertFocused(status);
   await choose('below');
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   const review=await p.locator('main').innerText();
   for(const text of ['時期だけでなく目的','形成的評価','総括的評価','7人は事前の基準']){
    if(!review.includes(text))throw Error('missing review '+text);
   }
   await p.locator('#guide-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   stage='older completed save';
   await p.evaluate(()=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='guide-usability-lab';
    saved.usabilityHistory=['choose:specific','test','choose:improve','test','choose:judge','test'];
    localStorage.setItem(key,JSON.stringify(saved));
   });
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('作る前に'))throw Error('older completion did not start new questions');
   for(const value of ['interview','observe','measure','below'])await choose(value);
   await dialog.locator('#guide-finish').click();
   await p.locator('#guide-restart').click();
   if(!await select('specific').isVisible())throw Error('retry did not reset');
   await p.locator('#guide-back').click();
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased achievement');
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);if(overflow)throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

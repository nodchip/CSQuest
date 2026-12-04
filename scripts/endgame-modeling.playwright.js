async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(8000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'valley',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#valley-open-quests').click();
    const group=p.getByRole('button',{name:/^記録の関係を整理する/});
    for(let i=0;i<25;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('relation group missing');
   };
   const oneQuest=p.getByRole('button',{name:/荷物と村の関係を記録する/});
   const manyQuest=p.getByRole('button',{name:/人と依頼の関係を記録する/});
   const lookupQuest=p.getByRole('button',{name:/手伝う人と記録の条件を確かめる/});
   await open();
   if(await lookupQuest.count())throw Error('advanced opened early');
   const advance=async()=>{if(await p.locator('#modeling-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};const act=async a=>{await p.locator(`[data-modeling-action="${a}"]`).click();await advance();if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},finish=async()=>{await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#modeling-finish').click();await p.locator('#modeling-back').click();};
   const one=async()=>{for(const a of ['set:荷１:村１','set:荷２:村１','set:荷３:村２','check','set:荷１:村２','set:荷２:村３','set:荷３:村２','check'])await act(a);};
   stage='one';await oneQuest.click();
   await p.getByText('荷1は森の村', {exact:false}).waitFor();
   await act('set:荷１:村２');await act('check');if(!(await p.locator('#modeling-status').innerText()).includes('届け先'))throw Error('wrong assignment feedback missing');await act('set:荷１:村１');await p.reload();await p.locator('#continue').click();await p.getByText('現在：村1',{exact:true}).waitFor();for(const a of ['set:荷２:村１','set:荷３:村２','check','set:荷１:村２','set:荷２:村３','set:荷３:村２','check'])await act(a);await finish();await open();if(await lookupQuest.count())throw Error('advanced opened after one');
   stage='replay';await oneQuest.click();await p.locator('#modeling-restart').click();await one();await finish();await open();if(await lookupQuest.count())throw Error('replay opened advanced');
   stage='many';await manyQuest.click();await act('pair:人２:依２');await act('check');if(!(await p.locator('#modeling-status').innerText()).includes('余分'))throw Error('wrong pair feedback missing');await act('pair:人２:依２');for(const a of ['pair:人１:依１','pair:人１:依２','pair:人２:依１','check','pair:人１:依２','pair:人２:依１','pair:人２:依２','check'])await act(a);await finish();await open();if(!await lookupQuest.isVisible())throw Error('advanced missing');
   stage='lookup';
   await lookupQuest.click();
   const status=p.locator('#modeling-status');
   await act('duplicate');
   if(!(await status.innerText()).includes('一人を2件'))throw Error('duplicate rejection missing');
   await act('missing');
   if(!(await status.innerText()).includes('誰に連絡すれば'))throw Error('reference rejection missing');
   for(const a of ['select:人１','check','duplicate','missing','select:人１','select:人２','check'])await act(a);
   stage='one-to-one';
   const heading=p.locator('#modeling-loan-step');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   await assertFocused(heading);
   await act('schema:pair');
   await assertFocused(status);
   await p.locator('[data-modeling-action="schema:unique"]').focus();
   await p.keyboard.press('Enter');
   await p.getByText(/箱番号と札番号のそれぞれで重複/).waitFor();
   await advance();
   await assertFocused(heading);
   await act('loan:record');
   await assertFocused(status);
   await act('loan:box');
   await act('loan:tag');
   await p.reload();
   await p.locator('#continue').click();
   await p.getByText('箱D・札3',{exact:false}).waitFor();
   for(const a of ['loan:reference','loan:missing','loan:record'])await act(a);
   await p.locator('#open-result').click();
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   const review=await p.locator('main').innerText();
   for(const text of ['1対1','1対多','多対多','箱B・札2']){
    if(!review.includes(text))throw Error('review missing '+text);
   }
   await p.locator('#modeling-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await lookupQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   stage='older completed save';
   await p.evaluate(()=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='valley-modeling-lookup';
    saved.modelingLookupHistory=['duplicate','missing','select:人１','check','duplicate','missing','select:人２','select:人１','check'];
    localStorage.setItem(key,JSON.stringify(saved));
   });
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('貸出表を選ぶ'))throw Error('older history did not continue');
   for(const a of ['schema:unique','loan:box','loan:tag','loan:reference','loan:missing','loan:record'])await act(a);
   await p.locator('#open-result').click();
   await dialog.locator('#modeling-finish').click();
   await p.locator('#modeling-restart').click();
   if(!await p.locator('[data-modeling-action="duplicate"]').isVisible())throw Error('retry failed');
   await p.locator('#modeling-back').click();
   await open();
   if(!(await lookupQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased achievement');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

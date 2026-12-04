async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'forge',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#forge-open-quests').click();
    const group=p.getByRole('button',{name:/手元の記憶棚を調べる/});
    for(let i=0;i<25;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('cache category missing');
   };
   const temporalQuest=p.getByRole('button',{name:/同じ記録をまた読む/});
   const spatialQuest=p.getByRole('button',{name:/近くの記録をまとめて置く/});
   const mappingQuest=p.getByRole('button',{name:/棚への置き方を比べる/});
   await open();
   if(await mappingQuest.count())throw Error('advanced opened early');
   const advance=async()=>{if(await p.locator('#cache-timing-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};
   const act=async a=>{await p.locator(`[data-cache-action="${a}"]`).click();await advance();if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},sequence=async xs=>{for(const a of xs)await act(a);},finish=async()=>{await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#cache-finish').click();await p.locator('#cache-back').click();};
   const temporal=['miss','frame:0','miss','frame:1','hit','hit','next','miss','frame:0','miss','frame:1','miss','frame:0','miss','frame:1','next','miss','frame:0','miss','frame:1','hit','miss','frame:1','next'];
   stage='temporal';await temporalQuest.click();await act('hit');if(!(await p.locator('#cache-status').innerText()).includes('大もとの記憶から取り寄せ'))throw Error('wrong prediction reason missing');await act('miss');await act('frame:1');if(!(await p.locator('#cache-status').innerText()).includes('空棚'))throw Error('wrong frame feedback missing');await p.reload();await p.locator('#continue').click();await p.locator('#cache-status').waitFor();if(!(await p.locator('body').innerText()).includes('どちらの棚へ'))throw Error('pending miss not restored');await sequence(temporal.slice(1));if(!(await p.locator('body').innerText()).includes('場面3は 1 / 4 回命中'))throw Error('LRU result missing');await finish();await open();if(await mappingQuest.count())throw Error('advanced opened after one');
   stage='replay';await temporalQuest.click();await p.locator('#cache-restart').click();await sequence(temporal);await finish();await open();if(await mappingQuest.count())throw Error('replay opened advanced');
   stage='spatial';await spatialQuest.click();await sequence(['miss','frame:0','hit','miss','frame:1','hit','next','miss','frame:0','miss','frame:1','miss','frame:0','miss','frame:0','next']);if(!(await p.locator('body').innerText()).includes('場面1は 2 / 4 回命中'))throw Error('spatial result missing');await finish();await open();if(!await mappingQuest.isVisible())throw Error('advanced missing');
   stage='mapping';
   await mappingQuest.click();
   const initial=['miss','frame:0','miss','frame:0','miss','frame:0','miss','frame:0','next','miss','frame:0','miss','frame:1','hit','hit','next'];
   await sequence(initial);
   if(!(await p.locator('body').innerText()).includes('場面2は 2 / 4 回命中'))throw Error('associative result missing');
   const heading=p.locator('#cache-timing-step'),status=p.locator('#cache-status');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   stage='access costs';
   await assertFocused(heading);
   await act('performance:reversed');
   await assertFocused(status);
   if(!(await status.innerText()).includes('4回取り寄せた直接対応'))throw Error('cost hint missing');
   await p.locator('[data-cache-action="performance:time"]').focus();
   await p.keyboard.press('Enter');
   await p.getByText(/棚を確認する時間はどちらも4刻/).waitFor();
   await advance();
   await assertFocused(heading);
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('順番'))throw Error('saved practice missing');
   await act('performance:alternating');
   await assertFocused(status);
   await act('performance:grouped');
   await p.locator('#open-result').click();
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   const review=await p.locator('main').innerText();
   if(!review.includes('44 刻と 24 刻')||!review.includes('近い番地が同じ組に入っていれば'))throw Error('missing locality and timing review');
   await p.locator('#cache-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await mappingQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   stage='older completed save';
   await p.evaluate(history=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='forge-cache-mapping';
    saved.cacheMappingHistory=history;
    localStorage.setItem(key,JSON.stringify(saved));
   },initial);
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('時間で比べる'))throw Error('older history did not continue');
   await sequence(['performance:time','performance:grouped']);
   await p.locator('#open-result').click();
   await dialog.locator('#cache-finish').click();
   await p.locator('#cache-restart').click();
   if(!await p.locator('[data-cache-action="miss"]').isVisible())throw Error('retry failed');
   await p.locator('#cache-back').click();
   await open();
   if(!(await mappingQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased achievement');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

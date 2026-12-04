async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'forge',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#forge-open-quests').click();for(let i=0;i<25;i++){const group=p.getByRole('button',{name:/宝石を運ぶ装置を調べる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const advance=async()=>{if(await p.locator('#dmagems-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};const act=async x=>{await p.locator(`[data-dmagems-action="${x}"]`).click();await advance();},finish=async()=>{await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#dmagems-finish').focus();await p.keyboard.press('Enter');if(!await p.locator('#dmagems-status').evaluate(e=>document.activeElement===e))throw Error('result focus lost');await p.locator('#dmagems-back').click();await open();};
   await open();if(await p.getByRole('button',{name:/二つの運び方を比べる/}).count())throw Error('advanced opened early');
   stage='cpu';await p.getByRole('button',{name:/一つずつ宝石を運ぶ/}).click();for(let i=0;i<6;i++){await act('do:copy');await act('reset');}await p.locator('[data-dmagems-action="do:copy"]').focus();await p.keyboard.press('Enter');if(!await p.locator('[data-dmagems-action="do:copy"]').evaluate(e=>document.activeElement===e))throw Error('keyboard focus lost');await p.reload();await p.locator('#continue').click();await p.locator('#dmagems-status').waitFor();if(!(await p.locator('body').innerText()).includes('宝石 1／4個'))throw Error('partial state lost');for(let i=0;i<3;i++)await act('do:copy');for(let i=0;i<3;i++)await act('do:work');await act('check');await finish();if(await p.getByRole('button',{name:/二つの運び方を比べる/}).count())throw Error('advanced opened after one');
   stage='dma';await p.getByRole('button',{name:/装置に宝石を運んでもらう/}).click();await act('do:setup');await act('do:finish');if(!(await p.locator('#dmagems-status').innerText()).includes('確かめ'))throw Error('premature completion feedback missing');await p.reload();await p.locator('#continue').click();await p.locator('#dmagems-status').waitFor();if(!(await p.locator('body').innerText()).includes('装置：転送中'))throw Error('DMA partial state lost');for(let i=0;i<3;i++)await act('do:work');await act('do:wait');await act('do:finish');if(!(await p.locator('body').innerText()).includes('経過 6 刻'))throw Error('DMA timing missing');await act('check');await finish();
   stage='compare';
   const comparison=p.getByRole('button',{name:/二つの運び方を比べる/});
   const heading=p.locator('#dmagems-comparison');
   const status=p.locator('#dmagems-status');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   await comparison.click();
   await act('answer:always');
   if(!(await status.innerText()).includes('宝石も一つなら'))throw Error('wrong comparison reason missing');
   await act('answer:example');
   await assertFocused(heading);
   await act('time:dma');
   await assertFocused(status);
   if(!(await status.innerText()).includes('準備と確認'))throw Error('missing setup feedback');
   const direct=p.locator('[data-dmagems-action="time:direct"]');
   await direct.focus();
   await p.keyboard.press('Enter');
   await p.getByText(/準備と確認を1刻ずつ足して3刻/).waitFor();
   await advance();
   await assertFocused(heading);
   if(!(await heading.innerText()).includes('二つ'))throw Error('unexpected second workload');
   await act('time:tie');
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('別の仕事はない'))throw Error('saved workload missing');
   await act('time:direct');
   await act('time:dma');
   await p.locator('#open-result').click();
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('comparison success missing');
   await dialog.locator('#dmagems-finish').click();
   await assertFocused(heading);
   const review=await p.locator('main').innerText();
   for(const text of ['直接方式は 8 刻、DMA は 10 刻','直接方式は 13 刻、DMA は 10 刻','バスやメモリ']){
    if(!review.includes(text))throw Error('comparison review missing '+text);
   }
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await p.locator('#dmagems-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await comparison.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   stage='older completed save';
   await p.evaluate(()=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='forge-dmagems-compare';
    saved.dmaGemsCompareHistory=['answer:example'];
    localStorage.setItem(key,JSON.stringify(saved));
   });
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('一つだけ'))throw Error('older history did not continue');
   for(const answer of ['direct','tie','direct','dma'])await act('time:'+answer);
   await p.locator('#open-result').click();
   await dialog.locator('#dmagems-finish').click();
   await p.locator('#dmagems-restart').click();
   if(!await p.locator('[data-dmagems-action="answer:example"]').isVisible())throw Error('retry failed');
   await p.locator('#dmagems-back').click();
   await open();
   if(!(await comparison.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased achievement');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

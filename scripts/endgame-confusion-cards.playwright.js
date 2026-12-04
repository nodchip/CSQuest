async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#observatory-open-quests').click();for(let i=0;i<25;i++){const group=p.getByRole('button',{name:/修理の予測を仕分ける/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   const act=async x=>{await p.locator(`[data-confusioncards-action="${x}"]`).click();await advance();},seq=async xs=>{for(const x of xs)await act(x);},narrow=['place:tp','place:tp','place:tp','place:fn','place:fp','place:tn','place:tn','place:tn'],wide=['place:tp','place:tp','place:tp','place:tp','place:fp','place:fp','place:tn','place:tn'];
   await open();if(await p.getByRole('button',{name:/二つの予測の割合を比べる/}).count())throw Error('advanced opened early');
   stage='narrow';await p.getByRole('button',{name:/予測Aの結果を仕分ける/}).click();await act('place:tn');if(!(await p.locator('#confusioncards-status').innerText()).includes('実際'))throw Error('wrong choice hint missing');for(let i=0;i<6;i++){await act('place:tp');await act('reset');}await p.reload();await p.locator('#continue').click();await p.waitForFunction(value=>document.body.innerText.includes(value),'仕分け済み 0／8',{timeout:8000});await p.locator('[data-confusioncards-action="place:tp"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('[data-confusioncards-action="place:tp"]').evaluate(e=>document.activeElement===e)))throw Error('action focus lost');await p.reload();await p.locator('#continue').click();await p.waitForFunction(value=>document.body.innerText.includes(value),'仕分け済み 1／8',{timeout:8000});await seq(narrow.slice(1));await act('check');await p.locator('#confusioncards-finish').focus();await p.keyboard.press('Enter');if(!(await p.locator('#confusioncards-status').evaluate(e=>document.activeElement===e)))throw Error('result focus lost');await p.locator('#confusioncards-back').click();await open();if(await p.getByRole('button',{name:/二つの予測の割合を比べる/}).count())throw Error('advanced opened after one');
   stage='wide';await p.getByRole('button',{name:/予測Bの結果を仕分ける/}).click();await seq(wide);await act('check');await p.locator('#confusioncards-finish').click();await p.locator('#confusioncards-back').click();await open();
   stage='compare';
   const quest=p.getByRole('button',{name:/二つの予測の割合を比べる/});
   const heading=p.locator('#confusioncards-step'),status=p.locator('#confusioncards-status');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   await quest.click();
   await act('recall:narrow');
   if(!(await status.innerText()).includes('予測Aが見つけたのは3枚'))throw Error('wrong comparison hint missing');
   const original=['recall:wide','precision:narrow'];
   await seq(original);
   stage='imbalanced predictions';
   await assertFocused(heading);
   const table=p.getByRole('table',{name:'予測Cの混同行列'});
   if(await table.getByRole('columnheader').count()!==2||await table.getByRole('rowheader').count()!==2)throw Error('table headers missing');
   const cells=await table.getByRole('cell').allTextContents();
   if(cells.slice(-4).join(',')!=='0,2,0,18')throw Error('matrix counts wrong');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('table overflows the page');
   await act('accuracy:detector');
   await assertFocused(status);
   await p.locator('[data-confusioncards-action="accuracy:baseline"]').focus();
   await p.keyboard.press('Enter');await advance();
   await assertFocused(heading);
   await act('recall:detector');
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('一つもない'))throw Error('precision stage did not resume');
   await act('precision:zero');
   await assertFocused(status);
   await act('precision:undefined');
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   const review=await p.locator('main').innerText();
   for(const text of ['正解率 90％','誤り率 10％','適合率 未定義','再現率 100％']){
    if(!review.includes(text))throw Error('missing review '+text);
   }
   await p.locator('#confusioncards-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   stage='older completed save';
   await p.evaluate(history=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='observatory-confusioncards-compare';
    saved.confusionCardsCompareHistory=history;
    localStorage.setItem(key,JSON.stringify(saved));
   },original);
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('修理が少ない'))throw Error('older history did not resume');
   await seq(['accuracy:baseline','recall:detector','precision:undefined']);
   await dialog.locator('#confusioncards-finish').click();
   await p.locator('#confusioncards-restart').click();
   if(!await p.locator('[data-confusioncards-action="recall:wide"]').isVisible())throw Error('retry failed');
   await p.locator('#confusioncards-back').click();
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased achievement');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

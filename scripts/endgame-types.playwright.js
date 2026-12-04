async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'river',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const find=async(title,completed=false)=>{
    await p.locator('.open-quest-board').click({timeout:8000});
    await p.locator('#quest-board-name').fill(title);
    if(completed)await p.locator('#quest-board-completed').check();
    return p.locator('.quest-board-row').filter({hasText:title});
   };
   const open=async title=>(await find(title)).click({timeout:8000});
   const advanced='札を確かめる時を変えて試す';
   const run=async reason=>{await p.locator('#type-run').click();const next=p.locator('#type-next');if(await next.count()){const message=await p.locator('#inline-quest-reason').innerText();if((reason&&!reason.test(message))||!message||await p.evaluate(()=>document.activeElement.id)!=='type-next')throw Error('scene reason missing: '+message);await p.keyboard.press('Enter');}else if(reason)throw Error('scene did not pause');};
   const checkLocked=async()=>{
    if(await (await find(advanced)).count())throw Error('advanced quest unlocked early');
    await p.locator('.adventure-board .adventure-modal-close').click();
    await p.locator('dialog.adventure-board[open]').waitFor({state:'hidden',timeout:8000});
   };
   await checkLocked();
   stage='tools';await open('札を道具に合わせる');await p.locator('[data-type-action="put:0:yes"]').click();await p.locator('[data-type-action="put:1:n1"]').click();await run();if(!(await p.locator('#type-status').innerText()).includes('数札'))throw Error('type mismatch missing');
   await p.locator('[data-type-action="put:0:n2"]').click();await p.reload();await p.locator('#continue').click();await p.getByText('一つ目の口：数2',{exact:true}).waitFor({timeout:8000});await run();
   for(const [a,b] of [['n0','n2'],['yes',null],['no',null]]){await p.locator(`[data-type-action="put:0:${a}"]`).click();if(b)await p.locator(`[data-type-action="put:1:${b}"]`).click();await run();}
   if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes('閉じる合図'))throw Error('tools reason missing');await p.locator('#open-result').click();await p.locator('#type-finish').click();await p.locator('#type-back').click();await checkLocked();
   stage='record';await open('水門の点検票を作る');await p.locator('[data-type-action="put:0:n0"]').click();await p.locator('[data-type-action="put:1:no"]').click();await run();if(!(await p.locator('#type-status').innerText()).includes('水位2と合図「はい」'))throw Error('wrong values not distinguished');await p.locator('[data-type-action="put:0:n2"]').click();await p.locator('[data-type-action="put:1:yes"]').click();await run();await p.locator('[data-type-action="put:0:n0"]').click();await p.locator('[data-type-action="put:1:no"]').click();await run();await p.locator('#open-result').click();await p.locator('#type-finish').click();await p.locator('#type-back').click();
   stage='branch';await open(advanced);if((await p.locator('fieldset legend').allTextContents()).join('、')!=='進む道、「いいえ」の道で使う札、調べる時期')throw Error('branch choices are not grouped');await run(/動かす前の検査.*もう一方/);await p.locator('[data-type-action="mode:dynamic"]').click();await run(/実際に通った「はい」の道.*答えは3/);
   await p.reload();await p.locator('#continue').click();await p.getByText('「はい」の道、札を直す前。動かす前に調べました。合図の札は足し算に使えません。').waitFor({timeout:8000});await p.locator('[data-type-action="condition:no"]').click();await p.locator('[data-type-action="mode:dynamic"]').click();await run();await p.locator('[data-type-action="condition:no"]').click();await p.locator('[data-type-action="repair:yes"]').click();await run();await p.locator('[data-type-action="condition:no"]').click();await p.locator('[data-type-action="repair:yes"]').click();await p.locator('[data-type-action="mode:dynamic"]').click();await run();if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes('「いいえ」の道の札だけ'))throw Error('branch reason missing');await p.locator('#open-result').click();if(!(await p.locator('#success-dialog').innerText()).includes('「いいえ」の道、札を直した後。動かしてから調べました。答えは3でした。'))throw Error('last result missing');await p.locator('#type-finish').click();await p.locator('#type-back').click();await p.reload();await p.locator('#continue').click();if(!(await (await find(advanced,true)).innerText()).includes('達成済み'))throw Error('completion not restored');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

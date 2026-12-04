async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#harbor-open-quests').click();
    const group=p.getByRole('button',{name:/荷数の札と知らせをまとめる/});
    for(let page=0;page<20;page++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('cooperation group missing');
   };
   const count=p.getByRole('button',{name:/荷数の札を調べる/});
   const join=p.getByRole('button',{name:/知らせがそろうまで待つ/});
   const lock=p.getByRole('button',{name:/荷数の札を鍵で守る/});
   await open();
   if(await lock.count())throw Error('lock unlocked early');
   const advance=async()=>{
    const next=p.locator('#coop-next');
    if(!await next.count())return;
    if(!(/更新|増加|結果|再送/u).test(await p.locator('#inline-quest-reason').innerText()))throw Error('round reason missing');
    if(!await next.evaluate(e=>e===document.activeElement))throw Error('next focus missing');
    await p.keyboard.press('Enter');
   };
   const press=async seq=>{for(const x of seq){await p.locator(`[data-coop="${x}"]`).click();await advance();}};
   const openReview=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
   };
   stage='count';await count.click();await press(['A','A','A','B','B','B','check']);if(!(await p.locator('#coop-status').innerText()).includes('目標は1ですが、今は2'))throw Error('wrong ordering not explained');await p.locator('[data-coop="reset"]').click();await press(['A','B','A']);await p.reload();await p.locator('#continue').click();await p.getByText(/今の共有札：0/).waitFor();if(!(await p.locator('body').innerText()).includes('今の共有札：0'))throw Error('partial schedule not restored');await press(['B','A','B','check']);await press(['B','B','B','A','A','A','check']);await press(['A','A','A','B','B','B','check']);await openReview('1回の更新が消えます');if(!await p.locator('#success-dialog').isVisible()||!(await p.locator('#success-dialog').innerText()).includes('共有札：7'))throw Error('count success missing');await p.locator('#coop-finish').click();await p.locator('#coop-back').click();await open();if(await lock.count())throw Error('one quest unlocked lock');
   stage='join';
   await join.click();
   const status=p.locator('#coop-status');
   await press(['send']);
   if(!(await status.innerText()).includes('森と港'))throw Error('missing both not explained');
   await press(['B','send']);
   if(!(await status.innerText()).includes('森'))throw Error('missing one not explained');
   await press(['A','send','send']);
   if(!(await status.innerText()).includes('森'))throw Error('already-completed side mishandled');
   await press(['A','send','plan:forest']);
   if(!(await status.innerText()).includes('灯台'))throw Error('first task counterexample missing');
   await press(['plan:count']);
   if(!(await status.innerText()).includes('3回'))throw Error('duplicate notification counterexample missing');
   await p.locator('[data-coop="plan:all"]').focus();
   await p.keyboard.press('Enter');await advance();
   const heading=p.locator('#coop-join-stage');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   await assertFocused(heading);
   await press(['C','B','send']);
   if(!(await status.innerText()).includes('森'))throw Error('third job was bypassed');
   await p.reload();
   await p.locator('#continue').click();
   if(!await p.locator('[data-coop="C"]').isDisabled()||!await p.locator('[data-coop="B"]').isDisabled())throw Error('third scene did not resume');
   await press(['A','send']);
   await openReview('同じ場所から届き直す');
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('join success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   if(!(await p.locator('main').innerText()).includes('灯台 → 港 → 森'))throw Error('finished order missing');
   await p.locator('#coop-back').click();
   await open();
   if(!await lock.count())throw Error('two quests did not unlock lock');
   stage='older completed save';
   await p.evaluate(()=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='harbor-join';
    saved.joinHistory=['B','A','send','A','send'];
    localStorage.setItem(key,JSON.stringify(saved));
   });
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('条件を決める'))throw Error('older history did not advance to plan');
   await press(['plan:all','A','B','C','send']);
   await openReview('同じ場所から届き直す');
   await dialog.locator('#coop-finish').click();
   await p.locator('#coop-restart').click();
   if(!(await heading.innerText()).includes('1つ目'))throw Error('retry failed');
   await p.locator('#coop-back').click();
   await open();
   if(!(await join.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased prior achievement');
   stage='lock';await lock.click();await press(['A','B']);if(!(await p.locator('#coop-status').innerText()).includes('返すまで'))throw Error('mutual exclusion not explained');await press(['A','A','A','B']);if(!(await p.locator('#coop-status').innerText()).includes('返すまで'))throw Error('lock released too soon');await press(['A','B','B','B','B','B','check']);await press(['B','B','B','B','B','A','A','A','A','A','check']);await openReview('先に6、次に7');if(!await p.locator('#success-dialog').isVisible()||!(await p.locator('#success-dialog').innerText()).includes('共有札：7'))throw Error('lock success missing');await p.locator('#coop-finish').click();await p.locator('#coop-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await lock.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

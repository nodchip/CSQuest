async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','tower-layers-wrap','tower-layers-relay','tower-ipv4pieces-capacity','tower-ipv4pieces-parts','tower-window-clean','tower-window-gap'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#sky-open-quests').click();for(let i=0;i<25;i++){const group=p.getByRole('button',{name:/^二つの塔で番号を合わせる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const advance=async()=>{if(await p.locator('#handshaketowers-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};const act=async x=>{await p.locator(`[data-handshaketowers-action="${x}"]`).click();await advance();},finish=async()=>{await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#handshaketowers-finish').focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>['handshaketowers-status','handshaketowers-heading'].includes(document.activeElement.id),null,{timeout:3000});await p.locator('#handshaketowers-back').click();await open();};
   await open();if(await p.getByRole('button',{name:/確認番号の意味を調べる/}).count())throw Error('advanced opened early');
   stage='first';await p.getByRole('button',{name:/二つの塔で準備する/}).click();await act('send:syn:101:none');if(!(await p.locator('#handshaketowers-status').innerText()).includes('青の初期順序番号100'))throw Error('wrong sequence feedback missing');for(let i=0;i<6;i++){await act('send:syn:100:none');await act('reset');}await p.locator('[data-handshaketowers-action="send:syn:100:none"]').focus();await p.keyboard.press('Enter');await p.getByText(/青の初期順序番号100/).waitFor();await advance();if(!await p.locator('[data-handshaketowers-action="send:synack:500:100"]').evaluate(e=>document.activeElement===e))throw Error('keyboard focus lost');await p.reload();await p.locator('#continue').click();await p.locator('#handshaketowers-status').waitFor();if(!(await p.locator('body').innerText()).includes('到着した知らせ 1／3通'))throw Error('partial state lost');for(const x of ['send:synack:500:101','send:ack:101:501','check'])await act(x);await finish();if(await p.getByRole('button',{name:/確認番号の意味を調べる/}).count())throw Error('advanced opened after one');
   stage='second';await p.getByRole('button',{name:/別の番号で準備する/}).click();await act('send:syn:20:none');await p.reload();await p.locator('#continue').click();await p.locator('#handshaketowers-status').waitFor();if(!(await p.locator('body').innerText()).includes('到着した知らせ 1／3通'))throw Error('second partial state lost');for(const x of ['send:synack:70:21','send:ack:21:71','check'])await act(x);await finish();
   stage='compare';await p.getByRole('button',{name:/確認番号の意味を調べる/}).click();await act('answer:last');if(!(await p.locator('#handshaketowers-status').innerText()).includes('すでに届いた番号の次'))throw Error('wrong meaning feedback missing');await act('answer:next');
   stage='loss recovery';const heading=p.locator('#handshaketowers-heading');
   if(!(await heading.innerText()).includes('続けて届いた'))throw Error('recovery did not open');
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   if(width===1280){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-handshaketowers-compare');localStorage.setItem(key,JSON.stringify(saved));
    });
    await resume();
    if(!(await heading.innerText()).includes('続けて届いた'))throw Error('old completion did not reopen the recovery');
   }
   await act('recovery:last');
   if(!(await p.locator('#handshaketowers-status').innerText()).includes('101まで'))throw Error('byte ACK feedback missing');
   await p.locator('[data-handshaketowers-action="recovery:next"]').focus();await p.keyboard.press('Space');await p.getByText(/101までそろったので102/).waitFor();await advance();
   if(await p.evaluate(()=>document.activeElement.id)!=='handshaketowers-heading')throw Error('next heading lost focus');
   await act('recovery:gap');await resume();
   if(!(await heading.innerText()).includes('繰り返し'))throw Error('fast retransmit progress not restored');
   await act('recovery:wait');
   if(!(await p.locator('#handshaketowers-status').innerText()).includes('3回の重複 ACK'))throw Error('duplicate ACK hint missing');
   for(const answer of ['fast','filled','tail','backoff'])await act('recovery:'+answer);
   await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();
   await p.locator('#handshaketowers-finish').click();
   await p.waitForFunction(()=>document.activeElement.id==='handshaketowers-heading',null,{timeout:3000});
   await resume();
   if(!(await heading.innerText()).includes('確認番号と再送の結果'))throw Error('recovery result not restored');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('recovery horizontal overflow');
   await p.locator('#handshaketowers-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/確認番号の意味を調べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

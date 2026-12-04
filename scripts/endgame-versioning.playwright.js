async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#archive-open-quests').click();
    const group=p.getByRole('button',{name:/道案内帳の版を整える/});
    for(let i=0;i<25;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('version group missing');
   };
   const snapshotQuest=p.getByRole('button',{name:/記録した版を見比べる/});
   const mergeQuest=p.getByRole('button',{name:/二人の変更を合わせる/});
   const releaseQuest=p.getByRole('button',{name:/公開する版を確かめる/});
   await open();
   if(await releaseQuest.count())throw Error('advanced opened early');
   const advance=async()=>{if(await p.locator('#version-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};
   const act=async a=>{await p.locator(`[data-version-action="${a}"]`).click();await advance();if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},finish=async()=>{await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#version-finish').click();await p.locator('#version-back').click();},snapshot=async()=>{for(const a of ['view:v1','view:v2','choose:v1','view:v1','view:v2','choose:v2'])await act(a);};
   stage='snapshot';await snapshotQuest.click();await act('choose:v1');if(!(await p.locator('#version-status').innerText()).includes('二つの版'))throw Error('view feedback missing');await act('view:v2');await p.reload();await p.locator('#continue').click();await p.locator('#version-status').waitFor();if(!(await p.locator('body').innerText()).includes('書きかけ：港の道'))throw Error('draft not preserved');for(const a of ['view:v1','choose:v1','view:v1','view:v2','choose:v2'])await act(a);await finish();await open();if(await releaseQuest.count())throw Error('advanced opened after one');
   stage='replay';await snapshotQuest.click();await p.locator('#version-restart').click();await snapshot();await finish();await open();if(await releaseQuest.count())throw Error('replay opened advanced');
   stage='merge';await mergeQuest.click();for(const a of ['merge:b','merge:a','check','merge:a','merge:b'])await act(a);if(!(await p.locator('#version-status').innerText()).includes('競合'))throw Error('conflict missing');await act('resolve:a');await act('check');if(!(await p.locator('#version-status').innerText()).includes('両方'))throw Error('wrong resolution feedback missing');await act('resolve:b');await act('check');await finish();await open();if(!await releaseQuest.isVisible())throw Error('advanced missing');
   stage='release';
   await releaseQuest.click();
   const status=p.locator('#version-status');
   await act('release:v2');
   if(!(await status.innerText()).includes('試して'))throw Error('untested release feedback missing');
   const original=['test:v2','release:v2','test:v1','release:v1'];
   for(const a of original)await act(a);
   const heading=p.locator('#version-review-step');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   stage='release tag';
   await assertFocused(heading);
   await act('review:branch');
   await assertFocused(status);
   await p.locator('[data-version-action="review:approved"]').focus();
   await p.keyboard.press('Enter');
   await p.getByText(/開発ブランチは更新されても/).waitFor();
   await advance();
   await assertFocused(heading);
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('取り出す'))throw Error('saved tag question not restored');
   await act('review:latest');
   await assertFocused(status);
   await act('review:tag');
   await act('review:artifact');
   await p.getByText(/作成時の道具・設定も残す/).first().waitFor();
   await p.locator('#open-result').click();
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   if(!(await p.locator('main').innerText()).includes('道具・設定'))throw Error('artifact explanation missing');
   await p.locator('#version-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await releaseQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   stage='older completed save';
   await p.evaluate(history=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='archive-version-release';
    saved.versionReleaseHistory=history;
    localStorage.setItem(key,JSON.stringify(saved));
   },original);
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('印を付ける'))throw Error('older completion did not resume at the additional practice');
   for(const a of ['review:approved','review:tag','review:artifact'])await act(a);
   await p.locator('#open-result').click();
   await dialog.locator('#version-finish').click();
   await p.locator('#version-restart').click();
   if(!await p.locator('[data-version-action="test:v2"]').isVisible())throw Error('retry failed');
   await p.locator('#version-back').click();
   await open();
   if(!(await releaseQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased achievement');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

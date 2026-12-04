async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{
    const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');
    const {towerGateQuestGroups}=await import('./src/tower-gate-quest-groups.js');
    const earlier=towerGateQuestGroups('sky',[],true)
     .filter(group=>['layers','ipv4pieces','window','handshaketowers','congestion'].includes(group.id))
     .flatMap(group=>group.quests.slice(0,2));
    const completed=[...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),...earlier,
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};
   });
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#sky-open-quests').click();for(let i=0;i<20;i++){const group=p.getByRole('button',{name:/^返事が消えた依頼を調べる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>{await p.locator(`[data-retryeffect-action="${x}"]`).click();if(await p.locator('#retryeffect-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}},seq=async xs=>{for(const x of xs)await act(x);};
   await open();if(await p.getByRole('button',{name:/依頼番号で重複を調べる/}).count())throw Error('advanced opened early');
   stage='set';await p.getByRole('button',{name:/灯りを点灯にする/}).click();for(let i=0;i<6;i++){await act('send');await act('reset');}await p.reload();await p.locator('#continue').click();await p.locator('#retryeffect-status').waitFor();if(!(await p.locator('body').innerText()).includes('灯り：消灯'))throw Error('reset state lost');await p.locator('[data-retryeffect-action="send"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('[data-retryeffect-action="lose"]').evaluate(e=>document.activeElement===e)))throw Error('next action focus lost');await p.reload();await p.locator('#continue').click();await p.locator('#retryeffect-status').waitFor();if(!(await p.locator('body').innerText()).includes('灯り：点灯'))throw Error('partial state lost');await seq(['lose','retry']);await act('answer:different');if(!(await p.locator('#retryeffect-status').innerText()).includes('処理'))throw Error('wrong choice hint missing');await act('answer:same');await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#retryeffect-finish').focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.activeElement.id==='retryeffect-status',null,{timeout:3000});await p.locator('#retryeffect-back').click();await open();if(await p.getByRole('button',{name:/依頼番号で重複を調べる/}).count())throw Error('advanced opened after one');
   stage='increment';await p.getByRole('button',{name:/届けた数を増やす/}).click();await seq(['send','lose','retry','answer:two']);await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();await p.locator('#retryeffect-finish').click();await p.locator('#retryeffect-back').click();await open();
   stage='key';await p.getByRole('button',{name:/依頼番号で重複を調べる/}).click();await seq(['send','lose','retry']);
   if(!(await p.locator('body').innerText()).includes('届けた数：1'))throw Error('dedup effect missing');
   await act('answer:one');
   const heading=p.locator('#retryeffect-heading');
   if(!(await heading.innerText()).includes('最初の手紙が消える'))throw Error('data trial missing');
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   if(width===1280){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-retryeffect-key');localStorage.setItem(key,JSON.stringify(saved));
    });
    await resume();
    if(!(await heading.innerText()).includes('最初の手紙が消える'))throw Error('old completion did not resume at the new steps');
   }
   stage='data';await act('hop');
   if(!(await p.locator('#retryeffect-status').innerText()).includes('途中に手紙や返事はありません'))throw Error('invalid hop hint missing');
   const recovered=['send',...Array(6).fill('hop')];
   await p.locator('[data-retryeffect-action="send"]').focus();await p.keyboard.press('Space');
   await seq(['hop','hop','hop','timeout',...recovered,'next-case']);
   if(!(await heading.innerText()).includes('最初の返事が消える'))throw Error('ack trial missing');
   if(await p.evaluate(()=>document.activeElement.id)!=='retryeffect-heading')throw Error('trial heading lacks focus');
   stage='ack';await seq(recovered);await resume();
   if(!(await p.locator('#retryeffect-status').innerText()).includes('返事が消えました'))throw Error('lost ack did not resume');
   await seq(['timeout',...recovered,'next-case']);
   if(!(await p.locator('body').innerText()).includes('Bに到着 2 回、Bが利用者へ渡した回数 1 回'))throw Error('duplicate was counted as delivery');
   await act('review:data');
   if(!(await p.locator('#retryeffect-status').innerText()).includes('時間切れ'))throw Error('wrong review feedback missing');
   await seq(['review:unknown','review:roles']);
   await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();
   if(!(await p.locator('#success-dialog').innerText()).includes('Bは利用者へ手紙を1回'))throw Error('delivery summary missing');
   await p.locator('#retryeffect-finish').click();
   await p.waitForFunction(()=>document.activeElement.id==='retryeffect-heading',null,{timeout:3000});
   await resume();
   await p.locator('#retryeffect-restart').waitFor();
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await p.locator('#retryeffect-back').click();await open();
   if(!(await p.getByRole('button',{name:/依頼番号で重複を調べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}

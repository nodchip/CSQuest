// Fresh journey through the gathering, the festival and the remaining four-region requests.
async page=>{
 const results=[];
 for(const width of [1200]){
  const context=await page.context().browser().newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  let stage='start';
  try{
   await p.goto(new URL('./',page.url()).href);
   const dismiss=async()=>{
    for(let i=0;i<8;i++){
     const overlay=p.locator('#story-conversation-next, #unlock-continue').first();
     if(!await overlay.isVisible())break;
     await overlay.click();
    }
   };
   const click=async selector=>{
    await dismiss();
    await p.locator(selector).click({timeout:10000});
    await p.locator('#lesson-load-status').waitFor({state:'detached',timeout:15000});
   };
   const actions=async(attribute,values)=>{
    for(const value of values){
     await click('['+attribute+'="'+value+'"]');
     if(await p.locator('#new-next:visible').count())await click('#new-next');
    }
   };
   const select=async(region,id)=>{
    const panel=p.locator('.windmill-quest-menu');
    await click('#'+region+'-open-quests');
    const cards=panel.locator('.quest-nav-list > button:not([data-board-quest])');
    const target=panel.locator('[data-board-quest="'+id+'"]');
    const next=panel.getByRole('button',{name:'次の種類 →'});
    const openTarget=async()=>{
     if(!await target.count())return false;
     if(!await target.isVisible()){
      await panel.locator('.quest-nav-practice:has([data-board-quest="'+id+'"]) > summary').click();
     }
     await target.click();
     await p.locator('#lesson-load-status').waitFor({state:'detached',timeout:15000});
     return true;
    };
    if(await openTarget())return;
    do {
     const count=await cards.count();
     for(let i=0;i<count;i++){
      await cards.nth(i).click();
      if(await openTarget())return;
      await click('#windmill-menu-back');
     }
     if(!await next.isVisible())break;
     await next.click();
    }while(true);
    throw Error(region+' に依頼 '+id+' が表示されません');
   };
   const travel=async region=>{
    await dismiss();
    const map=p.locator('#travel-window');
    await p.locator('#travel-window:visible, #travel:visible, #back:visible').first().waitFor({timeout:15000});
    if(!await map.isVisible()){
     await click(await p.locator('#travel').isVisible()?'#travel':'#back');
    }
    if(await p.locator('#travel-close').isVisible())await click('#travel-close');
    await click('[data-travel-place="'+region+'"]');
    await click('#travel-depart');
   };
   const conclude=async(selector,back)=>{
    const open=p.locator('#success-dialog[open]'),review=p.locator('#open-result:visible');
    await open.or(review).first().waitFor({timeout:12000});
    if(!await open.isVisible())await click('#open-result');
    await click(selector);
    await click(back);
   };
   const puzzle=async(region,id,attribute,values,back='#back')=>{
    await select(region,id);
    await actions(attribute,values);
    await conclude('#finish',back);
   };
   const chooseStages=async(region,id,answers,kind='new')=>{
    await select(region,id);
    for(const indices of answers){
     if(id==='garden-logic'){
      for(const setting of [0,1,2,3]){
       await p.locator('#garden-gate-red').setChecked(Boolean(setting&1));
       await p.locator('#garden-gate-blue').setChecked(Boolean(setting&2));
       await click('#garden-gate-test');
      }
     }else for(const index of indices){
      const choice=p.locator(`[data-${kind}-choice="${index}"], [data-group-choice="${index}"]`);
      await choice.click();
     }
     await click('#'+kind+'-check');
     await click('#new-next');
    }
    await click('#finish');
    await click('#'+kind+'-back');
   };
   const journey=async moves=>{
    await click('#accept');
    await actions('data-command',moves);
    await click('#execute');
    await conclude('#return','#back');
   };
   stage='opening';
   if(await p.locator('#continue').isEnabled())throw Error('新しいブラウザーに以前の冒険が残っています');
   await click('#new');await click('#next');await journey(['forward','forward']);
   await select('workshop','forest');
   await click('#forest-accept');await actions('data-command',['forward','right','forward']);
   await click('#execute');await conclude('#return','#back');
   await select('workshop','branch');await journey(['forward','ifWall','forward']);

   for(const region of ['river','harbor','city','archive','windmill','mountain','valley','sky','mist','forge','station']){
    stage=region;
    await travel(region);
    if(region==='river'){
     await select(region,'river');await journey(['forward','ifWall','forward']);
     await chooseStages(region,'river-signals',[[1],[2]]);
    }
    if(region==='harbor'){
     await puzzle(region,'harbor-message','data-point',['light','hill','home']);
     await chooseStages(region,'harbor-parallel',[[0,2,4,3,1,5],[1,5,3,2,4,0]]);
    }
    if(region==='city'){
     await puzzle(region,'city-sort','data-swap',[0,1,2,1,0]);
     await select(region,'city-queue');
     for(const selector of ['#queue-put','#queue-put','#queue-put','[data-take="A"]','#queue-put','[data-take="B"]','[data-take="C"]','[data-take="D"]'])await click(selector);
     await conclude('#finish','#back');
    }
    if(region==='archive'){
     await puzzle(region,'archive-search','data-mid-action',['pick:0','pick:4']);
     await puzzle(region,'archive-filter','data-mid-action',['book','mountain','test']);
    }
    if(region==='windmill'){
     await puzzle(region,'windmill-lamp','data-mid-action',['AND','test']);
     await puzzle(region,'windmill-order','data-mid-action',['A','B','C','D']);
    }
    if(region==='mountain'){
     await puzzle(region,'mountain-connect','data-mountain-next',['ridge','village']);
     await puzzle(region,'mountain-hops','data-mountain-next',['ridge','village']);
     await puzzle(region,'mountain-time','data-mountain-next',['forest','stream','village']);
     await puzzle(region,'search-bfs','data-expansion-action',['s','a','b','t']);
     await puzzle(region,'search-weighted','data-expansion-action',['s','a','b','c','t']);
     await puzzle(region,'search-compare','data-expansion-action',['hops','time']);
    }
    if(region==='valley'){
     await puzzle(region,'data-record','data-expansion-action',['swap:0','swap:1','find:10']);
     await puzzle(region,'data-filter','data-expansion-action',['pick:A','pick:D','check']);
     await puzzle(region,'data-join','data-expansion-action',['A:10','B:20','C:10','D:10']);
    }
    if(region==='sky'){
     await puzzle(region,'tower-forward','data-tg-action',['A:west','B:east','C:west']);
     await puzzle(region,'tower-packets','data-tg-action',['1','2','3']);
     await puzzle(region,'tower-retry','data-tg-action',['send','wait','send','wait','send','wait']);
    }
    if(region==='mist'){
     await puzzle(region,'gate-verify','data-tg-action',['directory','call:trusted','confirmed']);
     await puzzle(region,'gate-access','data-tg-action',['cycle:ren','cycle:yuno','cycle:yuno','check']);
     await puzzle(region,'gate-integrity','data-tg-action',['spot:1','restore']);
    }
    if(region==='forge'){
     await puzzle(region,'forge-bits','data-fs-action',['toggle:0','toggle:2','check','toggle:1','toggle:2','check']);
     await puzzle(region,'forge-cpu','data-fs-action',['fetch','decode','execute','fetch','decode','execute']);
     await puzzle(region,'forge-memory','data-fs-action',['read:B','value:7','write:B','read:B']);
     await puzzle(region,'forge-cache','data-fs-action',['cache','store','cache']);
    }
    if(region==='station'){
     await puzzle(region,'station-fcfs','data-fs-action',['B','C','A']);
     await chooseStages(region,'station-sharing',[[1],[2]]);
     await puzzle(region,'station-round','data-fs-action',['A','B','A','B']);
     await puzzle(region,'station-lock','data-fs-action',['take:B','work:B','release:B','take:A','work:A','release:A']);
     await puzzle(region,'station-memory','data-fs-action',['slot:1','slot:2','place','slot:0','place']);
    }
   }

   stage='gathering';
   await dismiss();
   await p.getByRole('button',{name:'レンの手紙について仲間に相談する'}).click();
   await actions('data-climax-action',['morning','noon','evening']);
   const saveKey='csquest-workshop-journey-story-v2';
   const before=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).storyClimaxHistory,saveKey);
   await p.reload();await click('#continue');
   const resumed=p.locator('[data-climax-action="hill"]');
   await resumed.waitFor({state:'visible',timeout:15000});
   if(JSON.stringify(before)!==JSON.stringify(['morning','noon','evening']))throw Error('保存した手紙の記録が違います');
   await actions('data-climax-action',['hill','hill']);await click('#climax-continue');
   await actions('data-climax-action',['haru','wait','transfer']);await click('#climax-continue');
   await actions('data-climax-action',['ask','private','secret','match','deliver']);await click('#climax-continue');
   const epilogue=await p.locator('#app').innerText();
   if(!epilogue.includes('手紙が届きました')||!epilogue.includes('各地のお手伝いを二つずつ終えると、祭りの知らせが届きます。'))
    throw Error('物語の結末や祭りへの支度が案内されていません');
   await click('#climax-finish');

   const festival=await p.evaluate(async()=>{
    const {fourRegionIds,fourRegions}=await import('./src/four-regions.js');
    return fourRegionIds.map(region=>[region,Object.entries(fourRegions[region].quests).map(([id,q])=>[id,q.scenarios.map(s=>s.answer)])]);
   });
   if(new URL(page.url()).searchParams.has('reverse'))festival.reverse();
   for(const [region,quests] of festival){
    stage='festival:'+region;await travel(region);
    for(const [id,answers] of quests.slice(0,2))await chooseStages(region,id,answers,'four');
   }
   stage='festival-resume';
   await p.getByRole('button',{name:'四つの土地の祭りを見る',exact:true}).first().click();
   await p.getByRole('heading',{name:'四つの土地の小さな祭り'}).waitFor();
   const heading=await p.locator('h1').innerText();
   await p.reload();await click('#continue');await click('#four-back');
   let current=festival.at(-1)[0];
   for(const [region,quests] of [...festival].reverse()){
    stage='remaining:'+region;
    if(current!==region){await travel(region);current=region;}
    for(const [id,answers] of quests.slice(2))await chooseStages(region,id,answers,'four');
   }
   const saved=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveKey);
   const missing=festival.flatMap(([,quests])=>quests.map(([id])=>id)).filter(id=>!saved.completed.includes(id));
   results.push({width,ok:saved.storyClimaxComplete&&saved.fourFestivalSeen&&!missing.length&&!errors.length,heading,completed:saved.completed.length,missing,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),heading:await p.locator('h1').allTextContents(),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}

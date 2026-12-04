async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const reasons=["同じ在庫の規則","受理を伝えられます","正しい残り2個","表示だけを替えても","Aの記録だけ","番号を送っても","本人の控え","時間は求められます"];
   let reviewed=0;
   const check=async()=>{
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    if(!await reason.isVisible())return;
    const text=await reason.innerText();
    if(!text.includes(reasons[reviewed]))throw Error('missing explanation '+reasons[reviewed]+': '+text);
    reviewed++;
    await p.keyboard.press('Enter');
   };
   const trial=()=>click('#guide-web-counter-trial');
   const report=p.locator('#guide-web-counter-trial-results');
   const quest=p.getByRole('button',{name:/薬草の受付と旅のしおりをつなぐ/});
   const open=async()=>{
    await click('#guide-open-quests');
    const group=p.getByRole('button',{name:/案内を作る道具を使う/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('platform group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([1]);await p.locator('#guide-web-counter-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('頼みを受ける係','残りの数を預かる係');await check();
   await choose([2,7]);await trial();await claim('画面から受付へ送る');await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 8'))throw Error('direct inventory write accepted');
   await choose([7,4,1,6,5,3,0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('three-tier sequence not restored');
   await trial();await claim('台帳の在庫を書き換える','受理、残りは 1 個');await check();
   await choose([2]);await trial();await claim('台帳には 2 個残ります','1 個残ります');await check();
   await choose([0]);await trial();await claim('文字のような変更を表示側に');await check();
   await choose([0]);await trial();await claim('Bの表示 1 件');await check();
   await claim("BにAの控えを見せてしまいます");
   if(!(await p.locator('#new-step').innerText()).includes('5 / 8'))throw Error('mixed sessions accepted');
   await choose([0,1]);await trial();await claim('戻ったAの表示 1 件、Bの表示 0 件','番号付きのしおり');await check();
   await choose([2]);await trial();await claim('Aの表示は 0 件','以前の記録が受付に 残る','以前の記録が受付に 残らない');await check();
   await choose([0]);await trial();await claim('たときに使えます');await check();
   await choose([1]);await trial();await claim('接続中。手元の合計 20 分、予約の状態 受理','圏外。手元の合計 20 分、予約の状態 未確認');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('3層モデル'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-guide-web-counter.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='旅人の案内所へ戻る')throw Error('incorrect region return');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   if(width===390){
    const url=new URL('./csquest-cookie-lesson-test',p.url()).href;
    const delivered=[];
    await p.route(url,async route=>{
     delivered.push((await route.request().allHeaders()).cookie??'');
     await route.fulfill({status:200,headers:{
      'content-type':'text/html; charset=utf-8',
      ...(delivered.length===1?{'set-cookie':'csquest_bookmark=S1; HttpOnly; SameSite=Lax'}:{}),
     },body:'<!doctype html><title>Cookie lesson</title><p>Local test</p>'});
    });
    await p.goto(url);
    if((await p.evaluate(()=>document.cookie)).includes('csquest_bookmark'))throw Error('HttpOnly bookmark visible to page script');
    await p.reload();
    if(delivered[0].includes('csquest_bookmark')||!delivered[1]?.includes('csquest_bookmark=S1'))throw Error('bookmark not carried on return');
    await context.clearCookies({name:'csquest_bookmark'});
    await p.reload();
    if(delivered[2]?.includes('csquest_bookmark'))throw Error('bookmark persisted after clearing');
   }
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}

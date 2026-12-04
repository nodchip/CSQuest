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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-privacy','guide-release-duty'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const reasons=["50未満にそろい","手を置いただけ","車輪を回す仕掛け","手で受け取る合図","係であり、その札","時刻0の写し","別々に起きます"];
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
   const trial=()=>click('#guide-platform-io-trial');
   const report=p.locator('#guide-platform-io-trial-results');
   const quest=p.getByRole('button',{name:/道案内の灯と荷運び車を試そう/});
   const open=async()=>{
    await click('#guide-open-quests');
    const group=p.getByRole('button',{name:/案内を届ける道具を選ぶ/});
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
   await choose([2]);await p.locator('#guide-platform-io-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('日なたでは 3 / 3');await check();
   await claim("日なたの三つの値も80未満");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('bad calibration accepted');
   await choose([2,1]);await trial();await claim('日陰で灯がともったのは 3 / 3','日なたでは 0 / 3');await check();
   await choose([2]);await trial();await claim('そのまま」「進む」「そのまま」「戻る」「そのまま');await check();
   await choose([0]);await trial();await claim('車輪への指示は「進む」「進む」「停止」','表示灯の状態');await check();
   await choose([0]);await trial();await claim('保存失敗、振動機能 あり。表示は「保存できませんでした」、振動 あり');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 7'))throw Error('false tactile confirmation accepted');
   await choose([0,1]);await trial();await claim('保存失敗、振動機能 あり。表示は「保存できませんでした」、振動 なし');await check();
   await choose([2]);await trial();await claim('許可・拒否・拒否');await check();
   await choose([0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('cached map selection not restored');
   await trial();await claim('時刻0の地図・通行状況は未確認','更新 保留');await check();
   await choose([2]);await trial();await claim('時刻2から知らせが途切れる。時刻0から5の動きは 走行 → 走行 → 走行 → 走行 → 走行 → 走行');await check();
   if(!(await p.locator('#new-step').innerText()).includes('7 / 7'))throw Error('distance-only stopping accepted');
   await choose([2,1]);await trial();await claim('時刻3から測定不能','走行 → 走行 → 走行 → 停止 → 停止 → 停止');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('可用性'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-guide-platform-io.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='旅人の案内所へ戻る')throw Error('incorrect region return');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}

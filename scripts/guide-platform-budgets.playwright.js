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
   const reasons=["伝言が途切れても","参加者が衝突を避けられます","途中で物が置かれても","最も時間がかかった回","36単位","42単位","同じ番号で送り直せば","4単位"];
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
   const trial=()=>click('#guide-platform-budgets-trial');
   const report=p.locator('#guide-platform-budgets-trial-results');
   const quest=p.getByRole('button',{name:/旅に合う案内道具を選ぶ/});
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
   await choose([0]);await p.locator('#guide-platform-budgets-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('札に書かれた行き先を開けば','山の記録は手元の道具に残し');await check();
   await choose([1]);await trial();await claim('つまみを一度回すたびに切り替わります');await check();
   await choose([2]);await trial();await claim('呼び鈴を現地で鳴らせます','目印と障害物を調べ');await check();
   await choose([1]);await trial();await claim('16・17・20・13・17','3 回');await check();
   await claim("一回でも16ミリ秒を超えると");
   if(!(await p.locator('#new-step').innerText()).includes('4 / 8'))throw Error('late frames accepted');
   await choose([1,0]);await trial();await claim('11・13・16・11・14','0 回');await check();
   await choose([1]);await trial();await claim('3 枚','44 / 48');await check();
   await choose([0]);await trial();await claim('78 / 64');await check();
   if(!(await p.locator('#new-step').innerText()).includes('6 / 8'))throw Error('over-budget memory accepted');
   await choose([0,2]);await trial();await claim('42 / 64','表示 あり');await check();
   await choose([2]);await trial();await claim('乙・丙（2 件）','0 枚引き継ぎ');await check();
   if(!(await p.locator('#new-step').innerText()).includes('7 / 8'))throw Error('missing notes accepted');
   await choose([2,0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('durable queue selection not restored');
   await trial();await claim('甲・乙・丙（3 件）','返事が途中で消えました','新たに 0 枚を受理');await check();
   await choose([1]);await trial();await claim('4 / 6','許可なしで地図を使う方法 あり');
   if(/メモリ|アプリ|ゲームエンジン|圏外/u.test(await p.locator('#app').innerText()))throw Error('technical terms appeared in the adventure');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('作業メモリ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-guide-platform-budgets.webp"]');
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

async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800},reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const radio=index=>p.locator(`[data-group-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices){
    const option=p.locator(`[data-group-choice="${index}"], [data-new-choice="${index}"]`);
    await option.waitFor();
    if(await radio(index).count())await option.check();
    else await option.click();
   }};
   const check=()=>click('#new-check');
   const result=p.locator('#new-status');
   const next=async word=>{
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(word))throw Error('correct answer reason missing: '+word);
    if(await p.locator('#new-check').isVisible())throw Error('answer can still be submitted');
    const button=p.locator('#new-next');
    if(await p.locator('.task-controls #new-next').count()!==1||await p.locator('.task-visual .task-review').count())throw Error('review is outside the controls');
    if(!await button.evaluate(element=>element===document.activeElement))throw Error('continue button did not receive focus');
    const bounds=await p.evaluate(()=>{
     const parts=[document.querySelector('#new-prompt'),document.querySelector('.task-choices,.task-choice-groups'),document.querySelector('.task-review:not([hidden])')];
     return parts.map(element=>{const r=element.getBoundingClientRect();return {top:r.top,bottom:r.bottom,viewport:innerHeight};});
    });
    if(bounds.some(({top,bottom,viewport})=>top<-.75||bottom>viewport+.75))throw Error(`question, choices, and review are not visible together (${word}: ${JSON.stringify(bounds)})`);
    await p.keyboard.press('Enter');
   };
   const wrong=async(index,word)=>{
    await choose([index]);await check();
    if(!(await result.innerText()).includes(word))throw Error('wrong answer is missing its consequence: '+word);
    await choose([index]);
   };
   const trial=()=>click('#harbor-board-trial');
   const report=p.locator('#harbor-board-trial-results');
   const quest=p.locator('[data-board-quest="harbor-board-tools"]');
   const open=async()=>{
    await click('#harbor-open-quests');
    const group=p.getByRole('button',{name:/知らせと荷物を運ぶ/});
    while(!await quest.count()&&!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('harbor group missing');
     await next.click();
    }
    if(!await quest.count())await group.click();
    if(!await quest.isVisible())await click('.quest-nav-practice > summary');
   };
   await resume();await open();await quest.click();
   if(!(await p.locator('.task-conditions').innerText()).includes('1.234,50 kg'))throw Error('locale example is missing before answering');
   await wrong(1,'2470 kg');await wrong(2,'そのまま足せず');
   await choose([0]);await check();await next('同じ数から地域ごとの掲示');
   const headings=await p.locator('.task-choice-groups legend').allTextContents();
   if(headings.join('、')!=='区切り方、小数部の桁数、表示の道具に渡す値')throw Error('formatter groups are missing');
   if(width===1280){
    await p.evaluate(()=>scrollTo(0,0));
    for(const selector of ['#harbor-board-trial','#new-check']){
     const box=await p.locator(selector).boundingBox();
     if(box.y<0||box.y+box.height>800)throw Error('formatter control is below the first view: '+selector);
    }
   }
   await check();
   if(!(await p.locator('#new-status').innerText()).includes('各項目から1つずつ'))throw Error('incomplete choices were not explained');
   await choose([1,2,4]);
   const reference=p.locator('.task-visual #new-reference');
   const referenceBefore=await reference.innerText();
   if(!referenceBefore.includes('北の船向けの重さの見本'))throw Error('missing observation before trial');
   await p.locator('#harbor-board-trial').focus();await p.keyboard.press('Space');
   if(await p.locator('.task-controls #harbor-board-trial-results').count()!==1||
      await p.locator('.task-visual :is(#harbor-board-trial-results,#new-trial-feedback)').count())throw Error('trial feedback entered the visual column');
   if(await reference.innerText()!==referenceBefore)throw Error('the reference changed during a trial');
   if(!(await report.innerText()).includes('今は「1,234.50 kg」と出ています'))throw Error('locale mismatch not reported');
   if(!(await report.innerText()).includes('見本と区切りが逆'))throw Error('locale consequence not reported');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('report heading not focused');
   await choose([3]);await trial();
   if(!(await report.innerText()).includes('16.75 kgの小数部が失われ'))throw Error('rounding consequence not reported');
   await choose([2,5]);await trial();
   if(!(await report.innerText()).includes('どの数を掲示するか分かりません'))throw Error('missing input consequence not reported');
   await choose([4]);
   await resume();
   if(!await radio(2).isChecked()||!await radio(4).isChecked())throw Error('formatter plan not restored');
   await radio(1).focus();await p.keyboard.press('ArrowUp');
   if(!await radio(0).isChecked()||await radio(1).isChecked())throw Error('radio choices are not exclusive');
   await check();
   if(!(await p.locator('#new-status').innerText()).includes('重さの表示を試す'))throw Error('format plan accepted without trial');
   await trial();
   if(!(await report.innerText()).includes('「0,00 kg」と表示されました'))throw Error('zero formatting missing');
   await check();await next('同じ決まりで表示');
   await wrong(0,'まだ船が着いていない');await wrong(2,'最初に着いた船が掲示されません');
   await choose([1]);await check();await next('最初の到着から');
   await choose([0]);await trial();
   if(!(await report.innerText()).includes('出発の通知が届きましたが、どの欄にも書き込まれませんでした'))throw Error('missing callback not reported');
   await choose([1,3]);await trial();
   const swapped=await report.innerText();
   if(!swapped.includes('着いた船を、港を出た船として')||!swapped.includes('出ていった船を、港に着いた船として'))throw Error('swapped notice consequences not reported');
   await choose([0]);
   await resume();await choose([2]);await trial();
   if(!(await report.innerText()).includes('出発の通知が先に届く場合。 出発の通知が届き、出発欄に書き込まれました。'))throw Error('reverse event order not tested');
   await check();await next('その通知に対応する欄だけ');
   await wrong(0,'夜に最初に変わるのは出発欄');await wrong(1,'朝に最初に変わるのは到着欄');
   await choose([2]);await check();await next('更新される欄の順番も逆');
   await wrong(1,'欄は更新されません');await wrong(2,'書くところまで進みません');
   await choose([0]);await check();await next('同じ名前で手順を見つけられます');
   if(!(await p.locator('#success-dialog').innerText()).includes('コールバック'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   if(await p.locator('.task-controls #open-result').count()!==1||await p.locator('.task-visual progress').getAttribute('value')!=='6')throw Error('completion did not preserve the scene context');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-harbor-board-tools.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),heading:await p.locator('h1').allTextContents(),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}

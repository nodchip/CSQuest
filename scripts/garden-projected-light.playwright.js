async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/光の写り方を計算する/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('projection group missing');
   };
   const id="garden-projected-light",lesson="グラム・シュミット",trials=[
    [
     [["run"],"最初の灯と同じ向きの残り -1"],
     [["pull:half","run"],"最初の灯と同じ向きの残り 0、二つの灯で別々に調整できるか できる"],
     [["pull:none","run"],"最初の灯と同じ向きの残り 1"],
    ],
    [
     [["run"],"引いた最初の灯 2本分、調整した灯 赤0・緑0・青0、新しい向き 残らなかった"],
     [["sample:different","run"],"新しい向き 残った"],
    ],
    [
     [["run"],"見本との差 赤1.5・緑-1.5・青0、差をそれぞれ二乗して足した値 4.5"],
     [["second:calm","run"],"できた色 赤3・緑2・青1、見本との差 赤1・緑-1・青-1"],
     [["first:bright","second:bright","run"],"差をそれぞれ二乗して足した値 53"],
    ],
    [
     [["run"],"どちらの向きにも残らない"],
     [["levels:under","run"],"まだそれぞれの向きに残る"],
    ],
    [
     [["run"],"残った差 -2と-2.5、二本の調整でまだ近づけるか 戻して調整できる"],
     [["levels:joint","run"],"残った差 0と0、二本の調整でまだ近づけるか これ以上は近づかない"],
    ],
    [
     [["run"],"差を二乗して足した値 3"],
     [["levels:less","run"],"差を足した値 0、差を二乗して足した値 3.5"],
     [["levels:separate","run"],"差を二乗して足した値 6.5"],
    ],
   ];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   const explanations=["次の灯は赤1、緑0なので、最初の灯を半分引くと赤0.5と緑−0.5が残ります","同じ灯が二本あるだけなら二本分を引くと全部消えます","最初の灯だけを2.5本分使うと、見本との差を二乗した和は4.5です","2本分と1本分では差が赤1・緑−1・青−1となり、どちらの組み合わせでも足すと0です","一本ずつ最適な量を選ぶと両方の判断で赤に足すため、赤が4.5になります","1.5本分と1本分では差が1.5、−0.5、−1で、足すと0でも三色の値は違います"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(j===0&&await advance.count())throw Error('scene advanced after one trial');
     if(i===0&&j===0){
      if(await next.getAttribute('open')===null)throw Error('the hint closed during a trial');
      const remaining=await next.locator('li').allTextContents();
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(JSON.stringify(await next.locator('li').allTextContents())!==JSON.stringify(remaining))throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-projected-light.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}

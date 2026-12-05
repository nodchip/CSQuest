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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates','observatory-stream-integrals','observatory-orbit-lights','observatory-taylor-lamps','observatory-beam-gradient','observatory-lens-balance'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/観測の計算を仕掛けに使う/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('wind simulation group missing');
   };
   const id="observatory-wind-simulation",lesson="オイラー法",trials=[
    [
     [["run"],"半刻ごとの計算 1 → -0.5 → 0.25"],
     [["start:2","run"],"半刻ごとの計算 2 → -1 → 0.5"],
    ],
    [
     [["steps:2","run"],"0 → 0 → 0.125"],
     [["steps:4","run"],"0.2188"],
     [["steps:8","run"],"0.2734"],
    ],
    [
     [["run"],"1 → -2"],
     [["steps:2","run"],"1 → -0.5 → 0.25"],
     [["steps:4","run"],"負の明るさ 生じなかった"],
    ],
    [
     [["steps:2","run"],"横 0.75、高さ 1"],
     [["steps:4","run"],"中心から離れた距離 1.1289"],
     [["steps:8","run"],"中心から離れた距離 1.064"],
    ],
    [
     [["run"],"見積もった風の量 0.4938"],
     [["team:blue","run"],"見積もった風の量 0.2123"],
     [["samples:16","run"],"見積もった風の量 0.2996"],
    ],
    [
     [["samples:16","run"],"ばらつきの目安 0.0745"],
     [["samples:64","run"],"ばらつきの目安 0.0373"],
     [["team:blue","samples:16","run"],"見積もった風の量 0.2996"],
     [["samples:64","run"],"見積もった風の量 0.3832"],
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
   const explanations=["半刻に減る分を今の明るさの1.5倍と見積もるため、引いた後は負になります","初めの弱い風を区切りいっぱいに使うため、計算は実際より小さくなります","1刻を一度に進めると減る量を大きく見積もって−2になり、半刻では正と負を行き来します","今の向きに長く直進すると、円の縁に沿って向きを変えるはずの分まで池の外に出ます","4回では、強い時刻を多く引くか弱い時刻を多く引くかで平均が変わります","16回から64回へ4倍にすると、平均のばらつきの目安は約0.0745から約0.0373へ半分になります"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(i===3&&!await p.locator('#experiment-picture canvas').isVisible())throw Error('wind path was not drawn');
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
   const art=p.locator('img[src$="result-observatory-wind-simulation.webp"]');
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

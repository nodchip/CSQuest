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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/光の動きと道のりを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('stream integral group missing');
   };
   const id="observatory-stream-integrals",lesson="積分",trials=[
    [
     [["run"],"出発点からのずれ -1.5"],
     [["side:right","run"],"出発点からのずれ 7.5"],
     [["side:left","marks:12","run"],"出発点からのずれ 2.25"],
     [["side:right","run"],"出発点からのずれ 3.75"],
    ],
    [
     [["end:3","run"],"着いた所の目印 3、出発点からのずれ 3"],
     [["start:5","run"],"着いた所の目印 8、出発点からのずれ 3"],
     [["end:1","run"],"着いた所の目印 4"],
    ],
    [
     [["run"],"目印からのずれ -1、通った道の長さ 1"],
     [["end:2","run"],"目印からのずれ 0、通った道の長さ 2"],
     [["end:3","run"],"目印からのずれ 3、通った道の長さ 5"],
    ],
    [
     [["run"],"一刻あたり進む長さ 3"],
     [["width:0.5","run"],"一刻あたり進む長さ 2.5"],
     [["width:0.1","run"],"一刻あたり進む長さ 2.1"],
    ],
    [
     [["run"],"区間 0 から 1、水門が受け取った光の合計 0.8415"],
     [["start:0.5","run"],"区間 0.25 から 1、水門が受け取った光の合計 0.5941"],
    ],
    [
     [["run"],"帳面から求めた数 1"],
     [["method:raw","run"],"帳面から求めた数 2.7183"],
     [["method:multiply","run"],"帳面から求めた数 0.8591"],
    ],
    [
     [["run"],"記録の割合 25％"],
     [["range:middle","run"],"記録の割合 50％"],
     [["range:high","run"],"記録の割合 75％"],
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
   const explanations=["流れが速くなるため、区切りの初めで測ると実際より小さく、終わりで測ると大きく見積もります","3刻後までの移動はどちらも出発点から＋3です","2刻では1戻ってから1進むので、出発の印からのずれは0でも、通った道は長さ2です","2刻から1刻の平均は3ですが、0.1刻だけなら平均は2.1です","半刻を水門の目盛りに直すと、0.5を二乗して0.25になります","両方が変わる記録をそのまま読むと、皿が広がっただけで増えた分も入り、約2.7183になります","幅が同じでも、0から0.5には全体の25％、0.5から1には75％が入ります"];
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
   const art=p.locator('img[src$="result-observatory-stream-integrals.webp"]');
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

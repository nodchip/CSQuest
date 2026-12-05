async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/灯りの結果を数で確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('light calculation group missing');
   };
   const id="observatory-light-limits",lesson="級数",trials=[
    [
     [["run"],"三枚目の札 3、1の札の数 1"],
     [["order:interleave","run"],"三枚目の札 1、1の札の数 3"],
    ],
    [
     [["run"],"最初の鏡 4番目、最初の光のずれ 0.25、それ以降の光も幅より内側か 最初が境目にある"],
     [["start:next","run"],"最初の鏡 5番目、最初の光のずれ 0.2、それ以降の光も幅より内側か すべて内側"],
     [["width:tenth","run"],"最初の鏡 11番目、最初の光のずれ 0.090909"],
    ],
    [
     [["run"],"いちばん大きいずれ 0.84、二つの端とも幅より内側か 内側"],
     [["width:narrow","run"],"いちばん大きいずれ 0.84、二つの端とも幅より内側か 片方が外に出る"],
     [["mirror:scaled","run"],"いちばん大きいずれ 0.0804、二つの端とも幅より内側か 内側"],
    ],
    [
     [["run"],"最後の日に足した光 0.25、初日からの合計 0.75"],
     [["days:8","run"],"初日からの合計 0.996094"],
     [["ratio:steady","run"],"初日からの合計 8"],
    ],
    [
     [["run"],"区切りの日数 1、区切りの最後の日に足す光 0.5"],
     [["block:3","run"],"どの区切りでも足せる量の下限 0.5、初日からの合計の下限 2.5"],
     [["block:6","run"],"どの区切りでも足せる量の下限 0.5、初日からの合計の下限 4"],
    ],
    [
     [["run"],"上を下で割った値 0を0で割れない、共通する掛け算を外した式の値 4"],
     [["distance:0.01","run"],"上を下で割った値 4.01"],
     [["bench:turn","distance:0","run"],"上を下で割った値 0を0で割れない、上と下の変わり方を二度調べた後の比 0.5"],
     [["distance:0.25","run"],"上を下で割った値 0.497401"],
     [["distance:0.01","run"],"上を下で割った値 0.499996"],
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
   const explanations=["最初の2枚が同じでも、3枚目は1列目で3、2列目で1です","幅が4分の1なら、4番目のずれはちょうど境目で内側に入りません","鏡を0.2動かすと光の位置は3.24から4.84まで変わり、ずれ1未満の幅には入っても0.1未満には入りません","半分ずつ足すと、それまでの合計と1との差も毎日半分になるため、8日目でも合計は1未満です","後の区切りは一日分が小さくなっても、倍の日数があるため、どの区切りでも合計で少なくとも0.5増えます","鏡2の近くでは、分子と分母の共通の掛け算を外すと、比が4へ近づくと分かります"];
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
   const art=p.locator('img[src$="result-observatory-light-limits.webp"]');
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

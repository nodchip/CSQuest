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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light'];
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
    throw Error('compression group missing');
   };
   const id="garden-compress-patterns",lesson="特異値分解",trials=[
    [
     [["run"],"上の段 3、真ん中の段 3、下の段 0、まとめた変化の大きさ 4.24"],
     [["knob:right","run"],"上の段 1、真ん中の段 -1、下の段 0、まとめた変化の大きさ 1.41"],
    ],
    [
     [["run"],"まとめた変化の大きさ 4.24"],
     [["scale:yes","run"],"上の段 0.71、真ん中の段 0.71、下の段 0、まとめた変化の大きさ 1"],
     [["knob:right","run"],"上の段 0.71、真ん中の段 -0.71、下の段 0、まとめた変化の大きさ 1"],
    ],
    [
     [["run"],"元の濃さとの違い 2、一枚に収まるか 収まる"],
     [["keep:right","run"],"元の濃さとの違い 18、一枚に収まるか 収まる"],
     [["keep:all","run"],"元の濃さとの違い 0、一枚に収まるか 二枚要る"],
    ],
    [
     [["run"],"大きさを二乗して足した値 上18、下300"],
     [["base:remove","run"],"大きさを二乗して足した値 上18、下0"],
    ],
    [
     [["run"],"一本の札に残る数 -3、0、3、ずれを二乗して足した値 0"],
     [["direction:diagonal","run"],"ずれを二乗して足した値 9"],
     [["direction:up","run"],"ずれを二乗して足した値 18"],
    ],
    [
     [["run"],"戻した絵のずれ 5、ずれを1以下にできたか まだ大きい"],
     [["keep:two","run"],"戻した絵のずれ 1、ずれを1以下にできたか できた"],
     [["keep:three","run"],"戻した絵のずれ 0、ずれを1以下にできたか できた"],
    ],
   ];
   let priorImage;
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
   const explanations=["左を動かすと3、3、0なので変化の大きさは約4.24です","各段の変化を同じ倍率で縮めるので、どの段が濃くなるかは保てます","強く変わる左だけを残すと、失うのは右の1と−1の変化で、二乗した違いは2です","下の10は三枚とも同じなので、平均10を引くと全部0になります","三点とも横の線にあるので、横を選べばずれは0になり、共通の値を戻せば元の位置になります","一枚分だと濃さの変化が足りず、どの絵もずれが5残ります"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(i===trials.length-1){
      const canvas=p.locator('#experiment-picture canvas');
      if(!await canvas.count())throw Error('the result image is missing');
      const display=await canvas.evaluate(board=>board.getContext('2d').getImageData(0,0,board.width,board.height).data.join(','));
      if(j===0)priorImage=display;
      else if(display===priorImage)throw Error('the result image did not change');
     }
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
   const art=p.locator('img[src$="result-garden-compress-patterns.webp"]');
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

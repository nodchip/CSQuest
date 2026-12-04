async page=>{
  const results=[];
  for(const width of [320,390,1280]){
    const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844},hasTouch:width===320});
    const p=await context.newPage(),errors=[];
    p.on('pageerror',error=>errors.push(String(error)));
    p.setDefaultTimeout(5000);
    let stage='fixture';
    try{
      await p.goto(new URL('./',page.url()).href);
      const save=await p.evaluate(async()=>{
        const world=await import('./src/world-progress.js');
        const story=await import('./src/story-climax.js');
        return {place:'garden',program:['forward','forward'],executed:true,storyClimaxComplete:true,
          storyClimaxHistory:story.climaxSteps.map(step=>step.answer),
          completed:[...new Set([...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
            'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing',
            'guide-needs','guide-signs','garden-matrix-shear','garden-matrix-rotate'])]};
      });
      await p.evaluate(value=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(value)),save);
      await p.reload();
      await p.locator('#continue').click();
      const openGroup=async()=>{
        await p.locator('#garden-open-quests').click();
        const group=p.getByRole('button',{name:/庭の矢印を動かす/});
        while(!await group.count())await p.getByRole('button',{name:'次の種類 →'}).click();
        await group.click();
      };
      const quest=p.getByRole('button',{name:/数の表を使って庭の配置を決める/});
      await openGroup();
      if(await quest.count())throw Error('matrix operations unlocked early');
      stage='unlock';
      await p.getByRole('button',{name:/変える順番を比べる/}).click();
      for(const pair of [[4,1],[-1,4],[-1,2],[3,2]]){
        for(const number of pair){
          await p.locator('#matrix-answer').selectOption(String(number));
          await p.locator('#matrix-submit').click();const rowReview=p.getByRole('button',{name:'縦の数を選ぶ'});if(await rowReview.count())await rowReview.click();
        }
        await p.locator('[data-matrix-action="next"]').click();
      }
      await p.locator('#open-result').click();await p.locator('#matrix-finish').click();
      await p.locator('#matrix-back').click();
      await openGroup();
      const productQuest=p.getByRole('button',{name:/掛け合わせられる二枚の表を選ぶ/});
      if(await productQuest.count())throw Error('product shape exercise unlocked early');
      await quest.click();
      stage='answer and resume';
      const advance=async()=>{const review=p.locator('.task-review button');if(!await review.isVisible())throw Error('missing reason before advance');if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing operation reasoning');await p.keyboard.press('Enter');};
      const answer=value=>p.locator(`[data-matrixops-action="${value}"]`);
      await answer('shape:2x2').click();
      if(!await p.locator('#matrixops-feedback').evaluate(el=>el===document.activeElement&&el.textContent.includes('加算'))){
        throw Error('missing focused shape feedback');
      }
      await answer('shape:2x3').focus();
      await p.keyboard.press('Enter');await advance();
      if((await answer('cell:3').boundingBox()).height<44)throw Error('small answer control');
      await answer('cell:3').click();await advance();
      await p.reload();
      await p.locator('#continue').click();
      if(!(await p.locator('#matrixops-step').innerText()).includes('1 行 2 列'))throw Error('lost saved cell position');
      await answer('cell:2').click();
      if(!await p.locator('#matrixops-feedback').isVisible())throw Error('missing feedback after resume');
      for(const action of ['cell:1','cell:3','cell:-2','cell:2','cell:0','shape:none',
        'shape:2x3','cell:-2','cell:-4','cell:0','cell:0','cell:-2','cell:2',
        'shape:3x2','cell:1','cell:0','cell:2','cell:1','cell:0','cell:-1',
        'shape:2x2','cell:1','cell:2','cell:-1','cell:0','shape:3x3',
        'cell:1','cell:2','cell:0','cell:0','cell:1','cell:-1','cell:1','cell:3','cell:-1','shape:none']){
        await answer(action).click();await advance();
      }
      stage='completion';
      await p.locator('#success-dialog[open] #matrixops-finish').click();
      if(await p.locator('details ol li').count()!==7)throw Error('incomplete calculation review');
      if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
      await p.locator('#matrixops-back').click();
      await p.reload();
      await p.locator('#continue').click();
      await openGroup();
      if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('lost completion');
      stage='product shape';
      await productQuest.click();
      const select=value=>p.locator(`[data-productshape-action="${value}"]`);
      await select('dimensions:left-rows-right-columns').click();
      if(!await p.locator('#productshape-feedback').evaluate(el=>el===document.activeElement && el.textContent.includes('列数'))){
        throw Error('missing inner dimension feedback');
      }
      const compare='dimensions:left-columns-right-rows';
      await select(compare).focus();
      await p.keyboard.press('Enter');await advance();
      await p.reload();
      await p.locator('#continue').click();
      await select('shape:2x4').click();await advance();
      for(const shape of ['none','none','4x5','1x1','4x4']){
        await select(compare).click();await advance();
        await select(`shape:${shape}`).click();await advance();
      }
      await p.locator('#success-dialog[open] #productshape-finish').click();
      if(await p.locator('details ol li').count()!==6)throw Error('product shape results missing');
      if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('product shape overflow');
      await p.locator('#productshape-restart').click();
      if(!await select(compare).isVisible()||await p.locator('details ol li').count())throw Error('product shape retry did not reset');
      await p.locator('#productshape-back').click();
      await p.reload();
      await p.locator('#continue').click();
      await openGroup();
      if(!(await productQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('lost product shape completion');
      results.push({width,ok:errors.length===0,errors});
    }catch(error){
      results.push({width,ok:false,stage,error:String(error),errors});
    }finally{
      await context.close();
    }
  }
  return {ok:results.every(result=>result.ok),results};
}

async page=>{
  const results=[];
  for(const width of [390,1280]){
    const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
    const p=await context.newPage(),errors=[];
    p.on('pageerror',error=>errors.push(String(error)));
    p.setDefaultTimeout(5000);
    let stage='fixture';
    try{
      await p.goto(new URL('./',page.url()).href);
      const save=await p.evaluate(async()=>{
        const world=await import('./src/world-progress.js');
        const story=await import('./src/story-climax.js');
        return {place:'valley',program:['forward','forward'],executed:true,storyClimaxComplete:true,
          storyClimaxHistory:story.climaxSteps.map(step=>step.answer),
          completed:[...new Set([...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
            'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing',
            'guide-needs','guide-signs','valley-rowbalance-one','valley-rowbalance-clash'])]};
      });
      await p.evaluate(value=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(value)),save);
      await p.reload();
      await p.locator('#continue').click();
      const openGroup=async()=>{
        await p.locator('#valley-open-quests').click();
        const group=p.getByRole('button',{name:/^二つの天秤の約束を調べる/});
        while(!await group.count())await p.getByRole('button',{name:'次の種類 →'}).click();
        await group.click();
      };
      const quest=p.getByRole('button',{name:/三つの値を行基本変形で調べる/});
      await openGroup();
      if(await quest.count())throw Error('three-variable quest unlocked early');
      stage='unlock';
      await p.getByRole('button',{name:/同じ約束を調べる/}).click();
      for(const action of ['op:half2','op:sub21','answer:many']){
        await p.locator(`[data-rowbalance-action="${action}"]`).click();
        if(await p.locator('#rowbalance-next').count())await p.keyboard.press('Enter');
      }
      await p.locator('#open-result').click();
      await p.locator('#rowbalance-finish').click();
      await p.locator('#rowbalance-back').click();
      await openGroup();
      await quest.click();
      stage='swap and resume';
      const choose=value=>p.locator(`[data-gaussian-action="${value}"]`);
      await p.getByRole('columnheader',{name:'右辺',exact:true}).waitFor();
      await choose('divide:0:0').click();
      if(!await p.locator('#gaussian-feedback').evaluate(el=>el===document.activeElement&&el.textContent.includes('0で割る'))){
        throw Error('missing focused wrong-operation feedback');
      }
      const advance=async()=>{if(await p.locator('#gaussian-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};
      await choose('swap:0:1').focus();
      await p.keyboard.press('Enter');
      await p.getByText(/式の順が入れ替わっても/).waitFor();
      await advance();
      await p.reload();
      await p.locator('#continue').click();
      await p.getByRole('columnheader',{name:'右辺',exact:true}).waitFor();
      if((await p.locator('tbody tr').first().locator('td').allTextContents()).join(',')!=='1,1,0,3'){
        throw Error('saved matrix did not retain row swap');
      }
      const shared=['subtract:2:0:1','subtract:0:1:1','subtract:2:1:1'];
      for(const action of ['subtract:2:0:1','divide:1:2','subtract:0:1:1','subtract:2:1:-1','divide:2:2',
        'subtract:0:2:-1','subtract:1:2:1','type:one','solution:1',...shared,'type:many','solution:2',
        ...shared,'type:none']){
        await choose(action).click();
        await advance();
      }
      stage='completion';
      await p.getByText(/どんな補正量でも0＝1/).waitFor();
      await p.locator('#open-result').click();
      await p.locator('#success-dialog[open] #gaussian-finish').click();
      if(await p.locator('details ol li').count()!==3)throw Error('incomplete solution review');
      if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
      await p.locator('#gaussian-back').click();
      await p.reload();
      await p.locator('#continue').click();
      await openGroup();
      if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('lost completion');
      results.push({width,ok:errors.length===0,errors});
    }catch(error){
      results.push({width,ok:false,stage,error:String(error),errors});
    }finally{
      await context.close();
    }
  }
  return {ok:results.every(result=>result.ok),results};
}

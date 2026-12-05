async page => {
  const results = [];
  const routes = [
    {region: 'garden', quest: 'garden-logic', advice: '赤と青の灯り', control: '#garden-gate-test'},
    {region: 'observatory', quest: 'observatory-classify', advice: '形が似た雲', preview: '.cloud-book'},
    {region: 'tailor', quest: 'tailor-design', advice: '布や留め具', preview: '.design-board'},
    {region: 'guide', quest: 'guide-signs', advice: '道しるべを作ろう', preview: '.sign-board'},
  ];
  for (const width of [390, 1280]) {
    const context = await page.context().browser().newContext({viewport: {width, height: width === 390 ? 844 : 800}});
    const p = await context.newPage();
    const errors = [];
    p.on('pageerror', error => errors.push(String(error)));
    let region = '';
    try {
      for (const route of routes) {
        region = route.region;
        await p.goto(new URL('./', page.url()).href);
        const quest = await p.evaluate(async ({region, quest}) => {
          const {storyRegions, worldRegionQuests} = await import('./src/world-progress.js');
          const {climaxSteps} = await import('./src/story-climax.js');
          const {fourQuests} = await import('./src/four-regions.js');
          localStorage.setItem('csquest-workshop-journey-story-v2', JSON.stringify({
            place: region, program: ['forward', 'forward'], executed: true,
            completed: [...new Set(storyRegions.flatMap(id => worldRegionQuests[id].slice(0, 2)))],
            storyClimaxHistory: climaxSteps.map(step => step.answer), storyClimaxComplete: true,
          }));
          return fourQuests[quest];
        }, route);
        await p.reload();
        await p.locator('#continue').click();
        for (let step = 0; step < 5; step++) {
          const next = p.locator('#story-conversation-next, #unlock-continue').first();
          if (!await next.isVisible()) break;
          await next.click();
        }
        const journal = p.locator('.travel-journal');
        if (!(await journal.locator('.travel-journal-advice').innerText()).includes(route.advice)) {
          throw Error('The journal did not describe the regional activity');
        }
        await journal.getByRole('button', {name: `「${quest.title}」を開く`, exact: true}).click();
        if (route.control) {
          await p.locator(route.control).click();
          if (!(await p.locator('#four-status').innerText()).includes('門は閉じたまま')) throw Error('Missing gate result');
        } else {
          for (const scene of quest.scenarios) {
            for (const index of scene.answer) {
              const option = p.locator(`[data-four-choice="${index}"], [data-group-choice="${index}"]`);
              if (await option.getAttribute('type') === 'radio') await option.check();
              else await option.click();
            }
            if (!(await p.locator(route.preview).innerText()).includes(scene.choices[scene.answer[0]])) throw Error('The result did not reflect the choices');
            await p.locator('#four-check').click();
            await p.locator('.task-controls #new-next').press('Enter');
          }
          await p.locator('#success-dialog[open]').waitFor();
          await p.locator('#review').click();
          await p.waitForFunction(()=>document.activeElement.id==='open-result');
          if (!await p.locator(`.task-visual ${route.preview}`).isVisible() ||
              !await p.locator('.task-controls #open-result').isVisible()) throw Error('The final observation or completion control moved');
          await p.locator('#open-result').click();
          await p.locator('#finish').click();
        }
        if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw Error('Horizontal overflow');
      }
      results.push({width, ok: errors.length === 0, errors});
    } catch (error) {
      results.push({width, ok: false, region, error: String(error), errors});
    } finally {
      await context.close();
    }
  }
  return {ok: results.every(result => result.ok), results};
}

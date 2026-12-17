import {test,expect} from '@playwright/test';

// Exercise a new art catalogue without a previous build's installed PWA cache.
test.use({serviceWorkers:'block'});

test('a developer PNG swap reaches the rendered player without editing the saved wardrobe',async({page},info)=>{
  await page.setViewportSize({width:1280,height:850});
  await page.goto('/');
  await page.getByTestId('phone-button').waitFor();
  const stage=page.locator('.sv-stage-pane canvas').first();
  const pixels=(color:number[])=>stage.evaluate((canvas,rgb)=>{
    const c=canvas as HTMLCanvasElement;
    const data=c.getContext('2d')!.getImageData(0,0,c.width,c.height).data;
    let count=0;
    for(let i=0;i<data.length;i+=4)if(data[i]===rgb[0]&&data[i+1]===rgb[1]&&data[i+2]===rgb[2])count++;
    return count;
  },color);
  await expect(stage).toBeVisible();
  await page.screenshot({path:info.outputPath('willowbrook.png')});
  const appearance=()=>page.evaluate(()=>localStorage.getItem('studyvillage-custom-assets-v1'));
  const before=await appearance();
  const replacement=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');
    canvas.width=32;canvas.height=96;
    const c=canvas.getContext('2d')!;
    c.fillStyle='#fd01cb';
    for(let i=0;i<3;i++)c.fillRect(6,i*32+2,20,7);
    return canvas.toDataURL().split(',')[1];
  });
  const initial=await pixels([253,1,203]);
  await page.route('**/sprites/hat-cap.png*',route=>route.fulfill({
    contentType:'image/png',body:Buffer.from(replacement,'base64'),
  }));
  await page.reload();
  await page.getByTestId('phone-button').waitFor();
  await expect.poll(()=>pixels([253,1,203])).toBeGreaterThan(initial);
  expect(await appearance()).toEqual(before);
});

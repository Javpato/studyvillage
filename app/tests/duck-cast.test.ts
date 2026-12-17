import { describe, expect, it } from 'vitest';
import { normalizeAppearance } from '../src/assets/appearance';
import { getAvatarCustomization, updateAvatarCustomization, validateAssetPack } from '../src/assets/custom-assets';
import { billColors, duckColors } from '../src/assets/pixel-cast/duck';
import { CAST_PRESETS, paintHuman } from '../src/assets/pixel-cast/humans';

describe('duck hats', () => {
  it('starts fresh with a cap and respects removal, saved sheets and legacy packs', () => {
    expect(getAvatarCustomization().headwear).toBe('cap');
    updateAvatarCustomization({headwear:'none'});
    expect(getAvatarCustomization().headwear).toBe('none');
    for (const headwear of ['none','cap','beret','explorer','beanie','crown']) {
      const avatar = normalizeAppearance({headwear, useCustomSheet:true, headwearColor:'#834125'});
      expect(validateAssetPack({schemaVersion:1, avatar}).avatar).toEqual(avatar);
    }
    expect(validateAssetPack({schemaVersion:1, avatar:{accessory:'glasses'}}).avatar)
      .toMatchObject({headwear:'none', eyewear:'square'});
  });

  it.each(Object.keys(CAST_PRESETS))('%s keeps its duck in frame through every step', name => {
    const look = normalizeAppearance(CAST_PRESETS[name]);
    const hat = look.headwear;
    if (hat !== 'cap' && hat !== 'beret') throw new Error('Missing duck hat');
    const pixels = new Map<number,string>();
    let left = false;
    const ctx = {
      fillStyle: '', save() {}, restore() {}, translate() {}, scale() { left = true; },
      fillRect(x:number,y:number) {
        if (x<0 || x>=32 || y<0 || y>=32) throw new Error('Outside frame');
        pixels.set(y*32+(left ? 31-x : x), this.fillStyle);
      },
    };
    for (const direction of ['down','left','right','up'] as const) {
      for (let step=0; step<3; step++) {
        left = false;
        pixels.clear();
        paintHuman(ctx as unknown as CanvasRenderingContext2D, look, direction, step);
        const colors = new Set(pixels.values());
        expect(colors.has(duckColors[hat].Y)).toBe(true);
        expect(colors.has(look.headwearColor)).toBe(true);
        expect(colors.has(billColors.B)).toBe(direction !== 'up');
        const x = {down:15,left:7,right:24,up:0}[direction];
        if (x) expect(pixels.get((step ? 6 : 7)*32+x)).toBe(billColors.B);
      }
    }
    pixels.clear();
    paintHuman(ctx as unknown as CanvasRenderingContext2D, {...look, headwear:'none'}, 'down');
    expect([...pixels.values()]).not.toContain(billColors.B);
  });
});

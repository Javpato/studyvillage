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

  it.each(['cap','beret','explorer','beanie','crown'])('keeps %s dyes independent', headwear => {
    const look = normalizeAppearance({headwear, headwearColor:'#123456', hairColor:'#234567',
      outfitColor:'#345678', pantsColor:'#456789', skinTone:'#56789a'});
    const colors = new Map<number,string>();
    const ctx = {
      fillStyle:'', save(){}, restore(){},
      fillRect(x:number,y:number){colors.set(y*32+x,this.fillStyle);},
    };
    paintHuman(ctx as unknown as CanvasRenderingContext2D,look,'down');
    expect([...colors.values()]).toEqual(expect.arrayContaining([
      look.headwearColor,look.hairColor,look.outfitColor,look.pantsColor,look.skinTone,
    ]));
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
        // Feet stay at y=26 and the two steps alternate the supporting foot.
        const sole = [...pixels.keys()].filter(k => Math.floor(k / 32) === 26);
        expect(sole.some(k => (left ? 31 - k % 32 : k % 32) < 16)).toBe(step !== 2);
        expect(sole.some(k => (left ? 31 - k % 32 : k % 32) >= 16)).toBe(step !== 1);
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

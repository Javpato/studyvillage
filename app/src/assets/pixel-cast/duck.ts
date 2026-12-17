export const starterHeadwear = 'cap';

// A/a are the two editable band dyes. Bill and feathers keep their own ramps.
export const duckColors = {
  cap:   { C:'#fff6b8', Y:'#ffdf60', G:'#f6b640', D:'#ce7938' },
  beret: { C:'#fffdf0', Y:'#fff0cd', G:'#edcfaa', D:'#c28c76' },
};
export const billColors = { B:'#ff9934', b:'#dc582b', R:'#f68865', k:'#863f37', F:'#ffca63', U:'#fffbcc' };

export const duck = {
  down: [
    '......oooooooo......',
    '....ooCCYYYYYYoo....',
    '..ooCUCCYYYYYYYGoo..',
    '..oCCYYYYYYYYYYGGo..',
    '.oCYYUoYYYYYYUoYGGo.',
    '.oYYYooYkkkkYooYGGo.',
    '.oYRRYkFBBBBFkYRRGo.',
    '.oGGGkBBBBBBBBkGGDo.',
    '.oAAaakbbbbbbkaaAAo.',
    '..oooooooooooooooo..',
  ],
  right: [
    '......oooooooo.........',
    '....ooCCYYYYYYoo.......',
    '..ooCUCCYYYYYYYGo......',
    '..oCCYYYYYYYYYYGGo.....',
    '.oCYYCCYYYYYYUoYYGo....',
    '.oYYCYGYYYYYYooYGkkkk..',
    '.oYGYYGDYYYRRYYGkFBBBk.',
    '.oGGDDDGGYYYYYGkBBBBBBk',
    '.oAAAAAAaaaaaaaakbbbbk.',
    '..oooooooooooooookkkk..',
  ],
  up: [
    '......oooooooo......',
    '....ooCCYYYYYYoo....',
    '..ooCUCCYYYYYYYGoo..',
    '..oCCYYYYYYYYYYGGo..',
    '.oCYCCYYYYYYYCYYGGo.',
    '.oYCYYGYYYYYGYYYGGo.',
    '.oYGYYGDYYYGYYYGDDo.',
    '.oGGDDGGGGGGDDGGDDo.',
    '.oAAAAaaCUUCaaaaaao.',
    '..oooooooooooooooo..',
  ],
} as const;

export const bow = ['ooo..ooo','oAAooAAo','oAaCUaAo','oaaDDaao','ooo..ooo'];
export const tuft = ['.ooo.oo','oCUCoYGo','.oCYYGo','..CYYY.'];

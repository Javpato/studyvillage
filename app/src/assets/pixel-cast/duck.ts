export const starterHeadwear = 'cap';

/** Duckling caps on the 32px human grid. A/a are the wardrobe fabric dyes.
 * The profile extends past the temple so the bill clears the hairline. */
export const duckColors = {
  cap:   { C:'#fff6b8', Y:'#ffdf60', G:'#f6b640', D:'#ce7938' },
  beret: { C:'#fffdf0', Y:'#fff0cd', G:'#edcfaa', D:'#c28c76' },
};
export const billColors = { B:'#ff9934', b:'#dc582b', R:'#f68865', k:'#863f37' };

export const duck = {
  down: [
    '.......oooooo.......',
    '....oooCYYYYYooo....',
    '...oCCCYYYYYYYYGo...',
    '..oCCYYYYYYYYYYYGo..',
    '..oYYooYYYYYYooYGo..',
    '.oCYYooYkkkkYooYGGo.',
    '.oYRRYYkBBBBkYYRRGo.',
    '.oAAAAAkbbbbkAAAaao.',
    '..oooooooooooooooo..',
  ],
  right: [
    '.......oooooo..........',
    '....oooCYYYYYooo.......',
    '...oCCCYYYYYYYYGo......',
    '..oCCYYYYYYYYYYYGo.....',
    '..oYYYYYYYYYYooYGo.....',
    '.oCYYYYYYYYYYooYGkkkk..',
    '.oYGGDGYYYYRRYYYkBBBBk.',
    '.oAAAAAAAAAAAAaakbbbk..',
    '..oooooooooooooookkkk..',
  ],
  up: [
    '.......oooooo.......',
    '....oooCYYYYYooo....',
    '...oCCCYYYYYYYYGo...',
    '..oCCYYYYYYYYYYYGo..',
    '..oYYYYYYYYYYYYYGo..',
    '.oCYYYYYYYYYYYYYGGo.',
    '.oYYGGYYYYYYYYGGGGo.',
    '.oAAAAAAACCAAAAAaao.',
    '..oooooooooooooooo..',
  ],
} as const;

// A folded bow on the cream beret, a pair of crown feathers on the yellow cap.
export const bow = ['oo..oo','oAooAo','oAaAao','oo..oo'];
export const tuft = ['oo.oo.', 'oCoYYo', 'CYYGYY'];

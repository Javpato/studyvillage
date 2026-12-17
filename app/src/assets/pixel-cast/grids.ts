/** One letter per logical pixel. Dots reveal lower layers. Light falls from upper left.
 * Head starts at (7,2), shoulders at (9,15), soles at y=26. */
const crown = [
 '......oooooo......',
 '....ooHHHHHHoo....',
 '..ooHHIIHHHHHhoo..',
 '..oHIIHHHIIHHHho..',
 '.oHIHHHHHHHHHHhho.',
 '.oHHHHHHhHHHHHHho.',
];
export const heads = {
 down: [...crown,
 'oHHHIHHhhHHHhHHhho',
 'oHhHHHhsHHHhsHHhho',
 '.ohHHhsShhSSShHho.',
 '.ohHhWoSSSSWoShho.',
 '.osHSooSSSSooShso.',
 '.osSSoeSSSSoeSsso.',
 '..osrrSSSSSSrrso..',
 '...osSSSddSSSso...',
 '....oosSSSSsoo....',
 '......oooooo......'],
 up: [...crown,
 'oHHHIIHHHHHIHHHhho',
 'oHIHHHHHHHHHHHHhho',
 '.oHHHHHHHHHHHHhho.',
 '.oHHHhHHHHHHhHhho.',
 '.osHHhHHHhHHhHhso.',
 '.oshHhhHHhHHhhhso.',
 '..ohhhhhHhhHhhho..',
 '...ohhhhohhhoho...',
 '....ooohsshooo....',
 '......oooooo......'],
 right: [...crown,
 'oHHHIHHHHHHhHHHhho',
 'oHIHHHHHHHhhHHhho.',
 '.oHHHHHHHhsshhso..',
 '.oHHHhHHhSSSWoSo..',
 '.ohHhsHhSSSSooSso.',
 '.ohhsSshSSSSoeSSo.',
 '..ohhssSSSrrSSso..',
 '...ohhhssSSSSdo...',
 '....oohhssssoo....',
 '......oooooo......']
};
const boots = ['..oPPpoopPPo..','..owwdo.odwo..','..oooo..oooo..'];
export const bodies={
 down:[
 '....osssso....',
 '..ooTSSSSToo..',
 '.oLLTWWWWTTto.',
 'oLLTtTWWTtTTto',
 'oTTtTTTTTTtTto',
 'oWWtTTTTTTtWwo',
 'oSstTTTLTTtsso',
 '.oottttttttoo.',
 '..opPPddPPpo..',...boots],
 up:[
 '....osssso....',
 '..ooTTTTTToo..',
 '.oLLLttttTTto.',
 'oLLtTTTTTTtTto',
 'oTTtTLTTTTtTto',
 'oWWtTTTTTTtWwo',
 'oSstTTTTTTtsso',
 '.oottttttttoo.',
 '..opPPppPPpo..',...boots],
 right:[
 '....ossso.....',
 '...oTTTTToo...',
 '..oLLTTTTWWo..',
 '..oLTLLtTTWto.',
 '..oTtTTTtTTto.',
 '..ottWWwtTTto.',
 '..ottSSstTTo..',
 '...otosottoo..',
 '...opPPPppo...',
 '...oPPppPPo...',
 '...odwo.odwo..',
 '...oooo.oooo..']
};
export const hairParts:Record<string,string[]>={
 long:['oHHh..........HHho','oIHh..........HHho','oHHh..........Hhho','oHhh..........Hhho','oHHh..........Hhho','oHHh..........hhho','ohHHh........hHhho','ohHhho......ohHhho','.ohho........ohho.','..oo..........oo..'],
 cascade:['oHHHHHHHHHHHHhho','oHIHHHHHIIHHHhho','oHHHHhHHHHHhHhho','ohHHHhHHhHHhHhho','ohHhhhhHhHhhhhho','.ohhhohhhhhhoho.','..ooo.oooooo.o..'],
 lock:['oHHHHHho','oHIHHHho','oHHHhHho','ohHHhho.','ohhhho..','.ohoo...','..o.....'],
 ponytail:['..oooo..','.oHIIHo.','oHIHHHho','oHHHhHho','.ohHHhho','..oHHhho','..oHIHho','..oHHhho','.oHHhho.','ohhhho..','.oooo...'],
 bun:['..oooo..','.oHIIHo.','oHIHHHho','oHHHhHho','ohHHhhho','.ohhhho.','..owwo..'],
 curly:['..ooo..oooo..ooo..','.oHIHooHIIHooHIHo.','oHHHHHHHHHHHHHHHho','ohHhHHhHHHhHHhHHho','.ohhHHHHHHHHHHhho.'],
 curl:['.oo.','oIHo','oHho','.oHo','oHho','.oo.'],
 spiky:['.....o....oo......','..o.ohho.oHho..o..','.ohooHHhoHIHhooho.','oHIHHHHHHHHHHHHHho','.oHHHHHHHHHHHHhho.'],
 tips:['o...','oHoo','.oHh','ohhh','.oo.']
};
export const hats:Record<string,string[]>={
 beanie:['.......ooo........','......oWwwo.......','.....ooowooo......','...ooAAaaAAAoo....','..oAVAVAVAaAAao...','.oAVAVAVAAaAaAao..','.oaAaAaAaAaAaAao..','oVVAAAAAAAAAAAAaao','oAAAAAAaaaaWwwaaao','.oooooooooooooooo.'],
 explorer:['.....oooooooo.....','....oVVVAAAaao....','...oVAAaaaAAaao...','...oVAAAAAAAaao...','..oddddddWwddddo..','.ooAAAAAAddAAAaoo.','oVVVAAAAAAAAAaaaao','.oaaaaaaaaaaaaaao.','..oooooooooooooo..'],
 crown:['........oo........','..o....oWwo....o..','..oVo.oAVVao.oVo..','..oAVoAVAAAaoVAo..','..oaAAAAddAAAaao..','..oVVVAdWrdAVAAo..','..oAAAAAddAaaaao..','...oooooooooooo...']
};
export const clothes:Record<string,string[]>={
 hoodie:['..tt......tt..','..TLtWWWWtTT..','...tLTttTTt...','....wTLLTw....','....WTTTTW....','....tLLLLt....','...tTTTTTTt...'],
 suit:['..LL......TT..','..tLtWWWWtTt..','...tTTrrTTt...','....tWddWt....','....TtddtT....','....TTwwTT....','....ttddtt....'],
 overalls:['...pP....Pp...','...pP....Pp...','...pWPPPPwp...','...pPpwwpPp...','...pPpPPpPp...','...pPPppPPp...','...pPPPPPPp...'],
 sporty:['.WW........Ww.','WW..LLLLLL..Ww','....WWWWWW....','.....TTwwT....','......TwTT....','...WWWWWWww...'],
 dress:['....WW..WW....','.....WwwW.....','......ww......','...tttwwttt...','...LTTttTTt...','..oLTLTTtTto..','.oLLTLTTtTTto.','.oWWWWWWWWwwo.','..oooooooooo..']
};
export const jackets:Record<string,string[]>={
 cardigan:['..jj......jj..','.jJJj....jJJj.','jKKJJj..jJJJjj','jJJjJj..jJjJjj','jwwjJw..jJjwwj','...jJj..jJj...','...jjw..jjj...'],
 blazer:['..jj......jj..','.jJKj....jKJj.','jKKJWj..jWJJjj','jJJjJWjjWJjJjj','jjjjJJwwJJjjjj','...jKJjjJKj...','...jJJwwJJj...','...jjj..jjj...'],
 coat:['..jj......jj..','.jKKj....jJJj.','jKKJWj..jWJJjj','jJJjJW..WJjJjj','jwwjJJ..JJjwwj','...jJd..dJj...','...jJJ..JJj...','..jKJd..dJJj..','..jJJJ..JJjj..','..jjjj..jjjj..']
};
export const glasses:Record<string,string[]>={
 round:['.mmm....mmm.','d...d..d...d','d...dddd...d','d...d..d...d','.mmm....mmm.'],
 square:['dmmmd..dmmmd','d...d..d...d','d...dddd...d','d...d..d...d','dmmmd..dmmmd'],
 sunglasses:['oooooo.ooooo','oWoooooooooo','oeeoooooeeoo','.oooo..oooo.']
};

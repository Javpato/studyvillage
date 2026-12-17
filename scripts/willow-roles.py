"""Willowbrook role portraits. Offline only. Run with Pillow and optional --check."""
from argparse import ArgumentParser
from pathlib import Path
from PIL import Image, ImageColor

ROOT = Path(__file__).resolve().parents[1] / 'app/public/sprites'
LARGE = 'bot cupid dead girl guard hunter seer unknown villager werewolf witch'.split()
colors = {}


def ramp(keys, values):
    for key, value in zip(keys, values.split(), strict=True):
        colors[key] = ImageColor.getrgb('#' + value) + (255,)


ramp('odbtwlc', '392e41 623f42 955841 bb7850 df9e64 f6cb8c fff1c7')
ramp('qsgmhiy', '204448 296256 38805a 5da35e 8ac85d b7dc68 e3ef88')
ramp('apfuz', '396574 529997 83d2ca fffbcc ff8993')
ramp('rReGY', '903e4c ce704e ff9960 ffd568 ffeaa0')
ramp('vVLnNS', '573e69 856096 c697cf 424860 74839a b3c9ce')


def layer(x, y, rows, keys='', shades=''):
    return x, y, rows.strip().translate(str.maketrans(keys, shades)).split()


def mirror(part):
    x, y, rows = part
    width = max(map(len, rows))
    return 24-x-width, y, [row.ljust(width, ".")[::-1] for row in rows]


roles = {}


def role(name, *parts):
    roles[name] = parts


def bust(coat='sgmh', hair='dbtw', skin='twlc'):
    return layer(2, 4, """
.......oooooo
.....ooTTTTTToo
....oTTWWWTTBBBo
...oTWWTTTTTBBBBo
...oWTTBBTBBBDDBo
..oTTBBAABBDDAABDo
..oTBDCCAAAAACCADo
..oBDACCCCCCCCCABo
..oDACCoCCCCoCCADo
..oBACCoCCCCoCCABo
..oDAzzCCCACCCzzDo
...oDACCCCCCCCADo
....oDAACCCCAADo
.....o1dAAAAdo1o
...oo132dUUd2311oo
..o343322dd2233211o
.o3432222GY22223211o
.o3313222Gb22221321o
.o21132221G22221211o
..oooooooooooooooo
""", '1234DBTWZACU', coat+hair+skin)


def hood(shades):
    return layer(1, 2, """
.........ooooo
.......oo44433oo
.....oo443333332o
....o443333322222o
...o43333222222221o
..o4333221111111221o
..o43211oooooooo112o
.o4321oo........oo11o
.o431o............o1o
.o321o............o2o
.o321o............o2o
.o321o............o2o
.o321o............o1o
.o3211o..........o21o
o432221o........o2211o
o3211321o......o21121o
.o21112321o..o221111o
..ooo11123dGYd111ooo
.....ooo11dbbd1oo
""", '1234', shades)


def wolf(fur='nNSu', ear='rR', eyes='Ge'):
    half = layer(0, 2, """
.oo
.o4oo
.o43Fo
.o3EEFo...oo
.o3EeeFooo43
.o3EeeF33332
.o2EeF333223
..o2F3322233
..o233222223
.o332FFFF222
o3322FoGHFF2
.o32FFooFoo2
.o2F433FF333
o3F443333444
oF4o43344ooo
.oo.o3444Foo
.....o34F444
....o23Fo4oF
...o2333FoFF
..o2322233F3
..o2FFF22222
...ooooooooo
""", 'F234EeGH', fur+ear+eyes)
    return half, mirror(half)


role('werewolf', *wolf(), layer(4, 19, """
oo..oc.oo.co..oo
oRro.o....o.orRo
oReRrooooorrRRro
.orRReRReRRrroo
..ooorrGGroo
"""))


role('bigwolf', *wolf('onNa', 'rR', 'Rz'), layer(5, 0, """
......oo
.o...oYGo...o
oGo.oYccGo.oGo
oYGoGGrrGGoGGo
.oGGYRezRYGGo
.oGbGGrrGGbGo
..odbbbbbbdo
"""), layer(2, 18, """
oGoo............ooGo
oGbbooo......ooobbGo
.obGGbboooooobbGGbo
..oobGGGYGGGGGbboo
.....oooGRRGooo
........oGGo
"""))
role('whitewolf', *wolf('NSuc', 'pf', 'af'), layer(8, 6, """
...uf
..uffp
ufpccpfu
..pffp
...fp
"""), layer(8, 18, """
...oo
..oufo
.ouffpo
.oppapo
..oapo
...oo
"""))
role('infectwolf', *wolf('qsgm', 'vV', 'iy'), layer(8, 1, """
.......oo
..oo..oiyo
.oiyo.oho
..ogoogoo
ooomhggmio
ohiymgsso
.ogmgso
..oso
"""), layer(16, 13, """
.oggo
ogiygo
oghhso
.osso
...go
..oio
..ogo
"""))
role('dogwolf', *wolf('dbwl', 'tR', 'ou'), layer(0, 3, """
..oooo
.oTTBBo
oTWTBBBo
oTBBDBBo
oTBDoBBBo
oBDo.oBBo
oBDo..oo
oBDo
.oo
""", 'TBDW', 'tbdw'), layer(4, 18, """
orrroooooooorrro
oReeRRRRRRRRRRro
.oooorrGGrrrooo
......oYGo
......oGbo
.......oo
"""))
role('fox', *wolf('bRel', 'dc', 'qo'), layer(5, 12, """
ddoo......oodd
.cooo....oooc
.cccoo..ooccc
..cccc..cccc
"""), layer(3, 19, """
.oohio......oigoo
ogmighoo..ohihgso
.osgmmggggmmgsso
...oossGYGssso
......ooboo
"""))


def round_face(shades):
    half = layer(1, 2, """
..oooo
.o4333oo
o43FF233ooo
o32FeF23333
o32FeF22332
.o322233222
..o23332222
..o3322F222
.o33222o222
.o3222ouo23
.o3222ooo34
o3222222344
o32222344oo
o22223444Fo
.o2223444FF
..o22344o44
...oF2344oo
..o23222233
.o233322222
.o22FF22222
..ooooooooo
""", 'F234', shades)
    return half, mirror(half)


role('bear', *round_face('dbtw'), layer(7, 17, """
....oo
...oGGo
.o.oYGo.o
oGboGGobGo
obGGbbGGbo
.ooobbooo
"""))
horn = layer(0, 1, """
...ooooo
.oodwwbbo
odwwbbttbo
owbbtlwtbo
obtwboobbo
obwbo..oo
obbo
.oo
""")
role('scapegoat', *round_face('NScu'), horn, mirror(horn), layer(7, 15, """
..occccco
..oScuccNo
...oSccNo
...oSccNo
....oSNo
....oSNo
.....oo
"""))
role('girl', bust('drRz'), hood('drRe'), layer(15, 5, """
..rr..sgg
.rzzrsghs
rzGGrgss
.rzRr
..rr
"""))
role('thief', bust('qnNa'), hood('qnap'), layer(4, 11, """
oooooooooooooooo
onnoooonnoooonno
ooouooonnoouoooo
.ooooonoonooooo
..nonoooooooon
...onnoooonno
....oonnnnoo
......oooo
"""))
role('cultist', bust('ovVL', 'onnn', 'ooon'), hood('ovVL'), layer(7, 11, """
.oGGooooGGo
..YY....YY
.oooooooooo
"""), layer(8, 3, """
...GG
..GrrG
.GruurG
..GrrG
...GG
"""))
role('villager', bust('sgmi'), layer(0, 1, """
.........oooooo
.......ooyYGYGGo
......oYcYGGwGGwo
.....oYcGGGwGGGwbo
.....oGGwGGGGwGwbo
.....orrRRRRRRRrro
..ooobbbbbbbbbbbbbooo
.oYYGGGYGGYGGGGwGGGwwo
oGGwwGGwwGGwwwGGwwwwbbo
.obbbbbbbbbbbbbbbbbbbo
..ooooooooooooooooooo
"""), layer(16, 3, """
....ooo
...ohio
..ohmo
oosgo
ohmgo
.osso
"""))
role('witch', bust('vVLc','qsgm'), layer(0, -2, """
............oooooo
..........ooLLVVVvoo
.........oLVVVvvvvvvo
........oLVVvvoooovvo
.......oLVVVvvvo..oo
......oLVVvvvvvvo
.....oLVVvvvvvvvo
.....obbbGGGGbbbo
....oRReeGooGRRrro
..ooovvvvGGGGvvvvoooo
ooLLVVVVVVVVVVvvvvvvvoo
ovvvvvvvvvvvvvvvvvvvvvo
.ooooooooooooooooooooo
"""))
role('elder', bust('sgmh','NSuc'), layer(3, 11, """
oS.cuu....uuc..So
oS.............So
oSN............NSo
oScc..cuuuuc..cNSo
.oScucuSNNScuccNo
.oSccSNNooNNSccNo
..oScuuucccuucNo
...oScuccccScNo
....oSccucScNo
.....oNSccSNo
.......oSNo
........oo
"""))
role('maid', bust('nNSc','dbbt'), layer(3, 2, """
......oooooo
...ooouucccuooo
..ouuucSccScccuo
.oucScSccccScScuo
ouccSccuuuuccSccco
occccuuSSSSuuccccS
oScuSNnoooonNSucSo
.ocNo........oNco
..oo..........oo
"""), layer(5, 17, """
occo......occo
oScoo....oocSo
.oScuooooucSo
.oScccuccccSo
.oSccSccSccSo
.oNSSSSSSSSNo
"""))


wing = layer(0, 7, """
oo
ouoo
ocuuoo
oScccuo
.oScScco
ouoSccSo
occoScSo
oSccoSSo
.oSSccSo
..oSSSSo
...oooo
""")
role('angel', wing, mirror(wing), bust('pScu','bwGY'), layer(3, 0, """
....bbbbbbbbbb
..bbYuuYYGGGGGbb
.bYGbbbbbbbbbbGGb
.bGb..........bGb
..bGGGGGGGGGGGGb
...bbbbbbbbbbbb
"""))
role('cupid', wing, mirror(wing), layer(2, 4, """
...oooooo..oooooo
..orzzzzroorzzzzro
.orzuuzzRrrRzzzRRro
orzuzzRRRrrRzzRRRRro
ozuzzRRRRRRRRRRRRRro
ozzzRRRRRRRRRRRRRrro
oRzRRRRRRRRRRRRRRrdo
oRRRRRRRRRRRRRRRrrdo
.orRRRRRRRRRRRRrrdo
..orRRRRRRRRRRrrdo
...orRRRRRRRRrrdo
....orRRRRRRrrdo
.....orRRRRrrdo
......orRRrrdo
.......orrrdo
........oddo
.........oo
"""), layer(16, 1, """
....oooo
..ooyGGo
ooYGGGbo
.obGGGbo
..oGbobo
.owbo.o
owbo
obo
"""))
role('arsonist', layer(2, 0, """
........oo
........oro
.......oreRo
.......orGeRo
......oreGGeRo
.....oreGGGeRo..o
..o.oreGGGGeRrooRo
.ororeGGGeeRrreero
.oRreGGGeRRReeGeRo
.oreeGGeRRGeeGGeRro
oreGGGeReGYeeGGeRro
oreGeRReGYYGeeeRRro
orRReeeGYYYGeeRReRo
orReeeGYucYYGeeGeRo
oreGeGYYuccYYGeGeRo
oreGGYYcuuccYGeeRro
orRGYYcuuuucYGeRrro
.orRGYcuuuucYeRrro
..orReYcuucYeRrro
...orrReYYeRrroo
.....oorrroo
"""))
role('crow', layer(1, 2, """
.......ooooooo
.....oonNNNSNno
....oNNNNnnnnnno
...oNNnnnnnnoonoo
..onNnnnnnnoGYobboo
..onnnnnnnnooobGGwbo
..oonnnnnnnnoobbbbbbo
.oNNooonnnnnoooooooo
onnoNNNoooonno
ooNSNNnnonnnno
oNNNnnnnoonnno
oNnnnnnoonnnno
onnonnnoonnno
onoonnoonnno
ooonnooooon
..onooobobo
.ooo..obobo
oo..oowwowooo
..ootwtttttttboo
.obttbbbbbbbbbbbo
..ooo........ooo
"""))
role('bot', layer(1, 0, """
.........oooo
........oYGwbo
........oGGwbo
.........obbo
.........oSno
...ooooooonnooooooo
..ouucccccccccccSSNo
..ocSSSSSSSSSSSSSNno
ooocSooooooooooooNnooo
opocNoqqqqqqqqqqoNnoao
ofocNoqufqqqqufqoNnopo
opocNoqffqqqqffqoNnoao
oaocNoqqqqffqqqqoNnoqo
ooocSooooooooooooNnooo
..oScSSSSSSSSSSSSNno
..oNNSNNNNNNNNNNNnno
...oooooonnnnoooooo
..oSNoocSSSSSSoonno
..oNnoSNoGGGGononno
..onnoSNoRRbbononno
...ooonnnnnnnnnooo
.....oSno..oSno
....oNNno..oNNno
....ooooo..ooooo
"""))
role('unknown', layer(3, 0, """
..oooooooooooooo
.oYGGGGGGGGGGGGwo
oYGbbbbbbbbbbbbwbo
oGbnSSSNNNNNNNnobo
oGbSNnnnnnnnnnnobo
oGbNnnooooooonnobo
oGbnnoYuuYYYwonobo
oGbnoYGGwwwGGboobo
oGbnoGGboooYGboobo
oGbnnooonoYGGboobo
oGbnnnnnoYGGbonobo
oGbnnnnoYGGbonnobo
oGbnnnnoGGbonnnobo
oGbnnnnobbonnnnobo
oGbnnnnnoonnnnnobo
oGbnnnnoYYbonnnobo
oGbnnnnoGGbonnnobo
oGbnnnnnooonnnnobo
oGbnnnnnnnnnnnnobo
owbooooooooooooobo
obwwwwwwwwwwwwwbdo
.oddddddddddddddo
..oooooooooooooo
"""))
role('dead', layer(2, 1, """
......oooooooo
....oouuccccSSoo
...ouucccccccSSNo
..ouccccccccccSSNo
.oucccccccccccSSNno
.oucccccccccccSSNno
.occcSScccccSSSSNno
.oScSooooccSooooNno
.oScnooooccooooonno
.oScnooooccooooonno
.oScSooonccSooonNno
.oNccSSScoonSSSSNno
..oNccccooooSSSNno
...oonScSccScSNoo
.....occnccnccno
.....oSSnSSnSSno
......ooooooooo
.oggo..........ogrro
ogmhgooo....oogrzzro
.ogmmhigooooghgrGzo
...osggmhihmgsooro
......osssso
"""))


def orb(shades):
    return layer(2, 1, """
........oooo
.....ooo4444ooo
....o44uu444333o
...o4uu443333332o
..o4u443333332222o
..o4u433333322222o
.o4u43333333224221o
.o4433333322244421o
.o43333uu332224221o
.o3333uffu33222211o
.o333ufppfu3222111o
.o3322uffu22221121o
..o3222uu22211221o
..o22222221112211o
...o211111112211o
....o2222222111o
...oGooooooooooGo
..obwGGGGGGGGGGwbo
...odbbbbbbbbbbdo
..obttbboGGobbttbo
.obwbbddoYYoddbbwbo
.oooooooooooooooooo
""", '1234', shades)


role('seer', orb('vVLc'), layer(6, 8, """
....oooo
..oouffuoo
.ouufoofuuo
ouufouoofuuo
.ouufoofuuo
..oouffuoo
....oooo
"""))
role('gypsy', orb('qapf'), layer(8, 6, """
...GGG
..GY
.GY...u
.GY..uYu
.GY...u
..GY...G
...GGGG
"""))


def twin(coat, hair):
    return layer(0, 5, """
....oooo
..ooTTBBo
.oTWWTTBBo
oTWTBBTBBBo
oTBBllBBdBo
oBllllllBdo
oBlolllolBo
oBlolllolBo
oBzzlllzzBo
odBwlllwBdo
.odBwwwBdo
..o12c21o
.o323G222o
o3212b2121o
o2212G2121o
o111222111o
.ooooooooo
""", '123BTW', coat+hair)


role('brother', twin('sgm','dbt'), mirror(twin('qam','btw')),
     layer(0, 3, """
...oooooo......oooooo
..ohimmggo....offpppao
.ohmmgggggo..ofppppaaao
oggggggggggooppppppppaao
ossssoooooooooooooaaaaqo
"""))
role('sister', twin('rRz','bwG'), mirror(twin('vVL','dbt')),
     layer(0, 12, 'ob.........o ob.........o odb.......bo odbo.....obo .odo.....do .oGo.....Go ..o......o'),
     layer(12, 12, 'od.........o od.........o odd.......do oddo.....odo .odo.....do .oGo.....Go ..o......o'),
     layer(0, 5, 'rr.rr rzzzr .rGr'), layer(19, 5, 'vv.vv vLLLv .vGv'))
role('innocent', bust('pScu','bwGY'), layer(2, 1, """
.......oo
......oigo
......ohio.ooo
.......ogoohio
..gg...ogihgo
.giigooogggo
.ogmhmmgso
..oossso
"""))
role('wildchild', bust('sgmi','dbtw','btwl'), layer(2, 1, """
oo...............oo
oWoo...........ooWo
oWewoooooo.ooooweWo
oWeeWWWWWWWWWWWeeWo
oWWWWGGWWWWGGWWWWWo
.oWWoouWWWWuooWWWo
oWWcoooWccWooocWWWo
oWcccccoooocccccWWo
.oocccccoocccccoo
...ocoooooooooco
""", 'W','R'))
role('idiot', bust('rReG'), layer(0, 0, """
..........ooo
.........ozzro
.....oooooGGo.oooo
...ooRzzRRoovoVLLVoo
..oRRReRRRRvVLVVVVvvo
.oRrRReRRRVVLVVVvvovo
.oRroReRRRVLVVVvvo.obo
.obooRRRrrVVVvvvvooYGo
oYGoobGGGGGGGGGGbo.oo
.oo.obGbGGbGGbGGbo
.....oooooooooooo
"""))
role('piper', bust('sgmh','dbtw','btwl'), layer(1, 2, """
............oooooo
........ooooihhmgo
......oohihhmgggo
.....ohihhmmgggo
....ohhmmgggggo
..oobGGGGGGGGbboo
.ogmmmmmgggggggsso
..ooooooooooooooo
"""), layer(6, 14, """
....ooooooooooooo
...oYYGGbGbGGbGGbo
..obbbobbbobbobbo
...ooo....owlwo
...........obo
"""))
role('hunter', bust('qsgm'), layer(1, 1, """
...............ooo
......ooooooo.ouco
.....otwwtttboucSo
....otwwtttboucSo
....owttttbocSobo
....obbbbbbGbodbo
....odddGGGdddddo
.ooobbbbdddbbbbbbooo
owwwtttttttttttttttbo
.obbbbbbbbbbbbbbbbbo
"""), layer(0, 9, """
.ooo
oSNno
oSNno
oSNno
oSNno
oSNno
oGGbo
otwbo
otwbo
otbdo
otbdo
otbdo
obddo
.ooo
"""))
role('guard', layer(1, 1, """
.........oooo
......oooYGGwooo
..ooooYGGbabbGGwoooo
.oYYGGbaappppaabbGGwo
oYGbappppffffpppaabwbo
oGbaappffpuupfpppaabbo
oGbappppquccuqpppaabbo
oGbpqqqquccccuqqqqabbo
oGbapuucccccccccuupabbo
oGbappqScuccucSqqaabbo
oGbappqScuccucSqqaabbo
oGbaapqScuccucSqaaabbo
.owbaaqScuccucSqaabbo
.owbaqqSSuccuSSqqabbo
..owbaqqSSuuSSqqabbo
..owbaaqqqSSqqqaabbo
...owbbaaaqqaaaabbo
....owbbbaaaabbbbo
.....oowbbbbbbboo
.......oowbbboo
.........oddo
..........oo
"""))
role('knight', layer(3, 0, """
....ooooooo
..ooezzRRRroo
.oeRRrrroRRRro
oRrroo..orRRro
oro....oGGGGbo
.o...ooouccSSooo
....ouccSSSSNNNno
...oucSSSSSNNNNnno
..oucSSSSSNNNNNnno
..oSSSSSSNNNNNNnno
..oooooooooooooooo
..oGGGGwwwwwwbbbbo
..oNoooouooooooono
..oSSoSoSoSoSoSNno
..oSSoSoSoSoSoSNno
..oSSoSoSoSoSoSNno
...oNoNoNoNoNoNno
....oNNNNNNNNnno
..ooonooooooonnoo
.oSSNnoRReRRonNSNo
oSSNnnoorRRooonNno
onnnnoNNorroNNonno
.oooooooooooooooo
"""))
role('judge', layer(1, 1, """
.....oooo
....owwtbo
...owYGwtbo
..owYGGbttbo
.owYGbbtttbbo
.obbbttttbbGbo
..obttttbbGGGo
...obttbbGGGbo
....obbbGGGbo
.....oGbGGbo
....owboobo
...owbdo.o
..owbdo
.owbdo
owbdo
obdo.....ooooooooooo
.oo.....otwwwwwwwwtbo
.......otbbbbbbbbbbbdo
......odddddddddddddddo
.......ooooooooooooooo
"""))
role('actor', layer(1, 1, """
oooooooooooooo
oLLLLLLLLLLVVo
oLVVVVVVVVVVvo
oLVooVVVooVVvo
oVoooooooooovo
oVVVVVVVVVVvvo
oVVVVoooVVVvvo
.oVVoooooVvvo
.oVooVVVoovvo
..oVVVVVvvvo
...oVVVvvvo
....oovvoo
......oo
"""), layer(9, 8, """
oooooooooooooo
ouuuuuuccccSSo
oucccccccccSSo
oucoooccoooSSo
occoooccoooSNo
occccccccccSNo
ococccccccoSNo
.oSoooooooSNo
.oSSoooooSSNo
..oSScccSSNo
...oSSSSNNo
....ooNNoo
......oo
"""))


# Extra space around the larger portraits holds willow sprigs and fireflies.
sprig = layer(-3, 15, """
os
oigo
.shgo
.ohgo.gg
..osoigho
..ogmgso
...osgo
....osgo..gg
.....osgogmgo
......osgmgsooo
........osssggs
...........oooo
""")
glint = layer(-2, 4, '.G GuG .G')


def render(name, parts):
    large = name in LARGE
    size = 64 if large else 48
    inset = 4 if large else 0
    art = Image.new('RGBA', (size, size))
    if large:
        parts = (sprig, mirror(sprig), glint, mirror(glint), *parts)
    for x, y, rows in parts:
        for j, row in enumerate(rows):
            for i, key in enumerate(row):
                if key == '.':
                    continue
                left, top = (x+i+inset)*2, (y+j+inset)*2
                assert 0 <= left < size and 0 <= top < size, (name, row)
                art.paste(colors[key], (left, top, left+2, top+2))
    return art


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Compare without writing')
    check = parser.parse_args().check
    images = {ROOT / f'role-{name}.png': render(name, parts)
              for name, parts in roles.items()}
    for path, art in images.items():
        if check:
            with Image.open(path) as png:
                assert png.mode == 'RGBA' and png.size == art.size, path
                assert png.tobytes() == art.tobytes(), path
                assert set(png.getchannel('A').getdata()) == {0, 255}, path
        else:
            art.save(path, optimize=True)
    print('Checked' if check else 'Rendered', len(images), 'roles')


if __name__ == '__main__':
    main()

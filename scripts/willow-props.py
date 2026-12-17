"""Willowbrook props. Run manually with Python 3 and Pillow, or pass --check.
Coordinates are canvas pixels. Each grid cell is a 2px square unless noted.
Dots reveal lower layers. All pieces are drawn back to front.
"""
from argparse import ArgumentParser
from pathlib import Path
from PIL import Image, ImageColor

ROOT = Path(__file__).resolve().parents[1] / 'app/public/sprites'
parser = ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
check = parser.parse_args().check
palette = dict(zip('odbtwlcqsgmhiyapfuzrRevkX',
    map(lambda h: ImageColor.getrgb('#' + h), """
    392e41 623f42 955841 bb7850 df9e64 f6cb8c fff1c7
    204448 296256 38805a 5da35e 8ac85d b7dc68 e3ef88
    396574 529997 83d2ca fffbcc ff8993
    cb5349 963e49 ffd568 9070a0 57446d 20314345""".split()), strict=True))


def start(w=64, h=64, base=None):
    global art
    art = Image.new('RGBA', (w, h), palette.get(base))


def stamp(x, y, grid, n=2):
    for j, row in enumerate(grid.strip().splitlines()):
        for i, key in enumerate(row):
            if key != '.':
                left, top = x+i*n, y+j*n
                assert 0 <= left < art.width and 0 <= top < art.height
                art.paste(palette[key], (left, top, left+n, top+n))


def save(name):
    target = ROOT / (name + '.png')
    if check or target.exists():
        with Image.open(target) as old:
            assert old.size == art.size and old.mode == art.mode, name
            if check:
                assert old.tobytes() == art.tobytes(), name
                print(name, art.size, art.getbbox())
    if not check:
        art.save(target, optimize=True)


# Jukebox with brass pipes, shell inlay, vinyl and woven grille
start()
stamp(6, 4, """
.........ooooooooo
.......oodwwllwwwboo
.....oodwlcccccllltboo
....obwlcweeeeeewllltbo
...otwceebttttttbeelwtbo
..otlectboooodoooodweltbo
..owleboooaaapppaoobeltbo
.obcebooaappffppaaoobeltbo
.oweldoaapffoooppaaodwelbo
.oweldoapfoooeooopaodwelbo
.oweldoapfooeceoopaodwelbo
.oweldoappoooeooopaodwelbo
.obwtdoaaaaoooooaaaodwtbdo
oeeeeewtttttttttttttweeeeeo
olccllbdddddddddddddbllclwo
obbbbdoqfffffffffffqodbbbdo
offfpdoqpppspppspppqodpppao
ocfpadooooooooooooooodcfpao
ocfpabwlwlwlwlwlwlwlwbcfpao
ocfpadrRrRrRrRrRrRrRrdcfpao
ocfpabooooooooooooooobcfpao
ocfpadotbtbtbwbtbtbtodcfpao
ocfpadobtbtbwewbtbtbodcfpao
ocfpadotbtbwecewbtbtodcfpao
ocfpadobtbtbwewbtbtbodcfpao
oppaadotbtbtbwbtbtbtodppaao
oeeewbooooooooooooooobeeewo
ottttwwwwwtttttwwwwwwttttbo
.odddddddddddddddddddddddo
..ooooo.............ooooo
""")
save('jukebox')

start()
stamp(7, 3, """
..........ooooo
........oowlewtoo
......oowleeceewtoo
.....owebdddddddbewo
....owbdafffffffadbwo
...owbaffccccffffpabwo
...olafccfffffffpppato
..owafccffffffccfpppabo
..olpfcffffffccffpppabo
..olpffffffccfffppppabo
..olpfffffccfffpppppabo
..owpfffccffffpppppaabo
..owaffccffffpppppaaabo
..obapffffffpppppaaadbo
..obdapfffpppppaaaadbbo
..owbdappppppaaaaadbtwo
..obwbdaaaaaaaaaddbtbbo
..obbtbddddddddddbtbbbo
.oeeoowwwwwwwwwwwwworzo
.ozrobbbbbbbbbbbbbbozro
olcclwwlllwwwwwwwwllclwbo
owwwttwwwwwttttwwwwwwttbo
obdddddddddddddddddddddbo
.owbowlwwwwwwwwwwwwbowbo
.owbotttttteettttttbowbo
.otbodbbbbbbbbbbbbbdotbo
.otboooooooooooooooootbo
.owdo...............owdo
.oooo...............oooo
""")
save('vanity')

start()
stamp(8, 10, """
.........ooooooo
.......ootlwewltoo
.....ootwebbebbewtoo
....owebddoooooddbewo
...owbdoccccdcccclodbwo
..owbdcccuuuduuuccldbwo
..oloccuuuuuuuuuuccloto
.owdocluuuuuuuuuuuclodto
.oloccuuuuuuduuuuuucclbo
.owoccuuuuuuduuuuuucclbo
owbocluuuuuuduuuuuuulclbo
oeoodduuuuuueqqqqquuuddbo
owbocluuuuuuuuuuuuuulclbo
.otoccuuuuuuuuuuuuuccdbo
.obolcluuuuuuuuuuulccldo
.obodcluuuuuuuuuuucllddo
..owbolccuuuuuuucclodbo
..owbdlccuuuduuucccldbo
...obwodlllcdclllodtbo
....obwebdddddddbewbo
.....oobwwwewwwwwboo
.......oodddddddoo
..........obewo
...........ooo
""")
save('clock')

# Willow pond miniature and its larger plein-air study
scene = """
fffffffffffffff
fffcllffffccfff
ffceeefffffffmg
fffeeeffgfffmgq
fffffffmgssmgsq
fffgffmgsqqssqq
ffmgsgssqqqssmg
gmgsqssmgghigsg
gssqqmgshmgssqq
qssmgssqqqqappp
sgssqaaappffapp
qaapppffpppaaff
apffpppaaaffppa
ppaafffappaaapp
"""
start(34, 22, 'o')
stamp(2, 2, """
clwwwwlllwwwlww
wdddddddddddddt
tfffffffffffffb
tfeeffffffmggsb
tfeeffgggmgsqqb
tfggsmgsqssqqab
tgssqqqaappffpb
bqaapffpppaaffb
ttwwwwtttttwwtb
""")
save('frame')

start()
stamp(6, 6, """
...........ooooo
..........owlltbo
...oooooooooooooooooooooo
..olllwwwwwwwwwwwlllwwwbo
..owddddddddddddddddddbbo
..otdcccccccccccccccclbbo
..otdcuuuuuuuuuuuuuuclbbo
..owdcuuuuuuuuuuuuuuclbbo
..owdcuuuuuuuuuuuuuuclbbo
..otdcuuuuuuuuuuuuuuclbbo
..otdcuuuuuuuuuuuuuuclbbo
..otdcuuuuuuuuuuuuuuclbbo
..owdcuuuuuuuuuuuuuuclbbo
..owdcuuuuuuuuuuuuuuclbbo
..otdcuuuuuuuuuuuuuuclbbo
..otdcuuuuuuuuuuuuuuclbbo
..otdcuuuuuuuuuuuuuuclbbo
..otdcuuuuuuuuuuuuuuclbbo
..owdcuuuuuuuuuuuuuuclbbo
..owdcuuuuuuuuuuuuuuclbbo
..otdcllllllllllllllllbbo
.ooooooorrroogggoofffoooooo
olcclwwwwwwwlllwwwwwwwwwlwo
obbbbbbbbbbbbbbbbbbbbbbbbdo
.ooootboooootbdoooootboooo
....owbo...owbo....owbo
...otwdo...oooo....otwdo
...owbo.............owbo
...oooo.............oooo
""")
stamp(18, 18, scene)
save('sketchboard')

start(27, 27)
stamp(1, 0, """
.....gg..ss
..ssghigsihs
.sihgmhshmgs
.ghmgsmsgss
..gsqgsqsghi
.ghhgsqgmhmg
shimgsqssgs
.ggssgsggss
..oddddddo
..olllwwto
..obbbbbdo
...orrrRo
..XowttboX
.XXXooooXXX
""")
stamp(25, 8, 'g\ng', 1)
save('plant')

# Brass-bound cupboards
start(48, 45, 'o')
stamp(2, 2, """
clllllwwwlllllwwwwwllw
wwwttwwwwwwwtttwwwwttt
bbbbbbbbbbbbbbbbbbbbbd
wdddddddddddddddddddtb
towlwwwllwtowlllwwwtob
towdddddddtowddddddbob
towotttttdbowapfffpbob
towotwwttdbowpfccfpbob
ttwotwwttdbowpfcffpbob
ttwottwttdbowpfffpabob
wtwottwteebewwffppabob
wtwottttwbbowffpppabob
ttwotwttbdbowfpppaabob
ttwotwttbdbowpppaaabob
ttwotttbbdbowpaaaadbob
wtwoddddddbowddddddbob
wtwwwwwwttbtwwwwtttbob
bddddddddddddddddddddb
llwwwwwwwllllwwwwwwwtt
tbbbbbbbbbbbbbbbbbbbtd
doooddddddddddddddoood
""")
save('cabinet')

crown = """
ocllwwwwllw
otwwwwwtttw
obbbbbbbbbb
owddddddddd
"""
books = """
owdoooodooo
otd.rR..vk.
otdzrR.pvke
owderR.fpkl
owdzrR.pvke
otdrRR.pawe
otdewR.fpkb
obddddddddd
olwwwwlllww
otbbbbbbbbb
"""
folios = """
ooddooooooo
..gg...rrR.
elmg.okeeeR
wtmg.vkrrR.
bbmg.vkrrR.
wtig.ekwew.
bbgs.vkrrR.
ddddddddddd
wwwwlllwwww
bbbbbbbbbbb
"""
for name, width in [('bookshelf', 45), ('study-notes-archive', 76)]:
    start(width, 60 if width == 45 else 58, 'o')
    for x in ([0, 20] if width == 45 else [0, 18, 36, 50]):
        stamp(x, 0, crown)
        stamp(x, 8, books if x % 44 == 0 else folios)
        stamp(x, 28, folios if x % 44 == 0 else books)
        stamp(x, 48, """
owlllwwwwww
otttteetttb
obbbbwbbbbd
odddddddddd
owwwwlllwww
""")
    stamp(width-6, 0, """
two
tbo
bdo
tbo
wbo
wbo
tbo
tbo
tbo
wbo
tbo
bdo
wto
bdo
wbo
wbo
tbo
tbo
tbo
wbo
tbo
bdo
wto
bdo
wbo
tbo
tbo
bdo
wbo
""")
    save(name)


# Noticeboards with separate pinned sheets
notice = """
..R
ccrccc
cuuuuc
caaaac
cuuuuc
caauuc
cllllw
bbbbbb
"""
memo = """
..q
ffeee
feeew
fpppw
fpppw
aaaaa
"""
for name, w, h in [('board', 66, 28), ('community-shared-board', 104, 38),
                   ('study-board-main', 98, 34), ('study-board-secondary', 98, 34)]:
    start(w, h, 'o')
    for x in range(2, w-2, 14):
        stamp(min(x, w-16), 2, """
llwwwlw
tbbtttb
ddddddd
aaaaaaa
apppppp
aaaaaaa
aaaaaaa
aaaaaaa
aaaaaaa
aaaaaaa
aaaaaaa
aaaaaaa
""")
        stamp(min(x, w-16), h-18, """
aaaaaaa
aaaaaaa
aaaaaaa
aaaaaaa
aaaaaaa
qqqqqqq
wwlllww
tbbbbbt
""")
    for x in (2, w-6):
        stamp(x, 2, """
lw
ed
wd
td
td
wd
wd
td
td
td
wd
td
""")
        stamp(x, h-14, """
td
td
wd
td
ed
bd
""")
    stamp(10, 6, notice)
    stamp(w-24, 8, memo)
    if w == 66:
        stamp(28, 8, """
..r
zzrz
zRRz
zzzz
RRRR
""")
    elif name.endswith('main'):
        stamp(32, 10, """
....c.........c
...c.c.......c
..c...c.....c
.c.....c...c
c.......ccc
ffffffffffffffff
""")
    elif name.endswith('secondary'):
        stamp(30, 8, notice.replace('a', 'g'))
        stamp(50, 10, notice.replace('a', 'R'))
    else:
        stamp(28, 12, """
..q......R
ffpff..zzrzz
fpppf..zRRRz
fffff..zzzzz
ppppp..rrrrr
""")
        stamp(58, 8, notice)
    stamp(w-36, h-8, 'cccl.rrr')
    save(name)


# Trestles and planks. The low apron leaves room for feet.
leg = """
obbbdo
owwtbo
otwtbo
otttbo
owttbo
otbbdo
olwwto
obbbdo
.oooo
"""
plank = """
ddddddd
llwwwll
wwwwwww
tttwwtt
bttttbb
wwwwwww
wllwwww
ttttttt
llllwww
ttwwttt
bbbbbbb
ddddddd
"""
def bench(w, h, shadow=True):
    start(w, h)
    if shadow:
        stamp(2, h-6, 'XXXXXXXXXXXX')
        stamp(w-26, h-6, 'XXXXXXXXXXXX')
        stamp(6, h-4, 'XXXXXXXXXXXX')
        stamp(w-30, h-4, 'XXXXXXXXXXXX')
    for x in (4, w-16):
        stamp(x, h-18, leg)
    for x in range(0, w, 14):
        stamp(min(x, w-14), h-39, plank)
        stamp(min(x, w-14), h-16, """
otwwwto
.bbbbd
..ddd
""")
    for x in (0, w-4):
        stamp(x, h-39, """
oo
ol
ow
ot
ob
ow
ow
ot
ol
oe
ob
od
""")


book = """
.ddddd.ddddd
dcccccwcccccd
dcuuucwcuuucd
dcaaccwcaaacd
dcuuucwcuuucd
dcaaacwcaaucd
dllccclccclld
drrlllrlllrrd
.odddRrdddoo
"""
lamp = """
...oo
..oewo
.oegggo
ogimhgso
ogmgssso
.oeuueo
..olwo
...wo
...to
..otbo
.owllbo
.oddddo
"""
cup = """
.ao..d
.pogrR
.togel
olllwwo
ofpppao
opaaaqo
.ooooo
"""
screen = """
.ooooooooooo
oapffffffppao
opqqqqqqqqqao
opqffffpppqao
opqpppqqqqqao
opqeeeeeqqqao
opqqqqqqqqqao
oaaaaaaaawaao
.ooooobooooo
....otwbo
...oaaaaao
"""
cards = """
...r
cccrccc
cuuuuuc
crrrruc
cuuuuuc
clllllw
ttttttb
ddddddd
"""
bench(69, 39)
stamp(4, 0, lamp)
stamp(21, 0, screen)
stamp(49, 3, cards)
save('desk')

bench(58, 42)
stamp(5, 0, cup)
stamp(23, 5, book)
save('table')

bench(52, 39)
for x in (3, 19, 35):
    stamp(x, 4, cards.replace('r', {3:'r', 19:'p', 35:'g'}[x]))
art = art.crop((0, 3, 52, 39))
art.paste((0, 0, 0, 0), (0, 0, 52, 1))
save('flashcards')

bench(54, 52, False)
stamp(6, 10, book)
stamp(34, 0, """
.......ooo
......ocfo
.....ocffo
....ocfpo
...ocfppo
...ofapo
..ofapo
..opo
..bo
.odo
oaaao
offpao
oppaao
oaaaao
.oooo
""")
pad = Image.new('RGBA', (64, 64))
pad.paste(art, (6, 10))
art = pad
save('inkdesk')

bench(82, 54)
stamp(4, 10, cup)
stamp(22, 14, book)
stamp(50, 13, """
..ddddddd
.dccrrclld
dcggcccfcld
dcccffcccld
.dceeccodd
..dcllld
...dddd
""")
save('community-drawing-table-gartic')

for name, w, h in [('community-project-station', 78, 48), ('study-project-workbench', 84, 50)]:
    bench(w, h)
    stamp(8, 0, screen)
    stamp(w-36, 0, screen.replace('f', 'i').replace('e', 'z'))
    stamp(24, h-32, """
odddddddddddddddo
olclclclclclclclo
owwwllllllwwwwwwo
obbbbbbbbbbbbbbbo
""")
    save(name)

bench(84, 50)
stamp(6, 8, lamp)
stamp(30, 11, book)
stamp(61, 8, cup)
stamp(6, 35, """
owlllwwwwwwwwlllwwwwwwllllwwwwwwwwbo
otttttttttttttttttttttttttttttttttbo
obddddddddddddddddddddddddddddddddbo
owwwttwwwwwtttwwwwwtttttwwwwttttwwbo
otttttttttttttttttttttttttttttttttbo
obbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdo
oddddddddddddddddddddddddddddddddddo
""")
save('study-quiet-desk')

bench(100, 58)
for x, color in [(11, 'r'), (41, 'p'), (71, 'm')]:
    stamp(x, 8, """
..oooooooo
.owwwwwwwbo
.owddddddbo
.owddddddbo
.owddddddbo
.owddddddbo
.owddddddbo
.owddddddbo
.owddddddbo
olllwwwwwwto
obbbbbbbbbdo
""")
    stamp(x+4, 8, cards.replace('r', color))
stamp(44, 37, """
.oeewo
oewlleo
otecebo
.obwbo
..obo
""")
save('study-flashcard-podium')


start(76, 54)
stamp(2, 8, """
....oooooooooooooooooooooooooooo
...olllwwwwwwllllwwwwwwwlllwwwtbo
..owttttttttttttttttttttttttttttbo
..owboooooooooooooooooooooooooobbo
..owboappppppppppppppppppppppaobbo
..otbopqqqqqqqqqqqqqqqqqqqqqqpobbo
..otbopqfffqqqqqqqqqqqqqqqqqqpobbo
..owbopqqqqqqqqqqqqqqqqqqqqqqpobbo
..owbopqqqqqqqqqqqqqqqqqqqqqqpobbo
..otbopqqqqqqqqqqqqqqqqqqqqqqpobbo
..otbopqqqqqqqqqqqqqqqqqqqqqqpobbo
..owbopqqqqqqqqqqqqqqqqqqqqqqpobbo
..otboaaaaaaaaaaaaaaaaaaaaaaaaobbo
..otboooooooooooooooooooooooooobbo
..owwwwwwtttttttttttttttttwwwwwbbo
.owbbbbbbbbbbbbbbbbbbbbbbbbbbbbbtbo
olllwwwwwwwwwwlllwwwwwwwwwwwlllwwtbo
owwtoooooooooooooooooooooooooootttbo
otwboapapapapapapapapapapapapaoegrbo
ottboaaaappppppppppppppppaaaaaobbbbo
obbbdddddddddddddddddddddddddddbbbdo
.oooooooooooooooooooooooooooooooooo
..XXXXXX....................XXXXXX
""")
stamp(24, 18, """
f...f
ff.ff
fffff...fffffff
fqfqf
fffff...eeee
.fff
""")
save('study-ollama-console')

start(84, 68)
stamp(0, 52, """
........XXXXXXXXXXXXXXXXXXXXXXXXXX
....XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
..XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
..XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
.....XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
..........XXXXXXXXXXXXXXXXXXXXXX
...............XXXXXXXXXXXX
""")
log = """
..oooooooooo
.owlllwwwwtbo
owllwtwwttbbdo
olbtwtttbbbtbo
owbtwbbbbttbdo
.otwbbbbbbddo
..oooooooooo
"""
stamp(27, 12, log)
stamp(0, 32, log)
stamp(56, 32, log)
stamp(18, 24, """
.......oooooooooo
....oooaappoaappaooo
..ooappaaaaqaaaaappaoo
.oaapaaqddddddddqaapqao
.oaaqddbbbbbbbbbbddqaao
oaqqdbbtrrrrrrrrtbbdqqao
ofpadbtrreeeeerrrtbdapao
opaaqdbrreeeeeerrbdqaaao
oaaqqdbrrreeeerrrbdqqaao
.ooqapaddrrrrrrddapaqoo
..ofpaapaaqddqaapappao
..oaaaaqpfpaapfpaqaao
...ooooaaaaqaaaaaooo
.......oooooooooo
""")
stamp(26, 2, """
.......e
....r
.........r
.......r.r
.......erR
......rerR..e
..e...reeR
.....reeerR
....rreeerR
....reeeerR..r
..r.reeeeerR.r
..rrreeleeerRrR
..rreeeceeeerrR
.rreeeccceeeerR
.rreeeccceeeerR
.rreeccuccceerR
.rreecuuucceerR
..reecuuuuceer
...reecccceer
.....rreeer
""")
stamp(28, 50, log)
save('community-campfire-werewolves')

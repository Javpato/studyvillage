"""Offline Willowbrook pet grids. Run python3 scripts/willow-pets.py [--check].
The e pixels in animals.json mark the eye sockets for expression changes.
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageColor

root = Path(__file__).resolve().parents[1]
data = json.loads((root/'app/src/assets/pixel-cast/animals.json').read_text())
out = root/'app/public/sprites'
manifest = json.loads((out/'manifest.json').read_text())


def stamp(x, y, rows, n=1):
    for j, row in enumerate(rows.split() if isinstance(rows, str) else rows):
        for i, key in enumerate(row):
            if key == '.':
                continue
            u, v = x+i*n, y+j*n
            assert 0 <= u <= art.width-n and 0 <= v <= art.height-n, (name,u,v)
            art.paste(palette[key], (u,v,u+n,v+n))


def save(key, image, shadow=False):
    key = 'pet-'+key
    target = out/(key+'.png')
    spec = manifest[key]
    assert image.size == (spec['width'], spec['height'])
    assert set(image.getchannel('A').getdata()) == ({0,56,255} if shadow else {0,255})
    if '--check' in sys.argv:
        with Image.open(target) as installed:
            assert installed.mode == 'RGBA' and installed.size == image.size
            assert installed.tobytes() == image.tobytes(), key
    else:
        image.save(target, optimize=True)
    print(key, image.size, len(image.getcolors())-1)


glass = {'a':'#396574', 'B':'#83d2ca'}
for name, animal in data['animals'].items():
    palette = dict(animal['palette'], **glass)
    sheet = Image.new('RGBA',(224,128))
    frames = set()
    for row in range(4):
        side = row in (1,2)
        for col in range(7):
            art = Image.new('RGBA',(32,32))
            special = col == 6
            ball = name == 'hamster' and special
            bird = name == 'parrot'
            y = 16 - (col == 2) + (col == 5) - 2*(special and name == 'rabbit')
            x = 9 if bird else (7 if ball else 5) if side else 7
            if name != 'hamster' and (not bird or side):
                stamp(x-4 if side else 22, y+7-len(animal['tail'])+(col == 1), animal['tail'])
            if bird:
                stamp(9,y,'..oooooooooo .oLLLFFFFFffo oLLLGGGGGGFFfo oLFGGGGGGGGFfo oFFnGGGGGGnFfo .offnnnnnnffo ..oHHffffHHo ...oooooooo')
            else:
                stamp(x,y,data['sideBody' if side else 'back' if row == 3 else 'body'])
            for foot in range(2):
                lift = col == foot+1 or (special and name == 'rabbit')
                dx = (1 if col == 1 else -1 if col == 2 else 0) if side else 0
                if foot and side:
                    dx = -dx
                stamp(x+(1 if bird else 3)+foot*8+dx, y+8-lift, 'oGGo oGno .oo.' if bird else 'oFFfo oWWCo .ooo.')
            face = animal['right' if side else 'front']
            hx = (10 if ball or bird else 13) if side else 7
            hy = y-9-4*(name == 'rabbit')+3*(col == 3) + (2 if side else 0)
            if row == 3:
                ears = face[:9 if name == 'rabbit' else 5]
                stamp(7,hy,[line.translate(str.maketrans('snW','FfF')) for line in ears])
                stamp(7,y-5,data['back'])
                if name == 'dog':
                    stamp(7,y-6,'..ooo .oFffo oFffHo offHHo ofHHHo oHHHHo .oooo')
                    stamp(20,y-6,'.ooo oFffo offHHo ofHHHo oHHHHo oHHHHo .oooo')
                if name == 'rabbit':
                    stamp(13,y+4,animal['tail'])
                if name == 'cat':
                    stamp(11,y-4,'f..f..f Hf.Hf.Hf .f..f..f')
            else:
                for j,line in enumerate(face):
                    stamp(hx,hy+j,line.replace('e','o'))
                    for i in range(len(line)):
                        if line.startswith('ee',i) and 'e' not in face[j-1]:
                            if col in (4,5):
                                stamp(hx+i-1,hy+j,'FooF oWWo' if col == 4 else 'FFFF Fooo')
                            else:
                                stamp(hx+i,hy+j,'Wo oo')
            if bird:
                wing = '...ooo ..oLFo .oLFfo oLFfHo oFfHHo ofHHo. oHHo.. oo....'
                if special:
                    wing = 'ooo..... oLLoooo. .oLLFFfo .oFFffHo ..oFFfHo ...oHHHo ....ooo.'
                wx = 2 if special else 7
                stamp(wx,y+1,wing)
                if not side:
                    stamp(32-wx-len(wing.split()[0]),y+1,[r[::-1] for r in wing.split()])
            if col == 3:
                stamp(16 if side else 9,24,'..oooooooooo. .oGFGFGFGFGGo oWCCCCCCCCCCCo .onnnnnnnnnno ..oHHHHHHHHo ...oooooooo')
            if col == 4:
                stamp(23,1,'.nn.nn. nWWnssn nWssssn .nsssn. ..nsn.. ...n...')
            if special and name == 'dog':
                stamp(24,22,'..ooo .oGsso oGWWsso osGGsso osssGno .onnno ..ooo')
            if special and name == 'cat':
                stamp(22,3,'..G....W .GWG ..G...G .....GWG ......G')
            if row == 1:
                art = art.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            if ball:
                stamp(1,1,data['shell'])
            frames.add(art.tobytes())
            sheet.alpha_composite(art,(32*col,32*row))
    assert len(frames) == 28 and len(sheet.getcolors()) <= 13, (name,len(frames))
    save(name+'-sheet',sheet)

# Two screen pixels per grid cell on furniture and custom pet overlays.
palette = dict(zip('odbtwlcqsgmhiyapfuzXGRr', ('#'+v for v in
    '392e41 623f42 955841 bb7850 df9e64 f6cb8c fff1c7 204448 296256 38805a 5da35e 8ac85d b7dc68 e3ef88 396574 529997 83d2ca fffbcc ff8993 20314338 ffd568 ce704e 943e40'.split()),strict=True))
palette.update(glass, W=palette['u'])


def block(x,y,rows):
    stamp(2*x,2*y,rows,2)


def begin(shadow=False):
    global art
    art = Image.new('RGBA',(64,64))
    if shadow:
        block(2,26,'''
....XXXXXXXXXXXXXXXXXXXX
.XXXXXXXXXXXXXXXXXXXXXXXXXX
XXXXXXXXXXXXXXXXXXXXXXXXXXXX
.XXXXXXXXXXXXXXXXXXXXXXXXXX
....XXXXXXXXXXXXXXXXXXXX''')


begin()
block(1,1,data['shell'])
save('effect-ball',art)
begin()
block(4,3,'''
...........GG
.......GGGGuuGGGG
.....GGuullwwlluuGG
...GGulw........wluGG
..Gulw...GGGGGG...wluG
.Guww.GGGuuuuuuGGG.wwuG
Guw.GGullwwwwwwlluGG.wuG
.w.Gulww........wwluG.w
..Guw..............wuG
...w................w''')
save('effect-purr',art)
begin()
block(4,11,'''
........oooooooo
.....ooouuuuccccooo
...oouuccbbbbbbccccoo
..ouuccddtwdbwtdbbccco
.ouucdbwGdbGwtbGwbddcco
.oucdGwtbGwtbdwtbtwdcco
ouucbttdbttbGwtbdGbtbcco
ofuccddbbdttbbbttdddccpo
opfuucccccddddcccccccfao
oapffuuuuuccccccccfffpao
.opppffffffffffpppppaao
.oapffpppppGGppppaaaaqo
..oapppppaGuuGapaaaaqo
...oaaaapaaggaapqqqqo
....ooqqqqqqqqqqqqoo
......oooooooooooooo''')
save('bowl',art)
begin()
block(4,2,'''
..oooooooooooooooooooo
.odwwwwwwwwwwwwwwwwwtbo
.owcllllllllllllllllwbo
.owlcuuuuuqqquuuqqulwbo
.owlcuuqquqgquuqgqulwbo
.owlcuqggquqquuqgqulwbo
.owlcuqggquuuuquuuqlwbo
.owlcuuqqquqqqquuqggwbo
.owlcuuuuuqgmggquqggwbo
.owlcuuuuqgmhhggquqlwbo
.owlcuuuqgmhhhmggqulwbo
.owlcuuuqgggggggquulwbo
.owlclllluqqqqqqulllwbo
.owwwwwwwwwwwwwwwwwwtbo
.oobbbbbbbbbbbbbbbbbbdo
owclllllllwwwwwwwwwwwwto
otwwwwwtttttttttttttttbo
odbbbbbbbbbbbbbbbbbbbbdo
.oooooooooooooooooooooo
..owbo.dwwwwwwwwttd.oto
..owbo.dtlllllllwtd.oto
..otbo.dtttdGGdttbd.obo
..otbo.dbbbdwwdbbbd.obo
..otbo.oooooooooooo.obo
..otbo..............obo
..obdo..............odo
..obdo..............odo
..oooo..............ooo''')
block(2,13,'..oo .oRzo .oRro ocllwo otttbo oddddo .oooo')
block(24,12,'....go ..oigo .ofppo .oppao .oaaao .oooo')
save('atelier',art)

# Cedar boards, inset jambs and roof tiles.
wall = '''
owclllwtwllwtwllwtwllwto
olwwwwtbwlltbwlltbwllwbo
owtlwwtbwtttbwtttbwtttbo
owtwwltbwtwtbwtwtbwtwtbo
owtwlwtbwtttbwtttbwtttbo
owtwlwtbwtttbwtttbwtttbo
owtwwttbwtwtbwtwtbwtwtbo
owtwlttbwtwtbwtwtbwtwtbo
owtwlwtbwtttbwtttbwtttbo
owtwwwtbwtttbwtttbwtttbo
owtwwttbwtwtbwtwtbwtwtbo
owtwwttbwtwtbwtwtbwtwtbo
otbbbbbbbbbbbbbbbbbbbbdo
owlllllllllllllllllllwto
ottttttbbtttttbbtttttbdo
.oooooooooooooooooooooo'''
roof = '''
............oooo
..........oowllwoo
........oowlRrrRlwoo
......oowlRrrwwrrRlwoo
....oowlRrrwlRRlwrrRlwoo
..oowlRrrwlRRrrRRlwrrRlwoo
.owlRrrwlRRrrwwrrRRlwrrRlwo
owRrrwlRRrrwlRRlwrrRRlwrrRro
orrrlRRrrwlRRrrRRlwrrRRlrrro
odrrRrrwlRRrrwwrrRRlwrrRrrdo
.ooooooooddddbbddddoooooooo
...oddbbbbbbbbbbbbbbbbddo'''
door = '''
.....oooo
...oocllwoo
..ocwbbbttbo
.olbdooooodbo
.owdooooooodo
owbooooooooodo
olbooooooooodo
olbooooooooodo
owbooooooooodo
owbooodddooodo
otboddrrrddodo
obdrrRzzRRrrdo
owllllllllwwto
obtttttttttbdo
.oooooooooooo'''
flowers = '''
..s..gg
.gigshs
mhmgyymg
.sghGgqs
ghzgsqm
.sqggqs
..qqqq'''
for name in ('cat','dog'):
    begin(True)
    block(4,13,wall)
    if name == 'cat':
        block(4,3,'oo..................oo oRo................oRo orRo..............oRro orrRo............oRrro orrrRo..........oRrrro')
    block(2,4 if name == 'cat' else 2,roof.translate(str.maketrans('Rrw','pas')) if name == 'cat' else roof)
    block(9,15,door)
    if name == 'dog':
        block(11,8,'.oo....oo occo..occo ouuccccuuo .oclccclo oclo..olco .oo....oo')
    else:
        block(12,11,'...oo ..oGlo .oGucwo ..oGwo ...oo')
        block(1,17,'ooooooo oclllwo otbbbbo .owo .oto .oto .obo .obo .odo .ooo')
    block(23,23,flowers)
    save(name,art,True)

begin(True)
block(4,13,wall)
block(3,8,'''
.oooooooooooooooooooooooo
ouffffffffffffffffffffffpo
ofupppfpppppfpppppfpppppao
ofppppfpppppfpppppfpppppao
opaaaapaaaaapaaaaapaaaaaao
oqqqqqqqqqqqqqqqqqqqqqqqqo
.oooooooooooooooooooooooo''')
block(4,15,door)
block(16,16,'''
....ooooo
..ooGllwwoo
.oGwrRRRrrro
.oRrdoooodro
oGRdo..bo.dro
olro.b.bo.oro
owro..oGo.oro
owro.obo.boro
orrdo..bo.dro
.orRdoooooro
.orrRRRRrrro
..oorrdrroo
....ootoo
...oobdboo''')
save('hamster',art,True)

begin(True)
block(4,11,wall)
block(2,1,roof.translate(str.maketrans('Rrw','gsm')))
block(6,13,'''
oddddddddddddddddddo
ofaqafaqafaqafaqafao
ofaqafaqafaqafaqafao
ofaqafaqafaqafaqafao
ofaqafaqafaqafaqafao
ofaqafaqafaqafaqafao
ofaqafaqafaqafaqafao
owlllllllllllllllwto
otbbbbbbbbbbbbbbbtdo
ofaqafaqafaqafaqafao
ofaqafaqafaqafaqafao
opaqapaqapaqapaqapao
oqqqqqqqqqqqqqqqqqqo''')
block(12,25,'..oooo.. .oGllwo. .otttbo. owlllwwo otttttbo oooooooo')
block(2,22,flowers)
save('parrot',art,True)

begin(True)
block(2,7,'''
..........qqqqqqqq
.......qqqhhiiihhmqqq
.....qqihiyihmmhmghhhqq
....qiyihhmmgghmhihhmgmq
...qhhmmggmhihmgghhggsggq
..qihmghiyihhmggmgghimgssq
..qhmggmhmmgsgghihhmgmgsgq
.qhmgsggmgsqsgmhmmggsgsssgq
.qggsgssgsdbbssgggsqssggqgq
qmgsgqgqdbtwttbqsggqsgsgsssq
qggqssdbtwltwtwtdsqsqsssqgsq
qgsqdbtwtwtbttwtwbddsqsqsssq
qsqdbtwttwtbttwttwtbdqssqsqq
qqdbtwtttwtbttwttwtbtdqqqsqq
qdbtwttbtwtbttwttwtbtbdqqssq
qdbtwbtbtwtbttwttwtbttbdqsqq
qdbtwtbbtwtbttwttwtbttbdqqsq
qdbtttbbtwtbttwttwtbttbdqqqq
qdbbbbdbbbbbbbbbbbdbbbbdqsqq
.qddddddddddddddddddddddqqq
..qqqqqqqqqqqqqqqqqqqqqqqq''')
block(9,15,door)
block(21,3,'''
...sg..gs
..sihsshgs
...smghgs
.sg.sggs
..sgsgs
.ooooooo
owllwwRro
oRwwRRRro
.orRRwrro
.oRwRRro
..oRRro
..owRro
...oro
...oo''')
block(1,22,flowers)
block(23,23,flowers)
save('rabbit',art,True)

"""Willowbrook miniatures. Manual Pillow export only, or pass --check to compare."""
from argparse import ArgumentParser
from pathlib import Path
from PIL import Image, ImageColor

ROOT = Path(__file__).resolve().parents[1] / 'app/public/sprites'
palette = {}
for keys, colors in [
    ('odbtwlc', '392e41 623f42 955841 bb7850 df9e64 f6cb8c fff1c7'),
    ('qsgmhiy', '204448 296256 38805a 5da35e 8ac85d b7dc68 e3ef88'),
    ('apfu', '396574 529997 83d2ca fffbcc'),
    ('rRzG', '9c4140 e16b49 ffaa75 ffd568'),
    ('vVL', '574568 8773a4 c4adce'),
]:
    palette.update(zip(keys, [ImageColor.getrgb('#'+c) for c in colors.split()], strict=True))

sprites = {}


def draw(name, *layers, study=False):
    """One character per cell. Dots leave earlier layers visible."""
    side = 96 if study else 24 if name == 'camera' else 48
    art = Image.new('RGBA', (side, side))
    for x, y, grid, scale in layers:
        for j, row in enumerate(grid.strip('\n').splitlines()):
            for i, key in enumerate(row):
                if key != '.':
                    left, top = x+i*scale, y+j*scale
                    assert 0 <= left <= side-scale and 0 <= top <= side-scale, name
                    art.paste(palette[key], (left, top, left+scale, top+scale))
    sprites[('study-' if study else 'icon-') + name] = art


def icon(name, grid, *details):
    side, scale = (24, 2) if name == 'camera' else (48, 3)
    rows = grid.strip().splitlines()
    x = (side - scale * max(map(len, rows))) // 2
    y = (side - scale * len(rows)) // 2
    draw(name, (x, y, grid, scale), *details)


icon('house', """
......oo..ooo
.....oGwo.olo
....oczRrooto
...ozRRRrrobo
..ozRrRrRRrobo
.ozRrRzwRrRrro
oRRrRwbblRrRrro
orrwbcllllbwrro
.oooclfapclooo
..otclppplcbo
..owcdooodlbo
..owlofpaocto
..otlopGaocto
..obbopaaoobo
.oollllllllwbo
.ooooooooooooo
""")

# Willow island, with a timber landing.
icon('world', """
.....qqqq
...qqiyihq
..qiyhhmhmqq
.qihmhgihhmgq
.qhgmhsmhmhsq
qmgsgmssgmsgq
qgsqstdgsgqsq
qs.qgwbqgs.sq
..qqtwbdqqqq
.qhiwtbbhimgo
oyhhhmmggsgsbo
osggsswlltdbdo
.opfppbttbppaao
..oaafwllbffao
....oooooooo
""")

icon('contacts', """
...ooooo
..olccwbo.ooo
.olwttbtbozRro
.owbcllbobrrro
.oboococobclbo
.odbclcwococbo
..owclwobclwo
...obbo.owbo
..oqcclqoRzRo
.ofpqlqppoRRro
ofpppGppaorRro
opappaapaodrro
oaqpaapaaodoo
.ooooooooo
""")

mic = """
.....oooo
....ofufpo
...offpppao
...ofpaapao
...ofppppao
oo.ofpaapao.oo
oloofppppaoowo
owo.opppao.oto
.oto.oooo.obo
.obwo....otbo
..obwllwwtbo
...ooottoooo
.....olto
...oocllwoo
...oooooooo
"""
icon('mic', mic)
icon('micoff', mic, (0, 0, """
.oo
ozRo
.oRRo
..oRRo
...oRRo
....oRRo
.....oRRo
......oRRo
.......oRRo
........oRRo
.........oRRo
..........oRRo
...........oRRo
............oRRo
.............oro
..............o
""", 3))

icon('headphones', """
....ooooooo
..oolllwwwtoo
.owtbbbbbbboto
otoooooooooobo
owo.........owo
oto.........oto
obooo.....ooobo
oolfpo...ofppoo
owfpao...ofpato
owfpao...ofpato
otppao...opaabo
obpaao...opaabo
.ooooo...ooooo
""")

icon('screen', """
.oooooooooooooo
olclllwwwlwwwtbo
owqqqqqqqqqqqqbo
owquffppppppaqbo
otqffppppppaaqto
owqfppppppaaaqbo
otqppppppaaaaqbo
otqpppppaaaaaqbo
obqqqqqqqqqqqqdo
obtttttttttGhbdo
.ooooobwtoooooo
.....olwbo
...oocllwtoo
...ooooooooo
""")

icon('camera', """
.oooooo
olwlwwto..oo
owqqqqbo.ofo
otqffpooofpo
owqfppboppao
otqpaaoboaao
obttttdo.ooo
.oooooo
""")

icon('phone', """
.oooooooo
olclllwwto
owbbddbbbo
owqffpppqo
owqufpppqo
otqfpppaqo
owqpppaaqo
otqppaGaqo
otqpaGGGqo
owqaaapaqo
otqpppaqqo
otqqqqqqqo
owttGGttbo
obbbbbbbdo
.oooooooo
""")

icon('code', """
........oo
.......ofpo
...oo..ofao.oo
..olwo.opao.owo
.olto.ofao..obwo
olto..ofao...owo
oto...opao...oto
obwo.ofao...owbo
.obwoofao..owbo
..oboopao..obo
...oofao....o
....opao
.....oo
""")

icon('board', """
......ooo
.....olwbo
.ooooooooooooo
ocllllwwlwwwwto
owqqqqqqqqqqqbo
owqsgggsssgsqto
otqgccccccgsqbo
owqsgsgsgsgsqbo
otqgclclggssqto
otqsgggsgsccqbo
olllwwwwwlwwtto
.ooooooooooooo
...oto...oto
..owbo...owbo
..ooo.....ooo
""")

icon('door', """
....oooooo
..oollllltoo
.owtbbddbbtbo
owlbqqqqqqboto
owbqffppaaqdto
otqfpapaapaqbo
owqpaapaapaqbo
otqfpapaapaqbo
owqppappGGaqbo
otqppapacwaqbo
otqpaapaapaqbo
obqpaapaapaqdo
obqaaaaaaaaqbo
ollllllllllwto
obbbbbbbbbbbbo
oooooooooooooo
""")

icon('chat', """
..oooooooooooo
.olcclllllwwwwo
olcuuuuuuuuuclto
owcuuuuuuuuuclto
owcuuuuuuuuuclto
otcuqquqquqqucto
owcuqquqquqqucto
otcuuuuuuuuuclto
owccccccccccllbo
.obwllllllwwwbo
..oolwwooooooo
...olwo
...oto
...oo
""")

icon('notes', """
..ooooooooooo
.olccllwwwlwto
.opffffffpppao
oGopppppppppao
.oafcccccccpao
.oafclllclcpao
oGofcccccccpao
.oafppppppppao
.oappppppppaao
oGopppappapapo
.oaappppppaaao
.ooooooooooooo
oGocccccccRRlo
.obtwwwwwwRrbo
..oooooooooooo
""")

icon('cards', """
.....ooooooooo
....oLLVLLVVVvo
....oLVVVVVVVvo
..ooooooooooVvo
.olccllllltboVvo
.owwwwwwwwtboVo
oooooooooooboVo
ocuuuuuuclobooo
ocuuuyuuclobo
ocuuihiuclobo
ocuumgmuclooo
ocuusgsuclo
ocuuusuuclo
olcccccclwo
.ooooooooo
""")


icon('gear', """
.....ooooo
.....olcwo
.oo..owwto..oo
olwoowllwwoowwo
owllwwtttwwwtbo
.owwbooooobwbo
.owbo.....obwo
oolto.....otwoo
olwto.....otwto
obtwo.....owtbo
.ootwooooottoo
.owttwwwwwttwo
olwtobtttbobwbo
obo..owwbo..obo
.....obtbo
.....ooooo
""")

icon('brush', """
............oo
...........olwo
..........olwbo
.........olwbo
........olwbo
.......olwbo
......olwbo
.....ofpbo
....ocfao
..ooocpao
.ozRrooo
.ozRRro
.oRRro
oRrro
oooo
""")

icon('back', """
.....oo
....olwo
...olcwo
..olcwbo
.olcwwbooooooo
olcwwwwwwllllto
owwwwwwwwwwwtbo
obttwwttttttbbo
.obbwwbooooooo
..obtwbo
...obtbo
....obbo
.....oo
""")

icon('check', """
............oo
...........oyho
..........oyhgo
.........oyhgo
........oyhgo
.oo....oyhgo
oyho..oyhgo
ohihooyhgo
.ogihyhgo
..oghigo
...oggo
....oo
""")

icon('close', """
.oo.......oo
ozRo.....ozRo
ozRRo...ozRro
.orRRo.ozRro
..orRRoRRro
...orRRRro
....oRRRo
...ozRRRRo
..ozRrorRRo
.ozRro.orRRo
oRRro...orRRo
orro.....orro
.oo.......oo
""")

icon('plus', """
.....ooo
....oyyho
....oihgo
....ohhgo
.oooohhgoooo
oyyiyhhhhhimo
oihhhhhhhhmgo
ohmmmmhmmmmgo
.oooohmgoooo
....ohmgo
....ohmgo
....omgso
.....ooo
""")

icon('link', """
..oooooo.oooooo
.olcllwoofuffpoo
olwtttbooffpppao
oto.oooooooo.opo
owo.olllfffo.oao
oto.otwwppao.oao
obo.oooooooo.oao
obttttdooppppaao
.obbbbooooaaaaoo
..ooooo..ooooo
""")

icon('trash', """
....oooo
...olllto
.oooooooooo
ozzzRRRRRRro
orrrrbbrrrro
.oooooooooo
.owllwwwtbo
.owbtwbtwbo
.owbtwbtwbo
.owbtwbtwbo
.otbtwbtwbo
.otbtwbtwbo
.ottwwtttbo
.obbbbbbbdo
..oooooooo
""")

icon('search', """
...oooooo
..olcllwto
.olwbbbttbo
olwquffpabo
owbqufppaqto
owbqffppaqto
otbqfppaaqbo
otbqppaaaqbo
.obtqqqqbbooo
..obttttboGwo
...ooooooowwbo
..........obwbo
...........obwbo
............obto
.............oo
""")


# Stationery. Shared cut stock, brass fittings and painted inlays.
def study(name, *layers):
    draw(name, *[(3*x, 3*y, grid, 3) for x, y, grid in layers], study=True)


stock = """
.oooooooooooooooooo
olcccuuuuuucccccclbo
ocuuuuuuuuuuuuuuclto
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
ocuuuuuuuuuuuuuuclbo
occccccccccccccclwbo
olllllllllllllllwtbo
obttwwtttttwwttttbdo
.oooooooooooooooooo
"""

leaf = """
......qqqq
...qqqiyyq
..qiyyihhq
.qiyihhmgq
qiyihmgmsq
qhhmgmmsq
qhmghgsq
qggssqq
qsqqq
q
"""

ring = """
..ooo
.obwbo
oGclGo
obttbo
.oooo
"""

study('notebook', (6, 4, stock), (6, 3, """
.oooooooooooooooooo
owllllllwlllllllwwo
owqffffffppffffppbo
otqfpppppppppppapbo
owqfpqsssssssssppbo
owqppsppppppppqppbo
otqppsppppppppqppbo
owqppsppppppppqppbo
owqppsppppppppqppbo
otqppsppppppppqppbo
owqppsppppppppqppbo
owqppsppppppppqppbo
otqppsppppppppqppbo
owqppsppppppppqppbo
owqppsppppppppqppbo
otqppqaaaaaaaaqpabo
owqpppppppppppppabo
otqappppppppppaaabo
obqaaaaaaaaaaaaaado
.oooooooooooooooooo
"""), (12, 8, leaf), (12, 18, 'lGGGGGGl'), (6, 23, """
olcccccccccccccllwo
owllwwllllllllllwto
obbbbbbbbbbbbbbbbbo
.ooooooooooooooooo
"""), (18, 22, """
ooooo
ozRro
oRRro
oRrro
oroRo
oo.oo
"""), (3, 5, ring), (3, 11, ring), (3, 17, ring), (3, 23, ring))

deck = [(10, 3, stock.translate(str.maketrans('uclwtb', 'LLVVvv'))),
        (6, 6, stock.translate(str.maketrans('uclwtb', 'ffppaa'))),
        (2, 9, stock)]
rules = """
tttttttttttt
............
wwwwwww..www
"""
study('cards', *deck, (7, 11, leaf), (6, 23, rules), (20, 16, """
...ooooooo
..olcccllwo
..owttttwbo
...ooooooo
...offfpao
...ofpppao
..oofppaaoo
.olfpppppawo
ofuffpppppao
ofpppppppaao
opppaaaaaaao
oaaaqqqaaaqo
.oooooooooo
"""), (23, 24, """
..y
.yGy
..y
"""))

study('review', *deck, (6, 13, rules), (6, 18, rules), (6, 23, rules),
      (14, 14, """
....oooooooo
..ooqiyyyihgoo
.oqiyihhhhhhgso
.oyhmmggggmmhgo
oyhmgssssssgmhgo
oihgsqqqqqqsghgo
ohmgssssssssgmgo
ohmggggggggggmso
ommgssssssssgmso
ogmgssssssssgmso
.ogmggggggggmso
.oghhmmmmmmhgso
..ooggmmmggsoo
....oooooooo
"""), (16, 16, """
..........oo
.........ocuo
........ocuco
.......ocuco
.oo...ocuco
ocuo.ocuco
oluuocuco
.oluuuco
..oluco
...oo
"""))

study('quiz', (5, 5, """
..oooooooooooooooooooo
.olllwwwwllllwwwwlllwto
owtttbbtttttbbtttttttbo
owtbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
ottbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
ottbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
ottbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
ottbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
owtbbbbbbbbbbbbbbbbbtdo
otwtttttwtttttttwtttbdo
.obbbbbbbbbbbbbbbbbbbdo
..oooooooooooooooooooo
"""), (6, 6, stock), (10, 2, """
....oooo
...oGclwo
.ooowooGooo
olllGGGGGwwo
owttttttttbo
.obbbbbbbbo
"""), (12, 9, """
..ddddd
.dzzRRrd
dzRrrRRrd
dRrd.dRrd
.dd..dRrd
....dRrd
...dzrd
...dRrd
....dd
...dGGd
...dbbd
"""), (9, 21, """
sggs..tttttttt
g..g
sggs..wwwww
"""))

study('create', (4, 5, stock), (7, 9, """
pppppppppppp
pppppppppppp

wwwwwwwwww
..........
wwwwwww
..........
wwwwwwwwwwww
"""), (7, 18, """
..qqq
..qfq
qqqfqqq
qfffppq
qqqpqqq
..qpq
..qqq
"""), (13, 6, """
...........ooo
..........ozRro
.........ozRRro
........ofoRro
.......ouffoo
......oGoffo
.....ocGwoo
....ocGGtbo
...ocGGtbo
..ocGGtbo
.ocGGtbo
.olGtbo
.olwbo
oocbo
oobo
ooo
"""))



def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Verify every PNG without writing.')
    check = parser.parse_args().check
    for name, art in sprites.items():
        path = ROOT / (name + '.png')
        if not check:
            art.save(path, optimize=True)
        with Image.open(path) as png:
            if (png.mode != 'RGBA' or png.size != art.size or png.tobytes() != art.tobytes()
                    or set(png.getchannel('A').getdata()) != {0, 255}):
                raise SystemExit(f'Invalid or outdated sprite: {path}')
    print(f'Checked {len(sprites)} Willowbrook sprites.')


if __name__ == '__main__':
    main()

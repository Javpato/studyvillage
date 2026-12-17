"""Offline Willowbrook room grids. Run with Python 3.10+ and Pillow, --check to compare."""
from argparse import ArgumentParser
from pathlib import Path
from PIL import Image, ImageColor

ROOT = Path(__file__).resolve().parents[1] / 'app/public/sprites'
parser = ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
check = parser.parse_args().check
palette = {'.': (0, 0, 0, 0)}


def ramp(keys, codes):
    for k, code in zip(keys, codes.split(), strict=True):
        palette[k] = ImageColor.getrgb('#' + code) + (255,)


ramp('odbtwlc', '392e41 623f42 955841 bb7850 df9e64 f6cb8c fff1c7')
ramp('qsgmhiy', '204448 296256 38805a 5da35e 8ac85d b7dc68 e3ef88')
ramp('apfuz', '396574 529997 83d2ca fffbcc ff8993')
ramp('123456', '996245 be8554 d8a368 e9b978 f4ca89 ffdfa1')
ramp('JKL', 'ca8959 d69460 e3a76f')
ramp('GACFN', '79b863 85bf67 97cb68 68ac5f 599958')
ramp('rRe', '934453 c45a50 ee8956')


def canvas(w=384, h=216):
    global grid
    grid = [['.'] * w for _ in range(h)]


def put(x, y, tile, repeat=1, rows=1, flip=False):
    lines = tile.strip('\n').splitlines()
    for j, line in enumerate(lines * rows, y):
        for i, key in enumerate((line[::-1] if flip else line) * repeat, x):
            if key != '.' and 0 <= j < len(grid) and 0 <= i < len(grid[0]):
                grid[j][i] = key


def save(name):
    target = ROOT / (name + '.png')
    image = Image.new('RGBA', (len(grid[0]), len(grid)))
    image.putdata([palette[k] for row in grid for k in row])
    art = image.resize((image.width * 2, image.height * 2), Image.Resampling.NEAREST)
    # The original six-pixel signpost is centered between two art pixels.
    if name.startswith('portal-'):
        art.paste(art.crop((22, 0, 28, 16)), (23, 0))
        art.paste((0, 0, 0, 0), (22, 0, 23, 16))
    if check:
        with Image.open(target) as old:
            assert old.size == art.size and old.convert('RGBA').tobytes() == art.tobytes(), name
        print(name, art.size, 'OK')
    else:
        art.save(target, optimize=True)


canvas(22, 22)
put(0, 0, """
oooooooooooooooooooooo
dlwwwwwwwwwlwwwwwwwwbd
dwtttbbddddddddbttttbd
dbbbdddtwllllwbtddbbdd
dwbdotwloffffolwbodbtd
dtddowffofuufoffwodtbd
dwbdolufopfffofplodtbd
dwbdoddddddddddddodtbd
dtbdowttlwtttwtttodwbd
dlbdotwtbwtbtbwtbodlbd
dbddotwtbwtbtbwtboddbd
dwbdoddddbbbbbbbtodtbd
dtbdolwtbwtbtbwttodwbd
dwbdotttbwtbtbddtodtbd
dwbdotwtbwtbtduldodwbd
dtbdotwtbttbtdlwdodtbd
dwbdoddddbbbtbddtodwbd
dbddowttbwtbtbwttoddbd
dwtdobttbtwbtbttbodwtd
dbbdoddddddddddddodbbd
dwwwwllllllwwwwwwwwttd
oddddddddddddddddddddo
""")
save('room-door')

arrow = """
....cc....
...c66c...
..c6556c..
.c656656c.
c65b66b56c
bb.b66b.bb
...b55b...
...bbbb..."""
for route, up, field in [('res-to-community', True, 'R'), ('res-to-study', False, 's'),
                         ('community-to-res', False, 'a'), ('study-to-res', True, 'a')]:
    height = 14 if route == 'study-to-res' else 16
    canvas(26, height + 11)
    put(11, 0, 'dwb\ndtb\ndwb\ndwb\ndtb\nddb\ndwb\ndtb')
    put(1, 8, 'o', 24, height)
    put(2, 9, 'l'*22 + '\nwt'+'w'*18+'tb')
    put(2, 11, 'wbd' + field*16 + 'dbb', rows=height-6)
    put(2, height+5, 'tb'+'t'*18+'bb\n'+'d'*22)
    put(8, height//2+4, arrow if up else '\n'.join(arrow.strip().splitlines()[::-1]))
    for x in (3, 20):
        put(x, height//2+6, '.w.\nwcw\n.tb\n.d.')
    save('portal-' + route)

# Staggered oak boards. Grain, pin knots and joint marks are separate stamps.
oak = """
2LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL
2K3KKKKKKKKK3333KKKKKKKKKKKKKKKKKKK33333333KKKKK
JKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK
JKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK
JKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK
JKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK
2KJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK
2JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ
222222222222222222222222222222222222222222222222"""
knot = """
....JJJJJJ.........JJ
..JJ......JJJJJJJJ
JJ..J22J
...3....33333"""
# Half of a garden window, with leaded panes, willow fronds and gathered drapes.
window = """
...........ddddddddddd
..dddddddddtwllllllwww
.dlwwwwwwwwbttbbbbbbbb
dbbbbbbbbbdddooooooooo
..d66665ddwboapffffffd
..d5665e6dwbofffuufffd
..de565e5dwboffuuffffd
..de56e5Rdwbofuffffffd
..dRe5e5Rdwbofffffhuud
..dRe5eRrdwbofuffiihhd
..dr5eeRdowboffihhmmmd
..dr5eRrdobddddddddddd
...d55rdodwttttttttttb
...dRRrdodwbomhhmghmmd
...dlwbdodwbogmmggmmgd
...dwbddodwbosgsmggmsd
..dR5erdodwbopsgpgsgpd
..d5e5Rrdowbofpfpfpfpd
..de65eRrdwbopppffpppd
.dRe65e5Rdwbofppppfppd
.d5e56ReRdddoooooooooo
.dR5e5r5rdllllllllllll
.drRerrRrdwwwwtttttttt
..ddd.ddddbbbbbbbbbbbb
.....dbtwdbbbbbbbbbbbb
.....dbbbd............
......ddd............."""
post = """
odwwwwwbo
odtttttbo
odbbdbbdo
odwtwtbdo
odwtttbdo
odwtbtbdo
odttbtbdo
odwtwtbdo
odwtttbdo
odwtwtbdo
odwtttbdo
odttbtbdo
odwtwtbdo
odwtttbdo
odwtwtbdo
odwtttbdo
odttbtbdo
odwtwtbdo
odwtttbdo
odwbwtbdo
odwtwtbdo
odwtttbdo
odwtwtbdo
odwtttbdo
odbbbbbdo
odlwwwwbo
odtttttbo
odbbbbbdo
odttwtbdo
odttttbdo
odbbbbbdo
odddddddo"""

# Woven river diamonds and gilt leaf corners.
braid = """
qqqqqqqqqqqq
pppppppppppp
assssslsssss
asssslplssss
allslpfplssl
asssslplssss
assssslsssss
aaaaaaaaaaaa
pppppppppppp
ssssssssssss"""
leaf = """
......p...
.....pf...
.....p....
....ps..pp
....psppff
..p.psppps
..fpppsss.
..fp......
..ps......
.p........"""
rose = """
...........p...........
..........plp..........
..........plp..........
.....pp..plflp..pp.....
.....pfp.plflp.pfp.....
......pfpplflppfp......
......sppplflppps......
...pp...ppplppp...pp...
....pfpp..plp..ppfp....
.....pppppplpppppp.....
.ppppppppplclppppppppp.
pllllllllccuccllllllllp
.ppppppppplclppppppppp.
.....pppppplpppppp.....
....pfpp..plp..ppfp....
...pp...ppplppp...pp...
......sppplflppps......
......pfpplflppfp......
.....pfp.plflp.pfp.....
.....pp..plflp..pp.....
..........plp..........
..........plp..........
...........p..........."""


def transpose(tile):
    return '\n'.join(map(''.join, zip(*tile.strip().splitlines(), strict=True)))


def reverse(tile):
    return '\n'.join(tile.strip().splitlines()[::-1])


def carpet(x, y, w, h, dye):
    def weave(dx, dy, tile, count=1, rows=1, flip=False):
        put(x+dx, y+dy, tile.translate(dye), count, rows, flip)

    put(x, y+2, '1', w, h)
    weave(0, 0, 's', w, h)
    weave(0, 0, braid, w//12)
    weave(0, h-10, reverse(braid), w//12)
    for side in (False, True):
        dx = w-10 if side else 0
        weave(dx, 0, transpose(braid), rows=h//12, flip=side)
        for dy in (0, h-10):
            weave(dx, dy, 'qqqqqqqqqq\nqppppppppq\nqpssllsspq\nqpslfflspq\nqplfcuflpq\nqplfucflpq\nqpslfflspq\nqpssllsspq\nqppppppppq\nqqqqqqqqqq')
        weave(w-22 if side else 12, 12, reverse(leaf), flip=side)
        weave(w-22 if side else 12, h-22, leaf, flip=side)
    for dx in range(24, w-20, 12):
        for dy in range(17, h-14, 12):
            if abs(dx-w//2) > 14 or abs(dy-h//2) > 14:
                weave(dx, dy, '.a\nasa\n.a')
    weave(w//2-11, h//2-11, rose)

for name in ('house-interior-mint', 'house-interior-peach', 'terrain-study'):
    study = name == 'terrain-study'
    peach = name.endswith('peach')
    ramp('VWY', 'd79674 f6c292 ffdba4' if peach else
         '739d88 a5caa1 c8dfac' if study else '98bea0 bfdbac e2edbc')
    canvas()
    for row, start in enumerate([8, 29, 17, 40, 24, 2, 19, 34]*3):
        y = 33+9*row
        board = oak if row % 3 else oak.translate(str.maketrans('KLJ', '3LJ'))
        put(-start, y, board, 9)
        for x in range(0, 384, 96):
            put(x-start+10, y+3, knot if (x//96+row) % 4 == 1 else 'JJJJJJJ...JJ')
            put(x-start+68, y+4, '...33333333..33\nJJJJJ')
    put(0, 0, 'VYWWWWWW', 48, 33)
    put(0, 0, 'o\nw\nt\nb\nd\nV', 384)
    put(0, 24, 'l\nt\nd', 384)
    put(0, 27, 'dwtbbbtb', 48, 4)
    put(0, 31, 'b\nd\no\n1\n2', 384)
    for x in (4, 92, 187, 283, 371) if not study else (4, 75, 141, 234, 300, 371):
        put(x, 1, post)
    drape = str.maketrans('rRe56', 'qgapf') if peach else {}
    for x in ([45, 114, 270, 339] if study else [65, 319]):
        put(x-22, 3, window.translate(drape))
        put(x, 3, window.translate(drape), flip=True)
    for side in (False, True):
        put(371 if side else 0, 33, 'odbtwtbtbdo12', rows=183, flip=side)
        for y in range(34, 210, 24):
            put(374 if side else 0, y, 'odbbbbbbdo\nodwwwwwwdo\nodbtltbbdo\nodbbbbbbdo', flip=side)
    put(0, 206, 'o\nl\nw\nt\nb\nb\nd\nd\no\no', 384)
    put(0, 207, 'd' + '.'*23, 16, 5)
    # Sunlit boards below the side windows, retaining their joints and grain.
    ramp('DEHIOT', 'ce925d e3a46b ebaa72 f3ba80 f2b879 f9c58b')
    sun = dict(zip('2JKL34', 'DEHIOT', strict=True))
    for center in ([45, 339] if study else [65, 319]):
        for step in range(17):
            for line in grid[36+step*10:46+step*10]:
                left = center-16+step
                right = center+16+step+step//2
                line[left:right] = [sun.get(k, k) for k in line[left:right]]
    if study:
        carpet(96, 74, 192, 72, {})
    else:
        carpet(126, 105, 132, 60, str.maketrans('qsapf', 'drR56') if peach else {})
        put(179, 206, 'd\nt\nb\no\nq\nq\nq\nq\nq\nq', 26)
        put(172, 190, 'd\nl\nt\nt\nt\nt\nt\nb\nd', 40)
        put(173, 192, 'bw', 19, 5)
    save(name)

# Open-air court. Keep both paths flush with the paving, including the south exit.
canvas()
put(0, 0, 'G', 384, 216)
grass = """
....AAAACCA....A
..AAAAAA..AAAAAA
AAAA..AAAAAAA
..AAAAAAA
.........A...C
........A.C.A
.........FFAF"""
blooms = """
...h....u......z
..hm...uyu...uzlz.h
..gm....m..h...m.hm
.hsgm..hgmmgh.mg.m..i
.mgsgm.gggsgmggsgm.hm
..Nssgsssggsgsgggggm
...NNNNNNNNNNNNNNNN"""
for y in range(0, 216, 39):
    for x in range(0, 384, 60):
        put(x+4, y+5, grass)
        put(x+34, y+23, grass, flip=True)
        for dx, dy in [(6, 28), (32, 9), (50, 16), (19, 20)]:
            put(x+dx, y+dy, 'C..A\n.AG.C\n.FAF\n..F')
        put(x+26, y+33, '.u...y\nuyu.hmh\n.m...m')
for x, y in [(10, 48), (35, 44), (6, 61), (92, 23), (112, 21), (163, 24),
             (240, 22), (262, 24), (310, 18), (342, 46), (365, 49), (10, 169),
             (32, 173), (65, 196), (131, 190), (148, 193), (218, 191),
             (272, 198), (321, 188), (332, 170), (354, 167)]:
    put(x, y, blooms, flip=x > 192)
lip = """
....F.....FFFG....G..F..
FFFGFF..FNNNNFFFFFGFFFNN
NNNFFNNN233322NNNFFNNN23
222NN222344443222NN22234
443223444444544432234444
444334444444444443344444"""
put(0, 95, '4', 384, 28)
put(0, 92, lip, 16)
put(0, 120, reverse(lip), 16)
put(174, 178, 'FN234'+'4'*26+'432NF', rows=38)
for x in (4, 25, 42, 332, 358, 376):
    put(x, 101+x%7, '.65555....55\n5444445..4445\n.33333....33')
    put(x-3, 115, '.55555\n.33333')
for y in (190, 202, 212):
    put(179, y, '65555.....5555555.....555\n43333.....3333333.....333')

# Limestone field, terracotta coping and glazed inlay.
slab = """
3666666555555555
4555555555555555
4555555555555555
4555555555555555
4555555555555555
4555555555555555
4555555555555555
4444444444444444"""
border = """
dddddddddddd
bllllllwwwww
btwwwttttttt
bttttttttttt
bbbbbbbbbbbb
aapppppppppp
asgggfgggggs
apggfcfggggp
asgggfgggggs
aaaaaaaaaaaa
333333333333
666666666666"""
put(54, 33, '2', 276, 154)
for row in range(19):
    put(54+row%2*8, 33+8*row, slab, 17-row%2)
    for x in range(67, 315, 64):
        put(x+[2, 22, 38, 9, 47][row%5], 36+row*8, '...66...6\n.66....4')
put(54, 33, border, 23)
put(54, 173, reverse(border), 23)
for x in (54, 318):
    put(x, 37, transpose(border), rows=12, flip=x==318)
    for y in (33, 173):
        put(x, y, """
dddddddddddd
dlwwwwwwwwbd
dwqaaaaaaqtd
dwassffssatd
dwasfccfsatd
dwafcwwcfatd
dwafcwwcfatd
dwasfccfsatd
dwassffssatd
dtqaaaaaaqtd
dbbbbbbbbbbd
dddddddddddd""")
put(54, 95, slab, rows=3)
put(314, 95, slab, rows=3)
put(176, 173, slab, 2, 2)
for y in (95, 119):
    for x in (54, 318):
        put(x, y, 'bwwwwwwwwwwb\nbttttttttttb\ndddddddddddd')
for x in (54, 318):
    put(x, 122, '\n'.join(transpose(border).splitlines()[:5]), flip=x==318)
# Mirrored quarter of the meeting circle.
arc = """
..........................................233333333333333333
......................................2333222666666666666666
..................................23332226666
...............................233226666
............................23322666
.........................23322666
.......................2322666
.....................232266
...................232266
.................232266
...............232266
..............32266
............23266
...........3266
..........3266
.........3266
........3266
.......3266
......3266
.....3266
....3266
....326
...3266
...326
..3266
..326
.3266
.326
.326
3266
326
326
326
326
326
326"""
for flip in (False, True):
    for bottom in (False, True):
        for j, line in enumerate(arc.strip().splitlines()):
            put(192 if flip else 132, 140-j if bottom else 69+j, line.ljust(60,'.'), flip=flip)
put(181, 94, rose.translate(str.maketrans('pflcu','2346c')))
for x, y in [(130, 102), (250, 102), (189, 66), (189, 138)]:
    put(x, y, '...b\n..bwb\n.bwlwb\nbwlclwb\n.bwlwb\n..bwb\n...b')
# Recessed water panel.
put(165, 152, 'd', 54, 24)
put(166, 153, 'w\nb\nq\na', 52)
put(166, 157, 'p', 52, 16)
put(166, 173, 'f\nw', 52)
for x in (166, 216):
    put(x, 154, 'bt', rows=20)
for x,y in [(170, 158), (199, 161), (182, 167), (206, 170), (173, 164)]:
    put(x, y, '...fff..f\n.ff.....\n......aaa')
save('terrain-community')

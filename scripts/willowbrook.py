"""Willowbrook sprite sources. Run with Python 3 and Pillow from any directory.
Each letter is one art pixel (two screen pixels unless marked). Dots leave
the underlying layer intact. Sprite anchors follow app/src/world/draw.ts.
"""
from argparse import ArgumentParser
from pathlib import Path
from PIL import Image, ImageColor

ROOT = Path(__file__).resolve().parents[1] / 'app/public/sprites'
parser = ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true', help='Compare the grids with the installed PNGs without writing.')
check = parser.parse_args().check
colors = {}
def ramp(keys, values):
    colors.update(zip(keys, map(lambda c: ImageColor.getrgb('#'+c), values.split()), strict=True))

ramp('odbtwlc', '392e41 623f42 955841 bb7850 df9e64 f6cb8c fff1c7')
ramp('qsgmhiy', '204448 296256 38805a 5da35e 8ac85d b7dc68 e3ef88')
ramp('apfuz', '396574 529997 83d2ca fffbcc ff8993')
ramp('X', '20314355')

def canvas(w,h,base=None):
    global art
    art = Image.new('RGBA',(w,h),colors.get(base))

def stamp(x,y,rows,n=2,flip=False):
    for j,row in enumerate(rows.strip('\n').splitlines()):
        for i,k in enumerate(row[::-1] if flip else row):
            if k!='.':
                art.paste(colors[k],(x+i*n,y+j*n,x+(i+1)*n,y+(j+1)*n))

def save(name):
    target = ROOT / (name + '.png')
    if name == 'terrain-residential':
        assert art.getchannel('A').getextrema() == (255, 255)
    if name.startswith('house-exterior'):
        bodies = [art.crop((x, 39, x+160, 160)).tobytes() for x in range(0,640,160)]
        assert len(set(bodies)) == 1, 'Only the plume should move'
    if check:
        with Image.open(target) as installed:
            if installed.size != art.size or installed.convert('RGBA').tobytes() != art.tobytes():
                raise SystemExit(f'Sprite differs from source: {name}')
    else:
        art.save(target, optimize=True)

# Pollarded willow. Root flare at (32,48); separate pendant sprays.
willow = """
............ssggsss
.........ssgihhihmmgs
.......sgihiyyihhmhhmgss
.....sghiyyiihhmmhmhmmggs
....shiyihhhmmgmmmgmmhhmgs
...shihhmmmgghhhmgggmhmhmgs
..sihhmgghhhiyihhmgggmhmmmgs
..hihmgshiyihhhmhmmsggmmgmgs
.shhmggshihhmmmgmmhmgsgmgsmgs
.himgsgmihmmggmgghmmgqgmgsghs
shhmgqghhmgsgqmgsmmmgsgmgsghgs
ghmgssghmgqsgqggsghmgsgsgqgmsg
ghmgqsgimgqsgqgsqsmhgsqsmsghsg
mhsgqsmhmqssqqqqqsgmgqqsgqgm.s
gm.gqsgmgqsbqqqqdsghsqqsgqsg.s
gm.sqsgmgqstbqqdbsgmgqsgs.sg
.g..gsghs.sdtbdbtsggs.sg..sg
.g..gsghs..odwtbdsg.s.gs...g
.s..g.sg...odwtbo.g...gs...s
....s.sg...obwtbo.s...s
.......g...otwtbd
.......s...obtbbdo
..........odwbtbbdo
.........obwbdobbtbo
.......smbddo..oddbmgs
"""
spray = """
..i
.ihh
.him
ihmg
hmgm
gm.g
.h.g
.m.s
.g
.s"""
for idx,leaves in enumerate(['296256 38805a 5da35e 8ac85d b7dc68 e3ef88',
                             '24565a 297469 439770 73bc76 a1d674 d6ed88',
                             '375e50 55844e 81ac50 aec953 dddc65 ffe58a']):
    ramp('sgmhiy',leaves)
    canvas(64,64)
    stamp(10,48,'..XXXXXXXXXXXXXXXX\nXXXXXXXXXXXXXXXXXXXXXX\n..XXXXXXXXXXXXXXXXXX')
    stamp(2,2,willow)
    for x,y in [[(6,12),(42,10)],[(20,10),(50,16),(2,20)],[(10,10),(34,12),(48,22)]][idx]:
        stamp(x,y,spray)
    stamp(12,44,'.h..............h\nihm............ihm\nmgsg..........smgg')
    # Willow catkins, streamers and a pair of flower clusters under the roots.
    for x,y in [[(16,12),(30,24),(48,16)],[(14,24),(34,16),(50,20)],[(24,10),(12,20),(46,24)]][idx]:
        stamp(x,y,'.y..i\niii.h\n.hm.m\n.g..g\n.s..s')
    stamp(10,44,'.u..i........z..u\nhymhg.......hymhi\n.gs..........sgg')
    save('world-tree-'+str(idx))

ramp('sgmhiy','296256 38805a 5da35e 8ac85d b7dc68 e3ef88')

canvas(24,48)
stamp(2,0,"""
....wo
...obdo
..oaaaqo
.oapaaqoo
odwwwwwbdo
.odluuldo
..blculd
..bwllwd
..oddodo
...owdo
..odwddo
...oado
....ao
....ao
....ao
....ao
...owdo
...oado
..odabdo
..oaaqqo
.oooooooo
.XXXXXXXX
""")
stamp(13,25,'.dddddddd\n.dbwwwwbd\n.qffffffq\n.qfcuucfq\n.qfcwucfq\n.qffccffq\n.qpffffpq\n.qpappapq\n.qp.aa.pq\n.q..aa..q',1)
save('street-lamp')

# Cottage modules. Slate or clay shingle ramp, shared limewash and oak.
window = """
..dddddddd..
.dbwwwwwwbd.
dbolllblllbd
dbofflbfflbd
dbopflbpflbd
dbolllblllbd
dbbbbbbbbbbd
dboouubouubd
dbouclbuclbd
dbolwwblwwbd
dboddddddodd
.mguzgimuzm.
ihszlgshzlgm
sgmgshmgsmgs
dwwwwwwwwwbd
.dbtbbbtbbd.
..dddddddd..
"""
door = """
....oooooo....
..odwwwwwwdo..
.obwloooowwbo.
odwouuouuooddo
obouluoulucobo
owouuuoucuuobo
oboooooooooodo
owobttbttbtdbo
obowttwttwtdbo
owowbtwttwtdbo
obowttwttwtddo
owowttwttwtdbo
obowttwttuodbo
owowttwttwtdbo
obowbtwttwtddo
owobttbttbtdbo
oboooooooooodo
"""
gable = """
.........oo
........oLWo
.......oLWRRo
......oLWRBRDo
.....oLWRBwBRDo
....oLWRBlclBRDo
...oLWRBllwllBRDo
..oLWRBlldddllBRDo
.oLWRBlldfffdllBRDo
oLWRBllldpfpdlllBRDo
oRDBlllldddddlcllBDDo
..dbwwwwwwwwwwwwbd
...oddddddddddddo
"""
# Turquoise leaded glass and a sculpted timber arch.
glass = '''
.....ooooo
....olcccwo
...olccbcwwo
..olccubucwwo
.otccffbffccbo
otccffpbpffccbo
obbbbbbdbbbbbbo
oLauffpbpffapBo
oLafpapbpapapBo
oLapffpbpffppBo
oLBBBBBBBBBBBBo
odwwwwwwwwwwwdo
..ddddddddddd
'''
ivy = '''
..s..ghm
shmgghihs
.gihmmhgs
.smhggsg
..gs.ihs
.ihs.hmgs
shmg..sg
.sg..mh
..hm..g
..mg
..s'''
shutter = '''
dddo
dRRD
dWBo
dRBo
dWBo
dRBo
dWBo
dRBo
dWBo
dRBo
dRBo
dddo'''
for theme,roof in [('peach','693749 a74143 ce5540 ef7746 ffa768'),
                   ('mint','323953 345669 33777c 4e9d92 8dcab0')]:
    ramp('DBRWL',roof)
    canvas(640,160)
    for frame in range(4):
        x=frame*160+12
        stamp(x+6,143,'X'*54+'\n'+'X'*54+'\n..'+'X'*50)
        # Studs, plaster, foundation
        wall=['dbt'+'w'*47+'tbd','dwt'+'l'*47+'tbd']
        wall+=['dwb'+'c'*47+'tbd']*20
        wall+=['dbt'+'l'*47+'tbd','db'+'t'*49+'bd','od'+'b'*49+'do',
               'd'+('pppppaaa'*6)+'aadd','o'+('aaaqaaaa'*6)+'qqdo','o'*53]
        stamp(x+8,88,'\n'.join(wall))
        stamp(x+14,96,window)
        stamp(x+84,96,window)
        stamp(x+47,106,door)
        stamp(x+43,140,'d'+'l'*16+'d\nd'+'t'*16+'d\no'+'d'*16+'o')
        stamp(x+38,114,'odo\nbwb\nlul\nwlw\nodo')
        stamp(x+88,39,"""
odddddddo
obwwwwtbo
odddddddo
.dbtttbo
.dttbbbo
.dbtttbo
.dttbtbo
.dbtttbo
.dbtttbo""")
        # Staggered courses and flared eave
        for row,inset in enumerate([8,7,6,5,4,3,2,0]):
            width=61-2*inset
            def tiles(pattern):
                offset=(row%2)*2
                return (pattern*17)[offset:offset+width-4]
            stamp(x+2*inset,54+row*4,'oL'+tiles('WWWRWWRRWRRR')+'Bo\noW'+tiles('RRRBRRBB')+'Do')
        stamp(x+16,50,'o'+'D'*43+'o\no'+('LLLW'*10)+'WWBo')
        stamp(x,86,'o'+'B'*59+'o\no'+'D'*59+'o\n..o'+'d'*55+'o')
        # Timber braces under the eaves and hinged painted shutters.
        for offset,mirror in [(6,False),(99,True),(37,True),(76,False)]:
            stamp(x+offset,92,'dbbbbbbb\ndwtwtbd\ndbtbd\ndtbd\ndbd',flip=mirror)
        for offset in (6,38,76,108):
            stamp(x+offset,98,shutter)
        if theme=='mint':
            # Bell tower over a carved clock; climbing vines on the left corner.
            stamp(x+37,40,'''
...........oo
..........oLWo
.........oLWRBo
........oLWRRBDo
.......oLWRRRBBD o
......oLWRRDRRBBD o
.....oLWRBowl oRBBD o
....oLWRBoldbwoRBBD o
...oLWRBodwccwdoRBBD o
..oLWRBoldcccclwoRBBD o
.oLWRBolducbuucdwoRBBD o
oLWRBolwducbuucdwloRBBD o
oRRBolwwduuwbbudwwloRBD o
oDBolwwldcuuilcdlcwloBD o
..odlllcwdccc dwclllldo
...dwwllllbbbllllwwwd
...dbttttttttttttttbd
....oddddddddddddddo'''.replace(' ',''))
            stamp(x+3,84,ivy)
            stamp(x+7,105,ivy,flip=True)
            stamp(x+101,87,ivy,flip=True)
            stamp(x+5,95,'z.u\nlyu\n.g.')
            stamp(x+41,96,'odd'+'d'*13+'do\nob'+'t'*14+'bo\n.o'+'d'*14+'o')
        else:
            # Twin roof windows, striped bay canopies and a sunroom over the door.
            for off in [16,76]:
                stamp(x+off,53,glass)
                stamp(x+off-5,94,'o'+'RRcc'*3+'RRco\no'+'WWcc'*3+'WWco\no'+'RRll'*3+'RRlo\n.'+'BBww'*3+'BBw')
            stamp(x+42,75,gable)
            stamp(x+5,124,'..shhgs\n.shihmsg\n.gmgmssg\n..dbbbd\n..dwtbd\n...ddd')
            stamp(x+102,122,'..hi.hh\n.ihmshhs\n.hmgmgmg\n..gsqgs\n..dbbbd\n..dwtbd\n...ddd')
        # Brass knob and a teal half-glazed front door.
        stamp(x+51,120,'oRRBRRRBRo\noWRBWRRBRo\noRRBRRRBRo\noRRBRRRBlo\noRRBRRRBRo\noWRBWRRBRo\noRRBRRRBRo\noBBBBBBBBo')
        for dx,dy,puff in [(0,0,'cc\n.c'),(-4,-7,'.ccc\ncccc\n.cc'),(-9,-16,'.ccc\nccccc\n.ccc')]:
            stamp(x+96+dx+[0,-2,-3,1][frame],34+dy-frame*2,puff)
    save('house-exterior-'+theme)

# Hedges and wildflowers. Keep space around the localized sign.
hedge="""
....ihh..i
..ihhihihhh
.ihhmhmhihhm
.hhmhmgmmhmgm
mmgmmmgmgmmgg
.gggssggggss
..XXXXXXXXX"""
flowers="""
....u
.z.ulu..i
zlz.u..hm
.zm.g.ihg
.hggmgmg"""
fence="""
.l...l...l
lcl.lcl.lcl
lwl.lwl.lwl.
lwlwlwlwlwlw
twtttwtttwtt
twb.twb.twb.
.bt..bt..bt.
.XX..XX..XX."""
canvas(128,104)
# The same plot faces the road from either row, so leave both gates clear.
for x in [4,28,76,100]:
    stamp(x,2,fence)
    stamp(x,88,fence)
for x,y in [(0,8),(98,6),(78,11),(4,76),(98,78)]:
    stamp(x,y,hedge)
for x,y in [(6,12),(90,13),(14,80),(106,80),(6,50),(104,40)]:
    stamp(x,y,flowers)
stamp(54,50,'..dwbd\n'*9+'XXXXXXX')
stamp(25,21,'..'+'d'*34+'\n.d'+'l'*34+'d\ndw'+'w'*34+'wd\n'+
      ('dt'+'c'*34+'bd\n')*11+'db'+'t'*34+'bd\n.d'+'d'*34+'d\n..'+'X'*35)
stamp(54,72,'.lllllll\nwwwwwwwwb\n.bbbbbbb\n\n...lllllll\n..wwwwwwwwb\n...bbbbbbb')
stamp(17,34,'.hm...\nhiims.\nsghg..\n.ggmg.\n.smghm\n...sg.')
stamp(96,40,'..h..i\n.ihmhh\n..gmgs\n.hmgs.\n..s...')
stamp(44,14,'.....sss.gh\n....shmggmhg\n....gmhhgsgs\n.....sggs')
save('plot-empty')

ramp('GACFN','79b863 85bf67 97cb68 68ac5f 599958')
ramp('123456','996245 be8554 d8a368 e9b978 f4ca89 ffdfa1')
canvas(768,432,'G')
# Bake contact shadows into the opaque ground.
ramp('X','568c51')
meadow="""
.......AAAAA........AC
....AAAAACCAAAA..ACC.A
..AAAAAAA..AAAAAAAA
AAAAA..AAAAAAAAAA
..AAAAAAAAA..AA
......AAA"""
tuft="""
C...A
.A.C..A
.FAF.F
..FF"""
for y in range(0,432,96):
    for x in range(0,768,128):
        for dx,dy in [(6,8),(72,51),(-12,68),(88,0)]:
            stamp(x+dx,y+dy,meadow,flip=dy==51)
        for dx,dy in [(4,55),(36,12),(55,68),(106,33),(92,77),(16,47)]:
            stamp(x+dx,y+dy,tuft)
        stamp(x+76,y+27,'..u\n.uyu...y\n..m...hm\n..F..F')
        stamp(x+28,y+84,'..CC...A\nAA...A')
for x,y in [(23,146),(157,154),(276,138),(448,159),(596,163),(693,142),
            (136,265),(322,266),(495,272),(650,253),(737,329),(26,362),
            (193,342),(277,78),(457,56),(554,103),(552,338)]:
    stamp(x,y,hedge)
    stamp(x+10,y+6,flowers)

# Road beds, grass lips and small groups of worn pavers.
lip="""
....F.....FFFG....G..F..
FFFGFF..FNNNNFFFFFGFFFNN
NNNFFNNN233322NNNFFNNN23
222NN222344443222NN22234
443223444444544432234444
444334444444444443344444"""
stone="""
.65555....55
5444445..4445
.33333....33"""
for x in [104,384,664]:
    for start in [118,242]:
        stamp(x-11,start,('23444444432\n'*36))
        for y in range(start+6,start+56,14):
            stamp(x-7,y,'.55555\n5444445\n.33333',flip=y%4==0)
stamp(218,0,('234'+'4'*16+'432\n')*216)
for y in range(8,432,28):
    stamp(225,y,stone)
    stamp(239,y+12,stone,1)
stamp(0,190,('4'*384+'\n')*27)
for x in range(0,768,48):
    stamp(x,184,lip)
    stamp(x,238,'\n'.join(lip.strip().splitlines()[::-1]),flip=True)
    dx,dy=[(6,202),(18,224),(5,216),(22,200),(2,228),(16,210),(10,222)][x//48%7]
    stamp(x+dx,dy,stone)
    stamp(x+30,218 if x%96 else 204,stone,1)
    stamp(x+4,209 if x%96 else 231,'55..5....3...33',1)
for x in [12,54,138,178,300,322,440,516,586,612,706,752]:
    stamp(x,180,tuft)
    stamp(x-6,184,'..GFFFF..F\nGGFFNFNFFF\n.FNN2N2NN\n..22332')
    stamp(x-8,238,'..32.3\n.22NN22\nFNNFFNF\n.FGGFF')
    stamp(x,246,tuft)
for x,w in [(104,18),(240,38),(384,18),(664,18)]:
    for y in [184,236]:
        stamp(x-w//2,y,('4'*(w//2)+'\n')*8)
        stamp(x-7,y+3,'.655555\n5444444\n.33333')
# Compass rose at the plaza
rose="""
...........2
..........262
.........25632
......22245634222
....223345563443322
...23455455634455432
...24555455634455542
...24444335633344442
..23333332lll23333332
.25555552luuul25555552
266666662luyul244444442
.24444442luuul24444442
..23333332lll23333332
...24555435633455542
...24555435633455542
...23455435633455432
....223344563443322
......22245634222
.........25632
..........232
...........2"""
stamp(361,196,rose)

ramp('vkjre','326783 38889d 49a9b5 76d1ca b1efdc')
bank="""
....FF...........F
FFFGNNFF..FF..FFNNFFFGFF
NNNNbbNNFFNNFFNNbbNNNFNN
bbbtwwbtNNbbNNbtwtbbNNbb
ttbbttbbttwtbbttbtbbtttt
bbdddbbbbtbbttbdddbbttbb
vvvkvvdddbbdddvvkvvvddvv
kkjjkkvvvddvvvkkjjjkvvkk
jjjjjjkkkvvkkkjjjjjjkkjj"""
for x in range(0,768,48):
    stamp(x,396,bank)
    stamp(x,414,('j'*24+'\n')*9)
    stamp(x,0,'\n'.join(bank.strip().splitlines()[::-1]))
    stamp(x,416,'....rrr......reeer\n..rr...r.......rr\n.....................rr')
    stamp(x+8,426,'kkk...k......rrr\n..........rrr...rr')
for x in [8,36,149,179,308,470,510,590,714]:
    stamp(x,386,'..b...b\n..t...t\n..m.h.m..h\nh.m.h.m.h\n.mgmhmgm\n..ggsgg')
    stamp(x+18,416,'....z\n...zuz\n.hhhyhh\nhmm..mmm\n.gggggg\n..kkkkkk')
for x in [0,42,110,184,268,310,418,506,552,664,744]:
    stamp(x,3,'..rrr..reeer\nr...r..rr',1)
for x in [0,66,170,274,298,410,522,692,746]:
    stamp(x,388,hedge)
    stamp(x+6,390,flowers)
# Boardwalk follows x=240 through both exits.
for start,end in [(0,26),(384,432)]:
    for y in range(start,end,8):
        stamp(216,y,'d'+'l'*22+'d\ndtwwwwttwwwwwwwwttwwwwbd\ndbttttttttttttttttttttbd\n'+'d'*24)
    for x in [210,260]:
        stamp(x,start,'dwtbd\n'*((end-start)//2))
        for y in range(start,end,24):
            stamp(x-2,y,'..ddd\n.dllld\ndlcwwld\ndlwttld\n.dwwwd\n.dbtbd\n.dbtbd\n.ddddd')
save('terrain-residential')

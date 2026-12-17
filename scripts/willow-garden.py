"""Garden collection. One cell per game pixel. Run manually with Python and Pillow."""
from pathlib import Path
from PIL import Image,ImageColor
import sys
root=Path(__file__).resolve().parents[1]/'app/public/sprites'
colors={}
def palette(keys,hexes):
    colors.update(zip(keys,[ImageColor.getrgb('#'+c) for c in hexes.split()],strict=True))
palette('odbtwlc','392e41 623f42 955841 bb7850 df9e64 f6cb8c fff1c7')
palette('qsgmhiy','204448 296256 38805a 5da35e 8ac85d b7dc68 e3ef88')
palette('apfuz','396574 529997 83d2ca fffbcc ff8993')
palette('Xnkvre','20314355 3e4158 716989 a89ab4 c54754 f0755b')
def put(x,y,rows,flip=False):
    for j,line in enumerate(rows.strip('\n').splitlines()):
        for i,k in enumerate(line[::-1] if flip else line):
            if k!='.':
                assert 0<=x+i<32 and 0<=y+j<32,(x,y,line)
                art.putpixel((x+i,y+j),colors[k])
def start(shadow='....XXXXXXXXXXXXXXXXXXXX\n..XXXXXXXXXXXXXXXXXXXXXXXX\n.....XXXXXXXXXXXXXXXXXX'):
    global art
    art=Image.new('RGBA',(32,32))
    put(2,26,shadow)
def save(id):
    path=root/(id+'.png')
    result=art.resize((64,64),Image.Resampling.NEAREST)
    if '--check' in sys.argv:
        assert result.tobytes()==Image.open(path).convert('RGBA').tobytes(),id
    else:result.save(path,optimize=True)
tuft="""
..i..h.
h.hmhm.
mhmgmgs
.sgggs
"""
def grass():
    put(4,24,tuft)
    put(21,24,tuft,True)
def trunk():
    put(8,13,"""
.d.........do
.td.......dbo
.btd.....dbbo
..btd...dobd
..dbbdoottbo
...dbtwttbo
....obtwtbo
....obtwbbo
....owttbbo
....obwtbbo
....otwtbbo
...odwtbobdo
..dbwtbdbbtdo
.obtbdbo.obtdo
oddo.bo...oddoo""")
    grass()
crown="""
.....sssggs
...ssihiyihgs
..shiyyihhhmgs
.shiihhhmhgmgss
.hihmhgmhihhmmgs
shhgmhhihhmgmgss
gmhghihhmgggmms
sghhmhhmgmhmgsgs
.gmmgmgggmmggqs
.sgsgmgqmggssq
...qqssqgsqq
"""
def tree():
    start();trunk()
    for x,y in [(2,8),(14,7),(8,1),(1,11),(15,11),(8,8)]:put(x,y,crown,x>8)
tree();save('oak')
palette('qsgmhiy','613651 893e60 b84f69 df6a7b f6959a ffc6b8 ffe9d2')
tree()
for x,y in [(7,12),(15,4),(22,12),(14,14),(25,16),(5,17),(17,9)]:
    put(x,y,'.c.\ncuc\n.l.')
palette('qsgmhiy','204448 296256 38805a 5da35e 8ac85d b7dc68 e3ef88')
grass();put(6,27,'z....z...z....z..z');save('cherry')
start();grass()
put(10,9,"""
.......ottdo
.......odwto
.......otbbo
......otwtbo
......obtbdo
.....otwwbo
.....obtbdo
....otwwbo
....obtbdo
...otwwbo
...obtbdo
..otwwbo
..obtbdo
.otwwbo
.obtbdo
.otwwbo
.otbtbdo
obtwttbo
oddodddoo""")
leaf="""
........sssggs
.....ssmyihhmgs
...sghiiihmgmmm
..shihhghmgsgmg
.shihmgmgssq.gs
.hmgmg.gs.q...s
shggs..q
ggqs
gs
s"""
for x,flip in [(1,False),(15,True)]:
    put(x,3,leaf,flip);put(x,7,leaf,flip)
put(11,10,"""
..odobooo
.ottdotbo
.obdoobdo
..osihmo
..shhmgq
..ghgmg
..gs.gs
..s..s""")
save('palm')
def bloom(x,y,petals):
    put(x,y,'.'+petals+'\n'+petals[0]+'l'+petals[1]+'\n.'+petals[1]+'\nmsgh\n.ggm')
def planter(y):
    put(2,y,"""
..dddddddddddddddddddddddd
.dtwwwwwwwwwwwwwwwwwwwwwtbd
dbttttttttttttttttttttttttbd
odbbbbbbbbbbbbbbbbbbbbbbbbdo
.obwwttttbwtttttttbwtttttbo
.obtwtwttbtwttwtttbttwtbbbo
..odbbbbbbbbbbbbbbbbbbbbdo
...oooooooooooooooooooooo""")
start();planter(19)
for y in [12,16]:
    for j,c in enumerate(['uz','er','ic','ze','cu','er']):
        bloom(4+j*4,y-(j+y//4)%2,c)
save('flowerbed')
start()
put(9,3,"""
......do
.....dlbo
......bo
.....oqqo
....oappa o
...opfapaaao
..oappaaaqqqo
.odwwwwwwwwbdo
.oddoddddddodo
..obcluuulwbo
..owcluuulwbo
..owcluuulwbo
..obwllcllwbo
..odbbbbbbbdo
...oobttbdoo
.....ottbo
.....owtbo
.....owtbo
.....otbbo
.....owtbo
.....owtbo
....odwwbdo
...oapppaaao
...oqaqqaqqo
..ooooooooooo""".replace(' ',''))
grass();save('lantern')
pool="""
......nnnnnnnnnnnnnnnn
...nnnvcccvcccvcccvccvnnn
.nnvccvaaaaaaaaaaaaaavccvnn
nvcvaapfffpppppffffpppaavcvn
ncvaaffuuuffppffffuufpppavvn
nvvaaffpppfffffffppppppaakkn
nkvvaappppppuuuffppppaavvkkn
.nkkvvccvvvaaaaaavvvccvvkkn
..nnkkvvvccvvvvvvccvvvkkkn
....nnnkkkkvvvvvvkkkknnn
.......nnnnnnnnnnnnnn"""
start();put(2,17,pool)
put(8,5,"""
.......u
......ufu
.....ufffu
....uf.f.fu
...uf..f..fu
...f..ncn..f
..u..nvvkn..u
..f...nkn...f
.nvccnnknnccvn
.nvaffuufffakn
..nvcvvvvvvkn
...nkvvkvkkn
....nkvvkkn
.....nvvkn
.....nvckn
....nvccvkn
...nvvkkkvkn
..nnkkkkkkknn""")
for x in [5,25]:put(x,15,'u\nf\np\nf\n.\nu\nf\nu')
save('fountain')
start()
put(7,12,"""
...nnnnnnnnnnnn
.nnvcccvccvcccvnn
nvvapfffuuffppavvn
nkkvvaappppaavvkkn
.nkkvvccccccvvkkn
...nnkkkkkkkknn
.....nnvccknn
......nvvkn
......nvckn
......nvckn
......nvckn
......nvvkn
.....nvccvkn
....nvccvvvkn
...nvkkkkkkkkn
...nnnnnnnnnnn""")
put(12,6,"""
....ooo
...olclo
..ollloo
..ollllooo
oolllwwob
olwwwwwo
.owtwwbo
..ooooo""")
grass();save('birdbath')
start()
put(6,6,"""
......ooooooo
.....oereeeero
....oezerrrrrroo
...orzerrrrrrrdoo
..oddbbooddddddoo
..obbbboobtwtttbo
..obooobobtllltoo
..obbbboobtttttbo
..obwbboobbbbbbbo
..ooooooooooooooo
.dwwwwwwwwwwwwwwbd
.dbbbbbbbbbbbbbbbd
......odwtbo
......odwtbo
......odwtbo
......odbtbo
......odwtbo
......odwtbo
......odwtbo
.....odtwtbdo
.....oooooooo""")
put(19,5,'oeero\noerro\noooo\no\no\nbo')
grass();save('mailbox')
start()
put(2,15,"""
...rrrrrrrrrrrrrrrrrrrrrr
..rzzczzczzczzczzczzczzczr
.rzzczzczzczzczzczzczzczzzr
rccrccrccrccrccrccrccrccrccr
rzzczzczzczzczzczzczzczzczzr
rzczzczzczzczzczzczzczzczzcr
rccrccrccrccrccrccrccrccrccr
rzzczzczzczzczzczzczzczzczzr
rzczzczzczzczzczzczzczzczzcr
rccrccrccrccrccrccrccrccrccr
.rrrrrrrrrrrrrrrrrrrrrrrrrr""")
put(6,8,"""
....ddddd
...dltttbd
..dwt...tbd
..db.....bd
.dwwwwwwwwbd
dbbbbbbbbbbbd
dwtwtwtwtwtbd
dtwtwtwtwtwbd
dwtwtwtwtwtbd
.dbtttttttbd
..ddddddddd""")
put(18,18,'..uuuu..\n.uclllcu\nuclrerwlu\n.uwtbtwu\n..uuuuu')
save('picnic')
start()
for x in [2,26]:
    put(x,9,'dddd\ndwto\ndbbo\ndwto\ndbbo\n'+('dwto\n'*11)+'dbbo\noooo')
put(5,12,"""
c....................c
.cl................lc
..cw............ .wc
...erl..........lre
...cerll......llrec
....ceerllllllreec
....wccerrrrrrrecl
.....rwccceeccclw
......rrwwccwwrr
........rrrrrr""".replace(' ',''))
grass();save('hammock')
start()
for x,y in [(10,12),(4,18),(18,17)]:
    put(x,y,"""
....rrr
..reeccr
.rezeccer
rceeeeeeer
rreeeccerr
.dlllllld
..odccdo
...dcld
...dcld
..owllbo
..oooooo""")
grass();save('mushrooms')
start('')
for x,y in [(3,6),(15,5),(10,12),(20,13),(2,19),(15,21)]:
    put(x,y,"""
..nnnnnn
.ncccvvvn
ncvvvvvvkn
nvvvvvkvkn
nkkkvkkkkn
.nnnnnnnn""")
put(4,10,tuft);put(23,18,tuft)
save('stonepath')

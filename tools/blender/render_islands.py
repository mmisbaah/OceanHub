"""Four compact subject dioramas, using the same locked studio lighting."""
from studio import *
def build(name):
    island();palm(1,.4)
    if name=='maths':
        cone('Lighthouse',(0,.2,1),.42,.28,1.5,'white',6);cone('Lighthouse roof',(0,.2,1.9),.6,0,.5,'coral',6)
        for i in range(3):ball('Number stone',(-1+i*.5,-.6,.35),(.23,.2,.16),'teal');text('Count',str(i+1),(-1+i*.5,-.8,.4),.22,'white')
        shell(.8,-.6)
    elif name=='science':
        ball('Tidepool',(-.35,-.2,.3),(.85,.6,.08),'teal');coral(-.55,-.2,.35);coral(.15,-.15,.35,'purple')
        rod('Observatory stand',(-.6,.55,.3),(-.6,.55,1.15),.09,'navy');torus('Magnifying observatory',(-.6,.55,1.4),.45,.1,'gold',(math.pi/2,0,0))
    elif name=='english':
        for i in range(5):box('Pier plank',(-.7+i*.3,-.3,.4),(.25,1,.12),'brown')
        book(-.4,0,.6);cylinder('Bottle',(.65,-.5,.65),.18,.55,'sky');cylinder('Cork',(.65,-.5,.98),.1,.15,'brown');rod('Sign post',(-1,.5,.2),(-1,.5,1.3),.07,'brown');box('Story sign',(-1,.5,1.35),(.75,.1,.35),'gold');text('Read','ABC',(-1,.43,1.35),.2,'navy')
    else:
        for x in [-.6,.6]:cylinder('Pavilion pillar',(x,.1,.85),.09,1.2,'teal')
        cone('Pavilion roof',(0,.1,1.6),.95,.25,.5,'gold',8);torus('Scroll arch',(0,-.2,1),.65,.1,'white',(math.pi/2,0,0));ball('Oasis',(0,-.5,.3),(.6,.35,.06),'sky');ball('Lantern',(0,.1,1.1),(.18,.18,.3),'coral')
if __name__=='__main__':
    for name in ['maths','science','english','arabic']:
        new_scene();build(name);rig(4.2,(0,0,.85));render(STUDIO/'islands'/name,variants=True)

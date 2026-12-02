"""Render all ten primary app icons from the same studio rig."""
from studio import *
ICONS=['science-lagoon','mathlagoon','math-explorer','math-game-zone','english','arabic','solar-system','habitat-rescue','raindrop-adventure','robot-rescue']
def build(name):
    island()
    if name=='science-lagoon':flask();coral(-.9,.2);palm(1,.4)
    elif name=='mathlagoon':
        box('Number block',(-.42,0,.75),(.9,.9,1.1),'teal');text('Number','3',(-.42,-.47,.8),.65,'white');ball('Counting ball',(.65,-.15,.55),(.4,.4,.4),'coral');cone('Triangle tower',(.5,.35,1.25),.5,0,.9,'gold',3)
    elif name=='math-explorer':
        torus('Explorer lens',(0,0,1.15),.65,.13,'gold',(math.pi/2,0,0));rod('Lens handle',(.45,0,.7),(.9,0,.2),.14,'teal');text('Discovery number','7',(0,-.03,1.2),.75,'navy')
    elif name=='math-game-zone':
        box('Game pad',(0,0,.8),(2,.7,.9),'teal',.3);box('Dpad horizontal',(-.5,-.4,.85),(.5,.08,.12),'white');box('Dpad vertical',(-.5,-.4,.85),(.12,.08,.5),'white')
        for x,z,c in [(.5,.95,'coral'),(.7,.7,'gold')]:ball('Play button',(x,-.4,z),(.12,.06,.12),c)
    elif name=='english':book(z=.55);text('ABC','ABC',(0,-.15,1.4),.55,'navy');palm(1,.5)
    elif name=='arabic':
        for x in [-.6,.6]:cylinder('Lantern post',(x,0,.85),.09,1.2,'teal')
        cone('Lantern canopy',(0,0,1.6),.95,.2,.5,'gold',6);ball('Lantern glow',(0,0,.85),(.3,.3,.45),'gold');torus('Geometric ring',(0,-.33,.9),.36,.045,'white',(math.pi/2,0,0))
    elif name=='solar-system':
        ball('Sun',(-.2,0,1),(.6,.6,.6),'gold');torus('Orbit',(0,0,.75),1.1,.025,'white')
        for x,y,z,r,c in [(1,0,.8,.25,'teal'),(-.9,-.3,.7,.19,'coral'),(.5,.6,1.3,.18,'purple')]:ball('Planet',(x,y,z),(r,r,r),c)
    elif name=='habitat-rescue':palm(.5,.3);coral(-.7,-.3);ball('Turtle shell',(-.15,-.2,.45),(.5,.35,.2),'leaf');ball('Turtle head',(.3,-.2,.43),(.19,.17,.15),'mint')
    elif name=='raindrop-adventure':
        for x in [-.45,0,.45]:ball('Cloud',(x,0,1.65),(.5,.4,.35),'white')
        for x in [-.5,0,.5]:ball('Raindrop',(x,-.1,.9),(.12,.12,.22),'teal')
        palm(.9,.5)
    else:robot()
if __name__=='__main__':
    for name in ICONS:
        new_scene();build(name);rig(3.8,(0,0,1));render(STUDIO/'icons'/name,variants=True)

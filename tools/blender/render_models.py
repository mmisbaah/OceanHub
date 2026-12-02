"""Create compact, named educational meshes and matching static fallback renders."""
from studio import *

def wedge(name,n,index):
    # Closed triangular fan prism: each fraction is an individually named mesh.
    seg=max(4,24//n);start=index*math.tau/n+.025;end=(index+1)*math.tau/n-.025
    ring=[(0,0)]+[(math.cos(start+(end-start)*j/seg),math.sin(start+(end-start)*j/seg)) for j in range(seg+1)]
    vs=[(x,y,z) for z in [.15,.4] for x,y in ring];m=len(ring);faces=[]
    for j in range(1,m-1):faces += [(0,j+1,j),(m,m+j,m+j+1)]
    for j in range(m):k=(j+1)%m;faces.append((j,k,k+m,j+m))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],faces);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(material(f'Piece_{index+1}',PALETTE[['teal','coral','gold','purple'][index%4]]));return o

def solid(name):
    if name=='cube':box('Cube',(0,0,.8),(1.6,1.6,1.6),'teal',0)
    elif name=='cuboid':box('Cuboid',(0,0,.55),(2,1.2,1.1),'coral',0)
    elif name=='pyramid':cone('Square pyramid',(0,0,.8),1.1,0,1.6,'gold',4)
    elif name=='triangular-prism':
        o=cylinder('Triangular prism',(0,0,.8),1,1.6,'purple',3);o.rotation_euler.x=math.pi/2
    elif name=='cylinder':cylinder('Cylinder',(0,0,.8),.7,1.6,'sky')
    elif name=='cone':cone('Cone',(0,0,.8),.8,0,1.6,'coral')
    elif name=='sphere':ball('Sphere',(0,0,.85),(.85,.85,.85),'teal')
    else:
        n={'halves':2,'thirds':3,'quarters':4,'eighths':8}[name.split('-')[1]]
        for i in range(n):wedge(f'FractionPiece{i+1}',n,i)

def plant():
    # An open front soil section keeps the underground anatomy visible.
    box('Soil cutaway',(0,.28,-.1),(1.5,.45,.65),'brown',.08)
    rod('Stem',(0,0,.2),(0,0,1.65),.08,'leaf')
    for i in range(3):
        z=.6+i*.35
        for side in [-1,1]:o=ball(f'Leaf {i+1} {side}',(side*.35,0,z),(.45,.16,.08),'leaf');o.rotation_euler.y=side*-.35
    ball('Flower centre',(0,0,1.9),(.18,.18,.18),'gold')
    for i in range(6):a=i*math.tau/6;ball('Petal',(.3*math.cos(a),.15*math.sin(a),1.9+.3*math.sin(a)),(.22,.12,.22),'coral')
    for i in range(5):
        x=(i-2)*.25;end=(x,-.12,-.36+abs(x)*.25)
        rod('Root',(0,0,.2),end,.035,'sand')
        rod('Root hair',end,(x+.1,-.16,end[2]-.1),.018,'sand')
    for name,loc in [('hotspot-roots',(0,-.3,0)),('hotspot-stem',(0,-.1,1)),('hotspot-leaves',(.6,0,1)),('hotspot-flower',(0,0,1.9))]:empty(name,loc)

def reef():
    island()
    for x,y,c in [(-.7,0,'coral'),(.3,.4,'purple'),(.7,-.4,'gold')]:coral(x,y,.25,c)
    ball('Reef fish',(0,-.6,.95),(.4,.12,.18),'teal')
    mesh=bpy.data.meshes.new('Tail fin');mesh.from_pydata([(.3,-.6,.95),(.65,-.6,1.18),(.65,-.6,.72)],[],[(0,1,2)]);mesh.update()
    fin=bpy.data.objects.new('Fish tail',mesh);bpy.context.collection.objects.link(fin);finish(fin,'Fish tail','gold')
    thickness=fin.modifiers.new('Fin thickness','SOLIDIFY');thickness.thickness=.045
    bpy.context.view_layer.objects.active=fin;bpy.ops.object.modifier_apply(modifier=thickness.name)
    for name,loc in [('hotspot-coral',(-.7,0,.7)),('hotspot-fish',(0,-.6,.95)),('hotspot-sand',(0,0,.1))]:empty(name,loc)

def solar():
    ball('Sun',(0,0,0),(.45,.45,.45),'gold')
    planets=[('Mercury',.7,.08,'brown'),('Venus',1,.12,'sand'),('Earth',1.3,.13,'teal'),('Mars',1.6,.1,'coral'),('Jupiter',2,.27,'gold'),('Saturn',2.5,.23,'sand'),('Uranus',3,.18,'sky'),('Neptune',3.5,.18,'purple')]
    action=bpy.data.actions.new('Orbit')
    for i,(name,r,size,c) in enumerate(planets):
        torus(name+' orbit',(0,0,0),r,.008,'white')
        root=empty(name+' orbital pivot');a=i*.8
        ball(name,(r*math.cos(a),r*math.sin(a),0),(size,size,size),c).parent=root
        if name=='Saturn':torus('Saturn rings',(r*math.cos(a),r*math.sin(a),0),.35,.035,'gold').parent=root
        bind_action(root,action)
        # Compressed integer periods preserve a seamless loop; inner worlds move faster.
        for frame,angle in [(1,0),(121,math.tau*(8-i))]:root.rotation_euler.z=angle;root.keyframe_insert('rotation_euler',frame=frame)
    linear(action);bpy.context.scene.frame_set(1)

def habitat(stage):
    island()
    if stage=='degraded':
        coral(-.6,-.3,.25,'white');coral(.4,-.5,.25,'white');box('Discarded litter',(.6,.1,.4),(.2,.2,.15),'purple')
    else:
        coral(-.6,-.3,.25,'coral');palm(.65,.3)
        for x in [-.7,0,.7]:
            rod('Mangrove trunk',(x,.4,.25),(x,.4,.85),.06,'brown');ball('Mangrove canopy',(x,.4,1),(.35,.3,.35),'leaf')
            for dx in [-.2,.2]:rod('Mangrove root',(x,.4,.5),(x+dx,.3,.2),.035,'brown')
        if stage=='restored':
            coral(.3,-.4,.25,'purple');torus('Bird nest',(-.3,.4,1.2),.22,.06,'brown');ball('Nesting bird',(-.3,.4,1.3),(.18,.12,.12),'white');ball('Bird head',(-.1,.4,1.36),(.1,.1,.1),'white');cone('Beak',(0,.4,1.35),.07,0,.15,'gold',3)

def water():
    island();palm(.85,.4)
    for x in [-.6,-.2,.2,.6]:ball('Cloud',(x,.3,2.2),(.45,.3,.3),'white')
    for z in [.5,.9,1.3,1.7]:ball('Evaporation drop',(-1,0,z),(.07,.07,.12),'gold')
    for x in [-.2,.2,.6]:rod('Rain',(x,.1,1.9),(x,.1,1.3),.025,'sky')
    rod('Runoff stream',(.5,-.1,.35),(-.5,-.6,.22),.06,'teal')
    for name,loc in [('evaporation',(-1,0,1)),('condensation',(0,.3,2.2)),('rainfall',(.3,.1,1.6)),('runoff',(0,-.3,.3))]:empty('hotspot-'+name,loc)

def bind_action(obj,action):
    obj.animation_data_create();obj.animation_data.action=action
    obj.animation_data.action_slot=action.slots.new(id_type='OBJECT',name=obj.name)

def linear(action):
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    for key in curve.keyframe_points:key.interpolation='LINEAR'

def animated_robot():
    root=robot();parts=list(root.children)
    def pivot(name,loc,children):
        p=empty(name,loc);p.parent=root
        for child in children:
            child.parent=p;child.location-=Vector(loc)
        return p
    head=pivot('Head joint',(0,0,1.2),[p for p in parts if p.name.startswith(('Robot head','Face display','Friendly eye','Antenna'))])
    arms=[pivot('Arm joint '+str(side),(side*.42,0,1),[p for p in parts if p.name.startswith(('Arm','Hand')) and p.location.x*side>0]) for side in [-1,1]]
    legs=[pivot('Leg joint '+str(side),(side*.26,0,.35),[p for p in parts if p.name.startswith(('Leg','Boot')) and p.location.x*side>0]) for side in [-1,1]]
    eyes=[p for p in parts if p.name.startswith('Friendly eye')]
    nodes=[root,head,*arms,*legs,*eyes];base={o:o.location.copy() for o in nodes}
    for name in ['Idle','Move','Success','Retry']:
        action=bpy.data.actions.new(name);action.use_fake_user=True
        for o in nodes:bind_action(o,action)
        for frame in [1,7,13,19,25]:
            phase=(frame-1)/24*math.tau;swing=math.sin(phase);pulse=(1-math.cos(phase))/2
            for o in nodes:o.location=base[o];o.rotation_euler=(0,0,0);o.scale=(1,1,1)
            if name=='Idle':
                root.location.z+=.025*pulse;head.rotation_euler.z=.08*swing
                for eye in eyes:eye.scale.z=1-.8*(frame==13)
            elif name=='Move':
                root.location.z+=.045*abs(swing)
                for i,(arm,leg) in enumerate(zip(arms,legs)):arm.rotation_euler.x=.55*swing*(-1)**i;leg.rotation_euler.x=-.45*swing*(-1)**i
            elif name=='Success':
                root.location.z+=.3*pulse
                for i,arm in enumerate(arms):arm.rotation_euler.y=(1 if i==0 else -1)*1.9*pulse
                for eye in eyes:eye.scale.z=1-.5*pulse;eye.scale.x=1+.25*pulse
            else:
                head.rotation_euler.y=.16*swing;head.rotation_euler.z=.2*swing
                for eye in eyes:eye.scale.z=1+.25*pulse
                arms[1].rotation_euler.y=-.5*pulse
            for o in nodes:
                for channel in ['location','rotation_euler','scale']:o.keyframe_insert(channel,frame=frame)
        linear(action)
        for o in nodes:
            track=o.animation_data.nla_tracks.new();track.name=name
            strip=track.strips.new(name,1,action)
            strip.action_slot=next(s for s in action.slots if s.name_display==o.name)
            track.mute=True
    for o in nodes:
        o.animation_data.action=None;o.location=base[o];o.rotation_euler=(0,0,0);o.scale=(1,1,1)
    # Retain slot bindings for every object in every action for glTF ACTIONS export.
    for o in nodes:
        action=bpy.data.actions.get('Idle');o.animation_data.action=action
        o.animation_data.action_slot=next(s for s in action.slots if s.name_display==o.name)
    bpy.context.scene.frame_set(1)

def main():
    items=[]
    for name in ['cube','cuboid','triangular-prism','pyramid','cylinder','cone','sphere','fraction-halves','fraction-thirds','fraction-quarters','fraction-eighths']:items.append(('math/'+name,lambda n=name:solid(n),4,(0,0,.7)))
    items += [('science/plant',plant,3.6,(0,0,.9)),('science/coral-reef',reef,4,(0,0,.6)),('space/solar-system',solar,8,(0,0,0)),('water/water-cycle',water,4.3,(0,0,1)),('robot/rescue-bot',animated_robot,3.5,(0,0,1))]
    for stage in ['degraded','restoring','restored']:items.append(('habitat/island-'+stage,lambda s=stage:habitat(s),4,(0,0,.7)))
    import sys
    requested=set(sys.argv[1:]);items=[item for item in items if not requested or item[0] in requested]
    manifest_path=MODELS/'manifest.json'
    manifest=json.loads(manifest_path.read_text()) if requested and manifest_path.exists() else {}
    for name,build,size,center in items:
        new_scene();build();bpy.context.view_layer.update();bounds=model_bounds();path=MODELS/name;export(path.with_suffix('.glb'));rig(size,center);render(path)
        hotspots={o.name.removeprefix('hotspot-'):[round(o.location.x,3),round(o.location.z,3),round(-o.location.y,3)] for o in bpy.context.scene.objects if o.name.startswith('hotspot-')}
        manifest[name]={'bytes':path.with_suffix('.glb').stat().st_size,'bounds':bounds,'hotspots':hotspots,'model':'/assets/models/'+name+'.glb','poster':'/assets/models/'+name+'.webp'}
    (MODELS/'manifest.json').write_text(json.dumps(manifest,indent=2))
if __name__=='__main__':main()

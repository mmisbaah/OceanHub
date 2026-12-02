"""Atollingo deterministic procedural studio. Run with Blender Python or the pinned bpy wheel.

Coordinates: Z up, camera looking from (6,-9,6), front faces toward -Y.
No external textures, stochastic geometry or generated third-party assets are used.
"""
from pathlib import Path
import json, math, random, sys
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / 'public' / 'assets'
STUDIO = ASSETS / 'studio'
MODELS = ASSETS / 'models'
PALETTE = {'teal':'168D98','mint':'75DBB8','coral':'F87968','sand':'F4D39A',
           'navy':'164D68','sky':'81D9EF','gold':'FFC65A','white':'FFF9E8',
           'leaf':'49AC6A','purple':'B49BE5','pink':'ECAACB','brown':'805B40'}

def material(name, color=None, metal=0, glow=0):
    mat = bpy.data.materials.get(name)
    if mat: return mat
    color = color or PALETTE.get(name, name)
    srgb = tuple(int(color[i:i+2],16)/255 for i in (0,2,4))
    rgb = tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in srgb)
    mat=bpy.data.materials.new(name);mat.diffuse_color=(*rgb,1);mat.use_nodes=True
    p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1)
    p.inputs['Roughness'].default_value=.36;p.inputs['Metallic'].default_value=metal
    if glow: p.inputs['Emission Color'].default_value=(*rgb,1);p.inputs['Emission Strength'].default_value=glow
    return mat

def finish(obj,name,color,scale=None):
    obj.name=name
    if scale: obj.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.data.materials.append(material(color))
    if obj.type=='MESH':
        for p in obj.data.polygons:p.use_smooth=True
    return obj

def ball(name,loc,scale,color):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=loc)
    return finish(bpy.context.object,name,color,scale)

def box(name,loc,scale,color,bevel=.12):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=finish(bpy.context.object,name,color,scale)
    if bevel:
        m=o.modifiers.new('Soft toy edges','BEVEL');m.width=bevel;m.segments=3
        bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=m.name)
        m=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');bpy.ops.object.modifier_apply(modifier=m.name)
    return o

def cylinder(name,loc,radius,depth,color,vertices=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=radius,depth=depth,location=loc)
    return finish(bpy.context.object,name,color)

def cone(name,loc,r1,r2,depth,color,vertices=24):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=r1,radius2=r2,depth=depth,location=loc)
    return finish(bpy.context.object,name,color)

def torus(name,loc,major,minor,color,rotation=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=8,major_radius=major,minor_radius=minor,location=loc,rotation=rotation)
    return finish(bpy.context.object,name,color)

def rod(name,a,b,r,color):
    mid=(Vector(a)+Vector(b))/2;o=cylinder(name,mid,r,(Vector(b)-Vector(a)).length,color,12)
    o.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('Z','Y').to_euler();return o

def text(name,content,loc,size,color):
    bpy.ops.object.text_add(location=loc,rotation=(math.pi/2,0,0));o=bpy.context.object;o.name=name
    o.data.body=content;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.size=size;o.data.extrude=.025;o.data.bevel_depth=.01
    o.data.materials.append(material(color));bpy.ops.object.convert(target='MESH');return bpy.context.object

def empty(name,loc=(0,0,0)):
    o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.location=loc;return o

def new_scene():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    for d in list(bpy.data.materials):bpy.data.materials.remove(d)
    random.seed(20261201)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=8;s.cycles.use_denoising=True
    s.render.resolution_percentage=100;s.render.film_transparent=True
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='AgX';s.render.fps=12
    s.world.color=(.25,.3,.35)
    s.frame_start=1;s.frame_end=24
    return s

def rig(size=5,center=(0,0,.8)):
    bpy.ops.object.camera_add(location=(6,-9,6));cam=bpy.context.object;cam.name='Studio camera';cam.data.type='ORTHO';cam.data.ortho_scale=size
    cam.rotation_euler=(Vector(center)-cam.location).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=cam
    for name,loc,power,col,area in [('Upper left warm key',(-4,-6,8),850,(1,.88,.72),5),('Soft ocean fill',(5,-2,5),500,(.68,.88,1),5),('Subtle rim',(0,5,6),750,(1,.94,.80),4)]:
        bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=col;o.data.shape='DISK';o.data.size=area;o.rotation_euler=(Vector(center)-o.location).to_track_quat('-Z','Y').to_euler()

def render(path,size=256,variants=False):
    """Render PNG then encode WebP; keep the alpha PNG fallback."""
    from PIL import Image
    path=Path(path);path.parent.mkdir(parents=True,exist_ok=True)
    s=bpy.context.scene;s.render.resolution_x=size;s.render.resolution_y=size;s.render.filepath=str(path.with_suffix('.png'))
    bpy.ops.render.render(write_still=True)
    with Image.open(s.render.filepath) as im:
        im.save(path.with_suffix('.webp'),'WEBP',quality=85,method=6)
        if variants:
            for n in (128,256):
                small=im.resize((n,n),Image.Resampling.LANCZOS);small.save(path.parent/(path.name+f'-{n}.png'));small.save(path.parent/(path.name+f'-{n}.webp'),'WEBP',quality=85,method=6)
    if variants:
        path.with_suffix('.png').unlink();path.with_suffix('.webp').unlink()

def export(path):
    path=Path(path);path.parent.mkdir(parents=True,exist_ok=True)
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.context.scene.objects:
        if o.type in {'MESH','EMPTY','ARMATURE'}:o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='ACTIONS',export_yup=True,export_apply=True)

def island():
    cylinder('Ocean base',(0,0,-.12),1.6,.2,'sky');ball('Sand island',(0,0,.05),(1.4,1.15,.3),'sand')

def palm(x=1,y=.4,z=.2):
    rod('Palm trunk',(x,y,z),(x-.15,y,z+1.1),.09,'brown')
    for i in range(5):
        a=i*math.tau/5;o=ball('Palm leaf',(x-.15+.3*math.cos(a),y+.3*math.sin(a),z+1.1),(.55,.12,.08),'leaf');o.rotation_euler.z=a

def coral(x=0,y=0,z=.25,color='coral'):
    for i in range(3):
        a=i*math.tau/3;rod('Coral branch',(x,y,z),(x+.35*math.cos(a),y+.35*math.sin(a),z+.55),.07,color)
        ball('Coral tip',(x+.35*math.cos(a),y+.35*math.sin(a),z+.55),(.1,.1,.1),color)

def shell(x=0,y=0,z=.2,color='white'):
    o=ball('Cowrie shell',(x,y,z),(.32,.22,.14),color)
    rod('Shell opening',(x-.2,y-.09,z+.1),(x+.2,y-.09,z+.1),.025,'brown')
    for i in range(5):rod('Shell ridge',(x-.15+i*.075,y-.14,z+.09),(x-.15+i*.075,y+.1,z+.12),.012,'gold')
    return o

def flask():
    ball('Flask liquid',(0,0,.7),(.62,.54,.65),'teal');cylinder('Flask neck',(0,0,1.35),.23,.65,'sky');torus('Flask rim',(0,0,1.7),.24,.07,'white')
    rod('Flask highlight',(-.35,-.45,.65),(-.26,-.4,1.08),.055,'white')
    for x,y,z,r in [(.1,0,1.95,.14),(-.25,0,2.25,.11),(.28,0,2.5,.08)]:ball('Bubbling discovery',(x,y,z),(r,r,r),'gold')

def book(x=0,y=0,z=.55):
    for side in [-1,1]:
        o=box('Book cover',(x+side*.42,y,z),(.85,.7,.12),'coral');o.rotation_euler.y=side*-.16
        o=box('Book pages',(x+side*.42,y-.02,z+.09),(.76,.63,.08),'white');o.rotation_euler.y=side*-.16

def robot():
    root=empty('RescueBot');parts=[]
    parts += [box('Robot body',(0,0,.7),(.85,.55,.75),'teal'),box('Robot head',(0,0,1.45),(1,.65,.7),'white'),box('Face display',(0,-.35,1.48),(.8,.06,.42),'navy')]
    for x in [-.24,.24]:parts.append(ball('Friendly eye',(x,-.4,1.53),(.08,.04,.09),'sky'))
    parts += [rod('Antenna',(0,0,1.8),(0,0,2.05),.035,'teal'),ball('Antenna light',(0,0,2.1),(.09,.09,.09),'gold')]
    for x in [-.6,.6]:parts += [rod('Arm',(x*.7,0,1),(x,0,.5),.1,'coral'),ball('Hand',(x,0,.45),(.13,.13,.13),'gold')]
    for x in [-.26,.26]:parts += [rod('Leg',(x,0,.35),(x,0,.12),.1,'navy'),box('Boot',(x,-.1,.08),(.35,.5,.18),'coral')]
    for p in parts:p.parent=root
    return root

def model_bounds():
    points=[o.matrix_world@Vector(c) for o in bpy.context.scene.objects if o.type=='MESH' for c in o.bound_box]
    return {'min':[min(p[i] for p in points) for i in range(3)],'max':[max(p[i] for p in points) for i in range(3)]}

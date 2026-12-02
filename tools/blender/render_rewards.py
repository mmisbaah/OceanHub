"""Render rewards and a short opt-in celebration, with both video formats."""
from studio import *
import argparse, subprocess, tempfile

def badge(tier):
    color={'bronze':'coral','silver':'sky','gold':'gold'}[tier]
    cylinder('Badge',(0,0,.2),.8,.16,color);torus('Badge rim',(0,0,.3),.7,.07,'white')
    shell(0,0,.38,'white')
    for x in [-.35,.35]:box('Ribbon',(x,.65,.1),(.35,.75,.09),'teal')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--ffmpeg',default='ffmpeg');args=p.parse_args()
    for name in ['cowrie','shell','bronze','silver','gold','celebration']:
        new_scene()
        if name in ['cowrie','shell']:shell(0,0,.3,'white' if name=='cowrie' else 'pink')
        else:badge('gold' if name=='celebration' else name)
        rig(2.7,(0,0,.3));render(STUDIO/'rewards'/name)
    with tempfile.TemporaryDirectory(prefix='atollingo-celebration-',dir=ROOT) as tmp:
        # Actual Blender-rendered animation; all motion is opt-in in the client.
        meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
        root=empty('Celebration turn')
        for o in meshes:o.parent=root
        for frame in range(24):
            root.rotation_euler.z=.12*math.sin(frame*math.tau/24)
            root.location.z=.12*math.sin(frame*math.pi/24)
            render(Path(tmp)/f'{frame:03}',128)
        base=[args.ffmpeg,'-y','-framerate','12','-i',str(Path(tmp)/'%03d.png'),'-an']
        subprocess.run(base+['-c:v','libvpx-vp9','-pix_fmt','yuva420p',str(STUDIO/'rewards/celebration.webm')],check=True)
        subprocess.run(base+['-vf','format=yuv420p','-c:v','libx264','-movflags','+faststart',str(STUDIO/'rewards/celebration.mp4')],check=True)

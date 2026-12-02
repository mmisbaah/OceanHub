"""Reproduce the complete asset set using the pinned bpy Python environment."""
from pathlib import Path
import argparse,subprocess,sys
p=argparse.ArgumentParser();p.add_argument('--ffmpeg',default='ffmpeg');args=p.parse_args()
folder=Path(__file__).resolve().parent
for script in ['render_icons.py','render_islands.py','render_avatars.py','render_models.py','render_rewards.py']:
    subprocess.run([sys.executable,str(folder/script)]+(['--ffmpeg',args.ffmpeg] if script=='render_rewards.py' else []),check=True)
subprocess.run([sys.executable,str(folder/'verify-assets.py')],check=True)

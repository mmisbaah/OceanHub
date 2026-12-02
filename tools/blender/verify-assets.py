"""Validate generated outputs without loading Blender or a graphics engine."""
from pathlib import Path
import json,struct
from PIL import Image
ROOT=Path(__file__).resolve().parents[2];assets=ROOT/'public/assets'
for group,names in [('icons',['science-lagoon','mathlagoon','math-explorer','math-game-zone','english','arabic','solar-system','habitat-rescue','raindrop-adventure','robot-rescue']),('islands',['maths','science','english','arabic'])]:
    for name in names:
        for size in [128,256]:
            for ext in ['webp','png']:
                with Image.open(assets/'studio'/group/f'{name}-{size}.{ext}') as im:assert im.size==(size,size)
for i in range(1,19):
    for pose in ['default','thinking','celebrating','encouraging']:
        for ext in ['webp','png']:
            with Image.open(assets/'studio/avatars'/f'avatar-{i:02}'/f'{pose}.{ext}') as im:im.verify()
models=list((assets/'models').rglob('*.glb'));assert len(models)==19
for path in models:
    data=path.read_bytes();magic,version,length=struct.unpack_from('<III',data)
    assert magic==0x46546C67 and version==2 and length==len(data)
    scene=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    assert len(data)<300_000,(path,len(data))
    assert all('uri' not in buffer for buffer in scene.get('buffers',[]))
    if path.stem=='rescue-bot':assert {a['name'] for a in scene['animations']}=={'Idle','Move','Success','Retry'}
    if path.stem=='solar-system':assert 'Orbit' in {a['name'] for a in scene['animations']}
    for ext in ['png','webp']:assert path.with_suffix('.'+ext).is_file()
for ext in ['webm','mp4','webp','png']:assert (assets/'studio/rewards'/('celebration.'+ext)).stat().st_size>0
print(f'Validated 10 icons, 4 islands, 72 avatar portraits, {len(models)} self-contained GLBs and celebration fallbacks.')

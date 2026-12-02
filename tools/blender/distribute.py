"""Copy generated runtime and assets into the explicitly mapped app repositories.

Does not commit, push or deploy. Rerunning is safe and copies only this pipeline's files.
"""
from pathlib import Path
import shutil,json
ROOT=Path(__file__).resolve().parents[2]
APPS={
 'math-lagoon-maldives':('public','math'), 'math-explorer-maldives':('public','math'),
 'math-lagoon-game-zone':('.','math'), 'science-lagoon-maldives':('dist','science'),
 'solar-system-scavenger-hunt':('.','space'), 'Island-Habitat-Rescue':('.','habitat'),
 'raindrop-adventure':('dist','water'), 'robot-rescue':('.','robot'),
 'OceanLearn':('public','english'), 'OceanArabic':('public','arabic')}
if __name__=='__main__':
    report=[]
    for name,(folder,subject) in APPS.items():
        repo=ROOT.parent/'connected-apps'/name;target=repo/folder
        if not repo.is_dir():raise RuntimeError(f'Missing repository {repo}')
        shutil.copytree(ROOT/'public/learning3d',target/'learning3d',dirs_exist_ok=True)
        for part in ['avatars','rewards']:
            shutil.copytree(ROOT/'public/assets/studio'/part,target/'assets/studio'/part,dirs_exist_ok=True)
        # Preserve stored native avatar paths while replacing their portraits consistently.
        legacy=target/('assets/generated/student-avatars' if name=='OceanLearn' else 'assets/avatars')
        if legacy.is_dir():
            for i in range(1,19):
                avatar=f'avatar-{i:02}'
                if (legacy/(avatar+'.png')).is_file():
                    for ext in ['png','webp']:shutil.copy2(ROOT/'public/assets/studio/avatars'/avatar/('default.'+ext),legacy/(avatar+'.'+ext))
        # Activity navigation is subject-specific, so unrelated model bundles are not copied.
        if subject in ['math','science','space','habitat','water','robot']:
            shutil.copytree(ROOT/'public/assets/models'/subject,target/'assets/models'/subject,dirs_exist_ok=True)
        (target/'learning3d/config.json').write_text(json.dumps({'subject':subject}))
        if subject in ['english','arabic']:
            (target/'learning3d/index.html').write_text('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My Atollingo companion</title></head><body><a href="/">Back to learning</a><h1>My Atollingo companion</h1><atollingo-companion app="'+subject+'"></atollingo-companion><script type="module" src="./companion.js"></script></body></html>')
        if name=='math-lagoon-game-zone':
            # This subdomain is served by the hub Worker under this existing prefix.
            mirror=ROOT/'public/math-game-zone'
            shutil.copytree(target/'learning3d',mirror/'learning3d',dirs_exist_ok=True)
            shutil.copytree(target/'assets/studio',mirror/'assets/studio',dirs_exist_ok=True)
            shutil.copytree(target/'assets/models/math',mirror/'assets/models/math',dirs_exist_ok=True)
            page=mirror/'index.html';text=page.read_text(encoding='utf-8')
            text=text.replace('<atollingo-companion app="math">','<atollingo-companion app="math" floating>')
            tag='<atollingo-companion app="math" floating></atollingo-companion><script type="module" src="/learning3d/companion.js"></script>'
            if tag not in text:
                if '</header>' in text:text=text.replace('</header>','</header>'+tag,1)
                else:text=text.replace('</body>',tag+'</body>',1)
            page.write_text(text,encoding='utf-8')
        report.append({'repository':str(repo),'publicRoot':str(target),'subject':subject})
    (ROOT/'tools/blender/distribution.json').write_text(json.dumps(report,indent=2))

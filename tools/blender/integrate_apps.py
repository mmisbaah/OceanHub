"""Install the small, engine-free companion entry point in mapped source apps."""
from pathlib import Path
from distribute import APPS,ROOT

def edit(path,old,new):
    text=path.read_text(encoding='utf-8')
    if new in text:return
    if old not in text:raise RuntimeError(f'Expected integration anchor missing: {path}')
    path.write_text(text.replace(old,new,1),encoding='utf-8')

for name,(folder,subject) in APPS.items():
    repo=ROOT.parent/'connected-apps'/name
    if folder=='public':
        component='''"use client";
import {useEffect,useRef} from 'react';
export default function StudioCompanion(){
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{const container=host.current;if(!container)return;
 const element=document.createElement('atollingo-companion');element.setAttribute('app','SUBJECT');container.replaceChildren(element);
 if(!document.getElementById('atollingo-companion-script')){const script=document.createElement('script');script.id='atollingo-companion-script';script.type='module';script.src='/learning3d/companion.js';document.head.append(script);}
 return()=>{container.replaceChildren();};},[]);
 return <div ref={host}/>;
}
'''.replace('SUBJECT',subject)
        (repo/'app/StudioCompanion.tsx').write_text(component,encoding='utf-8')
        layout=repo/'app/layout.tsx'
        text=layout.read_text(encoding='utf-8')
        if "import StudioCompanion" not in text:text="import StudioCompanion from './StudioCompanion';\n"+text
        if '<StudioCompanion/>' not in text:text=text.replace('<body>','<body><StudioCompanion/>',1)
        layout.write_text(text,encoding='utf-8')
    else:
        path=repo/'src/shell.html' if name=='raindrop-adventure' else repo/folder/'index.html'
        floating=' floating' if name=='math-lagoon-game-zone' else ''
        tag=f'<atollingo-companion app="{subject}"{floating}></atollingo-companion><script type="module" src="/learning3d/companion.js"></script>'
        text=path.read_text(encoding='utf-8')
        if tag not in text:
            if '</header>' in text:text=text.replace('</header>','</header>\n'+tag,1)
            elif '<body>' in text:text=text.replace('<body>','<body>\n'+tag,1)
            else:raise RuntimeError(f'No insertion point: {path}')
            path.write_text(text,encoding='utf-8')

robot=ROOT.parent/'connected-apps/robot-rescue/game.js'
edit(robot,'function resetLevelState() {',"function resetLevelState() {\n      window.dispatchEvent(new CustomEvent('atollingo-robot-state',{detail:{clip:'Idle'}}));")
edit(robot,'function setStatus(message, error = false) {',"function setStatus(message, error = false) {\n      if(error) window.dispatchEvent(new CustomEvent('atollingo-robot-state',{detail:{clip:'Retry'}}));")
edit(robot,"      renderGrid();\n      if (type === 'FORWARD') checkVictoryCondition();","      renderGrid();\n      window.dispatchEvent(new CustomEvent('atollingo-robot-state',{detail:{clip:'Move'}}));\n      if (type === 'FORWARD') checkVictoryCondition();")
edit(robot,"setStatus('Exit reached! Mission complete.');","setStatus('Exit reached! Mission complete.');\n        window.dispatchEvent(new CustomEvent('atollingo-robot-state',{detail:{clip:'Success'}}));")

"""Preserve the eighteen learner IDs and their clothing/hair/accessory choices."""
from studio import *

# Appearance references: original public/assets/avatars/avatar-01..18.png.
CHOICES = [
 ('hijab','purple','F4C8A5'),('bob','pink','F4C8A5'),('long','sky','EAB48E'),
 ('cap','teal','F4C8A5'),('short','coral','F4C8A5'),('sport','leaf','BD805B'),
 ('short','leaf','F4C8A5'),('headband','sky','F4C8A5'),('cap','sand','EAB48E'),
 ('short','gold','EAB48E'),('curly','sky','A86B48'),('sport','purple','BD805B'),
 ('short','coral','F4C8A5'),('bob','teal','EAB48E'),('short','leaf','F4C8A5'),
 ('short','coral','F4C8A5'),('short','white','F4C8A5'),('glasses','sky','EAB48E')]

def build(index,pose):
    style,shirt,skin=CHOICES[index];material('skin',skin);material('hair','493029')
    ball('Shirt',(0,0,.3),(.52,.32,.55),shirt)
    ball('Neck',(0,0,.73),(.17,.16,.2),'skin')
    ball('Hair back',(0,.06,1.25),(.55,.37,.62),'purple' if style=='hijab' else 'hair')
    ball('Face',(0,-.12,1.25),(.46,.32,.52),'skin')
    for x in [-.46,.46]:ball('Ear',(x,-.04,1.25),(.09,.09,.13),'skin')
    for x in [-.17,.17]:
        ball('Eye white',(x,-.413,1.33),(.105,.037,.12),'white')
        ball('Pupil',(x,-.45,1.33),(.049,.02,.066),'navy')
        ball('Eye sparkle',(x-.015,-.47,1.36),(.015,.01,.02),'white')
        rod('Eyebrow',(x-.07,-.40,1.51),(x+.06,-.40,1.52 if pose!='thinking' else 1.57),.021,'hair')
    ball('Nose',(0,-.45,1.19),(.065,.07,.075),'skin')
    if pose=='thinking':ball('Thinking mouth',(.03,-.423,1.04),(.06,.015,.025),'coral')
    else:
        for j in range(7):
            x=(j-3)*.033;ball('Smile',(x,-.42,1.035+.025*(abs(j-3)/3)**2),(.025,.02,.018),'brown')
    if style=='hijab':
        for side in [-1,1]:ball('Headscarf',(side*.43,.0,1.12),(.15,.32,.58),'purple')
        ball('Scarf fold',(0,-.07,.76),(.45,.34,.16),'purple')
    elif style in ['cap','sport']:
        cylinder('Cap',(0,.02,1.77),.48,.22,'sand' if style=='cap' else 'teal')
        if style=='sport':box('Cap brim',(0,-.35,1.68),(.95,.65,.07),'sky')
    elif style=='curly':
        for j in range(11):
            a=j*math.tau/11;ball('Curl',(.48*math.cos(a),.01,1.3+.58*math.sin(a)),(.16,.22,.16),'hair')
    else:
        for j in range(5):
            ball('Fringe',(-.34+j*.16,-.16,1.69+(.06 if j<2 else 0)),(.2,.27,.16),'hair')
        if style in ['bob','long','headband']:
            for side in [-1,1]:ball('Hair side',(side*.46,.04,1.14),(.15,.3,.55),'hair')
        if style=='headband':torus('Headband',(0,.02,1.59),.45,.05,'gold')
        if style=='glasses':
            for x in [-.18,.18]:torus('Glasses',(x,-.49,1.32),.14,.022,'teal',(math.pi/2,0,0))
            rod('Glasses bridge',(-.04,-.49,1.32),(.04,-.49,1.32),.02,'teal')
    for side in [-1,1]:
        end=(side*.66,-.05,.95 if pose=='celebrating' else .35)
        if pose=='thinking' and side==1:end=(.25,-.48,1.03)
        if pose=='encouraging' and side==1:end=(.65,-.1,.75)
        rod('Sleeve',(side*.36,0,.52),end,.11,shirt);ball('Hand',end,(.12,.1,.12),'skin')

if __name__=='__main__':
    for i in range(18):
        for pose in ['default','thinking','celebrating','encouraging']:
            new_scene();build(i,pose);rig(2.6,(0,0,1));render(STUDIO/'avatars'/f'avatar-{i+1:02}'/pose,128)

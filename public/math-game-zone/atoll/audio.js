export const soundPalettes={bubble:{base:330,wave:'sine'},coral:{base:294,wave:'triangle'},market:{base:392,wave:'sine'},treasure:{base:262,wave:'triangle'},turtle:{base:349,wave:'sine'}};
export function soundProfile(game='bubble',grade=1,number=1){
  const palette=soundPalettes[game]||soundPalettes.bubble;
  let code=(grade-1)*20+number-1;
  const tones=Array.from({length:3},()=>{const digit=code%5;code=Math.floor(code/5);return palette.base*2**([0,3,5,7,10][digit]/12);});
  return {...palette,tones};
}
export class Audio {
  constructor(state) {
    this.state = state;
    this.ctx = null;
  }
  play(success = true) {
    if (this.state.muted) return;
    try {
      this.ctx ||= new AudioContext();
      this.ctx.resume();
      const {game,grade,number}=this.identity||{};
      const profile=soundProfile(game,grade,number);
      const tones=success?profile.tones:[profile.base*.7,profile.base*.6];
      tones.forEach((frequency,i)=>{
        const o=this.ctx.createOscillator(),g=this.ctx.createGain(),t=this.ctx.currentTime+i*.09;
        o.type=profile.wave;o.frequency.setValueAtTime(frequency,t);
        g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);
        o.connect(g);g.connect(this.ctx.destination);o.start(t);o.stop(t+.23);
      });
    } catch {}
  }
}

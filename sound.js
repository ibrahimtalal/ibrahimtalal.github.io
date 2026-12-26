"use strict";
/* Every sound is made in the browser, no audio files. Off until the visitor turns it on. */
const Sound=(()=>{
let ac=null,out,air,band,on=false;
const SCALE=[0,2,4,7,9,12,14,16,19,21,24,26,28];
function start(){
  ac=new(window.AudioContext||window.webkitAudioContext)();
  out=ac.createGain();out.gain.value=0;out.connect(ac.destination);
  const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  Sound.noise=b;
  const s=ac.createBufferSource();s.buffer=b;s.loop=true;band=ac.createBiquadFilter();band.type="bandpass";band.Q.value=.8;band.frequency.value=220;air=ac.createGain();air.gain.value=0;
  s.connect(band).connect(air).connect(out);s.start();
}
const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
return{
  get on(){return on},
  toggle(){if(!ac)start();on=!on;ac.resume();out.gain.setTargetAtTime(on?.7:0,ac.currentTime,.05);return on},
  /* the switch of a lamp */
  click(){if(!on)return;const t=ac.currentTime,n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=Sound.noise;f.type="bandpass";f.frequency.value=2600;f.Q.value=1.4;env(g,t,.001,.5,.03);n.connect(f).connect(g).connect(out);n.start(t);n.stop(t+.06);
    const o=ac.createOscillator(),h=ac.createGain();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(55,t+.08);env(h,t,.002,.35,.1);o.connect(h).connect(out);o.start(t);o.stop(t+.2)},
  /* a struck glass note; n walks up a scale */
  note(n,v=.12,at=0){if(!on)return;const t=ac.currentTime+at,f=261.6*2**(SCALE[n%SCALE.length]/12);
    for(const[m,a,d]of[[1,1,1.6],[2.76,.35,.7],[5.4,.12,.3]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*m;env(g,t,.004,v*a,d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.1)}},
  /* air moving as the sculpture turns, v is how fast */
  turn(v){if(!on)return;v=Math.min(v,1);air.gain.setTargetAtTime(v*.16,ac.currentTime,.07);band.frequency.setTargetAtTime(180+v*700,ac.currentTime,.09)},
  sleep(h){if(ac&&on)h?ac.suspend():ac.resume()}
};
})();

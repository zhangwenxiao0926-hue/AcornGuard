/* 橡果卫队 | original six-eight woodland score and game sounds. No external audio. */
(() => {
  'use strict';
  const win = window;
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2, SR = 24000;
  const pitch = semitones => 2 ** (semitones / 12);
  const key = 'acornGuard.sound.v1';
  let enabled = true;
  try { enabled = win.localStorage.getItem(key) !== 'off'; } catch (_) {}
  let ctx, master, music, effects, timer = 0, position = 0, next = 0;
  let mode = 'calm', previous = 'calm', hidden = false;
  const samples = Object.create(null), played = Object.create(null);
  const tunes = { calm: .245, battle: .206, boss: .178 };
  const quiet = () => !enabled || hidden || !(mode in tunes);

  function gainNode(target, level) {
    const g = ctx.createGain();
    g.gain.value = level;
    g.connect(target);
    return g;
  }
  function fade(param, target, duration) {
    const t = ctx.currentTime;
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t);
    else {
      const level = param.value;
      param.cancelScheduledValues(t);
      param.setValueAtTime(level, t);
    }
    param.linearRampToValueAtTime(target, t + duration);
  }
  function mixer() {
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -15;
    limit.knee.value = 10;
    limit.ratio.value = 4;
    limit.attack.value = .005;
    limit.release.value = .18;
    limit.connect(ctx.destination);
    master = gainNode(limit, 0);
    music = gainNode(master, 0);
    effects = gainNode(master, .81);
    // A pair of short, dark reflections. No feedback loop or long reverb tail.
    const room = ctx.createBiquadFilter();
    room.type = 'lowpass';
    room.frequency.value = 3350;
    room.Q.value = .35;
    music.connect(room);
    effects.connect(room);
    for (const [delay, pan, send] of [[.073,-.57,.135],[.143,.64,.083]]) {
      const line = ctx.createDelay(.25);
      line.delayTime.value = delay;
      room.connect(line);
      const returnGain = gainNode(master, send);
      if (ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = pan;
        line.connect(p);
        p.connect(returnGain);
      } else line.connect(returnGain);
    }
  }

  // Generate short mono instruments once. Overtones decay independently.
  const instruments = {
    reed: [70,2.45], horn: [60,2.3], harp: [60,1.65], wood: [70,1.3],
    bell: [79,1.7], bass: [44,1.6], drum: [48,.65], noise: [60,1.8]
  };
  function sample(name) {
    if (samples[name]) return samples[name];
    const [root, seconds] = instruments[name];
    const buf = ctx.createBuffer(1, Math.floor(SR * seconds), SR);
    const out = buf.getChannelData(0), omega = TAU * 440 * pitch(root - 69);
    const sin = Math.sin, exp = Math.exp;
    let air = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / SR, x = omega * t, n = Math.random() * 2 - 1;
      air = .72 * air + .28 * n;
      let v;
      switch (name) {
        case 'noise': v = n; break;
        case 'drum':
          v = .91 * sin(TAU * (64 * t + 2.55 * (1 - exp(-40*t)))) * exp(-10*t)
            + .35 * air * exp(-33*t) + .11 * n * exp(-165*t);
          break;
        case 'bass':
          v = (.7 * sin(x) + .20 * sin(2*x)*exp(-3*t) + .10 * sin(3*x)*exp(-9*t)) * exp(-2.55*t);
          break;
        case 'harp':
          v = (.52*sin(x) + .15*sin(1.004*x))*exp(-3.55*t)
            + .23*sin(2.001*x)*exp(-5.8*t) + .14*sin(3.007*x)*exp(-9*t)
            + .065*sin(5.016*x)*exp(-13*t) + .10*air*exp(-65*t);
          break;
        case 'wood':
          v = .74*sin(x)*exp(-6*t) + .20*sin(3.97*x)*exp(-22*t)
            + .077*sin(6.11*x)*exp(-45*t) + .20*air*exp(-96*t);
          break;
        case 'bell':
          v = .51*(sin(x)+.47*sin(1.003*x))*exp(-3.85*t)
            + .17*sin(x*2.006)*exp(-6*t) + .087*sin(x*3.96)*exp(-14*t);
          break;
        case 'reed': {
          const y = x + .23 * sin(TAU * 5.05 * t) * (1 - exp(-6*t)) - .37*(1-exp(-31*t));
          v = (.66*sin(y) + .13*sin(y*2) + .072*sin(y*3) + .047*air) * (1-.11*exp(-12*t));
          v += .1*air*exp(-17*t);
          break;
        }
        case 'horn': {
          const y = x - .86*(1-exp(-23*t)) + .15*sin(TAU*4.3*t);
          v = .52*sin(y) + .28*sin(y*2) + .14*sin(y*3) + .039*sin(y*4) + .043*air;
          break;
        }
      }
      out[i] = v * Math.min(1, t * 750, (seconds-t)*24);
    }
    return (samples[name] = buf);
  }

  // One-shot voice. Playback rate changes pitch and the attack of the instrument.
  function voice(bus, name, t, note, duration, vol, pan=0, bend=0, filter=null) {
    if (!(vol > 0)) return;
    const src = ctx.createBufferSource();
    src.buffer = sample(name);
    const rate = pitch(note - instruments[name][0]);
    src.playbackRate.setValueAtTime(rate, t);
    if (bend) src.playbackRate.exponentialRampToValueAtTime(rate*pitch(bend), t + duration*.84);
    let tail = src;
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = filter[0];
      f.Q.value = filter[3];
      f.frequency.setValueAtTime(filter[1],t);
      f.frequency.exponentialRampToValueAtTime(filter[2],t + duration);
      src.connect(f);
      tail = f;
    }
    if (pan && ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner();
      stereo.pan.value = pan;
      tail.connect(stereo);
      tail = stereo;
    }
    const env = gainNode(bus, 0);
    tail.connect(env);
    const wind = name === 'horn' || name === 'reed';
    duration = Math.min(duration, src.buffer.duration/rate);
    const a = Math.min(duration*.26, wind ? .040 : name==='noise' ? .013 : .002);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(vol, t+a);
    if (wind) env.gain.linearRampToValueAtTime(vol*.76, t+duration*.66);
    if (name==='noise') env.gain.exponentialRampToValueAtTime(.0001, t+duration);
    else env.gain.linearRampToValueAtTime(0, t+duration);
    src.start(t);
    src.stop(t+duration+.006);
  }

  // Six eighths per bar. Letters extend the scale above one octave.
  // '-' sustains the previous note, '.' is a breath. Each verse has its own ending.
  const phrases = [
    ['5--6-5','3-2.12','3--5-3','2---.3','4-654-','3-5.32','2-34-2','1---..'],
    ['3.56-8','9--8-6','5-3.35','2-..35','6--845','3-5.32','4-32-7','8---..'],
    ['8-9a-8','6-4.56','5--3-2','2---.5','6-8.9-','a-85-3','4-32-7','8---.9'],
    ['a--8-5','4-.56-','3-5.68','9-75--','6-456-','5--3-2','4-2.7-','8-----']
  ];
  const roots = [1,4,6,5,4,1,2,1];
  const scale = { calm:[0,2,4,5,7,9,11], battle:[0,2,4,5,7,9,11], boss:[0,2,3,5,7,8,10] };
  function step(index,t,dt) {
    const bar = Math.floor(index/6), beat = index%6, b = bar%8;
    const verse = Math.floor(bar/8)%4;
    const boss = mode==='boss', battle = mode!=='calm';
    const root = b===6 && beat>=3 ? 5 : roots[b];
    const keyNote = boss ? 60 : 62;
    const midi = d => keyNote + 12*Math.floor((d-1)/7) + scale[mode][(d-1)%7];
    const note = (name, n, hold, volume, pan, offset=0) =>
      voice(music,name,t+offset+rand(0,.008),n,dt*hold,volume*rand(.91,1.05),pan);
    const line = phrases[verse][b], chr = line[beat];
    const strong = beat===0 || beat===3;
    if (chr!=='.' && chr!=='-') {
      const d = parseInt(chr,16);
      const length = 1+line.slice(beat+1).match(/^-*/)[0].length;
      const lead = boss ? 'horn' : ((verse%2===0) !== (b>=4) ? 'reed' : 'wood');
      const n = midi(d);
      note(lead,n,length+.18,lead==='wood'?.34:.215,.085);
      if (length>1 && (battle || b%2===0)) note('harp',n-12,2,.18,-.26,.018);
      if (!boss && (b===7 || b===3) && beat===0) note('bell',n+12,3,.078,.39);
      if (beat===5 && verse===1 && d<7) note('wood',midi(d+1),.6,.13,-.32,dt*.54);
    }
    if (strong) {
      note('bass',midi(root+(beat===3 && b!==6 ? 4:0))-24,3.25,beat===0?.42:.28,0);
      if (battle || b%2===0) note('drum',beat===0?47:54,2,battle?(boss?.3:.22):.105,-.09);
    }
    const dyad = [0,4,2,4,7,2][beat] + root;
    if (battle || beat!==3 && beat!==5 || verse===2)
      note('harp',midi(dyad)-12,2.8,strong?.24:.165,beat%2?.25:-.29);
    if (battle && (beat===2 || beat===5 || (boss && beat===4))) {
      note('wood',beat===5 ? 55 : 58,.71,.12,-.27);
      voice(music,'noise',t,60,.102,.086,.20,0,['bandpass',4400,2900,.75]);
    }
    if (battle && beat===3 && b%2===1) {
      voice(music,'noise',t,60,.22,.15,-.1,0,['bandpass',1750,490,.63]);
      note('drum',61,1.2,.16,.07);
    }
  }
  function pump() {
    timer=0;
    if (!ctx || quiet() || ctx.state!=='running') return;
    const t = ctx.currentTime, dt=tunes[mode];
    if (next < t) next=t+.025;
    while (next < t+.20) {
      step(position,next,dt);
      next += dt * (position%2 ? .975 : 1.025);
      position = (position+1)%192;
    }
    timer=win.setTimeout(pump,75);
  }
  function refresh() {
    if (!ctx) return;
    win.clearTimeout(timer);
    timer=0;
    fade(master.gain,enabled && !hidden ? .66 : 0,.045);
    fade(music.gain, quiet()?0:.51, quiet()?.11:.24);
    if (!quiet()) pump();
  }
  function unlock() {
    if (!enabled) return;
    try {
      if (!ctx) {
        const Audio = win.AudioContext || win.webkitAudioContext;
        if (!Audio) return;
        ctx = new Audio({latencyHint:'interactive'});
        mixer();
        ctx.onstatechange = refresh;
        if (win.document) {
          const visibility = () => { hidden=!!win.document.hidden;refresh(); };
          win.document.addEventListener('visibilitychange',visibility);
          hidden=!!win.document.hidden;
        }
        refresh();
      }
      if (ctx.state==='suspended' || ctx.state==='interrupted') {
        const p=ctx.resume();
        if (p && p.catch) p.catch(()=>{});
      }
    } catch (_) { ctx=null; }
  }
  function toggle() {
    enabled=!enabled;
    try { win.localStorage.setItem(key, enabled ? 'on':'off'); } catch (_) {}
    if (enabled) unlock();
    refresh();
    return enabled;
  }
  function mood(state) {
    if (state===mode || ![...Object.keys(tunes),'silent','paused'].includes(state)) return;
    if (state==='silent') position=0;
    if (state in tunes) {
      if (state!==previous && (previous==='boss' || state==='boss')) position=0;
      previous=state;
    }
    mode=state;
    refresh();
  }

  const cooldown = {
    click:.045,build:.1,coin:.125,upgrade:.12,sell:.1,error:.22,wave:.5,
    arrow:.102,cannon:.18,magic:.14,hit:.12,slash:.14,enemy:.22,leak:.35,
    fire:.32,freeze:.32,rally:.28,win:1,lose:1,star:.083,select:.07,level:.48
  };
  const battleFx = new Set(['arrow','hit','cannon','magic','enemy','slash']);
  let bucket=3, lastTime=0, starSequence=0;
  function play(id) {
    if (!enabled || !ctx || hidden || ctx.state==='closed' ||
        !Object.prototype.hasOwnProperty.call(cooldown,id)) return;
    const now=ctx.currentTime;
    if (played[id]!==undefined && now-played[id]<cooldown[id]) return;
    if (battleFx.has(id)) {
      bucket=Math.min(3,bucket+(now-lastTime)*12);
      lastTime=now;
      if (bucket<1) return;
      bucket--;
    }
    if (id==='star') starSequence = now-played.star<1 ? (starSequence+1)%3 : 0;
    played[id]=now;
    const base=now+.006, shift=rand(-1.3,1.3), pan=rand(-.22,.22);
    const note=(s,n,d,v,o=0,b=0,p=0)=>voice(effects,s,base+o,n,d,v,p,b);
    const air=(a,b,d,v,o=0,q=.62,type='bandpass')=>
      voice(effects,'noise',base+o,60,d,v,pan,0,[type,a,b,q]);
    const run=(s,notes,stride,d,v,delay=0)=>notes.forEach((n,i)=>note(s,n,d,v,delay+stride*i));
    switch(id) {
      case 'click': note('wood',70+shift,.093,.22);note('wood',58,.08,.11,.015);break;
      case 'select': run('wood',[71,76],.059,.19,.26);break;
      case 'coin': run('bell',[81,88],.056,.32,.195);break;
      case 'star': {
        const n=[74,78,81][starSequence];
        note('bell',n,.63,.32);note('bell',n+12,.52,.116,.072);break;
      }
      case 'build':
        note('drum',54,.32,.44);air(800,260,.24,.35);
        run('wood',[54,61,66],.081,.23,.34);note('bell',78,.38,.14,.206);break;
      case 'upgrade':
        run('harp',[62,66,69,74],.066,.46,.31);run('bell',[81,86],.083,.65,.16,.21);break;
      case 'level':
        run('wood',[66,69,74,78,81],.076,.42,.29);
        run('bell',[78,81,86],.096,.72,.18,.26);note('horn',62,.65,.19,.23);break;
      case 'sell': run('wood',[78,74,69],.061,.19,.22);note('bell',81,.32,.14,.16);break;
      case 'error': run('wood',[54,50],.107,.19,.29);note('bass',47,.18,.135,.08,-4);break;
      case 'wave':
        run('horn',[57,62,69],.154,.32,.255);
        note('horn',62,.52,.23,.35);note('drum',48,.48,.4);note('drum',51,.46,.31,.31);break;
      case 'arrow':
        note('harp',60+shift,.112,.13,0,-7,pan);air(4200,1040,.145,.15,.011);break;
      case 'hit':
        note('wood',48+shift,.118,.19,0,-3,pan);air(1400,380,.093,.19);break;
      case 'slash':
        air(950,4500,.165,.20);air(3600,610,.17,.15,.048);
        note('wood',55+shift,.15,.17,.08,-5,pan);break;
      case 'cannon':
        note('drum',46+shift,.51,.54,0,-4,pan);air(3000,260,.26,.48);
        air(710,98,.73,.48,.022,.68,'lowpass');break;
      case 'magic':
        note('bell',72+shift,.39,.176,0,7,pan);note('wood',78+shift,.23,.16,.053,5,pan);
        air(920,2900,.26,.084);break;
      case 'enemy': note('wood',61+shift,.181,.128,0,-14,pan);air(1090,320,.18,.09);break;
      case 'leak': run('horn',[62,56],.136,.235,.226);note('drum',44,.37,.29,.125);break;
      case 'fire':
        air(235,2400,.49,.37);air(3200,120,1.26,.57,.22,.58,'lowpass');
        [0,.13,.3,.39,.62].forEach(o=>note('drum',rand(39,54),.46,.32,.19+o,-5,rand(-.4,.4)));break;
      case 'freeze':
        air(6100,1020,.8,.27);
        run('bell',[73,80,85,83,80,90],.063,.65,.173);
        note('reed',74,.7,.087,.12,7);break;
      case 'rally':
        run('horn',[62,66,69],.105,.245,.245);run('drum',[53,54,48],.105,.38,.28);break;
      case 'win':
        run('horn',[62,66,69],.154,.215,.269);note('horn',74,.87,.28,.49);
        run('harp',[50,57,62,66,69,74],.094,.74,.25);
        run('bell',[78,81,86],.115,.8,.23,.49);note('drum',49,.48,.45,.49);break;
      case 'lose':
        run('horn',[62,60,57,53],.285,.35,.236);note('horn',50,.92,.251,1.12);
        run('harp',[50,53,57],.14,.85,.22,1);break;
    }
  }
  win.ForestSound = {unlock, toggle, play, mood, get enabled(){return enabled;}};
})();

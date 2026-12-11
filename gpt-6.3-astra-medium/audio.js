// Semitone patterns, frame tempo, pulse gate and bass movement.
const songs = {
  title: [10, "07cegce7a759c754", 0.8, "0057"],
  mall: [42, "c.......e...7...", 1.8, "0350"],
  alarm: [6, "0107cfef0107acba", 0.5, "0011"],
  lift: [16, "0.7.ce.g.e7.95.4", 0.85, "0957"],
  side: [9, "cceg.eca7.79ac97", 0.7, "0579"],
  0: [8, "0.c.7ac.5.c.7ae7", 0.6, "0575"],
  1: [5, "047c74c7047cgec7", 0.4, "0095"],
  2: [17, "c.7.e.g.9.c.", 0.6, "0055"],
  3: [5, "07c9ecg7a79ceca7", 0.7, "0757"],
  4: [18, "c.79c.e.975.7.4.7.9.c.7.", 0.42, "0557"],
  6: [8, "ecca757.9775420.", 0.7, "0557"],
  7: [9, "002035.300507530", 0.9, "0035"],
  8: [25, "7..c..e..g..j...", 2.2, "4970"],
  9: [10, "07c7.7c705957797", 0.52, "0707"],
  11: [12, "0.007.77c.7.547.", 0.72, "0057"],
};
const sfx = {
  shot: [850, 110],
  enemy: [440, 130],
  jump: [240, 650],
  ding: [1100, 1450],
  crush: [90, 40],
  fall: [800, 70],
  glass: [1700, 600],
  tick: [920],
  package: [523, 659, 784, 1047, 1568],
  get: [660, 880, 1320],
  hurt: [200, 160],
  death: [350, 300, 220, 160, 80],
  door: [150, 260],
  text: [540],
  whistle: [1500, 1750, 1500],
  ping: [1800],
  coin: [990, 1320],
  zip: [1200, 860, 650, 440],
  pa: [784, 660, 523],
  smoke: [110, 70],
  shriek: [850, 1350, 1660],
  buzz: [105, 102],
  pause: [440, 660],
  clear: [392, 523, 659, 784, 1047, 784, 1047],
  over: [392, 370, 330, 294, 247],
  jingle: [523, 784, 1047, 1318],
};
let ac,
  master,
  noise,
  lastSong,
  beat = 0;
function unlock() {
  try {
    if (!ac) {
      ac = new AudioContext();
      master = ac.createGain();
      master.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      let r = { seed: 77 };
      for (let i = 0; i < ac.sampleRate; i++)
        noise.getChannelData(0)[i] = rand(r) * 2 - 1;
    }
    if (ac.state === "suspended") ac.resume().catch(() => {});
  } catch {}
}
function tone(f, len, vol, type = "square", delay = 0) {
  let a = type === "noise" ? ac.createBufferSource() : ac.createOscillator(),
    v = ac.createGain(),
    t = ac.currentTime + delay;
  if (type === "noise") a.buffer = noise;
  else {
    a.type = type;
    a.frequency.value = f;
  }
  v.gain.setValueAtTime(vol, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + len);
  a.connect(v);
  v.connect(master);
  a.start(t);
  a.stop(t + len);
}
function music(g, mute) {
  if (!master) return;
  master.gain.value = mute ? 0 : g.overlay ? 0.23 : 0.8;
  for (let s of g.events)
    (sfx[s] || []).forEach((n, i) =>
      tone(
        n,
        s === "text" ? 0.04 : 0.17,
        0.065,
        ["glass", "smoke", "crush"].includes(s) ? "noise" : "square",
        i * 0.084,
      ),
    );
  let key =
    g.mode === "title"
      ? "title"
      : g.mode !== "play"
        ? null
        : g.room
          ? g.side
            ? "side"
            : g.room.id
          : g.p.ride
            ? "lift"
            : g.alarm
              ? "alarm"
              : "mall";
  if (key !== lastSong) {
    beat = 0;
    lastSong = key;
  }
  if (!songs[key]) return;
  let [tempo, mel, gate, bass] = songs[key],
    i = Math.floor(beat / tempo),
    quiet = key === "mall",
    amp = quiet ? 0.009 : 0.037;
  if (beat++ % tempo) return;
  let n = parseInt(mel[i % mel.length], 36),
    f = 262 * 2 ** (n / 12);
  if (n >= 0) {
    tone(f, (tempo * gate) / 60, amp);
    tone(f * 1.5, (tempo * gate) / 68, amp * 0.38, "square", 0.03);
  }
  if (i % 2 === 0 || quiet)
    tone(98 * 2 ** (+bass[(i >> 2) % 4] / 12), tempo / 24, amp * 2, "triangle");
  if (!quiet && i % 2) tone(0, 0.07, 0.027, "noise");
  if (key === "lift") tone(55, 0.35, 0.03, "triangle");
}

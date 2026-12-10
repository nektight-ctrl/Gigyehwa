// 기계화보병 효과음 모듈 (Web Audio 합성, 외부 음원 파일 없음)
// 사용법은 assets/README.md 참고
let AC = null, master = null, soundOn = true;
const rnd = (a, b) => a + Math.random() * (b - a);
const SILENT = 'data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUAGAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
let silentEl = null;

/** 첫 터치/클릭/키 입력 때 한 번 호출하세요 (브라우저 자동재생 정책, 아이폰 무음 스위치 대응) */
export function unlockAudio(volume = 0.8) {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  if (!silentEl) { try { silentEl = new Audio(SILENT); silentEl.loop = true; silentEl.play().catch(() => {}); } catch (e) {} }
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = volume; master.connect(AC.destination); } catch (e) { AC = null; } }
  if (AC && AC.state !== 'running') AC.resume().catch(() => {});
}
/** 아무 입력에서나 자동으로 unlockAudio가 불리게 등록 */
export function autoUnlock() { for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, () => unlockAudio(), { capture: true }); }
export function setSoundOn(on) { soundOn = !!on; }
export function isSoundOn() { return soundOn; }
export function setVolume(v) { if (master) master.gain.value = v; }
/** 녹화 등에 쓰는 내부 노드 */
export function getAudio() { return { context: AC, master }; }

export function tone(freq, dur, type = 'square', vol = 0.2, slide = 0, delay = 0) {
  if (!AC || !soundOn) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
let noiseBuf = null;
export function noise(dur, vol = 0.3, freq = 2000, type = 'lowpass', delay = 0) {
  if (!AC || !soundOn) return;
  if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + delay, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
// 비명 합성: 톱니파 + 떨림(비브라토) + 모음 포먼트 필터, 음높이가 위로 갔다가 떨어진다
export function scream(base, dur, formants, vol, gurgle = false) {
  if (!AC || !soundOn) return;
  const t = AC.currentTime, o = AC.createOscillator(), o2 = AC.createOscillator(), lfo = AC.createOscillator(), lg = AC.createGain(), env = AC.createGain();
  o.type = 'sawtooth'; o2.type = gurgle ? 'square' : 'sawtooth';
  for (const osc of [o, o2]) {
    const m = osc === o2 ? (gurgle ? 0.5 : 1.01) : 1;
    osc.frequency.setValueAtTime(base * 0.9 * m, t);
    osc.frequency.linearRampToValueAtTime(base * 1.35 * m, t + dur * 0.18);
    osc.frequency.exponentialRampToValueAtTime(base * 0.45 * m, t + dur);
  }
  lfo.frequency.value = gurgle ? 23 : 7.5; lg.gain.value = base * (gurgle ? 0.12 : 0.05);
  lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
  env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(vol, t + 0.03);
  env.gain.setValueAtTime(vol, t + dur * 0.5); env.gain.exponentialRampToValueAtTime(0.001, t + dur);
  const mix = AC.createGain(); mix.gain.value = 0.6; o.connect(mix); o2.connect(mix);
  formants.forEach((f, i) => { const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 6 - i; const g = AC.createGain(); g.gain.value = [1, 0.7, 0.35][i]; mix.connect(bp); bp.connect(g); g.connect(env); });
  env.connect(master);
  for (const x of [o, o2, lfo]) { x.start(t); x.stop(t + dur + 0.05); }
}
export const SFX = {
  pistol() { tone(900, 0.06, 'square', 0.12, 0.3); noise(0.07, 0.18, 4000, 'highpass'); },
  ally() { noise(0.05, 0.07, 2500); tone(500, 0.04, 'square', 0.04, 0.5); },
  enemy() { noise(0.06, 0.06, 1400); tone(320, 0.05, 'square', 0.04, 0.5); },
  reloadOut() { tone(1400, 0.03, 'square', 0.12); tone(700, 0.04, 'square', 0.1, 1, 0.06); },
  reloadIn() { tone(600, 0.04, 'square', 0.12); tone(1600, 0.05, 'square', 0.12, 1, 0.07); tone(2000, 0.03, 'triangle', 0.1, 1, 0.14); },
  melee() { noise(0.12, 0.2, 3000, 'bandpass'); tone(220, 0.08, 'square', 0.12, 0.5); },
  hit() { noise(0.04, 0.1, 5000, 'highpass'); },
  ping() { tone(2600, 0.04, 'triangle', 0.06, 0.7); },
  allyHit() { tone(260, 0.12, 'square', 0.12, 0.6); },
  allyDie() { scream(rnd(330, 420), 0.75, [750, 1200, 2600], 0.5); tone(200, 0.4, 'triangle', 0.06, 0.5, 0.1); },
  enemyDie() { scream(rnd(170, 230), 0.55, [450, 900, 1700], 0.45, true); noise(0.12, 0.1, 1200); },
  boom(big) { noise(big ? 0.9 : 0.55, big ? 0.6 : 0.45, big ? 500 : 800); tone(90, 0.4, 'square', 0.25, 0.4); },
  tink() { tone(1800, 0.05, 'triangle', 0.08); },
  throw() { tone(500, 0.12, 'triangle', 0.06, 2); },
  pickup() { [660, 880, 1320].forEach((f, i) => tone(f, 0.08, 'square', 0.1, 1, i * 0.07)); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'square', 0.12, 1, i * 0.11)); },
  step() { noise(0.035, 0.05, 900, 'lowpass'); },
  fuse() { tone(1500, 0.04, 'square', 0.06); },
  rocket() { noise(0.45, 0.25, 1800, 'bandpass'); tone(180, 0.4, 'sawtooth', 0.08, 3); },
  engine() { tone(48, 0.22, 'sawtooth', 0.07); noise(0.2, 0.05, 200, 'lowpass'); },
  approach() { [440, 0, 440, 0, 587].forEach((f, i) => f && tone(f, 0.12, 'square', 0.12, 1, i * 0.12)); noise(0.3, 0.06, 300, 'lowpass'); },
  rotor(v) { v = Math.max(0.15, v); noise(0.06, 0.22 * v, 160, 'lowpass'); tone(55, 0.05, 'square', 0.05 * v); },
  heliIn() { tone(300, 0.6, 'sawtooth', 0.05, 2); noise(0.8, 0.12, 300, 'lowpass'); },
  heliMg() { noise(0.035, 0.16, 3200, 'bandpass'); tone(140, 0.03, 'square', 0.06); },
  alarm() { for (let i = 0; i < 4; i++) { tone(880, 0.15, 'square', 0.1, 1, i * 0.32); tone(660, 0.15, 'square', 0.1, 1, i * 0.32 + 0.16); } },
  over() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, 1, i * 0.25)); },
};
// 간단한 칩튠 행진 루프


// 간단한 칩튠 행진 루프 (게임과 같은 곡)
const BASS = [55, 55, 65.4, 55, 49, 49, 58.3, 49, 55, 55, 65.4, 73.4, 65.4, 58.3, 49, 49];
const LEAD = [0, 220, 0, 261.6, 0, 196, 0, 233, 0, 220, 0, 293.7, 261.6, 0, 196, 0];
let musicTimer = null, step = 0;
export function startMusic(stepSec = 0.2) {
  stopMusic();
  musicTimer = setInterval(() => {
    if (!AC || !soundOn) return;
    const i = step++ % 16;
    tone(BASS[i], 0.17, 'triangle', 0.13);
    if (LEAD[i] && step % 32 >= 16) tone(LEAD[i] * 2, 0.12, 'square', 0.025);
    if (i % 4 === 0) noise(0.05, 0.05, 6000, 'highpass');
  }, stepSec * 1000);
}
export function stopMusic() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; }

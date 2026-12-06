let context, master, humming;
export let muted = false;
export function unlock() {
  if (!context) {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    context = new Audio(); master = context.createGain(); master.gain.value = muted ? 0 : .18; master.connect(context.destination);
    humming = context.createOscillator(); humming.type = 'sine'; humming.frequency.value = 65.4;
    const gain = context.createGain(); gain.gain.value = .045; humming.connect(gain); gain.connect(master); humming.start();
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
}
export function toggleMute() { muted = !muted; if (master) master.gain.setTargetAtTime(muted ? 0 : .18, context.currentTime, .03); return muted; }
export function sound(type = 'click') {
  if (!context || muted) return;
  const notes = type === 'success' ? [392, 493.88, 587.33, 783.99] : type === 'pickup' ? [659.25, 880] : [260];
  notes.forEach((hz, i) => {
    const start = context.currentTime + i * .105;
    const osc = context.createOscillator(); const gain = context.createGain();
    osc.type = type === 'click' ? 'triangle' : 'sine'; osc.frequency.value = hz;
    gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(.3, start + .012); gain.gain.exponentialRampToValueAtTime(.001, start + .4);
    osc.connect(gain); gain.connect(master); osc.start(start); osc.stop(start + .42);
  });
}

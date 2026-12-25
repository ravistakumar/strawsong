// How long a straw has to be to sing a note. A straw that is closed at the bottom and blown across the
// top holds a quarter of a sound wave, but three things make the simple formula wrong for straws:
// warm air is faster, the wave sticks out of the open end, and the walls of a narrow tube slow it down.

export const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
export const noteName = (midi) => `${NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
export const hertz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const cents = (f, target) => 1200 * Math.log2(f / target);

// Speed of sound in dry air, in metres per second.
export const airSpeed = (celsius) => 331.3 * Math.sqrt(1 + celsius / 273.15);

// Friction and heat at the wall (Fletcher and Rossing, The Physics of Musical Instruments, section 8.2).
// In a normal straw this is 2 to 3 percent, close to half a semitone.
export const wallSpeed = (f, bore, celsius) => airSpeed(celsius) * (1 - 1.65e-3 / ((bore / 2000) * Math.sqrt(f)));

// How far the wave sticks out of the open end, in mm. An open end alone gives 0.3 of the bore. Lips that
// cover part of it make it longer: pan pipe makers use 0.82.
export const LIPS = 0.82;
export const stickOut = (bore, own = 0) => LIPS * bore + own;

// The air column in mm, from the top edge down to the stopper, for a frequency. "own" is what the
// tuner learned about the way one person blows.
export const airLength = (f, bore, celsius, own = 0) => (wallSpeed(f, bore, celsius) / (4 * f)) * 1000 - stickOut(bore, own);

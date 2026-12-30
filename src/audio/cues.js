// Kejadian di toko menjadi bunyi. Kerja pemain terdengar dekat, kerja kru lain terdengar jauh.
import { play } from './sound.js';

const STATION = {
  jug: 'pourJug',
  powder: 'scoop',
  fructose: 'fructose',
  mixer: 'handMixer',
  ice: 'ice',
  paste: 'scoop',
  cup: 'pour',
  espresso: 'espresso',
  sealer: 'sealer',
  base: 'plate',
  topping: 'topping',
  syrup: 'syrup',
  dessert: 'plate',
};
// Bunyi alat saat pemain memakainya. Dipanggil panel kerja.
export const useSound = (step) => play(step.st === 'shaker' ? (step.act === 'hold' ? 'stir' : 'shakeOnce') : STATION[step.st] || 'click');

export function score(sim) {
  sim
    .on('paid', (o) => {
      if (o.customer.by === sim.me) {
        play(o.pay === 'QRIS' ? 'qrisBeep' : 'debitTap');
        play('paid', { delay: 0.3 });
      } else play('orderIn', { far: !sim.at('bar') });
    })
    .on('make', (m) => {
      if (m?.phase === 'auto') useSound(sim.task);
    })
    .on('task', ({ k }) => play({ drink: 'shaker', dessert: 'plate' }[k.station] || 'topping', { far: true, delay: 1.2 }))
    .on('made', () => play('plate'))
    .on('consolidated', () => sim.at('sendoff') && play('orderIn'))
    .on('call', () => play('callNumber'))
    .on('received', ({ c }) => play(c.mood >= 0 ? 'happy' : 'wrong'))
    .on('lost', () => play('wrong'))
    .on('complaint', () => {
      play('complain');
      play('smCall', { delay: 0.35 });
    })
    .on('issueEnd', (i) => play(i.ok ? 'happy' : 'wrong'))
    .on('pitch', (p) => play(p.ok ? 'cheer' : 'click'))
    .on('streak', ({ n }) => n >= 3 && play('streak', { n, delay: 0.25 }))
    .on('rush', (on) => on && play('doorChime'))
    .on('end', () => play('dayEnd'));
}

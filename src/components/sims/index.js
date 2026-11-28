import BigOSim from './BigOSim.jsx'
import RaceSim from './RaceSim.jsx'
import CacheSim from './CacheSim.jsx'
import LatencySim from './LatencySim.jsx'
import IdempotencySim from './IdempotencySim.jsx'
import CircuitSim from './CircuitSim.jsx'

// Key dipakai di data minggu: `sim: 'race'`
export const SIMS = { bigo: BigOSim, race: RaceSim, cache: CacheSim, latency: LatencySim, idempotency: IdempotencySim, circuit: CircuitSim }

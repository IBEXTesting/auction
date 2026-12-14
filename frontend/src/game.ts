/**
 * The auction's screens: one Vue component per phase, by phase name. The
 * server's frontend shows them inside the player's frame
 * (@ibex-tudelft/ibex-std/client PlayerFrame).
 */
import type { GamePhases } from '@ibex-tudelft/ibex-std/client'
import IntroductionPhase from './phases/introduction/IntroductionPhase.vue'
import BidPhase from './phases/bid/BidPhase.vue'
import ResultsPhase from './phases/results/ResultsPhase.vue'

export const phases: GamePhases = {
  introduction: IntroductionPhase,
  bid: BidPhase,
  results: ResultsPhase,
}

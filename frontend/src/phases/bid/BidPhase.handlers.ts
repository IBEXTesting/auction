import { playerNumber } from '@ibex-tudelft/ibex-std/client'
import type { ComponentHandler } from '@ibex-tudelft/ibex-std/client'

export interface BidViewState {
  answered: number
  mine: number | null
  refusal: string | null
}

export const bidHandler: ComponentHandler<BidViewState> = {
  initial: () => ({ answered: 0, mine: null, refusal: null }),

  handle(state, type, payload) {
    if (type === 'bid-confirmed') {
      state.mine = payload['bid'] as number
      state.refusal = null
    }
    if (type === 'bid-refused') state.refusal = payload['reason'] as string
    if (type === 'bid-progress') state.answered = payload['answered'] as number
  },

  fromSnapshot(state, snapshot) {
    state.answered = snapshot['answered'] as number
    state.mine = (snapshot['bids'] as Record<string, { bid: number }>)[String(playerNumber.value)]?.bid ?? null
  },
}

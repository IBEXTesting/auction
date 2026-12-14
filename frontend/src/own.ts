/** What this bidder knows about the session and themselves, from the latest snapshot. */
import { computed } from 'vue'
import { gameComputed, gamePlayers, gameResults, playerNumber } from '@ibex-tudelft/ibex-std/client'

export const own = computed(() => ((gameComputed.value?.['own'] ?? {}) as Record<string, { balance: number; value?: number }>)[String(playerNumber.value)])
export const totalRounds = computed(() => gameComputed.value?.['totalRounds'] as number | undefined)
export const bidders = computed(() => gamePlayers.value.length)

/** This bidder's settled rounds so far, oldest first: the price, and their own entry (the server sends no one else's). */
export interface MyRound { round: number; price: number | null; value: number; bid: number | null; won: boolean; payoff: number; balance: number }
export const myRounds = computed<MyRound[]>(() =>
  (gameResults.value as { round: number; settled: { price: number | null; players: Record<string, Omit<MyRound, 'round' | 'price'>> } }[]).map(({ round, settled }) => ({
    round, price: settled.price, ...settled.players[String(playerNumber.value)]!,
  })),
)

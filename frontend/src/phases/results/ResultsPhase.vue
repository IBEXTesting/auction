<script setup lang="ts">
import { computed } from 'vue'
import { IntroductionPhase as ReadyButton, currentRound, gameOver } from '@ibex-tudelft/ibex-std/client'
import { myRounds, totalRounds } from '../../own'

/** This round, as settled for this bidder: the last of their rounds. */
const mine = computed(() => myRounds.value.find((r) => r.round === currentRound.value))
const lastRound = computed(() => currentRound.value === totalRounds.value)
const signed = (points: number) => (points > 0 ? `+${points}` : String(points))
</script>

<template>
  <div v-if="mine" class="phase">
    <div class="own">
      <p>Round {{ currentRound }} of {{ totalRounds }}</p>
      <p>Balance: <strong>{{ mine.balance }}</strong> points</p>
    </div>

    <section class="lines">
      <h2>Results</h2>
      <p v-if="mine.price === null">No bids this round. Nobody won.</p>
      <template v-else>
        <p>The winning bid (the price): <strong>{{ mine.price }}</strong> points.</p>
        <p><strong>{{ mine.won ? 'You won.' : 'You did not win.' }}</strong></p>
      </template>
      <p>Your value: {{ mine.value }} points. Your bid: {{ mine.bid === null ? 'no bid' : `${mine.bid} points` }}.</p>
      <p>Your payoff this round: <strong>{{ signed(mine.payoff) }}</strong> points.</p>
      <p v-if="lastRound" class="total">Your total earnings: <strong>{{ mine.balance }}</strong> points.</p>
    </section>

    <section v-if="myRounds.length > 1">
      <h2>Your rounds</h2>
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th>Round</th><th>Value</th><th>Bid</th><th>Price</th><th>Won</th><th>Payoff</th><th>Balance</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in myRounds" :key="r.round">
              <td>{{ r.round }}</td>
              <td>{{ r.value }}</td>
              <td>{{ r.bid ?? '–' }}</td>
              <td>{{ r.price ?? '–' }}</td>
              <td>{{ r.won ? 'yes' : 'no' }}</td>
              <td>{{ signed(r.payoff) }}</td>
              <td>{{ r.balance }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <ReadyButton v-if="!gameOver" class="ready" />
  </div>
</template>

<style scoped src="../../phase.css"></style>
<style scoped>
.total { font-size: 1.125rem; }
.scroll { overflow-x: auto; }
table { border-collapse: collapse; font-size: 0.875rem; font-variant-numeric: tabular-nums; }
th, td { padding: 0.375rem 0.5rem; text-align: right; white-space: nowrap; }
th { border-bottom: 1px solid #ccc; font-weight: 600; }
tbody tr + tr td { border-top: 1px solid #eee; }
</style>

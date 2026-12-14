<script setup lang="ts">
import { computed, ref } from 'vue'
import { currentRound, usePhaseComponent } from '@ibex-tudelft/ibex-std/client'
import { bidders, own, totalRounds } from '../../own'
import { bidHandler } from './BidPhase.handlers'

const { state, send } = usePhaseComponent('game:components/bid', bidHandler)

/** Empty until the bidder types, so that no amount is suggested. */
const amount = ref<number | ''>('')
const valid = computed(() => typeof amount.value === 'number' && Number.isInteger(amount.value) && amount.value >= 0 && amount.value <= 100)
const REASONS: Record<string, string> = {
  'already bid': 'You have already bid this round.',
  'not a whole number': 'Your bid must be a whole number.',
  'outside 0 to 100': 'Your bid must be between 0 and 100.',
}
const submit = () => send('submit-bid', { bid: amount.value })
</script>

<template>
  <div v-if="own && own.value !== undefined" class="phase">
    <div class="own">
      <p>Round {{ currentRound }} of {{ totalRounds }}</p>
      <p>Balance: <strong>{{ own.balance }}</strong> points</p>
    </div>

    <section class="lines">
      <h2>Your bid</h2>
      <p>Your value for the item this round: <strong>{{ own.value }}</strong> points. Only you see it.</p>
      <p v-if="state.mine !== null">You bid <strong>{{ state.mine }}</strong>. Waiting for the other bidders.</p>
      <template v-else>
        <p>If your bid is the highest, you earn your value minus your bid. Bid a whole number from 0 to 100.</p>
        <div class="field">
          <label for="bid">Your bid</label>
          <div class="send">
            <input id="bid" v-model.number="amount" type="number" inputmode="numeric" min="0" max="100" step="1" />
            <button class="primary" :disabled="!valid" @click="submit">Submit bid</button>
          </div>
        </div>
      </template>
    </section>

    <p v-if="state.refusal" class="refusal" role="alert">{{ REASONS[state.refusal] ?? state.refusal }}</p>
    <p class="muted">{{ state.answered }} of {{ bidders }} bidders have bid.</p>
  </div>
</template>

<style scoped src="../../phase.css"></style>

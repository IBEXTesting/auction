<script setup lang="ts">
import { IntroductionPhase as ReadyButton, currentRound } from '@ibex-tudelft/ibex-std/client'
import { bidders, own, totalRounds } from '../../own'
</script>

<template>
  <div class="phase">
    <div v-if="own" class="own">
      <p>Round {{ currentRound }} of {{ totalRounds }}</p>
      <p>Balance: <strong>{{ own.balance }}</strong> points</p>
    </div>
    <section class="lines">
      <h2>Instructions</h2>
      <p>You are one of {{ bidders }} bidders. The auction has {{ totalRounds }} {{ totalRounds === 1 ? 'round' : 'rounds' }}.</p>
      <p>In every round one item is sold. The item is worth a private amount to you: a whole number of points from 0 to 100, drawn in advance. Only you see your value.</p>
      <p>All bidders bid at the same time, once, without seeing the other bids. The highest bid wins the item and pays its own bid.</p>
      <p>If you win, you earn your value minus your bid. Otherwise you earn 0. A tie for the highest bid is broken by an order drawn in advance. If you do not bid in time, you do not take part in that round.</p>
      <p>After each round you see your own result and the winning bid. Your earnings over all rounds are added up.</p>
    </section>
    <ReadyButton class="ready" />
  </div>
</template>

<style scoped src="../../phase.css"></style>

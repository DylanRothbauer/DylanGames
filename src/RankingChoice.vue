<script setup>
import {
  setCompeting,
  changingChoice,
  rankingError,
  competing,
  playerName,
  user,
} from "./services/scores.js";
</script>
<template>
  <label class="choice">
    <input
      type="checkbox"
      :checked="competing"
      :disabled="changingChoice"
      @change="setCompeting($event.target.checked)"
    />
    <span
      >Join the public leaderboard as <strong>{{ playerName(user) }}</strong>
      <small
        >Share your saved personal bests and future improvements, including the
        species and weights of your heaviest and rarest catches. This setting
        follows your account. Published scores stay visible.</small
      >
    </span>
  </label>
  <p v-if="rankingError" role="alert">{{ rankingError }}</p>
</template>
<style scoped>
.choice {
  display: flex;
  align-items: center;
  gap: 12px;
  background: white;
  border-radius: 16px;
  margin: 22px 0;
  padding: 16px;
  font-size: 15px;
}
input {
  width: 20px;
  height: 20px;
  flex: none;
  accent-color: #205bbb;
}
small {
  display: block;
  margin-top: 5px;
  color: #526784;
  line-height: 1.45;
}
</style>

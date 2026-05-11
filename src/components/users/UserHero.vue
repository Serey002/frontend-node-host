<script setup lang="ts">
defineProps<{
  apiUrl: string
  isLoading: boolean
  userCount: number
}>()

defineEmits<{
  refresh: []
}>()
</script>

<template>
  <section class="hero-panel">
    <div class="hero-copy">
      <p class="eyebrow">User Management</p>
      <h1>Users Dashboard</h1>
      <p class="subtitle">Create, edit, delete, and review users from {{ apiUrl }}.</p>
    </div>

    <div class="hero-actions">
      <div class="stat-tile">
        <span>Total users</span>
        <strong>{{ userCount }}</strong>
      </div>

      <button class="refresh-button" type="button" :disabled="isLoading" @click="$emit('refresh')">
        {{ isLoading ? 'Refreshing' : 'Refresh' }}
      </button>
    </div>
  </section>
</template>

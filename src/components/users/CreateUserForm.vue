<script setup lang="ts">
defineProps<{
  errorMessage: string
  isCreating: boolean
  successMessage: string
}>()

defineEmits<{
  submit: []
}>()

const name = defineModel<string>('name', { required: true })
const email = defineModel<string>('email', { required: true })
</script>

<template>
  <aside class="create-panel">
    <div class="section-heading">
      <div>
        <p class="section-kicker">New record</p>
        <h2>Create User</h2>
      </div>
    </div>

    <form class="create-form" @submit.prevent="$emit('submit')">
      <label>
        <span>Name</span>
        <input v-model="name" type="text" name="name" placeholder="Serey Phem" />
      </label>

      <label>
        <span>Email</span>
        <input v-model="email" type="email" name="email" placeholder="user@example.com" />
      </label>

      <button class="submit-button" type="submit" :disabled="isCreating">
        {{ isCreating ? 'Creating...' : 'Create User' }}
      </button>
    </form>

    <p v-if="successMessage" class="form-message success-message">
      {{ successMessage }}
    </p>

    <p v-if="errorMessage" class="form-message danger-message">
      {{ errorMessage }}
    </p>
  </aside>
</template>

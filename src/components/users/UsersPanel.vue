<script setup lang="ts">
import UserRow from './UserRow.vue'
import type { User } from '@/types/user'

defineProps<{
  deleteErrorMessage: string
  deleteSuccessMessage: string
  deletingUserId: string
  editingUserId: string
  errorMessage: string
  isLoading: boolean
  isUpdating: boolean
  updateErrorMessage: string
  updateSuccessMessage: string
  userCountLabel: string
  users: User[]
}>()

defineEmits<{
  cancelEdit: []
  delete: [user: User]
  edit: [user: User]
  update: [userId: string]
}>()

const editName = defineModel<string>('editName', { required: true })
const editEmail = defineModel<string>('editEmail', { required: true })
</script>

<template>
  <section class="users-panel" aria-live="polite">
    <div class="section-heading list-heading">
      <div>
        <p class="section-kicker">Directory</p>
        <h2>All Users</h2>
      </div>
      <span class="user-count">{{ userCountLabel }}</span>
    </div>

    <div class="message-stack">
      <p v-if="updateSuccessMessage" class="form-message success-message">
        {{ updateSuccessMessage }}
      </p>

      <p v-if="updateErrorMessage" class="form-message danger-message">
        {{ updateErrorMessage }}
      </p>

      <p v-if="deleteSuccessMessage" class="form-message success-message">
        {{ deleteSuccessMessage }}
      </p>

      <p v-if="deleteErrorMessage" class="form-message danger-message">
        {{ deleteErrorMessage }}
      </p>
    </div>

    <p v-if="isLoading" class="state-message">Loading users...</p>

    <div v-else-if="errorMessage" class="state-message danger-message">
      <strong>Could not load users.</strong>
      <span>{{ errorMessage }}</span>
    </div>

    <p v-else-if="users.length === 0" class="state-message">No users found.</p>

    <div v-else class="user-list">
      <UserRow
        v-for="user in users"
        :key="user._id"
        v-model:edit-email="editEmail"
        v-model:edit-name="editName"
        :deleting-user-id="deletingUserId"
        :is-editing="editingUserId === user._id"
        :is-updating="isUpdating"
        :user="user"
        @cancel-edit="$emit('cancelEdit')"
        @delete="$emit('delete', $event)"
        @edit="$emit('edit', $event)"
        @update="$emit('update', $event)"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { User } from '@/types/user'

defineProps<{
  deletingUserId: string
  isEditing: boolean
  isUpdating: boolean
  user: User
}>()

defineEmits<{
  cancelEdit: []
  delete: [user: User]
  edit: [user: User]
  update: [userId: string]
}>()

const editName = defineModel<string>('editName', { required: true })
const editEmail = defineModel<string>('editEmail', { required: true })

function userInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  return initials || 'U'
}

function shortId(id: string) {
  return id.slice(-8)
}
</script>

<template>
  <article class="user-row">
    <div class="avatar" aria-hidden="true">
      {{ userInitials(user.name) }}
    </div>

    <form v-if="isEditing" class="edit-form" @submit.prevent="$emit('update', user._id)">
      <label>
        <span>Name</span>
        <input v-model="editName" type="text" name="edit-name" />
      </label>

      <label>
        <span>Email</span>
        <input v-model="editEmail" type="email" name="edit-email" />
      </label>

      <div class="row-actions">
        <button class="small-button primary-action" type="submit" :disabled="isUpdating">
          {{ isUpdating ? 'Saving...' : 'Save' }}
        </button>
        <button class="small-button" type="button" :disabled="isUpdating" @click="$emit('cancelEdit')">
          Cancel
        </button>
        <button
          class="small-button danger-action"
          type="button"
          :disabled="deletingUserId === user._id"
          @click="$emit('delete', user)"
        >
          {{ deletingUserId === user._id ? 'Deleting...' : 'Delete' }}
        </button>
      </div>
    </form>

    <template v-else>
      <div class="user-main">
        <h3>{{ user.name }}</h3>
        <a :href="`mailto:${user.email}`">{{ user.email }}</a>
      </div>

      <div class="user-meta">
        <span class="status-pill">Active</span>
        <code>#{{ shortId(user._id) }}</code>
      </div>

      <div class="row-actions">
        <button class="small-button" type="button" @click="$emit('edit', user)">Edit</button>
        <button
          class="small-button danger-action"
          type="button"
          :disabled="deletingUserId === user._id"
          @click="$emit('delete', user)"
        >
          {{ deletingUserId === user._id ? 'Deleting...' : 'Delete' }}
        </button>
      </div>
    </template>
  </article>
</template>

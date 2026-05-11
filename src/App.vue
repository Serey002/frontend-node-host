<script setup lang="ts">
import CreateUserForm from '@/components/users/CreateUserForm.vue'
import UserHero from '@/components/users/UserHero.vue'
import UsersPanel from '@/components/users/UsersPanel.vue'
import { API_URL, useUsers } from '@/composables/useUsers'
import '@/assets/users.css'

const {
  users,
  isLoading,
  isCreating,
  isUpdating,
  deletingUserId,
  errorMessage,
  createErrorMessage,
  createSuccessMessage,
  updateErrorMessage,
  updateSuccessMessage,
  deleteErrorMessage,
  deleteSuccessMessage,
  newUserName,
  newUserEmail,
  editingUserId,
  editUserName,
  editUserEmail,
  userCountLabel,
  fetchUsers,
  createUser,
  startEditing,
  cancelEditing,
  deleteUser,
  updateUser,
} = useUsers()
</script>

<template>
  <main class="users-page">
    <UserHero
      :api-url="API_URL"
      :is-loading="isLoading"
      :user-count="users.length"
      @refresh="fetchUsers"
    />

    <section class="workspace-grid">
      <CreateUserForm
        v-model:email="newUserEmail"
        v-model:name="newUserName"
        :error-message="createErrorMessage"
        :is-creating="isCreating"
        :success-message="createSuccessMessage"
        @submit="createUser"
      />

      <UsersPanel
        v-model:edit-email="editUserEmail"
        v-model:edit-name="editUserName"
        :delete-error-message="deleteErrorMessage"
        :delete-success-message="deleteSuccessMessage"
        :deleting-user-id="deletingUserId"
        :editing-user-id="editingUserId"
        :error-message="errorMessage"
        :is-loading="isLoading"
        :is-updating="isUpdating"
        :update-error-message="updateErrorMessage"
        :update-success-message="updateSuccessMessage"
        :user-count-label="userCountLabel"
        :users="users"
        @cancel-edit="cancelEditing"
        @delete="deleteUser"
        @edit="startEditing"
        @update="updateUser"
      />
    </section>
  </main>
</template>

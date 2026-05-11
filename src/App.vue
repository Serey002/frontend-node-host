<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

type User = {
  _id: string
  name: string
  email: string
  __v?: number
}

const API_URL = '/api/users'

const users = ref<User[]>([])
const isLoading = ref(false)
const isCreating = ref(false)
const isUpdating = ref(false)
const deletingUserId = ref('')
const errorMessage = ref('')
const createErrorMessage = ref('')
const createSuccessMessage = ref('')
const updateErrorMessage = ref('')
const updateSuccessMessage = ref('')
const deleteErrorMessage = ref('')
const deleteSuccessMessage = ref('')
const newUserName = ref('')
const newUserEmail = ref('')
const editingUserId = ref('')
const editUserName = ref('')
const editUserEmail = ref('')

const userCountLabel = computed(() => {
  return users.value.length === 1 ? '1 user' : `${users.value.length} users`
})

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

async function fetchUsers() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch(API_URL)

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`)
    }

    const data = await response.json()
    users.value = Array.isArray(data) ? data : data.value ?? []
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to load users.'
    users.value = []
  } finally {
    isLoading.value = false
  }
}

async function createUser() {
  const name = newUserName.value.trim()
  const email = newUserEmail.value.trim()

  if (!name || !email) {
    createErrorMessage.value = 'Please enter both name and email.'
    createSuccessMessage.value = ''
    return
  }

  isCreating.value = true
  createErrorMessage.value = ''
  createSuccessMessage.value = ''

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email }),
    })

    if (!response.ok) {
      const message = await response.text()
      throw new Error(message || `Request failed with status ${response.status}`)
    }

    newUserName.value = ''
    newUserEmail.value = ''
    createSuccessMessage.value = 'User created successfully.'
    await fetchUsers()
  } catch (error) {
    createErrorMessage.value = error instanceof Error ? error.message : 'Unable to create user.'
  } finally {
    isCreating.value = false
  }
}

function startEditing(user: User) {
  editingUserId.value = user._id
  editUserName.value = user.name
  editUserEmail.value = user.email
  updateErrorMessage.value = ''
  updateSuccessMessage.value = ''
}

function cancelEditing() {
  editingUserId.value = ''
  editUserName.value = ''
  editUserEmail.value = ''
  updateErrorMessage.value = ''
}

async function deleteUser(user: User) {
  const shouldDelete = window.confirm(`Delete ${user.name}?`)

  if (!shouldDelete) {
    return
  }

  deletingUserId.value = user._id
  deleteErrorMessage.value = ''
  deleteSuccessMessage.value = ''
  updateSuccessMessage.value = ''

  try {
    const response = await fetch(`${API_URL}/${user._id}`, {
      method: 'DELETE',
    })

    if (!response.ok) {
      const message = await response.text()
      throw new Error(message || `Request failed with status ${response.status}`)
    }

    deleteSuccessMessage.value = 'User deleted successfully.'

    if (editingUserId.value === user._id) {
      cancelEditing()
    }

    await fetchUsers()
  } catch (error) {
    deleteErrorMessage.value = error instanceof Error ? error.message : 'Unable to delete user.'
  } finally {
    deletingUserId.value = ''
  }
}

async function updateUser(userId: string) {
  const name = editUserName.value.trim()
  const email = editUserEmail.value.trim()

  if (!name || !email) {
    updateErrorMessage.value = 'Please enter both name and email.'
    updateSuccessMessage.value = ''
    return
  }

  isUpdating.value = true
  updateErrorMessage.value = ''
  updateSuccessMessage.value = ''

  try {
    let response = await fetch(`${API_URL}/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email }),
    })

    if (response.status === 404 || response.status === 405) {
      response = await fetch(`${API_URL}/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email }),
      })
    }

    if (!response.ok) {
      const message = await response.text()
      throw new Error(message || `Request failed with status ${response.status}`)
    }

    updateSuccessMessage.value = 'User updated successfully.'
    cancelEditing()
    await fetchUsers()
  } catch (error) {
    updateErrorMessage.value = error instanceof Error ? error.message : 'Unable to update user.'
  } finally {
    isUpdating.value = false
  }
}

onMounted(fetchUsers)
</script>

<template>
  <main class="users-page">
    <section class="hero-panel">
      <div class="hero-copy">
        <p class="eyebrow">User Management</p>
        <h1>Users Dashboard</h1>
        <p class="subtitle">Create, edit, delete, and review users from {{ API_URL }}.</p>
      </div>

      <div class="hero-actions">
        <div class="stat-tile">
          <span>Total users</span>
          <strong>{{ users.length }}</strong>
        </div>

        <button class="refresh-button" type="button" :disabled="isLoading" @click="fetchUsers">
          {{ isLoading ? 'Refreshing' : 'Refresh' }}
        </button>
      </div>
    </section>

    <section class="workspace-grid">
      <aside class="create-panel">
        <div class="section-heading">
          <div>
            <p class="section-kicker">New record</p>
            <h2>Create User</h2>
          </div>
        </div>

        <form class="create-form" @submit.prevent="createUser">
          <label>
            <span>Name</span>
            <input v-model="newUserName" type="text" name="name" placeholder="Serey Phem" />
          </label>

          <label>
            <span>Email</span>
            <input v-model="newUserEmail" type="email" name="email" placeholder="user@example.com" />
          </label>

          <button class="submit-button" type="submit" :disabled="isCreating">
            {{ isCreating ? 'Creating...' : 'Create User' }}
          </button>
        </form>

        <p v-if="createSuccessMessage" class="form-message success-message">
          {{ createSuccessMessage }}
        </p>

        <p v-if="createErrorMessage" class="form-message danger-message">
          {{ createErrorMessage }}
        </p>
      </aside>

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
          <article v-for="user in users" :key="user._id" class="user-row">
            <div class="avatar" aria-hidden="true">
              {{ userInitials(user.name) }}
            </div>

            <form
              v-if="editingUserId === user._id"
              class="edit-form"
              @submit.prevent="updateUser(user._id)"
            >
              <label>
                <span>Name</span>
                <input v-model="editUserName" type="text" name="edit-name" />
              </label>

              <label>
                <span>Email</span>
                <input v-model="editUserEmail" type="email" name="edit-email" />
              </label>

              <div class="row-actions">
                <button class="small-button primary-action" type="submit" :disabled="isUpdating">
                  {{ isUpdating ? 'Saving...' : 'Save' }}
                </button>
                <button class="small-button" type="button" :disabled="isUpdating" @click="cancelEditing">
                  Cancel
                </button>
                <button
                  class="small-button danger-action"
                  type="button"
                  :disabled="deletingUserId === user._id"
                  @click="deleteUser(user)"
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
                <button class="small-button" type="button" @click="startEditing(user)">Edit</button>
                <button
                  class="small-button danger-action"
                  type="button"
                  :disabled="deletingUserId === user._id"
                  @click="deleteUser(user)"
                >
                  {{ deletingUserId === user._id ? 'Deleting...' : 'Delete' }}
                </button>
              </div>
            </template>
          </article>
        </div>
      </section>
    </section>
  </main>
</template>

<style scoped>
.users-page {
  width: min(100%, 1180px);
  margin: 0 auto;
  padding: 32px 18px 56px;
}

.hero-panel {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 28px;
  border: 1px solid #d9e1df;
  border-radius: 8px;
  background:
    linear-gradient(135deg, rgba(22, 114, 106, 0.1), rgba(37, 56, 88, 0.04)),
    var(--color-background);
  margin-bottom: 20px;
  padding: 28px;
}

.hero-copy {
  min-width: 0;
}

.eyebrow,
.section-kicker {
  margin: 0 0 7px;
  color: #16726a;
  font-size: 0.76rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1,
h2,
h3,
p {
  margin: 0;
}

h1 {
  color: var(--color-heading);
  font-size: clamp(2.2rem, 5vw, 4.25rem);
  font-weight: 850;
  line-height: 1;
}

.subtitle {
  max-width: 620px;
  margin-top: 13px;
  color: var(--color-text);
  overflow-wrap: anywhere;
}

.hero-actions {
  display: flex;
  align-items: stretch;
  gap: 12px;
}

.stat-tile {
  display: grid;
  align-content: center;
  min-width: 132px;
  border: 1px solid #d9e1df;
  border-radius: 8px;
  background: var(--color-background-soft);
  padding: 12px 16px;
}

.stat-tile span {
  color: var(--color-text);
  font-size: 0.8rem;
  font-weight: 700;
}

.stat-tile strong {
  color: var(--color-heading);
  font-size: 1.85rem;
  font-weight: 850;
  line-height: 1.1;
}

.workspace-grid {
  display: grid;
  grid-template-columns: minmax(270px, 340px) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.create-panel,
.users-panel {
  border: 1px solid #d9e1df;
  border-radius: 8px;
  background: var(--color-background);
  box-shadow: 0 18px 50px rgba(31, 45, 43, 0.08);
}

.create-panel {
  position: sticky;
  top: 18px;
  padding: 22px;
}

.users-panel {
  min-width: 0;
  padding: 22px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.section-heading h2 {
  color: var(--color-heading);
  font-size: 1.18rem;
  font-weight: 820;
}

.list-heading {
  border-bottom: 1px solid #e5ebe9;
  padding-bottom: 16px;
}

.user-count {
  border: 1px solid #d9e1df;
  border-radius: 999px;
  background: #f3f7f6;
  color: #253858;
  font-size: 0.82rem;
  font-weight: 800;
  padding: 6px 11px;
  white-space: nowrap;
}

.create-form,
.edit-form {
  display: grid;
  gap: 13px;
}

.create-form label,
.edit-form label {
  display: grid;
  gap: 7px;
  min-width: 0;
}

.create-form span,
.edit-form span {
  color: var(--color-heading);
  font-size: 0.82rem;
  font-weight: 780;
}

.create-form input,
.edit-form input {
  width: 100%;
  min-height: 44px;
  border: 1px solid #d4ddda;
  border-radius: 8px;
  background: #fbfdfc;
  color: var(--color-heading);
  font: inherit;
  padding: 0 13px;
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background-color 0.2s ease;
}

.create-form input:focus,
.edit-form input:focus {
  border-color: #16726a;
  background: var(--color-background);
  box-shadow: 0 0 0 3px rgba(22, 114, 106, 0.14);
}

.refresh-button,
.submit-button,
.small-button {
  border-radius: 8px;
  cursor: pointer;
  font: inherit;
  font-weight: 800;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.refresh-button,
.submit-button {
  min-height: 46px;
  border: 0;
  color: white;
  padding: 0 18px;
}

.refresh-button {
  background: #16726a;
}

.submit-button {
  width: 100%;
  background: #253858;
}

.refresh-button:hover:not(:disabled),
.submit-button:hover:not(:disabled) {
  transform: translateY(-1px);
}

.refresh-button:hover:not(:disabled) {
  background: #105b55;
}

.submit-button:hover:not(:disabled) {
  background: #172844;
}

.refresh-button:disabled,
.submit-button:disabled,
.small-button:disabled {
  cursor: wait;
  opacity: 0.65;
}

.message-stack {
  display: grid;
  gap: 10px;
}

.form-message,
.state-message {
  border-radius: 8px;
  padding: 12px 14px;
}

.form-message {
  margin-top: 14px;
}

.message-stack .form-message {
  margin-top: 0;
}

.success-message {
  border: 1px solid #b9e4d0;
  background: #edf9f3;
  color: #12613d;
}

.danger-message {
  border: 1px solid #f0c2c2;
  background: #fff1f1;
  color: #a82727;
}

.state-message {
  display: grid;
  gap: 6px;
  border: 1px dashed #cbd8d5;
  color: var(--color-text);
  text-align: center;
}

.user-list {
  display: grid;
  gap: 12px;
}

.user-row {
  display: grid;
  grid-template-columns: 48px minmax(180px, 1fr) auto auto;
  align-items: center;
  gap: 16px;
  min-width: 0;
  border: 1px solid #e1e8e6;
  border-radius: 8px;
  background: #fbfdfc;
  padding: 14px;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    transform 0.2s ease;
}

.user-row:hover {
  border-color: #bdd2ce;
  background: var(--color-background);
  transform: translateY(-1px);
}

.avatar {
  display: grid;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 50%;
  background: #dff3ef;
  color: #105b55;
  font-size: 0.96rem;
  font-weight: 850;
}

.user-main {
  min-width: 0;
}

.user-main h3 {
  color: var(--color-heading);
  font-size: 1rem;
  font-weight: 820;
  line-height: 1.25;
}

.user-main a {
  display: inline-block;
  max-width: 100%;
  margin-top: 4px;
  color: #16726a;
  font-weight: 700;
  overflow-wrap: anywhere;
  text-decoration: none;
}

.user-main a:hover {
  text-decoration: underline;
}

.user-meta {
  display: grid;
  justify-items: end;
  gap: 7px;
  color: var(--color-text);
}

.status-pill {
  border-radius: 999px;
  background: #fff4d6;
  color: #73520a;
  font-size: 0.75rem;
  font-weight: 850;
  padding: 4px 9px;
}

.user-meta code {
  color: #5d6b68;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
  font-size: 0.74rem;
}

.edit-form {
  grid-column: 2 / -1;
  grid-template-columns: minmax(160px, 1fr) minmax(210px, 1.1fr) auto;
  align-items: end;
}

.edit-form input {
  min-height: 40px;
}

.row-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.small-button {
  min-height: 36px;
  border: 1px solid #d4ddda;
  background: var(--color-background);
  color: var(--color-heading);
  font-size: 0.84rem;
  padding: 0 12px;
}

.small-button:hover:not(:disabled) {
  border-color: #aebfbb;
  background: #f4f8f7;
}

.primary-action {
  border-color: #16726a;
  background: #16726a;
  color: white;
}

.primary-action:hover:not(:disabled) {
  background: #105b55;
}

.danger-action {
  border-color: #e2b3b3;
  color: #a82727;
}

.danger-action:hover:not(:disabled) {
  border-color: #d64545;
  background: #fff1f1;
}

@media (prefers-color-scheme: dark) {
  .hero-panel,
  .create-panel,
  .users-panel,
  .user-row,
  .small-button,
  .create-form input,
  .edit-form input {
    border-color: var(--color-border);
  }

  .create-panel,
  .users-panel,
  .small-button,
  .create-form input,
  .edit-form input {
    background: var(--color-background-soft);
  }

  .user-row {
    background: var(--color-background);
  }

  .eyebrow,
  .section-kicker,
  .user-main a {
    color: #6de0d3;
  }

  .refresh-button {
    background: #2ba59a;
    color: #071311;
  }

  .submit-button {
    background: #7d95c7;
    color: #07101f;
  }

  .avatar {
    background: #123a37;
    color: #8ff0e5;
  }

  .user-count,
  .stat-tile {
    border-color: var(--color-border);
    background: var(--color-background-mute);
    color: var(--color-heading);
  }

  .success-message {
    background: #113327;
    color: #a9f0cb;
  }

  .danger-message {
    background: #351718;
    color: #ffb4b4;
  }

  .status-pill {
    background: #3a2d0b;
    color: #ffe3a2;
  }
}

@media (max-width: 900px) {
  .hero-panel,
  .workspace-grid {
    grid-template-columns: 1fr;
  }

  .hero-panel {
    align-items: stretch;
    flex-direction: column;
  }

  .hero-actions {
    width: 100%;
  }

  .refresh-button,
  .stat-tile {
    flex: 1;
  }

  .create-panel {
    position: static;
  }

  .user-row {
    grid-template-columns: 48px minmax(0, 1fr);
  }

  .user-meta,
  .row-actions {
    grid-column: 2;
    justify-items: start;
    justify-content: flex-start;
  }

  .edit-form {
    grid-column: 1 / -1;
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .users-page {
    padding: 20px 12px 40px;
  }

  .hero-panel,
  .create-panel,
  .users-panel {
    padding: 16px;
  }

  .hero-actions,
  .section-heading {
    flex-direction: column;
    align-items: stretch;
  }

  .user-count {
    width: fit-content;
  }

  .user-row {
    grid-template-columns: 1fr;
  }

  .avatar,
  .user-meta,
  .row-actions {
    grid-column: 1;
  }

  .row-actions {
    justify-content: stretch;
  }

  .small-button {
    flex: 1;
  }
}
</style>

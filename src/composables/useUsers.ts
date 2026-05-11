import { computed, onMounted, ref } from 'vue'
import type { User } from '@/types/user'

export const API_URL = '/api/users'

type UserPayload = {
  name: string
  email: string
}

export function useUsers() {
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
        body: JSON.stringify({ name, email } satisfies UserPayload),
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
      let response = await sendUserUpdate(userId, 'PUT', { name, email })

      if (response.status === 404 || response.status === 405) {
        response = await sendUserUpdate(userId, 'PATCH', { name, email })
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

  function sendUserUpdate(userId: string, method: 'PUT' | 'PATCH', payload: UserPayload) {
    return fetch(`${API_URL}/${userId}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
  }

  onMounted(fetchUsers)

  return {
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
  }
}

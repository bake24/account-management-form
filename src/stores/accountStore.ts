import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Account, AccountFormData, ValidationErrors, AccountType } from '@/types'

export const useAccountStore = defineStore('account', () => {
  // Состояние
  const accounts = ref<Account[]>([])
  const validationErrors = ref<Record<string, ValidationErrors>>({})

  // Геттеры
  const getAccounts = computed(() => accounts.value)
  const getValidationErrors = computed(() => validationErrors.value)

  // Действия
  const addAccount = () => {
    const newAccount: Account = {
      id: Date.now().toString(),
      labels: [],
      type: 'Локальная',
      login: '',
      password: ''
    }
    accounts.value.push(newAccount)
  }

  const updateAccount = (id: string, formData: AccountFormData) => {
    const accountIndex = accounts.value.findIndex(account => account.id === id)
    if (accountIndex !== -1) {
      // Преобразуем строку меток в массив объектов
      const labels = formData.labels
        .split(';')
        .map(label => label.trim())
        .filter(label => label.length > 0)
        .map(label => ({ text: label }))

      accounts.value[accountIndex] = {
        ...accounts.value[accountIndex],
        labels,
        type: formData.type,
        login: formData.login,
        password: formData.type === 'LDAP' ? null : formData.password
      }
    }
  }

  const deleteAccount = (id: string) => {
    const accountIndex = accounts.value.findIndex(account => account.id === id)
    if (accountIndex !== -1) {
      accounts.value.splice(accountIndex, 1)
      // Удаляем ошибки валидации для удаленной записи
      delete validationErrors.value[id]
    }
  }

  const validateAccount = (id: string, formData: AccountFormData): boolean => {
    const errors: ValidationErrors = {}
    let isValid = true

    // Валидация логина
    if (!formData.login.trim()) {
      errors.login = 'Логин обязателен для заполнения'
      isValid = false
    } else if (formData.login.length > 100) {
      errors.login = 'Логин не должен превышать 100 символов'
      isValid = false
    }

    // Валидация пароля (только для локального типа)
    if (formData.type === 'Локальная') {
      if (!formData.password.trim()) {
        errors.password = 'Пароль обязателен для заполнения'
        isValid = false
      } else if (formData.password.length > 100) {
        errors.password = 'Пароль не должен превышать 100 символов'
        isValid = false
      }
    }

    // Валидация меток
    if (formData.labels.length > 0) {
      const labels = formData.labels.split(';').map(label => label.trim())
      const totalLength = labels.reduce((sum, label) => sum + label.length, 0)
      if (totalLength > 50) {
        errors.labels = 'Общая длина меток не должна превышать 50 символов'
        isValid = false
      }
    }

    // Сохраняем ошибки валидации
    if (isValid) {
      delete validationErrors.value[id]
    } else {
      validationErrors.value[id] = errors
    }

    return isValid
  }

  const saveToLocalStorage = () => {
    localStorage.setItem('accounts', JSON.stringify(accounts.value))
  }

  const loadFromLocalStorage = () => {
    const saved = localStorage.getItem('accounts')
    if (saved) {
      try {
        accounts.value = JSON.parse(saved)
      } catch (error) {
        console.error('Ошибка загрузки данных из localStorage:', error)
      }
    }
  }

  const getAccountFormData = (id: string): AccountFormData | null => {
    const account = accounts.value.find(acc => acc.id === id)
    if (!account) return null

    return {
      labels: account.labels.map(label => label.text).join(';'),
      type: account.type,
      login: account.login,
      password: account.password || ''
    }
  }

  return {
    // Состояние
    accounts,
    validationErrors,
    // Геттеры
    getAccounts,
    getValidationErrors,
    // Действия
    addAccount,
    updateAccount,
    deleteAccount,
    validateAccount,
    saveToLocalStorage,
    loadFromLocalStorage,
    getAccountFormData
  }
})

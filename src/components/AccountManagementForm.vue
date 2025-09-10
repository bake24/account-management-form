<template>
  <div class="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
    <!-- Заголовок и кнопка добавления -->
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-800">Управление учетными записями</h1>
      <a-button 
        type="primary" 
        @click="handleAddAccount"
        class="flex items-center gap-2"
      >
        <PlusOutlined />
        Добавить учетную запись
      </a-button>
    </div>

    <!-- Подсказка для поля метка -->
    <div class="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
      <p class="text-sm text-blue-700">
        <strong>Подсказка:</strong> В поле "Метка" вводите текстовые метки через знак ";". 
        Максимум 50 символов. Например: "админ;важный;тест"
      </p>
    </div>

    <!-- Список учетных записей -->
    <div class="space-y-4">
      <div 
        v-for="account in accounts" 
        :key="account.id"
        class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
      >
        <AccountForm 
          :account="account"
          @update="handleUpdateAccount"
          @delete="handleDeleteAccount"
        />
      </div>

      <!-- Сообщение если нет записей -->
      <div v-if="accounts.length === 0" class="text-center py-8 text-gray-500">
        <UserOutlined class="text-4xl mb-2" />
        <p>Нет учетных записей. Нажмите "Добавить учетную запись" для создания первой записи.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { Button as AButton } from 'ant-design-vue'
import { PlusOutlined, UserOutlined } from '@ant-design/icons-vue'
import { useAccountStore } from '@/stores/accountStore'
import AccountForm from './AccountForm.vue'

const accountStore = useAccountStore()
const { accounts } = accountStore

const handleAddAccount = () => {
  accountStore.addAccount()
}

const handleUpdateAccount = (id: string) => {
  accountStore.saveToLocalStorage()
}

const handleDeleteAccount = (id: string) => {
  accountStore.deleteAccount(id)
  accountStore.saveToLocalStorage()
}

onMounted(() => {
  accountStore.loadFromLocalStorage()
})
</script>

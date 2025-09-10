<template>
  <div class="space-y-4">
    <!-- Заголовок записи с кнопкой удаления -->
    <div class="flex justify-between items-center">
      <h3 class="text-lg font-semibold text-gray-700">
        Учетная запись #{{ accountIndex + 1 }}
      </h3>
      <a-button 
        type="text" 
        danger 
        @click="handleDelete"
        class="flex items-center gap-1"
      >
        <DeleteOutlined />
        Удалить
      </a-button>
    </div>

    <!-- Поля формы -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <!-- Поле метки -->
      <div class="md:col-span-2">
        <a-form-item 
          label="Метка" 
          :validate-status="getFieldError('labels') ? 'error' : ''"
          :help="getFieldError('labels')"
        >
          <a-input
            v-model:value="formData.labels"
            placeholder="Введите метки через ; (необязательно)"
            @blur="handleFieldBlur"
            :maxlength="50"
          />
        </a-form-item>
      </div>

      <!-- Тип записи -->
      <div>
        <a-form-item 
          label="Тип записи" 
          :validate-status="getFieldError('type') ? 'error' : ''"
          :help="getFieldError('type')"
        >
          <a-select
            v-model:value="formData.type"
            @change="handleTypeChange"
            class="w-full"
          >
            <a-select-option value="Локальная">Локальная</a-select-option>
            <a-select-option value="LDAP">LDAP</a-select-option>
          </a-select>
        </a-form-item>
      </div>

      <!-- Логин -->
      <div>
        <a-form-item 
          label="Логин" 
          :validate-status="getFieldError('login') ? 'error' : ''"
          :help="getFieldError('login')"
        >
          <a-input
            v-model:value="formData.login"
            placeholder="Введите логин"
            @blur="handleFieldBlur"
            :maxlength="100"
          />
        </a-form-item>
      </div>

      <!-- Пароль (показывается только для локального типа) -->
      <div v-if="formData.type === 'Локальная'">
        <a-form-item 
          label="Пароль" 
          :validate-status="getFieldError('password') ? 'error' : ''"
          :help="getFieldError('password')"
        >
          <a-input-password
            v-model:value="formData.password"
            placeholder="Введите пароль"
            @blur="handleFieldBlur"
            :maxlength="100"
          />
        </a-form-item>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { 
  Form as AForm, 
  FormItem as AFormItem, 
  Input as AInput, 
  InputPassword as AInputPassword,
  Select as ASelect,
  SelectOption as ASelectOption,
  Button as AButton
} from 'ant-design-vue'
import { DeleteOutlined } from '@ant-design/icons-vue'
import { useAccountStore } from '@/stores/accountStore'
import type { Account, AccountFormData } from '@/types'

interface Props {
  account: Account
}

const props = defineProps<Props>()

const emit = defineEmits<{
  update: [id: string]
  delete: [id: string]
}>()

const accountStore = useAccountStore()
const { getAccountFormData, validateAccount, updateAccount } = accountStore

// Форма данных
const formData = ref<AccountFormData>({
  labels: '',
  type: 'Локальная',
  login: '',
  password: ''
})

// Индекс записи для отображения
const accountIndex = computed(() => {
  return accountStore.accounts.findIndex(acc => acc.id === props.account.id)
})

// Инициализация формы данными из store
const initializeForm = () => {
  const accountData = getAccountFormData(props.account.id)
  if (accountData) {
    formData.value = { ...accountData }
  }
}

// Получение ошибки для поля
const getFieldError = (field: keyof AccountFormData): string | undefined => {
  const errors = accountStore.validationErrors[props.account.id]
  return errors?.[field]
}

// Обработка потери фокуса
const handleFieldBlur = () => {
  validateAndSave()
}

// Обработка изменения типа записи
const handleTypeChange = () => {
  if (formData.value.type === 'LDAP') {
    formData.value.password = ''
  }
  validateAndSave()
}

// Валидация и сохранение
const validateAndSave = () => {
  const isValid = validateAccount(props.account.id, formData.value)
  if (isValid) {
    updateAccount(props.account.id, formData.value)
    emit('update', props.account.id)
  }
}

// Обработка удаления
const handleDelete = () => {
  emit('delete', props.account.id)
}

// Инициализация при монтировании
initializeForm()

// Отслеживание изменений в props.account
watch(() => props.account, () => {
  initializeForm()
}, { deep: true })
</script>

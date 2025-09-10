// Типы для учетных записей
export type AccountType = 'LDAP' | 'Локальная'

export interface LabelItem {
  text: string
}

export interface Account {
  id: string
  labels: LabelItem[]
  type: AccountType
  login: string
  password: string | null
}

export interface AccountFormData {
  labels: string
  type: AccountType
  login: string
  password: string
}

export interface ValidationErrors {
  labels?: string
  login?: string
  password?: string
}

export interface AccountState {
  accounts: Account[]
  validationErrors: Record<string, ValidationErrors>
}

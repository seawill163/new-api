/*
Copyright (C) 2023-2026 QuantumNous
*/
import { getPrivacyPolicy } from './api'
import { LegalDocument } from './legal-document'

export function PrivacyPolicy() {
  return (
    <LegalDocument
      title='隐私政策'
      queryKey='privacy-policy'
      fetchDocument={getPrivacyPolicy}
      emptyMessage='暂未配置隐私政策'
    />
  )
}

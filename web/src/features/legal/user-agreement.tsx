/*
Copyright (C) 2023-2026 QuantumNous
*/
import { getUserAgreement } from './api'
import { LegalDocument } from './legal-document'

export function UserAgreement() {
  return (
    <LegalDocument
      title='用户协议'
      queryKey='user-agreement'
      fetchDocument={getUserAgreement}
      emptyMessage='暂未配置用户协议'
    />
  )
}

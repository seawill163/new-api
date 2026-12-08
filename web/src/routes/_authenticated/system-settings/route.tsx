/*
Copyright (C) 2023-2026 QuantumNous
*/
import { createFileRoute, redirect } from '@tanstack/react-router'

/** 旧 NewAPI 系统设置路径 → 浩丰「系统管理」 */
export const Route = createFileRoute('/_authenticated/system-settings')({
  beforeLoad: () => {
    throw redirect({ to: '/admin/system/settings' })
  },
})

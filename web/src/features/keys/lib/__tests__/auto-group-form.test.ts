/*
Copyright (C) 2023-2026 QuantumNous
*/
import type { TFunction } from 'i18next'
import { describe, expect, test } from 'vitest'

import { apiKeySchema, type ApiKey } from '../../types'
import {
  getApiKeyFormDefaultValues,
  getApiKeyFormSchema,
  transformApiKeyToFormDefaults,
  transformFormDataToPayload,
} from '../api-key-form'

const t = ((key: string) => key) as TFunction

const baseApiKey: ApiKey = {
  id: 1,
  name: 'test',
  key: 'sk-test',
  status: 1,
  remain_quota: 0,
  used_quota: 0,
  unlimited_quota: true,
  expired_time: -1,
  created_time: 1,
  accessed_time: 0,
  group: '',
  auto_groups: null,
  cross_group_retry: false,
  model_limits_enabled: false,
  model_limits: '',
  allow_ips: '',
  allow_user_quota_query: false,
  preferred_channels: [1, 2],
  ignored_channels: null,
  routing_mode: 'manual',
  routing_strategy: 'auto',
}

describe('API key supplier form mapping', () => {
  test('smart routing allows empty preferred suppliers', () => {
    const result = getApiKeyFormSchema(t).safeParse({
      ...getApiKeyFormDefaultValues(),
      name: 'smart token',
      routing_mode: 'smart',
      preferred_channels: [],
    })
    expect(result.success).toBe(true)
  })

  test('manual routing requires at least one supplier', () => {
    const result = getApiKeyFormSchema(t).safeParse({
      ...getApiKeyFormDefaultValues(),
      name: 'supplier token',
      routing_mode: 'manual',
      preferred_channels: [],
    })

    expect(result.success).toBe(false)
    if (result.success) return
    expect(result.error.issues[0]?.path).toEqual(['preferred_channels'])
  })

  test('accepts an ordered supplier list', () => {
    const payload = transformFormDataToPayload({
      ...getApiKeyFormDefaultValues(),
      name: 'supplier token',
      routing_mode: 'manual',
      preferred_channels: [9, 3, 1],
    })

    expect(payload.routing_mode).toBe('manual')
    expect(payload.preferred_channels).toEqual([9, 3, 1])
    expect(payload.ignored_channels).toEqual([])
  })

  test('smart routing payload keeps ignored suppliers', () => {
    const payload = transformFormDataToPayload({
      ...getApiKeyFormDefaultValues(),
      name: 'smart token',
      routing_mode: 'smart',
      routing_strategy: 'price',
      preferred_channels: [1],
      ignored_channels: [7, 8],
    })
    expect(payload.preferred_channels).toEqual([])
    expect(payload.ignored_channels).toEqual([7, 8])
  })

  test('maps stored preferred channels when editing', () => {
    const defaults = transformApiKeyToFormDefaults({
      ...baseApiKey,
      preferred_channels: [4, 8],
    })
    expect(defaults.routing_mode).toBe('manual')
    expect(defaults.preferred_channels).toEqual([4, 8])
  })

  test('treats missing preferred channels as empty', () => {
    const legacyApiKey: Record<string, unknown> = { ...baseApiKey }
    delete legacyApiKey.preferred_channels
    expect(apiKeySchema.parse(legacyApiKey).preferred_channels).toBe(null)
  })
})

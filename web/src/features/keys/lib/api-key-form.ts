/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import type { TFunction } from 'i18next'
import { z } from 'zod'

import { parseQuotaFromDollars, quotaUnitsToDollars } from '@/lib/format'

import type { ApiKey, ApiKeyFormData, RoutingMode, RoutingStrategy } from '../types'

export const ROUTING_STRATEGIES = [
  'auto',
  'price',
  'speed',
  'success',
] as const satisfies readonly RoutingStrategy[]

export const ROUTING_STRATEGY_META: Record<
  RoutingStrategy,
  { titleKey: string; descriptionKey: string }
> = {
  auto: {
    titleKey: 'Intelligent auto',
    descriptionKey:
      'Uses system ranking that balances price, speed, and recent success rate.',
  },
  price: {
    titleKey: 'Price first',
    descriptionKey:
      'Prefer lower-cost suppliers among available ones. Best for budget-sensitive workloads.',
  },
  speed: {
    titleKey: 'Speed first',
    descriptionKey:
      'Prefer suppliers with faster recent responses. Best for latency-sensitive requests.',
  },
  success: {
    titleKey: 'Success rate first',
    descriptionKey:
      'Prefer suppliers with higher recent success rates. Best for stability-first workloads.',
  },
}

export function getApiKeyFormSchema(t: TFunction) {
  return z
    .object({
      name: z.string().min(1, t('Please enter a name')),
      remain_quota_dollars: z.number().optional(),
      expired_time: z.date().nullable(),
      unlimited_quota: z.boolean(),
      model_limits: z.array(z.string()),
      allow_ips: z.string().optional(),
      allow_user_quota_query: z.boolean(),
      routing_mode: z.enum(['smart', 'manual']),
      routing_strategy: z.enum(['auto', 'price', 'speed', 'success']),
      preferred_channels: z.array(z.number()),
      ignored_channels: z.array(z.number()),
      tokenCount: z.number().min(1).optional(),
    })
    .superRefine((data, ctx) => {
      if (data.routing_mode === 'manual') {
        if (data.preferred_channels.length === 0) {
          ctx.addIssue({
            code: 'custom',
            path: ['preferred_channels'],
            message: t('Select at least one supplier'),
          })
        }
        if (
          new Set(data.preferred_channels).size !==
          data.preferred_channels.length
        ) {
          ctx.addIssue({
            code: 'custom',
            path: ['preferred_channels'],
            message: t('Supplier list must not contain duplicates'),
          })
        }
      } else if (
        new Set(data.ignored_channels).size !== data.ignored_channels.length
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['ignored_channels'],
          message: t('Supplier list must not contain duplicates'),
        })
      }

      if (data.unlimited_quota) {
        return
      }

      if (
        data.remain_quota_dollars === undefined ||
        data.remain_quota_dollars < 0
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['remain_quota_dollars'],
          message: t('Quota must be zero or greater'),
        })
      }
    })
}

export type ApiKeyFormValues = z.infer<ReturnType<typeof getApiKeyFormSchema>>

export const API_KEY_FORM_DEFAULT_VALUES: ApiKeyFormValues = {
  name: '',
  remain_quota_dollars: 10,
  expired_time: null,
  unlimited_quota: true,
  model_limits: [],
  allow_ips: '',
  allow_user_quota_query: true,
  routing_mode: 'smart',
  routing_strategy: 'auto',
  preferred_channels: [],
  ignored_channels: [],
  tokenCount: 1,
}

export function getApiKeyFormDefaultValues(): ApiKeyFormValues {
  return { ...API_KEY_FORM_DEFAULT_VALUES }
}

function inferRoutingMode(apiKey: ApiKey): RoutingMode {
  if (apiKey.routing_mode === 'manual' || apiKey.routing_mode === 'smart') {
    return apiKey.routing_mode
  }
  return (apiKey.preferred_channels?.length ?? 0) > 0 ? 'manual' : 'smart'
}

function inferRoutingStrategy(apiKey: ApiKey): RoutingStrategy {
  if (
    apiKey.routing_strategy === 'price' ||
    apiKey.routing_strategy === 'speed' ||
    apiKey.routing_strategy === 'success' ||
    apiKey.routing_strategy === 'auto'
  ) {
    return apiKey.routing_strategy
  }
  return 'auto'
}

export function transformFormDataToPayload(
  data: ApiKeyFormValues
): ApiKeyFormData {
  const isManual = data.routing_mode === 'manual'
  return {
    name: data.name,
    remain_quota: data.unlimited_quota
      ? 0
      : parseQuotaFromDollars(data.remain_quota_dollars || 0),
    expired_time: data.expired_time
      ? Math.floor(data.expired_time.getTime() / 1000)
      : -1,
    unlimited_quota: data.unlimited_quota,
    model_limits_enabled: data.model_limits.length > 0,
    model_limits: data.model_limits.join(','),
    allow_ips: data.allow_ips || '',
    allow_user_quota_query: data.allow_user_quota_query,
    group: '',
    auto_groups: [],
    cross_group_retry: false,
    routing_mode: data.routing_mode,
    routing_strategy: isManual ? 'auto' : data.routing_strategy,
    preferred_channels: isManual ? data.preferred_channels : [],
    ignored_channels: isManual ? [] : data.ignored_channels,
  }
}

export function transformApiKeyToFormDefaults(apiKey: ApiKey): ApiKeyFormValues {
  return {
    name: apiKey.name,
    remain_quota_dollars: apiKey.unlimited_quota
      ? 0
      : quotaUnitsToDollars(apiKey.remain_quota),
    expired_time:
      apiKey.expired_time > 0 ? new Date(apiKey.expired_time * 1000) : null,
    unlimited_quota: apiKey.unlimited_quota,
    model_limits: apiKey.model_limits
      ? apiKey.model_limits.split(',').filter(Boolean)
      : [],
    allow_ips: apiKey.allow_ips || '',
    allow_user_quota_query: !!apiKey.allow_user_quota_query,
    routing_mode: inferRoutingMode(apiKey),
    routing_strategy: inferRoutingStrategy(apiKey),
    preferred_channels: apiKey.preferred_channels ?? [],
    ignored_channels: apiKey.ignored_channels ?? [],
    tokenCount: 1,
  }
}

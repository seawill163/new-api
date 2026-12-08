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
import { ChevronDown, RotateCcw } from 'lucide-react'
import { memo, useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { getLobeIcon } from '@/lib/lobe-icon'
import { cn } from '@/lib/utils'

import {
  ENDPOINT_TYPES,
  FILTER_ALL,
  QUOTA_TYPES,
  getEndpointTypeLabels,
  getQuotaTypeLabels,
} from '../constants'
import { getModelQuotaType, parseTags } from '../lib/filters'
import type { PricingModel, PricingVendor } from '../types'

type FilterOption = {
  value: string
  label: string
  count?: number
  /** Extra chip text, e.g. supplier savings「省40%」 */
  badge?: string
  suffix?: string
  icon?: ReactNode
}

/** Best save percent across models for one supplier channel name. */
function getSupplierSavePercent(
  models: PricingModel[],
  supplierName: string
): number | null {
  let bestDiscount = Number.POSITIVE_INFINITY
  for (const model of models) {
    if (!Array.isArray(model.suppliers)) continue
    for (const supplier of model.suppliers) {
      if (supplier.channel_name !== supplierName) continue
      const discount = supplier.customer_discount
      if (
        typeof discount === 'number' &&
        Number.isFinite(discount) &&
        discount > 0 &&
        discount < 1 &&
        discount < bestDiscount
      ) {
        bestDiscount = discount
      }
    }
  }
  if (bestDiscount === Number.POSITIVE_INFINITY) return null
  return Math.round((1 - bestDiscount) * 100)
}

function formatSupplierSaveBadge(
  savePercent: number | null,
  t: (key: string, opts?: object) => string
): string | undefined {
  if (savePercent == null || savePercent <= 0) return undefined
  if (savePercent >= 90) {
    return t('Save {{percent}}%+', { percent: 90 })
  }
  return t('Save {{percent}}%', { percent: savePercent })
}

type FilterSectionProps = {
  title: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}

export interface PricingSidebarProps {
  quotaTypeFilter: string
  endpointTypeFilter: string
  vendorFilter: string
  supplierFilter: string
  groupFilter: string
  tagFilter: string
  onQuotaTypeChange: (value: string) => void
  onEndpointTypeChange: (value: string) => void
  onVendorChange: (value: string) => void
  onSupplierChange: (value: string) => void
  onGroupChange: (value: string) => void
  onTagChange: (value: string) => void
  vendors: PricingVendor[]
  suppliers: string[]
  groups: string[]
  groupRatios?: Record<string, number>
  tags: string[]
  models: PricingModel[]
  hasActiveFilters: boolean
  onClearFilters: () => void
  className?: string
}

function FilterRow(props: {
  option: FilterOption
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type='button'
      onClick={props.onClick}
      aria-pressed={props.active}
      title={props.option.label}
      className={cn(
        'hover:bg-muted/70 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
        props.active && 'bg-muted'
      )}
    >
      <span
        className={cn(
          'border-border flex size-3.5 shrink-0 items-center justify-center rounded-sm border',
          props.active && 'border-primary bg-primary text-primary-foreground'
        )}
        aria-hidden
      >
        {props.active ? (
          <span className='block size-1.5 rounded-[1px] bg-current' />
        ) : null}
      </span>
      {props.option.icon ? (
        <span className='shrink-0'>{props.option.icon}</span>
      ) : null}
      <span className='min-w-0 flex-1 truncate'>{props.option.label}</span>
      {props.option.badge ? (
        <span className='shrink-0 text-[11px] font-medium text-emerald-600 dark:text-emerald-400'>
          {props.option.badge}
        </span>
      ) : null}
      {(props.option.suffix || props.option.count != null) && (
        <span className='text-muted-foreground shrink-0 tabular-nums text-xs'>
          {props.option.suffix ?? props.option.count}
        </span>
      )}
    </button>
  )
}

function FilterSection(props: FilterSectionProps) {
  return (
    <Collapsible
      defaultOpen
      className='border-border/70 border-b pb-2 last:border-b-0'
    >
      <CollapsibleTrigger className='group flex w-full items-center justify-between py-2.5 text-left'>
        <span className='text-foreground text-sm font-semibold'>
          {props.title}
        </span>
        <ChevronDown className='text-muted-foreground size-4 transition-transform group-data-[panel-open]:rotate-180' />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className='flex flex-col gap-0.5 pb-1'>
          {props.options.map((option) => (
            <FilterRow
              key={option.value}
              option={option}
              active={props.value === option.value}
              onClick={() => props.onChange(option.value)}
            />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

export const PricingSidebar = memo(function PricingSidebar(
  props: PricingSidebarProps
) {
  const { t } = useTranslation()
  const counts = useMemo(() => {
    const vendors = new Map<string, number>()
    const suppliers = new Map<string, number>()
    const tags = new Map<string, number>()
    const endpoints = new Map<string, number>()
    const quotas = { token: 0, request: 0, task: 0 }
    for (const model of props.models) {
      if (model.vendor_name) {
        vendors.set(
          model.vendor_name,
          (vendors.get(model.vendor_name) ?? 0) + 1
        )
      }
      for (const supplier of new Set(
        (model.suppliers ?? [])
          .map((item) => item.channel_name)
          .filter(Boolean)
      )) {
        suppliers.set(supplier, (suppliers.get(supplier) ?? 0) + 1)
      }
      for (const tag of new Set(
        parseTags(model.tags).map((tag) => tag.toLowerCase())
      )) {
        tags.set(tag, (tags.get(tag) ?? 0) + 1)
      }
      for (const endpoint of new Set(model.supported_endpoint_types ?? [])) {
        endpoints.set(endpoint, (endpoints.get(endpoint) ?? 0) + 1)
      }
      const quotaType = getModelQuotaType(model)
      if (quotaType) quotas[quotaType]++
    }
    return { vendors, suppliers, tags, endpoints, quotas }
  }, [props.models])
  const quotaTypeLabels = getQuotaTypeLabels(t)
  const endpointTypeLabels = getEndpointTypeLabels(t)

  // 「所有厂商」显示厂商个数；单项仍显示该厂商下的模型数
  const vendorsWithModels = props.vendors
    .map((vendor) => ({
      value: vendor.name,
      label: vendor.name,
      count: counts.vendors.get(vendor.name) ?? 0,
      icon: vendor.icon ? getLobeIcon(vendor.icon, 14) : undefined,
    }))
    .filter((vendor) => vendor.count > 0)

  const vendorOptions: FilterOption[] = [
    {
      value: FILTER_ALL,
      label: t('All Vendors'),
      count: vendorsWithModels.length,
    },
    ...vendorsWithModels,
  ]

  // 「全部供应商」显示供应商个数（参考模型广场常见交互），单项仍显示覆盖的模型数
  const supplierWithModels = props.suppliers
    .map((supplier) => {
      const count = counts.suppliers.get(supplier) ?? 0
      return {
        value: supplier,
        label: supplier,
        count,
        badge: formatSupplierSaveBadge(
          getSupplierSavePercent(props.models, supplier),
          t
        ),
      }
    })
    .filter((supplier) => supplier.count > 0)

  const supplierOptions: FilterOption[] = [
    {
      value: FILTER_ALL,
      label: t('All Suppliers'),
      count: supplierWithModels.length,
    },
    ...supplierWithModels,
  ]

  const quotaOptions: FilterOption[] = [
    {
      value: QUOTA_TYPES.ALL,
      label: quotaTypeLabels[QUOTA_TYPES.ALL],
      count: props.models.length,
    },
    {
      value: QUOTA_TYPES.TOKEN,
      label: quotaTypeLabels[QUOTA_TYPES.TOKEN],
      count: counts.quotas.token,
    },
    {
      value: QUOTA_TYPES.REQUEST,
      label: quotaTypeLabels[QUOTA_TYPES.REQUEST],
      count: counts.quotas.request,
    },
    {
      value: QUOTA_TYPES.TASK,
      label: quotaTypeLabels[QUOTA_TYPES.TASK],
      count: counts.quotas.task,
    },
  ]

  const tagOptions: FilterOption[] = [
    {
      value: FILTER_ALL,
      label: t('All Tags'),
      count: props.models.length,
    },
    ...props.tags.map((tag) => ({
      value: tag,
      label: tag,
      count: counts.tags.get(tag.toLowerCase()) ?? 0,
    })),
  ]

  const endpointOptions: FilterOption[] = [
    {
      value: ENDPOINT_TYPES.ALL,
      label: endpointTypeLabels[ENDPOINT_TYPES.ALL],
      count: props.models.length,
    },
    ...Object.entries(endpointTypeLabels)
      .filter(([value]) => value !== ENDPOINT_TYPES.ALL)
      .map(([value, label]) => ({
        value,
        label,
        count: counts.endpoints.get(value) ?? 0,
      })),
  ]

  return (
    <aside className={cn('bg-card rounded-xl border p-3', props.className)}>
      <div className='mb-2.5 flex items-center justify-between gap-2'>
        <div>
          <h2 className='text-foreground text-sm font-bold'>{t('Filter')}</h2>
          <p className='text-muted-foreground mt-1 text-xs'>
            {t(
              'Filter by vendor, supplier, billing type, endpoint, and tags.'
            )}
          </p>
        </div>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          onClick={props.onClearFilters}
          disabled={!props.hasActiveFilters}
          className='h-7 gap-1.5 px-2 text-xs'
        >
          <RotateCcw className='size-3.5' />
          {t('Reset')}
        </Button>
      </div>

      {props.hasActiveFilters && (
        <Badge variant='secondary' className='mb-3'>
          {t('Filters active')}
        </Badge>
      )}

      <div className='space-y-1'>
        <FilterSection
          title={t('Vendors')}
          value={props.vendorFilter}
          options={vendorOptions}
          onChange={props.onVendorChange}
        />
        {supplierOptions.length > 1 && (
          <FilterSection
            title={t('Suppliers')}
            value={props.supplierFilter}
            options={supplierOptions}
            onChange={props.onSupplierChange}
          />
        )}
        <FilterSection
          title={t('Model Tags')}
          value={props.tagFilter}
          options={tagOptions}
          onChange={props.onTagChange}
        />
        <FilterSection
          title={t('Pricing Type')}
          value={props.quotaTypeFilter}
          options={quotaOptions}
          onChange={props.onQuotaTypeChange}
        />
        <FilterSection
          title={t('Endpoint Type')}
          value={props.endpointTypeFilter}
          options={endpointOptions}
          onChange={props.onEndpointTypeChange}
        />
      </div>
    </aside>
  )
})

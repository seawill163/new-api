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
import { memo, useMemo, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { getLobeIcon } from '@/lib/lobe-icon'
import { cn } from '@/lib/utils'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { DEFAULT_TOKEN_UNIT } from '../constants'
import { useBillingTime } from '../hooks/use-billing-time'
import {
  getCardExamplePrice,
  getDynamicDisplayGroupRatio,
  getDynamicPriceUnitLabelKey,
  getDynamicPricingSummary,
  isUnconfiguredTaskUsageModel,
} from '../lib/dynamic-price'
import {
  getBestCustomerDiscount,
  getBestSavePercent,
  getSupplierCount,
  isTokenBasedModel,
} from '../lib/model-helpers'
import {
  formatPrice,
  formatPriceAtRatio,
  formatRequestPrice,
  formatRequestPriceAtRatio,
} from '../lib/price'
import { taskPriceLabel, taskUsageUnitLabel } from '../lib/task-price-display'
import type { PricingModel, TokenUnit } from '../types'
import { ModelBillingModeBadge } from './model-billing-mode-badge'

export interface ModelCardProps {
  model: PricingModel
  onClick: (modelName: string) => void
  priceRate?: number
  usdExchangeRate?: number
  tokenUnit?: TokenUnit
  showRechargePrice?: boolean
  selectedGroup?: string
}

function formatContextLength(tokens?: number): string {
  if (!tokens || !Number.isFinite(tokens) || tokens <= 0) return ''
  if (tokens >= 1_000_000) {
    const value = tokens / 1_000_000
    return `${Number.isInteger(value) ? value : value.toFixed(1)}M`
  }
  if (tokens >= 1_000) {
    const value = tokens / 1_000
    return `${Number.isInteger(value) ? value : value.toFixed(1)}K`
  }
  return String(tokens)
}

function formatSaveBadge(
  savePercent: number | null,
  t: (key: string, opts?: object) => string
): string | null {
  if (savePercent == null || savePercent <= 0) return null
  if (savePercent >= 90) {
    return t('Save {{percent}}%+', { percent: 90 })
  }
  return t('Save {{percent}}%', { percent: savePercent })
}

function PricePair(props: {
  label: string
  sale: string
  list?: string
  unit: string
  showList: boolean
}) {
  return (
    <div className='min-w-0'>
      <div className='text-muted-foreground text-[11px] font-medium tracking-wide uppercase'>
        {props.label}
      </div>
      <div className='mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5'>
        <span className='font-mono text-lg font-semibold tracking-tight tabular-nums'>
          {props.sale}
        </span>
        <span className='text-muted-foreground text-xs'>/ {props.unit}</span>
        {props.showList && props.list && props.list !== props.sale ? (
          <span className='text-muted-foreground/70 font-mono text-xs tabular-nums line-through'>
            {props.list}
          </span>
        ) : null}
      </div>
    </div>
  )
}

export const ModelCard = memo(function ModelCard(props: ModelCardProps) {
  const { t, i18n } = useTranslation()
  const tokenUnit = props.tokenUnit ?? DEFAULT_TOKEN_UNIT
  const priceRate = props.priceRate ?? 1
  const usdExchangeRate = props.usdExchangeRate ?? 1
  const showRechargePrice = props.showRechargePrice ?? false
  const isTokenBased = isTokenBasedModel(props.model)
  const tokenUnitLabel = tokenUnit === 'K' ? '1K' : '1M'
  const supplierCount = getSupplierCount(props.model)
  const bestDiscount = getBestCustomerDiscount(props.model)
  const savePercent = getBestSavePercent(props.model)
  const saveBadge = formatSaveBadge(savePercent, t)
  const showListPrice = bestDiscount != null && bestDiscount > 0 && bestDiscount < 1
  const modelIconKey = props.model.icon || props.model.vendor_icon
  const modelIcon = modelIconKey ? getLobeIcon(modelIconKey, 18) : null
  const initial = props.model.vendor_name?.charAt(0).toUpperCase()
    || props.model.model_name?.charAt(0).toUpperCase()
    || '?'
  const description =
    props.model.description || props.model.vendor_description || null
  const contextLabel = formatContextLength(props.model.context_length)
  const inputModalities = (props.model.input_modalities || []).filter(Boolean)
  const outputModalities = (props.model.output_modalities || []).filter(Boolean)
  const isUnconfiguredTaskUsage = isUnconfiguredTaskUsageModel(props.model)
  const billingTime = useBillingTime(props.model.billing_expr)
  const currency = useSystemConfigStore((state) => state.config.currency)
  const dynamicPriceOptions = useMemo(
    () => ({
      now: billingTime === undefined ? undefined : new Date(billingTime),
      tokenUnit,
      showRechargePrice,
      priceRate,
      usdExchangeRate,
      groupRatioMultiplier: getDynamicDisplayGroupRatio(
        props.model,
        props.selectedGroup
      ),
    }),
    [
      props.model,
      props.selectedGroup,
      billingTime,
      tokenUnit,
      showRechargePrice,
      priceRate,
      usdExchangeRate,
    ]
  )
  const dynamicSummary = useMemo(
    () => getDynamicPricingSummary(props.model, dynamicPriceOptions),
    // Currency is read indirectly by the price formatter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.model, dynamicPriceOptions, currency]
  )
  const cardExamplePrice = useMemo(
    () => getCardExamplePrice(props.model, dynamicPriceOptions),
    // Currency is read indirectly by the price formatter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.model, dynamicPriceOptions, currency]
  )

  const openDetails = () => {
    props.onClick(props.model.model_name || '')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openDetails()
    }
  }

  let priceBody: ReactNode
  let cacheReadLine: ReactNode = null

  if (dynamicSummary) {
    const cacheReadEntries = dynamicSummary.secondaryEntries.filter(
      (entry) => entry.field === 'cacheReadPrice' && entry.unit === 'token'
    )
    if (dynamicSummary.isSpecialExpression) {
      priceBody = (
        <div className='min-w-0'>
          <span className='text-warning text-sm'>
            {t('Special billing expression')}
          </span>
          <code className='text-muted-foreground mt-1 line-clamp-2 block font-mono text-xs break-all'>
            {dynamicSummary.rawExpression}
          </code>
        </div>
      )
    } else if (
      dynamicSummary.primaryEntries.length > 0 ||
      cacheReadEntries.length > 0
    ) {
      const primaryEntries = dynamicSummary.primaryEntries
        .filter((entry) => entry.field !== 'cacheReadPrice')
        .slice(0, 2)
      const cacheFromPrimary = dynamicSummary.primaryEntries.filter(
        (entry) => entry.field === 'cacheReadPrice'
      )
      const extraCacheEntries = [...cacheFromPrimary, ...cacheReadEntries].filter(
        (entry, index, list) =>
          list.findIndex((item) => item.key === entry.key) === index
      )
      priceBody = (
        <div className='space-y-2'>
          <div className='grid grid-cols-2 gap-3'>
            {primaryEntries.map((entry) => {
              const unitLabelKey = getDynamicPriceUnitLabelKey(entry)
              const unitLabel = taskUsageUnitLabel(
                entry,
                i18n.language,
                unitLabelKey ? t(unitLabelKey) : tokenUnitLabel
              )
              let label: ReactNode = null
              if (entry.labelKind !== 'schema') {
                label = t(entry.shortLabel)
              } else {
                label = taskPriceLabel(
                  entry.description,
                  entry.shortLabel,
                  i18n.language
                )
              }
              return (
                <div key={entry.key} className='min-w-0'>
                  {label && (
                    <div className='text-muted-foreground text-[11px] font-medium tracking-wide uppercase'>
                      {label}
                    </div>
                  )}
                  <div className='mt-0.5 flex flex-wrap items-baseline gap-x-1.5'>
                    <span className='font-mono text-lg font-semibold tracking-tight tabular-nums'>
                      {entry.formattedRange ?? entry.formatted}
                    </span>
                    <span className='text-muted-foreground text-xs'>
                      / {unitLabel}
                    </span>
                  </div>
                </div>
              )
            })}
            {primaryEntries.length === 0 &&
              cacheReadEntries.slice(0, 1).map((entry) => {
                const unitLabelKey = getDynamicPriceUnitLabelKey(entry)
                const unitLabel = taskUsageUnitLabel(
                  entry,
                  i18n.language,
                  unitLabelKey ? t(unitLabelKey) : tokenUnitLabel
                )
                return (
                  <div key={entry.key} className='min-w-0'>
                    <div className='text-muted-foreground text-[11px] font-medium tracking-wide uppercase'>
                      {t(entry.shortLabel)}
                    </div>
                    <div className='mt-0.5 flex flex-wrap items-baseline gap-x-1.5'>
                      <span className='font-mono text-lg font-semibold tracking-tight tabular-nums'>
                        {entry.formattedRange ?? entry.formatted}
                      </span>
                      <span className='text-muted-foreground text-xs'>
                        / {unitLabel}
                      </span>
                    </div>
                  </div>
                )
              })}
          </div>
          {dynamicSummary.isTimePricing && (
            <span className='text-muted-foreground text-xs'>
              {t('Current period price')}
            </span>
          )}
          {dynamicSummary.isMixedBilling && (
            <span className='text-muted-foreground text-xs'>
              {t('Token or per-call pricing')}
            </span>
          )}
          {dynamicSummary.isTaskUsage &&
            dynamicSummary.tierCount > 1 &&
            dynamicSummary.tier?.label &&
            !dynamicSummary.primaryEntries.some(
              (entry) => entry.formattedRange
            ) && (
              <span className='text-muted-foreground text-xs break-words'>
                ({dynamicSummary.tier.label})
              </span>
            )}
        </div>
      )
      if (primaryEntries.length > 0 && extraCacheEntries[0]) {
        const entry = extraCacheEntries[0]
        const unitLabelKey = getDynamicPriceUnitLabelKey(entry)
        const unitLabel = taskUsageUnitLabel(
          entry,
          i18n.language,
          unitLabelKey ? t(unitLabelKey) : tokenUnitLabel
        )
        cacheReadLine = (
          <span className='text-muted-foreground text-xs'>
            {t(entry.shortLabel)} {entry.formattedRange ?? entry.formatted} /{' '}
            {unitLabel}
          </span>
        )
      }
      if (cardExamplePrice) {
        cacheReadLine = (
          <>
            {cacheReadLine}
            <span className='text-muted-foreground text-xs break-words'>
              {cardExamplePrice.label} ≈ {cardExamplePrice.formatted}
            </span>
          </>
        )
      }
    } else {
      priceBody = (
        <span className='text-muted-foreground text-sm'>
          {dynamicSummary.hasUnconfiguredProviders
            ? t('Usage-based billing · price not configured')
            : t('Dynamic Pricing')}
        </span>
      )
    }
  } else if (isUnconfiguredTaskUsage) {
    priceBody = (
      <span className='text-muted-foreground text-sm'>
        {t('Usage-based billing · price not configured')}
      </span>
    )
  } else if (isTokenBased) {
    const inputSale = formatPrice(
      props.model,
      'input',
      tokenUnit,
      showRechargePrice,
      priceRate,
      usdExchangeRate,
      props.selectedGroup
    )
    const outputSale = formatPrice(
      props.model,
      'output',
      tokenUnit,
      showRechargePrice,
      priceRate,
      usdExchangeRate,
      props.selectedGroup
    )
    const inputList = formatPriceAtRatio(
      props.model,
      'input',
      tokenUnit,
      1,
      showRechargePrice,
      priceRate,
      usdExchangeRate
    )
    const outputList = formatPriceAtRatio(
      props.model,
      'output',
      tokenUnit,
      1,
      showRechargePrice,
      priceRate,
      usdExchangeRate
    )
    priceBody = (
      <div className='grid grid-cols-2 gap-3'>
        <PricePair
          label={t('Input')}
          sale={inputSale}
          list={inputList}
          unit={tokenUnitLabel}
          showList={showListPrice}
        />
        <PricePair
          label={t('Output')}
          sale={outputSale}
          list={outputList}
          unit={tokenUnitLabel}
          showList={showListPrice}
        />
      </div>
    )
    if (props.model.cache_ratio != null) {
      const cacheSale = formatPrice(
        props.model,
        'cache',
        tokenUnit,
        showRechargePrice,
        priceRate,
        usdExchangeRate,
        props.selectedGroup
      )
      cacheReadLine = (
        <span className='text-muted-foreground text-xs'>
          {t('Cache read')} {cacheSale} / {tokenUnitLabel}
        </span>
      )
    }
  } else {
    const sale = formatRequestPrice(
      props.model,
      showRechargePrice,
      priceRate,
      usdExchangeRate,
      props.selectedGroup
    )
    const list = formatRequestPriceAtRatio(
      props.model,
      1,
      showRechargePrice,
      priceRate,
      usdExchangeRate
    )
    priceBody = (
      <PricePair
        label={t('Per request')}
        sale={sale}
        list={list}
        unit={t('request')}
        showList={showListPrice}
      />
    )
  }

  return (
    <article
      className={cn(
        'bg-card group relative flex h-full min-w-0 flex-col rounded-2xl border p-4 text-left shadow-sm transition-all',
        'hover:border-foreground/20 hover:shadow-md'
      )}
    >
      <button
        type='button'
        className='absolute inset-0 z-0 rounded-2xl focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none'
        aria-label={`${t('Open')} ${props.model.model_name}`}
        onClick={openDetails}
        onKeyDown={onKeyDown}
      />
      <div className='relative z-10 flex min-h-0 flex-1 flex-col pointer-events-none'>
        <header className='flex items-start gap-2.5'>
          <div
            aria-hidden
            className='bg-muted/60 flex size-8 shrink-0 items-center justify-center rounded-lg'
          >
            {modelIcon || (
              <span className='text-muted-foreground text-xs font-bold'>
                {initial}
              </span>
            )}
          </div>
          <div className='min-w-0 flex-1'>
            {props.model.vendor_name && (
              <p className='text-muted-foreground truncate text-xs'>
                {props.model.vendor_name}
              </p>
            )}
            <div className='mt-0.5 flex items-start gap-1.5'>
              <h3
                className='line-clamp-2 min-w-0 flex-1 text-[15px] leading-snug font-semibold tracking-tight [overflow-wrap:anywhere]'
                title={props.model.model_name}
              >
                {props.model.model_name}
              </h3>
              <span className='pointer-events-auto shrink-0'>
                <CopyButton
                  value={props.model.model_name}
                  tooltip={t('Copy model name')}
                  className='size-7 opacity-70 group-hover:opacity-100'
                  iconClassName='size-3.5'
                />
              </span>
            </div>
          </div>
        </header>

        <p className='text-muted-foreground mt-3 line-clamp-2 min-h-[2.5rem] text-[13px] leading-5 break-words'>
          {description || t('No description available.')}
        </p>

        <div className='text-muted-foreground mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs'>
          {(inputModalities.length > 0 || outputModalities.length > 0) && (
            <span className='inline-flex items-center gap-1'>
              {inputModalities.slice(0, 2).map((item) => (
                <span
                  key={`in-${item}`}
                  className='bg-muted rounded px-1.5 py-0.5 font-medium uppercase'
                >
                  {item.slice(0, 1)}
                </span>
              ))}
              <span className='text-muted-foreground/50'>→</span>
              {outputModalities.slice(0, 2).map((item) => (
                <span
                  key={`out-${item}`}
                  className='bg-muted rounded px-1.5 py-0.5 font-medium uppercase'
                >
                  {item.slice(0, 1)}
                </span>
              ))}
            </span>
          )}
          {contextLabel && (
            <span>
              {t('Context')} {contextLabel}
            </span>
          )}
          {supplierCount > 0 && (
            <span>
              {t('Suppliers')} {supplierCount}
            </span>
          )}
        </div>

        <div className='mt-auto flex flex-1 flex-col justify-end pt-4'>
          <div className='mb-2'>
            <ModelBillingModeBadge model={props.model} appearance='caption' />
          </div>
          {priceBody}
          <div className='mt-3 flex items-end justify-between gap-3'>
            <div className='text-muted-foreground min-w-0 flex-1 space-y-0.5'>
              {cacheReadLine}
            </div>
            {saveBadge ? (
              <span className='shrink-0 rounded-md bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300'>
                {saveBadge}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
})

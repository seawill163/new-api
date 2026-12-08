import {
  DEFAULT_MIN_TOPUP,
  DEFAULT_PAYMENT_TYPE,
  DEFAULT_PRESET_MULTIPLIERS,
  PAYMENT_TYPES,
} from '../constants'
import type { PresetAmount, TopupInfo } from '../types'

function isSafariBrowser(): boolean {
  return (
    navigator.userAgent.indexOf('Safari') > -1 &&
    navigator.userAgent.indexOf('Chrome') < 1
  )
}

export function submitPaymentForm(
  url: string,
  params: Record<string, unknown>
): void {
  const form = document.createElement('form')
  form.action = url
  form.method = 'POST'
  if (!isSafariBrowser()) {
    form.target = '_blank'
  }
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = key
    input.value = String(value)
    form.appendChild(input)
  }
  document.body.appendChild(form)
  form.submit()
  form.remove()
}

export function isStripePayment(paymentType: string): boolean {
  return paymentType === PAYMENT_TYPES.STRIPE
}

export function isWaffoPayment(paymentType: string): boolean {
  return paymentType === PAYMENT_TYPES.WAFFO
}

export function isWaffoPancakePayment(paymentType: string): boolean {
  return paymentType === PAYMENT_TYPES.WAFFO_PANCAKE
}

export function getMinTopupAmount(topupInfo: TopupInfo | null): number {
  if (!topupInfo) return DEFAULT_MIN_TOPUP
  if (topupInfo.enable_online_topup) return topupInfo.min_topup
  if (topupInfo.enable_stripe_topup) return topupInfo.stripe_min_topup
  if (topupInfo.enable_waffo_topup) {
    return topupInfo.waffo_min_topup || DEFAULT_MIN_TOPUP
  }
  if (topupInfo.enable_waffo_pancake_topup) {
    return topupInfo.waffo_pancake_min_topup || DEFAULT_MIN_TOPUP
  }
  return DEFAULT_MIN_TOPUP
}

export function getDefaultPaymentType(topupInfo: TopupInfo | null): string {
  if (topupInfo?.pay_methods?.length) return topupInfo.pay_methods[0].type
  if (topupInfo?.enable_stripe_topup) return PAYMENT_TYPES.STRIPE
  if (topupInfo?.enable_waffo_topup) return PAYMENT_TYPES.WAFFO
  if (topupInfo?.enable_waffo_pancake_topup) return PAYMENT_TYPES.WAFFO_PANCAKE
  return DEFAULT_PAYMENT_TYPE
}

export function generatePresetAmounts(minAmount: number): PresetAmount[] {
  return DEFAULT_PRESET_MULTIPLIERS.map((multiplier) => ({
    value: minAmount * multiplier,
  }))
}

export function mergePresetAmounts(
  amountOptions: number[],
  discounts: Record<number, number>
): PresetAmount[] {
  if (!amountOptions?.length) return []
  return amountOptions.map((amount) => ({
    value: amount,
    discount: discounts[amount] || 1.0,
  }))
}

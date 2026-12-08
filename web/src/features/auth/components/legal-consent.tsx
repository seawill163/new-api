/*
Copyright (C) 2023-2026 QuantumNous
*/
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface LegalConsentProps {
  checked: boolean
  onCheckedChange: (nextValue: boolean) => void
  className?: string
}

/** 登录/注册始终要求勾选协议（正文由后台「协议设置」维护）。 */
export function LegalConsent({
  checked,
  onCheckedChange,
  className,
}: LegalConsentProps) {
  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      <Checkbox
        id='legal-consent'
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        className='mt-0.5 border-[color:var(--hf-auth-line)] data-checked:border-[color:var(--hf-auth-accent)] data-checked:bg-[color:var(--hf-auth-accent)]'
      />
      <Label
        htmlFor='legal-consent'
        className='cursor-pointer items-start gap-1 text-left text-xs leading-5 font-normal text-[color:var(--hf-auth-soft)]'
      >
        <span>
          我已阅读并同意{' '}
          <a
            href='/user-agreement'
            target='_blank'
            rel='noopener noreferrer'
            className='text-[color:var(--hf-auth-accent)] hover:underline'
            onClick={(e) => e.stopPropagation()}
          >
            用户协议
          </a>
          {' 与 '}
          <a
            href='/privacy-policy'
            target='_blank'
            rel='noopener noreferrer'
            className='text-[color:var(--hf-auth-accent)] hover:underline'
            onClick={(e) => e.stopPropagation()}
          >
            隐私政策
          </a>
        </span>
      </Label>
    </div>
  )
}

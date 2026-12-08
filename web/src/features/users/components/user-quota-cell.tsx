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
import { useTranslation } from 'react-i18next'

import { QuotaDetailsPopover } from '@/components/quota-details-popover'
import { StatusBadge } from '@/components/status-badge'
import { formatNativeWalletQuota } from '@/lib/format'
import { cn } from '@/lib/utils'

type UserQuotaCellProps = {
  remainingUsd: number
  usedUsd: number
  remainingCny?: number
  usedCny?: number
}

export function UserQuotaCell(props: UserQuotaCellProps) {
  const { t } = useTranslation()
  const remainingCny = props.remainingCny ?? 0
  const usedCny = props.usedCny ?? 0
  const hasQuota =
    props.remainingUsd !== 0 ||
    props.usedUsd !== 0 ||
    remainingCny !== 0 ||
    usedCny !== 0

  const usdRemaining = formatNativeWalletQuota(props.remainingUsd, 'USD')
  const cnyRemaining = formatNativeWalletQuota(remainingCny, 'CNY')
  const usdUsed = formatNativeWalletQuota(props.usedUsd, 'USD')
  const cnyUsed = formatNativeWalletQuota(usedCny, 'CNY')

  return (
    <QuotaDetailsPopover
      title={t('Quota')}
      triggerLabel={
        hasQuota
          ? `${t('Available Balance')} ${usdRemaining} / ${cnyRemaining}; ${t('Used amount')} ${usdUsed} / ${cnyUsed}`
          : t('No Quota')
      }
      details={[
        { label: '美元剩余', value: usdRemaining },
        { label: '人民币剩余', value: cnyRemaining },
        { label: '美元已用', value: usdUsed },
        { label: '人民币已用', value: cnyUsed },
      ]}
    >
      {hasQuota ? (
        <span className='grid min-w-0 grid-cols-1 gap-y-1 text-sm tabular-nums'>
          <span
            className={cn(
              (props.remainingUsd < 0 || remainingCny < 0) &&
                'text-destructive',
              props.remainingUsd === 0 &&
                remainingCny === 0 &&
                'text-muted-foreground'
            )}
          >
            {usdRemaining}
            <span className='text-muted-foreground mx-1'>/</span>
            {cnyRemaining}
          </span>
          <span
            data-table-text='secondary'
            className='text-muted-foreground flex items-baseline gap-1 text-xs font-normal'
          >
            <span>{t('Used amount')}</span>
            <span>
              {usdUsed} / {cnyUsed}
            </span>
          </span>
        </span>
      ) : (
        <StatusBadge
          label={t('No Quota')}
          variant='neutral'
          copyable={false}
          className='-ml-1.5 font-normal'
        />
      )}
    </QuotaDetailsPopover>
  )
}

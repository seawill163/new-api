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
import { Activity, BarChart3, WalletCards } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { IconBadge, type IconBadgeTone } from '@/components/ui/icon-badge'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { formatNativeWalletQuota } from '@/lib/format'

import type { UserWalletData } from '../types'

interface WalletStatsCardProps {
  user: UserWalletData | null
  loading?: boolean
}

export function WalletStatsCard(props: WalletStatsCardProps) {
  const { t } = useTranslation()
  if (props.loading) {
    return (
      <div className='grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-4'>
        {['usd', 'cny', 'usage', 'requests'].map((key) => (
          <div key={key} className='bg-background min-w-0 px-3 py-3 sm:px-4 sm:py-3.5'>
            <Skeleton className='h-3.5 w-20' />
            <Skeleton className='mt-2 h-7 w-28' />
          </div>
        ))}
      </div>
    )
  }

  const stats: {
    key: string
    label: string
    value: string
    description: string
    icon: typeof WalletCards
    tone: IconBadgeTone
    emphasize?: boolean
  }[] = [
    {
      key: 'usd',
      label: t('USD Balance'),
      value: formatNativeWalletQuota(props.user?.quota ?? 0, 'USD'),
      description: t('Charged for USD-priced models'),
      icon: WalletCards,
      tone: 'success',
    },
    {
      key: 'cny',
      label: t('CNY Balance'),
      value: formatNativeWalletQuota(props.user?.quota_cny ?? 0, 'CNY'),
      description: '充值入账至此钱包',
      icon: WalletCards,
      tone: 'chart-4',
      emphasize: true,
    },
    {
      key: 'usage',
      label: t('Total Usage'),
      value: `${formatNativeWalletQuota(props.user?.used_quota ?? 0, 'USD')} / ${formatNativeWalletQuota(props.user?.used_quota_cny ?? 0, 'CNY')}`,
      description: t('USD / CNY consumed'),
      icon: BarChart3,
      tone: 'info',
    },
    {
      key: 'requests',
      label: t('API Requests'),
      value: (props.user?.request_count ?? 0).toLocaleString(),
      description: t('Total requests made'),
      icon: Activity,
      tone: 'chart-4',
    },
  ]

  return (
    <div className='grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-4'>
      {stats.map((item) => (
        <div
          key={item.key}
          className={cn(
            'bg-background min-w-0 px-3 py-3 sm:px-4 sm:py-3.5',
            item.emphasize && 'bg-muted/30'
          )}
        >
          <div className='flex items-center gap-1.5 sm:gap-2'>
            <IconBadge tone={item.tone} size='stat'>
              <item.icon />
            </IconBadge>
            <div className='text-muted-foreground truncate text-[11px] font-medium tracking-wider uppercase sm:text-xs'>
              {item.label}
            </div>
          </div>
          <div className='text-foreground mt-1.5 font-mono text-lg font-bold tracking-tight break-all tabular-nums sm:text-xl'>
            {item.value}
          </div>
          <div className='text-muted-foreground mt-0.5 truncate text-[11px] sm:text-xs'>
            {item.description}
          </div>
        </div>
      ))}
    </div>
  )
}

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
import { useQuery } from '@tanstack/react-query'
import { useState, useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { SectionPageLayout } from '@/components/layout'
import { getSelf } from '@/lib/api'

import { getTopupInfo, isApiSuccess } from './api'
import { AffiliatePanel } from './components/affiliate-panel'
import { RechargePanel } from './components/recharge-panel'
import { WalletStatsCard } from './components/wallet-stats-card'
import type { UserWalletData } from './types'

interface WalletProps {
  initialShowHistory?: boolean
}

export function Wallet(_props: WalletProps) {
  const { t } = useTranslation()
  const [user, setUser] = useState<UserWalletData | null>(null)
  const [userLoading, setUserLoading] = useState(true)

  const fetchUser = useCallback(async () => {
    try {
      setUserLoading(true)
      const response = await getSelf()
      if (response.success && response.data) {
        setUser(response.data as UserWalletData)
      }
    } catch (error) {
      console.error(error)
    } finally {
      setUserLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchUser()
  }, [fetchUser])

  const topupInfoQuery = useQuery({
    queryKey: ['wallet', 'topup-info'],
    queryFn: async () => {
      const res = await getTopupInfo()
      if (!isApiSuccess(res) || !res.data) {
        throw new Error(res.message || '加载充值配置失败')
      }
      return res.data
    },
  })

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>{t('Wallet')}</SectionPageLayout.Title>
      <SectionPageLayout.Content>
        <div className='mx-auto flex w-full max-w-7xl flex-col gap-4'>
          <WalletStatsCard user={user} loading={userLoading} />

          <div className='grid items-stretch gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(18rem,0.9fr)]'>
            <RechargePanel onBalanceRefresh={fetchUser} />
            <AffiliatePanel
              compact
              user={user}
              loading={userLoading}
              complianceConfirmed={
                topupInfoQuery.data?.payment_compliance_confirmed === true
              }
              onBalanceRefresh={fetchUser}
            />
          </div>
        </div>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}

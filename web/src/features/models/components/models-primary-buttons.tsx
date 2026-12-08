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
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { useCanEditModelPricing } from '@/features/model-pricing/api'

import { useModels } from './models-provider'

export function ModelsPrimaryButtons() {
  const { t } = useTranslation()
  const { setOpen, setCurrentRow } = useModels()
  const canPrice = useCanEditModelPricing()

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Button
        onClick={() => setOpen('missing-models')}
        variant='outline'
        size='sm'
      >
        {t('Missing Models')}
      </Button>
      <Button onClick={() => setOpen('vendors')} variant='outline' size='sm'>
        {t('Manage vendors')}
      </Button>
      <Button
        onClick={() => setOpen('prefill-groups')}
        variant='outline'
        size='sm'
      >
        {t('Prefill Groups')}
      </Button>
      <Button onClick={() => setOpen('sync-wizard')} variant='outline' size='sm'>
        {t('Sync metadata')}
      </Button>
      {canPrice && (
        <Button
          onClick={() => setOpen('price-sync')}
          variant='outline'
          size='sm'
        >
          {t('Sync pricing')}
        </Button>
      )}
      <Button
        onClick={() => {
          setCurrentRow(null)
          setOpen('create-model')
        }}
        size='sm'
      >
        <Plus className='h-4 w-4' />
        {t('Add Model')}
      </Button>
    </div>
  )
}

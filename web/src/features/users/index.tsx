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

import { SectionPageLayout } from '@/components/layout'

import { UsersDeleteDialog } from './components/users-delete-dialog'
import { UsersMutateDrawer } from './components/users-mutate-drawer'
import { UsersPrimaryButtons } from './components/users-primary-buttons'
import { UsersProvider, useUsers } from './components/users-provider'
import { UsersTable } from './components/users-table'
import type { UserAccountKind } from './types'

function UsersContent({
  embedded,
  title,
}: {
  embedded?: boolean
  title?: string
}) {
  const { t } = useTranslation()
  const { open, setOpen, currentRow } = useUsers()
  const heading = title ?? t('Users')

  const dialogs = (
    <>
      <UsersMutateDrawer
        open={open === 'create' || open === 'update'}
        onOpenChange={(isOpen) => !isOpen && setOpen(null)}
        currentRow={open === 'update' ? currentRow || undefined : undefined}
      />
      <UsersDeleteDialog />
    </>
  )

  if (embedded) {
    return (
      <div className='flex h-full min-h-0 flex-col gap-3'>
        <div className='flex justify-end'>
          <UsersPrimaryButtons />
        </div>
        <div className='min-h-0 flex-1'>
          <UsersTable />
        </div>
        {dialogs}
      </div>
    )
  }

  return (
    <>
      <SectionPageLayout fixedContent>
        <SectionPageLayout.Title>{heading}</SectionPageLayout.Title>
        <SectionPageLayout.Actions>
          <UsersPrimaryButtons />
        </SectionPageLayout.Actions>
        <SectionPageLayout.Content>
          <UsersTable />
        </SectionPageLayout.Content>
      </SectionPageLayout>
      {dialogs}
    </>
  )
}

export function Users({
  embedded,
  title,
  accountKind,
}: {
  embedded?: boolean
  title?: string
  accountKind?: UserAccountKind
} = {}) {
  return (
    <UsersProvider accountKind={accountKind}>
      <UsersContent embedded={embedded} title={title} />
    </UsersProvider>
  )
}

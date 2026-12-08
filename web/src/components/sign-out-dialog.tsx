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
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { logout } from '@/features/auth/api'
import {
  beginIntentionalSignOut,
  clearAuthenticatedClientState,
  endIntentionalSignOut,
} from '@/lib/auth-session'
import { handleServerError } from '@/lib/handle-server-error'

interface SignOutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SignOutDialog({ open, onOpenChange }: SignOutDialogProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [isSigningOut, setIsSigningOut] = useState(false)

  const finishSignOut = () => {
    beginIntentionalSignOut()
    clearAuthenticatedClientState(queryClient)
    toast.dismiss('auth-session-expired')
    toast.success(t('Signed out'))
    void navigate({ to: '/sign-in', replace: true })
  }

  const handleSignOut = async () => {
    setIsSigningOut(true)
    beginIntentionalSignOut()
    try {
      const response = await logout()
      if (!response.success) {
        endIntentionalSignOut()
        handleServerError(response, t('Failed to sign out session'))
        return
      }
      finishSignOut()
    } catch (error: unknown) {
      const code =
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof error.response === 'object' &&
        'data' in error.response &&
        error.response.data &&
        typeof error.response.data === 'object' &&
        'code' in error.response.data
          ? String((error.response.data as { code?: unknown }).code ?? '')
          : ''
      if (
        code === 'AUTH_UNAUTHORIZED' ||
        code === 'AUTH_SESSION_REVOKED' ||
        code === 'AUTH_TOKEN_EXPIRED'
      ) {
        finishSignOut()
        return
      }
      endIntentionalSignOut()
      handleServerError(error, t('Failed to sign out session'))
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('Sign out')}
      desc={t(
        'Are you sure you want to sign out? You will need to sign in again to access your account.'
      )}
      confirmText={t('Sign out')}
      handleConfirm={handleSignOut}
      isLoading={isSigningOut}
      className='sm:max-w-sm'
    />
  )
}

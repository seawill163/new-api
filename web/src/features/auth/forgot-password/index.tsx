/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
    10|but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { Link } from '@tanstack/react-router'

import { AuthLayout } from '../auth-layout'
import { ForgotPasswordForm } from './components/forgot-password-form'

export function ForgotPassword() {
  return (
    <AuthLayout
      title='忘记密码'
      // description={
      //   <div className='space-y-1'>
      //     <p>输入注册邮箱，我们将发送重置密码链接。</p>
      //     <p>
      //       还没有账户？{' '}
      //       <Link
      //         to='/sign-up'
      //         className='font-medium text-[color:var(--hf-auth-accent)] underline-offset-4 hover:underline'
      //       >
      //         去注册
      //       </Link>
      //     </p>
      //   </div>
      // }
    >
      <ForgotPasswordForm className='space-y-0' />
    </AuthLayout>
  )
}

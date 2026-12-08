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
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { z } from 'zod'

import { PasswordInput } from '@/components/password-input'
import { Turnstile } from '@/components/turnstile'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { register } from '@/features/auth/api'
import { LegalConsent } from '@/features/auth/components/legal-consent'
import { registerFormSchema } from '@/features/auth/constants'
import { useAuthRedirect } from '@/features/auth/hooks/use-auth-redirect'
import { useEmailVerification } from '@/features/auth/hooks/use-email-verification'
import { useTurnstile } from '@/features/auth/hooks/use-turnstile'
import {
  getAffiliateCode,
  saveAffiliateCode,
} from '@/features/auth/lib/storage'
import { handleServerError } from '@/lib/handle-server-error'
import { AuthOperationError } from '@/lib/secure-verification'
import { createServerError } from '@/lib/server-error-message'
import { cn } from '@/lib/utils'

type RegisterFormValues = z.infer<typeof registerFormSchema>

export function SignUpForm({
  className,
  ...props
}: React.HTMLAttributes<HTMLFormElement>) {
  const [isLoading, setIsLoading] = useState(false)
  const [agreedToLegal, setAgreedToLegal] = useState(false)
  const [turnstileWidgetKey, setTurnstileWidgetKey] = useState(0)

  const {
    isTurnstileEnabled,
    turnstileSiteKey,
    turnstileToken,
    setTurnstileToken,
    validateTurnstile,
  } = useTurnstile()
  const { redirectToLogin } = useAuthRedirect()
  const {
    isSending: isSendingCode,
    secondsLeft,
    isActive,
    sendCode,
  } = useEmailVerification({
    turnstileToken,
    validateTurnstile,
  })

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      username: '',
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
      verificationCode: '',
    },
  })

  const emailValue = form.watch('email')
  const turnstileReady = !isTurnstileEnabled || Boolean(turnstileToken)

  useEffect(() => {
    const aff = new URLSearchParams(window.location.search).get('aff')?.trim()
    if (aff) {
      saveAffiliateCode(aff)
    }
  }, [])

  async function onSubmit(data: RegisterFormValues) {
    if (!agreedToLegal) {
      toast.error('请先同意用户协议与隐私政策')
      return
    }
    if (!validateTurnstile()) return

    setIsLoading(true)
    try {
      const res = await register({
        username: data.username,
        display_name: data.displayName,
        password: data.password,
        email: data.email,
        verification_code: data.verificationCode,
        aff_code: getAffiliateCode(),
        turnstile: turnstileToken,
      })

      if (res?.success) {
        toast.success('注册成功，请登录')
        redirectToLogin()
      } else {
        handleServerError(createServerError(res, '注册失败'))
      }
    } catch (error) {
      handleServerError(AuthOperationError.from(error, '注册失败'))
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSendVerificationCode() {
    const email = (emailValue || '').trim()
    if (!email) {
      toast.error('请先填写邮箱')
      form.setFocus('email')
      return
    }
    if (await sendCode(email)) {
      setTurnstileToken('')
      setTurnstileWidgetKey((current) => current + 1)
    }
  }

  let verificationCodeAction: ReactNode = '发送验证码'
  if (isActive) {
    verificationCodeAction = `${secondsLeft}s 后重发`
  } else if (isSendingCode) {
    verificationCodeAction = <Loader2 className='h-4 w-4 animate-spin' />
  }

  const labelClass =
    'w-[4.5rem] shrink-0 pt-2.5 text-right text-[color:var(--hf-auth-soft)]'
  const fieldRowClass = 'flex flex-row items-start gap-3 space-y-0'
  const fieldBodyClass = 'min-w-0 flex-1 space-y-1'
  const inputClass =
    'h-10 rounded-xl border-[color:var(--hf-auth-line)] bg-white text-[color:var(--hf-auth-ink)] placeholder:text-[color:var(--hf-auth-muted)]'

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className={cn('grid gap-3', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='username'
          render={({ field }) => (
            <FormItem className={fieldRowClass}>
              <FormLabel className={labelClass}>用户名</FormLabel>
              <div className={fieldBodyClass}>
                <FormControl>
                  <Input
                    className={inputClass}
                    placeholder='用于登录的用户名'
                    autoComplete='username'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </div>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='displayName'
          render={({ field }) => (
            <FormItem className={fieldRowClass}>
              <FormLabel className={labelClass}>名称</FormLabel>
              <div className={fieldBodyClass}>
                <FormControl>
                  <Input
                    className={inputClass}
                    placeholder='显示名称'
                    autoComplete='nickname'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </div>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem className={fieldRowClass}>
              <FormLabel className={labelClass}>密码</FormLabel>
              <div className={fieldBodyClass}>
                <FormControl>
                  <PasswordInput
                    className={inputClass}
                    placeholder='大小写+数字+特殊符号，8–128 位'
                    autoComplete='new-password'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </div>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='confirmPassword'
          render={({ field }) => (
            <FormItem className={fieldRowClass}>
              <FormLabel className={labelClass}>确认密码</FormLabel>
              <div className={fieldBodyClass}>
                <FormControl>
                  <PasswordInput
                    className={inputClass}
                    placeholder='再次输入密码'
                    autoComplete='new-password'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </div>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='email'
          render={({ field }) => (
            <FormItem className={fieldRowClass}>
              <FormLabel className={labelClass}>邮箱</FormLabel>
              <div className={fieldBodyClass}>
                <FormControl>
                  <Input
                    className={inputClass}
                    placeholder='用于接收验证码'
                    type='email'
                    autoComplete='email'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </div>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='verificationCode'
          render={({ field }) => (
            <FormItem className={fieldRowClass}>
              <FormLabel className={labelClass}>验证码</FormLabel>
              <div className={fieldBodyClass}>
                <div className='flex items-center gap-2'>
                  <FormControl>
                    <Input
                      className={cn(inputClass, 'flex-1')}
                      placeholder='请输入验证码'
                      autoComplete='one-time-code'
                      {...field}
                    />
                  </FormControl>
                  <Button
                    variant='outline'
                    type='button'
                    className='h-10 shrink-0 rounded-xl border-[color:var(--hf-auth-line)] bg-white px-3 hover:bg-[color:var(--hf-auth-elevated)]'
                    disabled={
                      isLoading ||
                      isSendingCode ||
                      isActive ||
                      !emailValue?.trim() ||
                      !turnstileReady
                    }
                    onClick={handleSendVerificationCode}
                  >
                    {verificationCodeAction}
                  </Button>
                </div>
                <FormMessage />
              </div>
            </FormItem>
          )}
        />

        {isTurnstileEnabled && (
          <div className='pl-[5.25rem]'>
            <Turnstile
              key={turnstileWidgetKey}
              siteKey={turnstileSiteKey}
              onVerify={setTurnstileToken}
            />
          </div>
        )}

        <LegalConsent
          checked={agreedToLegal}
          onCheckedChange={setAgreedToLegal}
          className='pl-[5.25rem]'
        />

        <Button
          type='submit'
          className='hf-auth-btn ml-[5.25rem] h-10 justify-center gap-2 rounded-xl border-0 text-white hover:bg-transparent'
          disabled={isLoading || !agreedToLegal || !turnstileReady}
        >
          {isLoading ? <Loader2 className='h-4 w-4 animate-spin' /> : null}
          注册
        </Button>
      </form>
    </Form>
  )
}

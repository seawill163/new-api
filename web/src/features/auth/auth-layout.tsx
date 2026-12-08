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
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { OpenSourceAttribution } from '@/components/layout/components/open-source-attribution'
import { Skeleton } from '@/components/ui/skeleton'
import { useSystemConfig } from '@/hooks/use-system-config'

import './auth.css'
import { AuthBrandPanel } from './components/auth-brand-panel'

type AuthLayoutProps = {
  children: React.ReactNode
  title?: string
  description?: React.ReactNode
  footer?: React.ReactNode
}

export function AuthLayout({
  children,
  title,
  description,
  footer,
}: AuthLayoutProps) {
  const { t } = useTranslation()
  const { systemName, logo, loading } = useSystemConfig()

  return (
    <div className='hf-auth relative isolate min-h-svh bg-white text-slate-900'>
      <div className='grid min-h-svh lg:grid-cols-[minmax(0,1.05fr)_minmax(24rem,0.95fr)]'>
        <AuthBrandPanel />

        <section className='relative flex min-h-svh flex-col border-[color:var(--hf-auth-line)] bg-[color:var(--hf-auth-panel)] lg:border-l'>
          <div
            aria-hidden
            className='pointer-events-none absolute inset-x-0 top-0 h-40 lg:hidden'
            style={{
              background: `
                radial-gradient(60% 100% at 20% 0%, var(--hf-auth-glow-a) 0%, transparent 70%),
                radial-gradient(50% 80% at 90% 0%, var(--hf-auth-glow-b) 0%, transparent 65%)
              `,
            }}
          />

          <div className='relative z-10 flex h-16 items-center justify-between border-b border-[color:var(--hf-auth-line)] px-5 lg:hidden'>
            <Link to='/' className='flex items-center gap-2.5'>
              <div className='relative size-8 overflow-hidden rounded-lg'>
                {loading ? (
                  <Skeleton className='absolute inset-0' />
                ) : (
                  <img
                    src={logo}
                    alt={t('Logo')}
                    className='size-full object-contain'
                  />
                )}
              </div>
              {loading ? (
                <Skeleton className='h-4 w-20' />
              ) : (
                <span className='text-sm font-semibold text-[color:var(--hf-auth-ink)]'>
                  {systemName}
                </span>
              )}
            </Link>
            <Link
              to='/'
              className='text-xs text-[color:var(--hf-auth-muted)] hover:text-[color:var(--hf-auth-ink)]'
            >
              返回首页
            </Link>
          </div>

          <div className='relative z-10 flex flex-1 flex-col justify-center px-5 py-8 sm:px-10 lg:px-14 xl:px-20'>
            <div className='hf-auth-rise mx-auto w-full max-w-[24rem]'>
              <div className='mb-8 hidden items-center justify-between lg:flex'>
                <Link
                  to='/'
                  className='text-xs text-[color:var(--hf-auth-muted)] transition-colors hover:text-[color:var(--hf-auth-ink)]'
                >
                  ← 返回首页
                </Link>
              </div>

              {(title || description) && (
                <div className='mb-8'>
                  {title ? (
                    <h2 className='hf-auth-display text-[1.85rem] leading-tight font-semibold tracking-[-0.03em] text-[color:var(--hf-auth-ink)]'>
                      {title}
                    </h2>
                  ) : null}
                  {description ? (
                    <div className='mt-3 text-sm leading-6 text-[color:var(--hf-auth-soft)]'>
                      {description}
                    </div>
                  ) : null}
                </div>
              )}

              {children}

              {footer ? <div className='mt-8'>{footer}</div> : null}

              <OpenSourceAttribution
                compact
                className='mt-10 text-[color:var(--hf-auth-muted)] sm:text-left'
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

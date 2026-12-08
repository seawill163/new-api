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
import { ArrowRight } from 'lucide-react'

import { AnimateInView } from '@/components/animate-in-view'

interface CTAProps {
  isAuthenticated?: boolean
}

export function CTA({ isAuthenticated }: CTAProps) {
  if (isAuthenticated) return null

  return (
    <section className='relative border-t border-[color:var(--hf-line)] px-6 py-20 md:px-10 md:py-28'>
      <div className='mx-auto max-w-6xl'>
        <AnimateInView>
          <div className='hf-glass relative overflow-hidden rounded-3xl px-8 py-12 text-center md:px-14 md:py-16'>
            <div
              aria-hidden
              className='pointer-events-none absolute inset-0'
              style={{
                background: `
                  radial-gradient(60% 80% at 50% 0%, var(--hf-glow-b) 0%, transparent 55%),
                  radial-gradient(40% 60% at 80% 100%, var(--hf-glow-a) 0%, transparent 50%)
                `,
              }}
            />
            <div className='relative'>
              <p className='text-[11px] font-medium tracking-[0.22em] text-[color:var(--hf-accent)] uppercase'>
                Start
              </p>
              <h2 className='hf-display mt-4 text-[clamp(1.85rem,3.4vw,2.5rem)] leading-snug font-semibold tracking-[-0.02em] text-[color:var(--hf-ink)]'>
                登录浩丰智能，立即开始
              </h2>
              <p className='mx-auto mt-4 max-w-lg text-[15px] leading-7 text-[color:var(--hf-ink-soft)]'>
                统一接入，从一次调用开始。注册即可获得密钥与控制台。
              </p>
              <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
                <Link
                  to='/sign-in'
                  className='hf-btn-primary inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold transition-[filter,transform] duration-200 active:translate-y-px'
                >
                  登录控制台
                  <ArrowRight className='size-4' />
                </Link>
                <Link
                  to='/sign-up'
                  className='hf-btn-secondary inline-flex h-12 items-center rounded-xl px-6 text-sm font-medium transition-colors duration-200'
                >
                  创建账户
                </Link>
              </div>
            </div>
          </div>
        </AnimateInView>
      </div>
    </section>
  )
}

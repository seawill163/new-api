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
import { ArrowRight, BookOpen } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { useApiInfo } from '@/features/dashboard/hooks/use-status-data'
import { useStatus } from '@/hooks/use-status'
import { useSystemConfigStore } from '@/stores/system-config-store'

interface HeroProps {
  isAuthenticated?: boolean
}

const metrics = [
  { value: '4', label: '核心模态' },
  { value: '官方', label: '参数透传' },
  { value: '统一', label: '鉴权计量' },
  { value: '全链路', label: '调用可观测' },
] as const

const capabilities = [
  '对话',
  '图像',
  '视频',
  '语音',
  '密钥与额度',
  '异步任务',
] as const

export function Hero({ isAuthenticated }: HeroProps) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const { items: apiInfoItems } = useApiInfo()
  const brand =
    useSystemConfigStore((s) => s.config.systemName)?.trim() || '浩丰智能'
  const primaryTo = isAuthenticated ? '/dashboard' : '/sign-in'
  const primaryLabel = isAuthenticated ? '进入控制台' : '登录控制台'

  const apiBaseUrl = useMemo(() => {
    const fromInfo = apiInfoItems.find((item) => item.url?.trim())?.url?.trim()
    if (fromInfo) return fromInfo
    const serverAddress =
      (typeof status?.server_address === 'string' &&
        status.server_address.trim()) ||
      ''
    const isLegacyLocal =
      !serverAddress ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:3000)?\/?$/i.test(serverAddress)
    if (serverAddress && !isLegacyLocal) return serverAddress
    if (typeof window !== 'undefined') return window.location.origin
    return ''
  }, [apiInfoItems, status?.server_address])

  const docsUrl =
    typeof status?.docs_link === 'string' ? status.docs_link.trim() : ''

  return (
    <section className='relative isolate overflow-hidden px-6 pt-28 pb-16 md:px-10 md:pt-32 md:pb-24'>
      <div aria-hidden className='pointer-events-none absolute inset-0 -z-10'>
        <div className='absolute inset-0 bg-[color:var(--hf-bg)]' />
        <div
          className='hf-glow-drift absolute -top-24 left-[-10%] h-[28rem] w-[28rem] rounded-full blur-[100px]'
          style={{ background: 'var(--hf-glow-a)' }}
        />
        <div
          className='hf-glow-drift absolute top-10 right-[-8%] h-[32rem] w-[32rem] rounded-full blur-[110px]'
          style={{
            background: 'var(--hf-glow-b)',
            animationDelay: '-6s',
          }}
        />
        <div
          className='absolute top-1/3 left-1/2 h-[22rem] w-[40rem] -translate-x-1/2 rounded-full blur-[120px]'
          style={{ background: 'var(--hf-glow-c)' }}
        />
        <div
          className='absolute inset-0 opacity-[0.45]'
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgb(15 23 42 / 8%) 1px, transparent 0)',
            backgroundSize: '28px 28px',
            maskImage:
              'linear-gradient(180deg, rgb(0 0 0 / 40%) 0%, transparent 78%)',
          }}
        />
      </div>

      <div className='mx-auto flex max-w-4xl flex-col items-center text-center'>
        <div
          className='hf-rise hf-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-[color:var(--hf-ink-soft)]'
          style={{ animationDelay: '40ms' }}
        >
          <span className='size-1.5 rounded-full bg-[color:var(--hf-accent)]' />
          对话 · 生图 · 视频 · 语音，统一接入
        </div>

        <h1
          className='hf-display hf-rise mt-8 text-[clamp(2rem,5.5vw,3.5rem)] leading-[1.12] font-semibold tracking-[-0.03em]'
          style={{ animationDelay: '120ms' }}
        >
          <span className='hf-gradient-text'>{brand}</span>
          <span className='mt-2 block text-[color:var(--hf-ink)]'>
            企业级 AI 能力平台
          </span>
        </h1>

        <p
          className='hf-rise mt-5 max-w-2xl text-[15px] leading-7 text-[color:var(--hf-ink-soft)] md:text-base'
          style={{ animationDelay: '200ms' }}
        >
          以标准协议透传接入主流能力。稳定调度、清晰计量、任务落库与轮询，服务真实业务。
        </p>

        <div
          className='hf-rise mt-9 flex flex-wrap items-center justify-center gap-3'
          style={{ animationDelay: '280ms' }}
        >
          <Link
            to={primaryTo}
            className='hf-btn-primary inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-semibold transition-[filter,transform] duration-200 active:translate-y-px'
          >
            {primaryLabel}
            <ArrowRight className='size-4' />
          </Link>
          {docsUrl ? (
            <a
              href={docsUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='hf-btn-secondary inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-medium transition-colors duration-200'
            >
              <BookOpen className='size-4 opacity-80' />
              查看文档
            </a>
          ) : null}
        </div>

        {apiBaseUrl ? (
          <div
            className='hf-rise hf-glass mt-8 flex w-full max-w-2xl items-center gap-3 rounded-xl px-4 py-3 text-left'
            style={{ animationDelay: '320ms' }}
          >
            <div className='min-w-0 flex-1'>
              <p className='text-[11px] tracking-wide text-[color:var(--hf-muted)]'>
                API 调用地址
              </p>
              <code className='mt-1 block truncate font-mono text-sm text-[color:var(--hf-accent)]'>
                {apiBaseUrl}
              </code>
            </div>
            <CopyButton
              value={apiBaseUrl}
              size='sm'
              className='hf-copy-btn shrink-0'
              tooltip={t('Copy API URL')}
              aria-label={`${t('Copy API URL')}: ${apiBaseUrl}`}
            />
          </div>
        ) : null}

        <div
          className='hf-rise mt-14 grid w-full max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-4'
          style={{ animationDelay: '360ms' }}
        >
          {metrics.map((item) => (
            <div key={item.label} className='text-center'>
              <p className='text-2xl font-semibold tracking-tight text-[color:var(--hf-ink)] md:text-[1.75rem]'>
                {item.value}
              </p>
              <p className='mt-1 text-xs text-[color:var(--hf-muted)] md:text-sm'>
                {item.label}
              </p>
            </div>
          ))}
        </div>

        <div
          className='hf-rise hf-glass mt-14 flex w-full max-w-4xl flex-col items-center gap-4 rounded-2xl px-5 py-4 sm:flex-row sm:justify-between'
          style={{ animationDelay: '440ms' }}
        >
          <p className='shrink-0 text-xs text-[color:var(--hf-muted)] sm:text-sm'>
            统一接入多模态能力与业务系统
          </p>
          <div className='flex flex-wrap items-center justify-center gap-2'>
            {capabilities.map((name) => (
              <span
                key={name}
                className='hf-chip rounded-lg px-2.5 py-1 text-xs font-medium'
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

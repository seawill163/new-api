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
import { AnimateInView } from '@/components/animate-in-view'

const steps = [
  {
    title: '开通与鉴权',
    body: '创建账户，签发 API Key，按项目隔离权限与额度。',
  },
  {
    title: '标准协议调用',
    body: '以熟悉的接口形态发起对话、生图、视频或语音请求。',
  },
  {
    title: '调度与结算',
    body: '平台完成路由、预扣与结算，用量与日志实时可见。',
  },
] as const

export function HowItWorks() {
  return (
    <section className='relative overflow-hidden border-t border-[color:var(--hf-line)] px-6 py-20 md:px-10 md:py-28'>
      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 opacity-50'
        style={{
          background: `
            radial-gradient(50% 40% at 80% 10%, var(--hf-glow-a) 0%, transparent 60%),
            radial-gradient(40% 35% at 10% 90%, var(--hf-glow-b) 0%, transparent 55%)
          `,
        }}
      />

      <div className='relative mx-auto max-w-6xl'>
        <AnimateInView>
          <p className='text-[11px] font-medium tracking-[0.22em] text-[color:var(--hf-accent)] uppercase'>
            Workflow
          </p>
          <h2 className='hf-display mt-4 max-w-lg text-[clamp(1.75rem,3.2vw,2.35rem)] leading-snug font-semibold tracking-[-0.02em] text-[color:var(--hf-ink)]'>
            三步进入生产
          </h2>
        </AnimateInView>

        <ol className='mt-14 space-y-0'>
          {steps.map((step, index) => (
            <AnimateInView key={step.title} delay={index * 90}>
              <li className='grid gap-4 border-t border-[color:var(--hf-line)] py-10 md:grid-cols-[7rem_1fr_1.2fr] md:gap-10 md:py-12'>
                <span className='font-mono text-sm tracking-wider text-[color:var(--hf-accent)]'>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className='hf-display text-xl font-semibold tracking-[-0.02em] text-[color:var(--hf-ink)]'>
                  {step.title}
                </h3>
                <p className='text-sm leading-7 text-[color:var(--hf-ink-soft)]'>
                  {step.body}
                </p>
              </li>
            </AnimateInView>
          ))}
        </ol>
      </div>
    </section>
  )
}

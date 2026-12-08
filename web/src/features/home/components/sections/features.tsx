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

const capabilities = [
  {
    title: '统一模型接入',
    metric: '多模态',
    body: '对话、图像、视频与语音，一套密钥与控制台。',
  },
  {
    title: '官方参数透传',
    metric: '低损耗',
    body: '请求体以官方字段为主浅拷贝转发，缺省才补齐别名。',
  },
  {
    title: '调度与预扣结算',
    metric: '可预期',
    body: '选模型、预扣、结算分层处理，额度与用量同处可见。',
  },
  {
    title: '异步任务治理',
    metric: '可回查',
    body: '视频等长任务自动落库轮询，状态与产物可追踪。',
  },
  {
    title: '密钥与权限',
    metric: '可隔离',
    body: '按项目隔离访问，支持轮换与失效，降低泄漏面。',
  },
  {
    title: '用量与审计',
    metric: '可观测',
    body: '调用日志与额度消耗可追踪，便于成本归因与排障。',
  },
] as const

export function Features() {
  return (
    <section className='relative border-t border-[color:var(--hf-line)] px-6 py-20 md:px-10 md:py-28'>
      <div className='mx-auto max-w-6xl'>
        <AnimateInView>
          <div className='mx-auto max-w-2xl text-center'>
            <p className='text-[11px] font-medium tracking-[0.22em] text-[color:var(--hf-accent)] uppercase'>
              Capabilities
            </p>
            <h2 className='hf-display mt-4 text-[clamp(1.75rem,3.2vw,2.35rem)] leading-snug font-semibold tracking-[-0.02em] text-[color:var(--hf-ink)]'>
              六项核心控制能力
            </h2>
            <p className='mt-4 text-[15px] leading-7 text-[color:var(--hf-ink-soft)]'>
              从接入、调度到治理，每一步都可观测、可控制。
            </p>
          </div>
        </AnimateInView>

        <div className='mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {capabilities.map((item, index) => (
            <AnimateInView key={item.title} delay={index * 60}>
              <article className='hf-glass group h-full rounded-2xl p-6 transition-[border-color,background] duration-200 hover:border-[color:var(--hf-line-strong)] hover:bg-[color:var(--hf-bg-elevated)]'>
                <p className='text-xs font-medium tracking-wide text-[color:var(--hf-accent)]'>
                  {item.metric}
                </p>
                <h3 className='hf-display mt-4 text-lg font-semibold tracking-[-0.02em] text-[color:var(--hf-ink)]'>
                  {item.title}
                </h3>
                <p className='mt-3 text-sm leading-7 text-[color:var(--hf-ink-soft)]'>
                  {item.body}
                </p>
              </article>
            </AnimateInView>
          ))}
        </div>
      </div>
    </section>
  )
}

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

const layers = [
  {
    index: '01',
    title: '业务应用层',
    body: '智能客服、内容生成、多媒体工作流与企业助手。',
    tag: '场景应用',
  },
  {
    index: '02',
    title: '控制与计量',
    body: '密钥权限、额度预算、用量归因与调用审计。',
    tag: '运营中枢',
  },
  {
    index: '03',
    title: '智能调度层',
    body: '模型选择、预扣结算、异步任务落库与轮询。',
    tag: '稳定生产',
  },
  {
    index: '04',
    title: '模型资源层',
    body: '对话、图像、视频与语音能力，官方参数透传。',
    tag: '统一 API',
  },
] as const

export function Stats() {
  return (
    <section className='relative border-t border-[color:var(--hf-line)] px-6 py-20 md:px-10 md:py-28'>
      <div className='mx-auto max-w-6xl'>
        <AnimateInView>
          <div className='mx-auto max-w-2xl text-center'>
            <p className='text-[11px] font-medium tracking-[0.22em] text-[color:var(--hf-accent)] uppercase'>
              Architecture
            </p>
            <h2 className='hf-display mt-4 text-[clamp(1.75rem,3.2vw,2.35rem)] leading-snug font-semibold tracking-[-0.02em] text-[color:var(--hf-ink)]'>
              四层架构，覆盖 AI 全生命周期
            </h2>
            <p className='mt-4 text-[15px] leading-7 text-[color:var(--hf-ink-soft)]'>
              从模型接入到业务运营，一套体系完成。
            </p>
          </div>
        </AnimateInView>

        <div className='mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {layers.map((item, index) => (
            <AnimateInView key={item.index} delay={index * 70}>
              <article className='hf-glass flex h-full flex-col rounded-2xl p-6'>
                <div className='flex items-center justify-between'>
                  <span className='font-mono text-xs tracking-wider text-[color:var(--hf-accent)]'>
                    {item.index}
                  </span>
                  <span className='hf-chip rounded-md px-2 py-0.5 text-[10px]'>
                    {item.tag}
                  </span>
                </div>
                <h3 className='hf-display mt-8 text-xl font-semibold tracking-[-0.02em] text-[color:var(--hf-ink)]'>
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

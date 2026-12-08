/*
Copyright (C) 2023-2026 QuantumNous
*/
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

const { createInstance } = await import('i18next')
const { I18nextProvider, initReactI18next } = await import('react-i18next')
const { QueryClient, QueryClientProvider } =
  await import('@tanstack/react-query')
const { api } = await import('@/lib/api')
const { ApiKeysProvider } = await import('../api-keys-provider')
const { ApiKeysMutateDrawer } = await import('../api-keys-mutate-drawer')

const i18n = createInstance()
await i18n.use(initReactI18next).init({
  lng: 'en',
  resources: { en: { translation: {} } },
})

type ApiMethod = (url: string, data?: unknown) => Promise<{ data: unknown }>
type MockableApi = {
  get: ApiMethod
  post: ApiMethod
}
type RenderedDrawer = {
  queryClient: InstanceType<typeof QueryClient>
}

const apiClient = api as unknown as MockableApi
const originalGet = apiClient.get
const originalPost = apiClient.post
let renderedDrawer: RenderedDrawer | null = null

function installApiFixtures(createdPayloads: Array<Record<string, unknown>>) {
  apiClient.get = async (url) => {
    switch (url) {
      case '/api/user/models':
        return { data: { success: true, data: [] } }
      case '/api/token/suppliers':
        return {
          data: {
            success: true,
            data: {
              suppliers: [
                {
                  channel_id: 1,
                  channel_name: 'OpenAI Official',
                  customer_discount: 0.6,
                  models: ['gpt-4'],
                  vendor_names: ['OpenAI'],
                },
                {
                  channel_id: 2,
                  channel_name: 'Azure',
                  customer_discount: 0.5,
                  models: ['gpt-4'],
                  vendor_names: ['OpenAI'],
                },
              ],
            },
          },
        }
      default:
        throw new Error(`Unexpected GET ${url}`)
    }
  }
  apiClient.post = async (url, data) => {
    expect(url).toBe('/api/token/')
    createdPayloads.push(data as Record<string, unknown>)
    return { data: { success: true, data: {} } }
  }
}

async function renderCreateDrawer(): Promise<void> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const freshAt = Date.now() + 60_000
  queryClient.setQueryData(
    ['user-models'],
    { success: true, data: [] },
    { updatedAt: freshAt }
  )
  queryClient.setQueryData(
    ['token-suppliers'],
    {
      success: true,
      data: {
        suppliers: [
          {
            channel_id: 1,
            channel_name: 'OpenAI Official',
            customer_discount: 0.6,
            models: ['gpt-4'],
            vendor_names: ['OpenAI'],
          },
          {
            channel_id: 2,
            channel_name: 'Azure',
            customer_discount: 0.5,
            models: ['gpt-4'],
            vendor_names: ['OpenAI'],
          },
        ],
      },
    },
    { updatedAt: freshAt }
  )
  renderedDrawer = { queryClient }

  render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <ApiKeysProvider>
          <ApiKeysMutateDrawer open onOpenChange={() => undefined} />
        </ApiKeysProvider>
      </I18nextProvider>
    </QueryClientProvider>
  )
  await waitFor(() => {
    expect(findButton('Save changes', false)).toBeEnabled()
  })
}

function findButton(text: string, required: true): HTMLButtonElement
function findButton(text: string, required: false): HTMLButtonElement | null
function findButton(text: string, required = true): HTMLButtonElement | null {
  const button = screen
    .queryAllByRole<HTMLButtonElement>('button')
    .find((candidate) => candidate.textContent?.includes(text))
  if (required && !button) {
    throw new Error(`Expected button containing "${text}"`)
  }
  return button ?? null
}

function getControlByLabel(labelText: 'Name' | 'Quantity'): HTMLInputElement
function getControlByLabel(labelText: string): HTMLElement {
  const label = [...document.querySelectorAll<HTMLLabelElement>('label')].find(
    (candidate) => candidate.textContent?.trim() === labelText
  )
  if (!label) throw new Error(`Expected label "${labelText}"`)
  const control =
    label.control ??
    label
      .closest('[data-slot="form-item"]')
      ?.querySelector<HTMLElement>(
        '[data-slot="form-control"], input, textarea, button[role="combobox"], [role="group"]'
      )
  if (!control) throw new Error(`Expected control for label "${labelText}"`)
  return control
}

function changeInput(input: HTMLInputElement, value: string): void {
  fireEvent.input(input, { target: { value } })
}

async function selectFirstSupplier(): Promise<void> {
  fireEvent.click(screen.getByRole('button', { name: 'Specific suppliers' }))
  fireEvent.click(findButton('Add suppliers', true))
  await waitFor(() => {
    expect(screen.getByText('OpenAI Official')).toBeInTheDocument()
  })
  fireEvent.click(screen.getByText('OpenAI Official'))
  fireEvent.click(findButton('Add selected suppliers', true))
  await waitFor(() => {
    expect(screen.queryByText('Add selected suppliers')).not.toBeInTheDocument()
  })
}

afterEach(() => {
  apiClient.get = originalGet
  apiClient.post = originalPost
  localStorage.clear()
  if (renderedDrawer) {
    renderedDrawer.queryClient.clear()
    renderedDrawer = null
  }
})

describe('API keys mutate drawer supplier selection', () => {
  test('defaults to smart routing and submits without preferred suppliers', async () => {
    const createdPayloads: Array<Record<string, unknown>> = []
    installApiFixtures(createdPayloads)
    await renderCreateDrawer()

    changeInput(getControlByLabel('Name'), 'smart')
    fireEvent.click(screen.getByText('Price first'))
    fireEvent.click(findButton('Save changes', true))
    await waitFor(() => expect(createdPayloads).toHaveLength(1))
    expect(createdPayloads[0]).toMatchObject({
      name: 'smart',
      routing_mode: 'smart',
      routing_strategy: 'price',
      preferred_channels: [],
      ignored_channels: [],
    })
  })

  test('manual mode submits preferred_channels', async () => {
    const createdPayloads: Array<Record<string, unknown>> = []
    installApiFixtures(createdPayloads)
    await renderCreateDrawer()

    changeInput(getControlByLabel('Name'), 'manual')
    await selectFirstSupplier()
    fireEvent.click(findButton('Save changes', true))
    await waitFor(() => expect(createdPayloads).toHaveLength(1))
    expect(createdPayloads[0]?.preferred_channels).toEqual([1])
  })

  test('smart routing can ignore suppliers via vendor tabs', async () => {
    const createdPayloads: Array<Record<string, unknown>> = []
    installApiFixtures(createdPayloads)
    await renderCreateDrawer()

    fireEvent.click(findButton('Select suppliers to ignore', true))
    await waitFor(() => {
      expect(screen.getByText('OpenAI Official')).toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: 'OpenAI (2)' })).toBeVisible()
    fireEvent.click(screen.getByText('OpenAI Official'))
    fireEvent.click(findButton('Ignore selected suppliers', true))

    changeInput(getControlByLabel('Name'), 'ignore-suppliers')
    fireEvent.click(findButton('Save changes', true))
    await waitFor(() => expect(createdPayloads).toHaveLength(1))
    expect(createdPayloads[0]).toMatchObject({
      ignored_channels: [1],
    })
  })
})

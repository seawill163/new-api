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

/** 浩丰仅提供简体中文 */
export const INTERFACE_LANGUAGE_OPTIONS = [
  { code: 'zhCN', label: '简体中文' },
] as const

export type InterfaceLanguageCode =
  (typeof INTERFACE_LANGUAGE_OPTIONS)[number]['code']

export function normalizeInterfaceLanguage(_value?: string | null): string {
  return 'zhCN'
}

/** 浏览器检测语言统一落到简体中文 */
export function convertDetectedLanguage(_value: string): string {
  return 'zhCN'
}

/**
 * Convert an interface language code into a BCP-47 locale for Intl APIs.
 */
export function toIntlLocale(value?: string | null): string | undefined {
  if (!value || value === 'zhCN' || value.startsWith('zh')) {
    return 'zh-CN'
  }
  try {
    return Intl.getCanonicalLocales(value)[0]
  } catch {
    return 'zh-CN'
  }
}

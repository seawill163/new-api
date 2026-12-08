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
import { useLocation } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { resolveSidebarView } from '@/components/layout/lib/sidebar-view-registry'
import type { NavGroup, NavItem, ResolvedSidebarView } from '@/components/layout/types'
import {
  CHANNEL_MODEL_TABS,
  CUSTOMER_AUTH_TABS,
  FINANCE_HUB_TABS,
  STAFF_TABS,
  SYSTEM_TABS,
} from '@/features/admin-console/tab-configs'
import type { AdminTabItem } from '@/features/admin-console/admin-section-tabs'
import {
  userHasAdminMenu,
  userHasAnyAdminMenu,
} from '@/lib/admin-menus'
import { ROLE } from '@/lib/roles'
import { useAuthStore } from '@/stores/auth-store'

import { useSidebarConfig } from './use-sidebar-config'
import { useSidebarData } from './use-sidebar-data'

/** Sentinel key used for the root navigation in animation `key=` props */
const ROOT_VIEW_KEY = '__root'

function itemVisibleByMenu(
  item: NavItem,
  menus: string[] | undefined,
  role: number
): boolean {
  const keys =
    'menuKeys' in item && item.menuKeys?.length
      ? item.menuKeys
      : item.menuKey
        ? [item.menuKey]
        : []
  if (keys.length === 0) return true
  return userHasAnyAdminMenu(menus, keys, role)
}

function tabsForAdminEntry(url: string): AdminTabItem[] | null {
  if (
    url.startsWith('/admin/resources/channels') ||
    url.startsWith('/admin/resources/models')
  ) {
    return CHANNEL_MODEL_TABS
  }
  if (
    url.startsWith('/admin/customers') ||
    url.startsWith('/admin/resources/user-groups')
  ) {
    return CUSTOMER_AUTH_TABS
  }
  if (
    url.startsWith('/admin/finance') ||
    url.startsWith('/admin/billing') ||
    url.startsWith('/admin/system/payment')
  ) {
    return FINANCE_HUB_TABS
  }
  if (url.startsWith('/admin/staff')) {
    return STAFF_TABS
  }
  if (
    url.startsWith('/admin/system') ||
    url.startsWith('/admin/resources/task-plugins')
  ) {
    return SYSTEM_TABS
  }
  return null
}

/** 一级入口落到当前角色第一个有权限的 Tab，避免固定 URL 403 */
function withResolvedAdminEntryUrl(
  item: NavItem,
  menus: string[] | undefined,
  role: number
): NavItem {
  if (!('url' in item) || typeof item.url !== 'string') return item
  const tabs = tabsForAdminEntry(item.url)
  if (!tabs) return item
  const first = tabs.find((tab) =>
    userHasAdminMenu(menus, tab.menuKey, role)
  )
  return first ? { ...item, url: first.to } : item
}

/**
 * Resolve the active sidebar view for the current location.
 */
export function useSidebarView(): ResolvedSidebarView {
  const { t } = useTranslation()
  const pathname = useLocation({ select: (l) => l.pathname })
  const user = useAuthStore((s) => s.auth.user)
  const userRole = user?.role
  const menus = user?.menus
  const rootSidebarData = useSidebarData()
  const configFilteredRoot = useSidebarConfig(rootSidebarData.navGroups)

  const rootNavGroups = useMemo<NavGroup[]>(() => {
    const role = userRole ?? ROLE.GUEST
    const isStaff = role >= ROLE.ADMIN
    return configFilteredRoot
      .filter((group) => (group.id === 'admin' ? isStaff : true))
      .map((group) => {
        const items = group.items
          .filter((item) => {
            if (item.requiredRole !== undefined && role < item.requiredRole) {
              return false
            }
            return itemVisibleByMenu(item, menus, role)
          })
          .map((item) => withResolvedAdminEntryUrl(item, menus, role))
        return items.length === group.items.length ? group : { ...group, items }
      })
      .filter((group) => group.items.length > 0)
  }, [configFilteredRoot, userRole, menus])

  const view = resolveSidebarView(pathname)

  if (view) {
    return {
      key: view.id,
      view,
      navGroups: view.getNavGroups(t),
    }
  }

  return {
    key: ROOT_VIEW_KEY,
    view: null,
    navGroups: rootNavGroups,
  }
}

export function canAccessAdminMenu(
  menus: string[] | undefined,
  key: string,
  role?: number
): boolean {
  return userHasAdminMenu(menus, key, role)
}

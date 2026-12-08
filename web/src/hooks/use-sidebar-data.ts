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
import {
  Activity,
  Boxes,
  ClipboardList,
  FileText,
  FlaskConical,
  Key,
  KeyRound,
  LayoutDashboard,
  ListTodo,
  MessageSquare,
  Receipt,
  ServerCog,
  ShieldCheck,
  User,
  Users,
  Wallet,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import type { SidebarData } from '@/components/layout/types'
import { ADMIN_MENU } from '@/lib/admin-menus'
import { ROLE } from '@/lib/roles'

/**
 * Root navigation groups for the application sidebar.
 *
 * These are shown when the URL does not match any nested sidebar view
 * registered in `layout/lib/sidebar-view-registry.ts`.
 */
export function useSidebarData(): SidebarData {
  const { t } = useTranslation()

  return {
    navGroups: [
      {
        id: 'chat',
        title: t('Chat'),
        items: [
          {
            title: t('Playground'),
            url: '/playground',
            icon: FlaskConical,
          },
          {
            title: t('Chat'),
            icon: MessageSquare,
            type: 'chat-presets',
          },
        ],
      },
      {
        id: 'general',
        title: t('General'),
        items: [
          {
            title: t('Overview'),
            url: '/dashboard/overview',
            icon: Activity,
          },
          {
            title: t('Dashboard'),
            url: '/dashboard/models',
            icon: LayoutDashboard,
          },
          {
            title: t('API Keys'),
            url: '/keys',
            icon: Key,
          },
          {
            title: t('Usage Logs'),
            url: '/usage-logs/common',
            icon: FileText,
          },
          {
            title: t('Audit Logs'),
            url: '/usage-logs/audit',
            icon: ClipboardList,
          },
          {
            title: t('Task Logs'),
            url: '/usage-logs/task',
            activeUrls: ['/usage-logs/drawing'],
            configUrls: ['/usage-logs/drawing', '/usage-logs/task'],
            icon: ListTodo,
          },
        ],
      },
      {
        id: 'personal',
        title: t('Personal'),
        items: [
          {
            title: '钱包充值',
            url: '/wallet',
            icon: Wallet,
          },
          {
            title: '账户流水',
            url: '/wallet/ledger',
            activeUrls: ['/wallet/ledger'],
            configUrls: ['/wallet'],
            icon: Activity,
          },
          {
            title: '账单开票',
            url: '/invoices',
            icon: Receipt,
          },
          {
            title: t('Profile'),
            url: '/profile',
            icon: User,
          },
          {
            title: t('Security & Access'),
            url: '/security',
            icon: ShieldCheck,
          },
        ],
      },
      {
        id: 'admin',
        title: '管理后台',
        items: [
          {
            title: '渠道与模型',
            url: '/admin/resources/channels',
            activeUrls: [
              '/admin/resources/channels',
              '/admin/resources/models',
              '/channels',
              '/models',
            ],
            icon: Boxes,
            requiredRole: ROLE.ADMIN,
            menuKeys: [
              ADMIN_MENU.RESOURCES_CHANNELS,
              ADMIN_MENU.RESOURCES_MODELS,
            ],
          },
          {
            title: '客户与授权',
            url: '/admin/customers/users',
            activeUrls: [
              '/admin/customers',
              '/admin/resources/user-groups',
              '/user-groups',
              '/users',
            ],
            icon: Users,
            requiredRole: ROLE.ADMIN,
            menuKeys: [
              ADMIN_MENU.CUSTOMERS_USERS,
              ADMIN_MENU.RESOURCES_USER_GROUPS,
            ],
          },
          {
            title: '财务',
            url: '/admin/finance/topups',
            activeUrls: [
              '/admin/finance',
              '/admin/billing',
              '/admin/system/payment',
            ],
            icon: Wallet,
            requiredRole: ROLE.ADMIN,
            menuKeys: [
              ADMIN_MENU.FINANCE_TOPUPS,
              ADMIN_MENU.FINANCE_REDEMPTIONS,
              ADMIN_MENU.FINANCE_PAYMENT,
              ADMIN_MENU.BILLING_BILLS,
              ADMIN_MENU.BILLING_INVOICES,
            ],
          },
          {
            title: '权限管理',
            url: '/admin/staff/accounts',
            activeUrls: ['/admin/staff'],
            icon: KeyRound,
            requiredRole: ROLE.ADMIN,
            menuKeys: [ADMIN_MENU.STAFF_ACCOUNTS, ADMIN_MENU.STAFF_ROLES],
          },
          {
            title: '系统',
            url: '/admin/system/settings',
            activeUrls: [
              '/admin/system/settings',
              '/admin/system/email',
              '/admin/system/legal',
              '/admin/resources/task-plugins',
              '/system-settings',
              '/task-plugins',
            ],
            icon: ServerCog,
            requiredRole: ROLE.ADMIN,
            menuKeys: [
              ADMIN_MENU.SYSTEM_SETTINGS,
              ADMIN_MENU.SYSTEM_EMAIL,
              ADMIN_MENU.SYSTEM_LEGAL,
              ADMIN_MENU.RESOURCES_TASK_PLUGINS,
            ],
          },
        ],
      },
    ],
  }
}

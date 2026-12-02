import signupStyles from './subcomponentes/SignupExample/styles.module.css?raw'
import signupData from './subcomponentes/SignupExample/defaultData.ts?raw'
import signupSource from './subcomponentes/SignupExample/index.tsx?raw'
import SignupExample from './subcomponentes/SignupExample/index.tsx'
import dashboardStyles from './subcomponentes/DashboardExample/styles.module.css?raw'
import settingsStyles from './subcomponentes/SettingsExample/styles.module.css?raw'
import dashboardData from './subcomponentes/DashboardExample/defaultData.ts?raw'
import settingsData from './subcomponentes/SettingsExample/defaultData.ts?raw'
import ordersStyles from './subcomponentes/OrdersExample/styles.module.css?raw'
import loginStyles from './subcomponentes/LoginExample/styles.module.css?raw'
import ordersData from './subcomponentes/OrdersExample/defaultData.ts?raw'
import dashboardSource from './subcomponentes/DashboardExample/index.tsx?raw'
import settingsSource from './subcomponentes/SettingsExample/index.tsx?raw'
import DashboardExample from './subcomponentes/DashboardExample/index.tsx'
import SettingsExample from './subcomponentes/SettingsExample/index.tsx'
import ordersSource from './subcomponentes/OrdersExample/index.tsx?raw'
import loginSource from './subcomponentes/LoginExample/index.tsx?raw'
import OrdersExample from './subcomponentes/OrdersExample/index.tsx'
import LoginExample from './subcomponentes/LoginExample/index.tsx'
import activityStyles from './subcomponentes/ActivityExample/styles.module.css?raw'
import activityData from './subcomponentes/ActivityExample/defaultData.ts?raw'
import activitySource from './subcomponentes/ActivityExample/index.tsx?raw'
import ActivityExample from './subcomponentes/ActivityExample/index.tsx'

import type { ExampleDefinition } from './types.ts'

export const exampleParameter = 'exemplo'

export const examples: ExampleDefinition[] = [
  {
    id: 'login',
    components: ['Card', 'Input', 'Checkbox', 'Link', 'Button', 'Divider', 'useToast'],
    Screen: LoginExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: loginSource },
      { name: 'styles.module.css', language: 'css', code: loginStyles }
    ]
  },
  {
    id: 'painel',
    components: ['SegmentedControl', 'Card', 'Badge', 'Progress', 'Avatar', 'Table'],
    Screen: DashboardExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: dashboardSource },
      { name: 'defaultData.ts', language: 'tsx', code: dashboardData },
      { name: 'styles.module.css', language: 'css', code: dashboardStyles }
    ]
  },
  {
    id: 'tabela',
    components: ['Input', 'Select', 'DateRangePicker', 'Table', 'useTableColumnResize', 'Timeline', 'Badge', 'Menu', 'Pagination', 'EmptyState', 'Button', 'useToast'],
    Screen: OrdersExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: ordersSource },
      { name: 'defaultData.ts', language: 'tsx', code: ordersData },
      { name: 'styles.module.css', language: 'css', code: ordersStyles }
    ]
  },
  {
    id: 'registro',
    components: ['Table', 'useTableVirtualRows', 'Input', 'Select', 'Badge', 'EmptyState', 'Button', 'Card'],
    Screen: ActivityExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: activitySource },
      { name: 'defaultData.ts', language: 'tsx', code: activityData },
      { name: 'styles.module.css', language: 'css', code: activityStyles }
    ]
  },
  {
    id: 'configuracoes',
    components: ['Tabs', 'Input', 'Select', 'Textarea', 'Switch', 'RadioGroup', 'CheckboxGroup', 'Tree', 'Alert', 'ConfirmModal', 'Avatar'],
    Screen: SettingsExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: settingsSource },
      { name: 'defaultData.ts', language: 'tsx', code: settingsData },
      { name: 'styles.module.css', language: 'css', code: settingsStyles }
    ]
  },
  {
    id: 'cadastro',
    components: ['Stepper', 'FileUpload', 'Input', 'Select', 'Alert', 'Button', 'Card', 'useToast'],
    Screen: SignupExample,
    files: [
      { name: 'index.tsx', language: 'tsx', code: signupSource },
      { name: 'defaultData.ts', language: 'tsx', code: signupData },
      { name: 'styles.module.css', language: 'css', code: signupStyles }
    ]
  }
]

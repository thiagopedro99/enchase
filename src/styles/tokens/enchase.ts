import type { HookValues } from './types.ts'

const fontSizeSm = 'var(--enchase-font-size-sm)'

const colorTextPrimary = 'var(--enchase-color-text-primary)'

const colorSurface = 'var(--enchase-color-surface)'

const colorBorder = 'var(--enchase-color-border)'

const fontWeightRegular = 'var(--enchase-font-weight-regular)'

const borderWidth = 'var(--enchase-border-width)'

const colorBackground = 'var(--enchase-color-background)'

const radiusMd = 'var(--enchase-radius-md)'

const fontWeightMedium = 'var(--enchase-font-weight-medium)'

const colorPrimary = 'var(--enchase-color-primary)'

const colorBorderStrong = 'var(--enchase-color-border-strong)'

const facet = 'inset 0 1px 0 0 rgb(255 255 255 / 0.24), inset 0 -1px 0 0 rgb(0 0 0 / 0.12), 0 1px 2px 0 rgb(16 18 27 / 0.24)'

const facetHover = 'inset 0 1px 0 0 rgb(255 255 255 / 0.3), inset 0 -1px 0 0 rgb(0 0 0 / 0.12), 0 2px 6px -1px rgb(16 18 27 / 0.28)'

const edge = '0 1px 2px 0 rgb(16 18 27 / 0.06)'

const fieldComponents = ['input', 'number-input', 'select', 'textarea', 'combobox', 'date-picker']

const fields: HookValues = {
  '--enchase-input-height': 'var(--enchase-control-height-md)',
  '--enchase-input-font-size': fontSizeSm,
  '--enchase-input-padding-inline': '0.75rem',
  '--enchase-input-outline-padding-inline': 'calc(var(--enchase-input-padding-inline) - var(--enchase-space-sm))',
  '--enchase-input-gap': '0.5rem',
  '--enchase-input-outline-shadow': edge,
  '--enchase-input-opacity-disabled': '0.5',
  '--enchase-input-error-font-weight': fontWeightRegular,
  '--enchase-textarea-min-height': '4rem',
  '--enchase-select-picker-border-width': borderWidth,
  '--enchase-select-picker-radius': radiusMd,
  '--enchase-select-picker-padding': '0.25rem',
  '--enchase-select-option-padding-block': '0.375rem',
  '--enchase-select-option-padding-inline': '0.5rem',
  '--enchase-select-option-radius': 'var(--enchase-radius-sm)',
  '--enchase-select-option-font-weight-selected': fontWeightRegular,
  '--enchase-combobox-option-padding-block': '0.375rem',
  '--enchase-combobox-option-padding-inline': '0.5rem',
  '--enchase-combobox-option-radius': 'var(--enchase-radius-sm)',
  '--enchase-combobox-option-font-size': fontSizeSm,
  '--enchase-combobox-option-font-weight-selected': fontWeightRegular,
  '--enchase-combobox-message-padding-block': '0.375rem',
  '--enchase-combobox-message-padding-inline': '0.5rem',
  '--enchase-combobox-message-font-size': fontSizeSm,
  '--enchase-date-picker-calendar-title-font-size': fontSizeSm,
  '--enchase-date-picker-calendar-weekday-font-size': 'var(--enchase-font-size-xs)',
  '--enchase-date-picker-calendar-day-font-size': fontSizeSm,
  ...Object.fromEntries(fieldComponents.flatMap((name) => [[`--enchase-${name}-helper-font-size`, fontSizeSm], [`--enchase-${name}-error-font-size`, fontSizeSm]]))
}

const controls: HookValues = {
  '--enchase-button-font-size-sm': fontSizeSm,
  '--enchase-button-font-size-md': fontSizeSm,
  '--enchase-button-font-size-lg': fontSizeSm,
  '--enchase-button-font-weight': 'var(--enchase-font-weight-semibold)',
  '--enchase-button-letter-spacing': '0',
  '--enchase-button-padding-inline-sm': '0.75rem',
  '--enchase-button-padding-inline-md': '1rem',
  '--enchase-button-padding-inline-lg': '1.5rem',
  '--enchase-button-scale': '1',
  '--enchase-button-shadow-primary': facet,
  '--enchase-button-shadow-primary-hover': facetHover,
  '--enchase-button-shadow-danger': facet,
  '--enchase-button-shadow-danger-hover': facetHover,
  '--enchase-button-shadow-secondary': edge,
  '--enchase-button-shadow-secondary-hover': edge,
  '--enchase-button-shadow-outline': edge,
  '--enchase-button-opacity-disabled': '0.5',

  '--enchase-checkbox-box-size': '1rem',
  '--enchase-checkbox-box-radius': 'var(--enchase-radius-xs)',
  '--enchase-checkbox-gap': '0.5rem',
  '--enchase-checkbox-label-font-size': fontSizeSm,
  '--enchase-checkbox-opacity-disabled': '0.5',
  '--enchase-checkbox-helper-font-size': fontSizeSm,
  '--enchase-checkbox-error-font-size': fontSizeSm,
  '--enchase-checkbox-error-font-weight': fontWeightRegular,
  '--enchase-checkbox-group-legend-font-size': fontSizeSm,
  '--enchase-checkbox-group-helper-font-size': fontSizeSm,
  '--enchase-checkbox-group-error-font-size': fontSizeSm,
  '--enchase-checkbox-group-legend-font-weight': fontWeightMedium,
  '--enchase-checkbox-group-error-font-weight': fontWeightRegular,

  '--enchase-radio-group-control-size': '1rem',
  '--enchase-radio-group-option-gap': '0.5rem',
  '--enchase-radio-group-label-font-size': fontSizeSm,
  '--enchase-radio-group-legend-font-size': fontSizeSm,
  '--enchase-radio-group-helper-font-size': fontSizeSm,
  '--enchase-radio-group-error-font-size': fontSizeSm,
  '--enchase-radio-group-opacity-disabled': '0.5',
  '--enchase-radio-group-legend-font-weight': fontWeightMedium,
  '--enchase-radio-group-error-font-weight': fontWeightRegular,

  '--enchase-segmented-control-item-padding-inline-sm': '0.5rem',
  '--enchase-segmented-control-item-padding-inline-md': '0.75rem',
  '--enchase-segmented-control-item-padding-inline-lg': '1rem',
  '--enchase-segmented-control-label-font-size': fontSizeSm,
  '--enchase-segmented-control-label-font-weight': fontWeightMedium,

  '--enchase-slider-track-height': '0.375rem',
  '--enchase-slider-thumb-size': '1rem',
  '--enchase-slider-thumb-border-width': borderWidth,
  '--enchase-slider-label-font-size': fontSizeSm,
  '--enchase-slider-value-font-size': fontSizeSm,
  '--enchase-slider-opacity-disabled': '0.5',

  '--enchase-switch-track-width': '2rem',
  '--enchase-switch-track-height': '1.15rem',
  '--enchase-switch-thumb-size': '1rem',
  '--enchase-switch-thumb-inset': '0px',
  '--enchase-switch-thumb-scale-off': '1',
  '--enchase-switch-gap': '0.5rem',
  '--enchase-switch-label-font-size': fontSizeSm,
  '--enchase-switch-opacity-disabled': '0.5',
  '--enchase-switch-helper-font-size': fontSizeSm,
  '--enchase-switch-error-font-size': fontSizeSm,
  '--enchase-switch-error-font-weight': fontWeightRegular,
  '--enchase-switch-track-border-color': 'transparent',
  '--enchase-switch-track-border-color-checked': 'transparent',
  '--enchase-switch-track-border-color-disabled': 'transparent',
  '--enchase-switch-track-border-color-checked-disabled': 'transparent'
}

const containers: HookValues = {
  '--enchase-badge-radius': radiusMd,
  '--enchase-badge-padding-inline-md': '0.5rem',
  '--enchase-badge-min-height-md': '1.25rem',
  '--enchase-badge-font-size-md': 'var(--enchase-font-size-xs)',

  '--enchase-alert-radius': 'var(--enchase-radius-lg)',
  '--enchase-alert-padding-block': '0.75rem',
  '--enchase-alert-border-width': borderWidth,

  '--enchase-tabs-tab-min-height': 'var(--enchase-control-height-md)',
  '--enchase-tabs-tab-font-size': fontSizeSm,
  '--enchase-tabs-indicator-width': '2px',

  '--enchase-accordion-radius': '0px',
  '--enchase-accordion-border-color': 'transparent',
  '--enchase-accordion-trigger-min-height': '0px',
  '--enchase-accordion-trigger-padding-block': '1rem',
  '--enchase-accordion-trigger-padding-inline': '0px',
  '--enchase-accordion-trigger-font-size': fontSizeSm,
  '--enchase-accordion-panel-padding-inline': '0px',
  '--enchase-accordion-panel-font-size': fontSizeSm,

  '--enchase-table-radius': '0px',
  '--enchase-table-border-color': 'transparent',
  '--enchase-table-header-background': 'transparent',
  '--enchase-table-cell-padding-block': '0.5rem',
  '--enchase-table-cell-padding-inline': '0.5rem',
  '--enchase-table-element-font-size-md': fontSizeSm,
  '--enchase-table-header-font-weight': fontWeightMedium,

  '--enchase-modal-panel-radius': 'var(--enchase-radius-lg)',
  '--enchase-modal-panel-border-width': borderWidth,
  '--enchase-modal-panel-max-width-md': '32rem',
  '--enchase-modal-body-font-size': fontSizeSm,
  '--enchase-modal-title-font-size': 'var(--enchase-font-size-lg)',
  '--enchase-modal-title-font-weight': 'var(--enchase-font-weight-semibold)',

  '--enchase-drawer-panel-radius': '0px',
  '--enchase-drawer-panel-border-width': borderWidth,
  '--enchase-drawer-panel-width-md': '24rem',
  '--enchase-drawer-body-font-size': fontSizeSm,
  '--enchase-drawer-title-font-size': 'var(--enchase-font-size-lg)',
  '--enchase-drawer-title-font-weight': 'var(--enchase-font-weight-semibold)',

  '--enchase-popover-content-radius': radiusMd,
  '--enchase-popover-content-border-width': borderWidth,

  '--enchase-menu-min-width': '8rem',
  '--enchase-menu-item-padding-block': '0.375rem',
  '--enchase-menu-item-padding-inline': '0.5rem',
  '--enchase-menu-item-radius': 'var(--enchase-radius-sm)',
  '--enchase-menu-item-font-size': fontSizeSm,
  '--enchase-menu-item-font-weight': fontWeightRegular,
  '--enchase-menu-item-icon-width': '1rem',
  '--enchase-menu-item-icon-height': '1rem',
  '--enchase-menu-separator-margin-inline': '-0.25rem',

  '--enchase-tooltip-bubble-radius': radiusMd,
  '--enchase-tooltip-bubble-padding': '0.375rem 0.75rem',

  '--enchase-toast-radius': radiusMd,
  '--enchase-toast-border-width': borderWidth
}

const navigation: HookValues = {
  '--enchase-pagination-control-font-size': fontSizeSm,
  '--enchase-pagination-ellipsis-font-size': fontSizeSm,

  '--enchase-breadcrumbs-link-font-weight': fontWeightRegular,
  '--enchase-breadcrumbs-current-font-weight': fontWeightRegular,
  '--enchase-breadcrumbs-link-padding-inline': '0px',
  '--enchase-breadcrumbs-text-padding-inline': '0px',
  '--enchase-breadcrumbs-current-padding-inline': '0px',
  '--enchase-breadcrumbs-item-gap': '0.375rem',
  '--enchase-breadcrumbs-list-gap': '0.375rem',

  '--enchase-navbar-bar-height': '3.5rem',
  '--enchase-navbar-border-width': borderWidth,
  '--enchase-navbar-border-color-translucent': 'transparent',
  '--enchase-navbar-background-alpha': '0.95',
  '--enchase-navbar-logo-font-size': 'var(--enchase-font-size-lg)',
  '--enchase-navbar-menu-link-font-weight': fontWeightMedium,
  '--enchase-navbar-menu-link-radius': radiusMd,

  '--enchase-layout-header-height': '3.5rem',
  '--enchase-app-bar-background-alpha': '0.95',

  '--enchase-sidebar-border-width': borderWidth,
  '--enchase-sidebar-header-min-height': '3.5rem',
  '--enchase-sidebar-item-control-height': '2rem',
  '--enchase-sidebar-item-control-font-weight': fontWeightMedium,
  '--enchase-sidebar-item-control-radius': radiusMd,
  '--enchase-sidebar-indicator-radius': radiusMd
}

const colorHooks: HookValues = {
  '--enchase-button-border-color-outline': colorBorder,
  '--enchase-button-color-outline': colorTextPrimary,
  '--enchase-button-color-outline-hover': colorTextPrimary,
  '--enchase-button-color-ghost': colorTextPrimary,
  '--enchase-button-background-primary-disabled': colorPrimary,
  '--enchase-button-color-primary-disabled': 'var(--enchase-color-on-primary)',
  '--enchase-button-background-secondary-disabled': 'var(--enchase-color-primary-container)',
  '--enchase-button-color-secondary-disabled': 'var(--enchase-color-on-primary-container)',
  '--enchase-button-color-outline-disabled': colorTextPrimary,
  '--enchase-button-border-color-outline-disabled': colorBorder,
  '--enchase-button-color-ghost-disabled': colorTextPrimary,

  '--enchase-input-outline-border-color-hover': colorBorderStrong,
  '--enchase-input-outline-shadow-focus': `${edge}, 0 0 0 3px color-mix(in srgb, var(--enchase-color-primary) 25%, transparent)`,
  '--enchase-input-field-color-disabled': colorTextPrimary,
  '--enchase-input-outline-border-color-disabled': colorBorderStrong,
  '--enchase-input-label-color-disabled': colorTextPrimary,
  '--enchase-input-label-color-stacked-disabled': colorTextPrimary,
  '--enchase-select-picker-background': colorSurface,
  '--enchase-select-picker-border-color': colorBorder,
  '--enchase-select-option-background-selected': 'transparent',
  '--enchase-select-option-color-selected': colorTextPrimary,

  '--enchase-checkbox-box-border-color-disabled': colorBorderStrong,
  '--enchase-checkbox-box-border-color-checked-disabled': colorPrimary,
  '--enchase-checkbox-box-background-checked-disabled': colorPrimary,
  '--enchase-checkbox-label-color-disabled': colorTextPrimary,
  '--enchase-radio-group-control-border-color-disabled': colorBorderStrong,
  '--enchase-radio-group-dot-border-color-disabled': colorPrimary,
  '--enchase-radio-group-label-color-disabled': colorTextPrimary,
  '--enchase-radio-group-legend-color': colorTextPrimary,
  '--enchase-segmented-control-item-border-color': colorBorder,
  '--enchase-segmented-control-item-background-selected': 'var(--enchase-color-surface-container)',
  '--enchase-segmented-control-item-color-selected': colorTextPrimary,
  '--enchase-segmented-control-label-color': colorTextPrimary,
  '--enchase-checkbox-group-legend-color': colorTextPrimary,
  '--enchase-slider-track-background': 'var(--enchase-color-surface-container)',
  '--enchase-slider-thumb-background': colorBackground,
  '--enchase-slider-label-color': colorTextPrimary,
  '--enchase-switch-track-background': colorBorderStrong,
  '--enchase-switch-thumb-background': colorBackground,
  '--enchase-switch-thumb-background-checked': colorBackground,
  '--enchase-switch-thumb-background-disabled': colorBackground,
  '--enchase-switch-thumb-background-disabled-checked': colorBackground,
  '--enchase-switch-track-background-checked-disabled': colorPrimary,
  '--enchase-switch-label-color-disabled': colorTextPrimary,

  '--enchase-badge-background-neutral': 'var(--enchase-color-surface-container)',
  '--enchase-badge-background-primary': colorPrimary,
  '--enchase-badge-color-primary': 'var(--enchase-color-on-primary)',
  '--enchase-badge-background-error': 'var(--enchase-color-error)',
  '--enchase-badge-color-error': 'var(--enchase-color-on-error)',

  '--enchase-card-background-default': colorSurface,
  '--enchase-card-background-elevated': colorSurface,
  '--enchase-card-border-width-default': borderWidth,
  '--enchase-card-border-color-default': colorBorder,
  '--enchase-card-shadow-default': 'var(--enchase-shadow-sm)',
  '--enchase-card-shadow-elevated': 'var(--enchase-shadow-md)',
  '--enchase-card-shadow-elevated-hover': 'var(--enchase-shadow-lg)',
  '--enchase-card-opacity-disabled': '0.5',

  '--enchase-alert-background-info': colorSurface,
  '--enchase-alert-background-success': colorSurface,
  '--enchase-alert-background-warning': colorSurface,
  '--enchase-alert-background-error': colorSurface,
  '--enchase-alert-color-info': colorTextPrimary,
  '--enchase-alert-color-success': colorTextPrimary,
  '--enchase-alert-color-warning': colorTextPrimary,
  '--enchase-alert-color-error': colorTextPrimary,
  '--enchase-alert-border-color': colorBorder,
  '--enchase-alert-icon-color-info': 'var(--enchase-color-info)',
  '--enchase-alert-icon-color-success': 'var(--enchase-color-success)',
  '--enchase-alert-icon-color-warning': 'var(--enchase-color-warning)',
  '--enchase-alert-icon-color-error': 'var(--enchase-color-error)',
  '--enchase-alert-title-color-info': 'var(--enchase-color-info)',
  '--enchase-alert-title-color-success': 'var(--enchase-color-success)',
  '--enchase-alert-title-color-warning': 'var(--enchase-color-warning)',
  '--enchase-alert-title-color-error': 'var(--enchase-color-error)',

  '--enchase-tabs-tab-color-selected': colorTextPrimary,
  '--enchase-tabs-indicator-color': colorTextPrimary,

  '--enchase-table-header-color': colorTextPrimary,
  '--enchase-table-header-background-sticky': colorSurface,

  '--enchase-modal-panel-background': colorBackground,
  '--enchase-modal-panel-border-color': colorBorder,

  '--enchase-drawer-panel-background': colorBackground,
  '--enchase-drawer-panel-border-color': colorBorder,

  '--enchase-popover-content-background': colorSurface,
  '--enchase-popover-content-border-color': colorBorder,

  '--enchase-toast-background-success': colorSurface,
  '--enchase-toast-background-error': colorSurface,
  '--enchase-toast-background-warning': colorSurface,
  '--enchase-toast-background-info': colorSurface,
  '--enchase-toast-color-success': colorTextPrimary,
  '--enchase-toast-color-error': colorTextPrimary,
  '--enchase-toast-color-warning': colorTextPrimary,
  '--enchase-toast-color-info': colorTextPrimary,
  '--enchase-toast-border-color': colorBorder,
  '--enchase-toast-shadow': 'var(--enchase-shadow-lg)',

  '--enchase-pagination-control-background-current': 'transparent',
  '--enchase-pagination-control-color-current': colorTextPrimary,
  '--enchase-pagination-control-border-color-current': colorBorder,

  '--enchase-navbar-background-solid': colorBackground,
  '--enchase-navbar-border-color': colorBorder,
  '--enchase-app-bar-background-solid': colorBackground,
  '--enchase-sidebar-border-color': colorBorder,

  '--enchase-skeleton-background': 'var(--enchase-color-surface-container)'
}

const ownCompactHooks: HookValues = {
  '--enchase-input-height': 'var(--enchase-control-height-md)',
  '--enchase-textarea-min-height': '4rem',
  '--enchase-tabs-tab-min-height': 'var(--enchase-control-height-md)',
  '--enchase-accordion-trigger-min-height': '0px',
  '--enchase-select-option-padding-block': '0.375rem',
  '--enchase-badge-padding-inline-md': '0.5rem',
  '--enchase-sidebar-item-control-height': '2rem',
  '--enchase-sidebar-header-min-height': '3.5rem',
  '--enchase-navbar-bar-height': '3.5rem',
  '--enchase-layout-header-height': '3.5rem'
}

export const enchaseStyle = {
  base: {
    control: { height: { sm: '2rem', md: '2.25rem', lg: '2.5rem' } },
    focus: { offsetSelector: '2px' },
    border: { widthStrong: '1px' },
    halo: { size: '0px', sizeSwitch: '0px' },
    hit: { size: '2rem' }
  },
  radius: { xs: '0.25rem', sm: '0.375rem', md: '0.5rem', lg: '0.75rem', xl: '1rem', '2xl': '1.25rem', control: '0.625rem', button: '0.625rem' },
  hooks: { ...fields, ...controls, ...containers, ...navigation },
  colorHooks,
  brand: ['primary', 'onPrimary', 'primaryHover', 'inversePrimary'] as const,
  light: {
    colors: {
      primaryContainer: '#EEF0FF',
      onPrimaryContainer: '#312E81',

      secondary: '#4B5162',
      onSecondary: '#FFFFFF',
      secondaryContainer: '#F0F1F4',
      onSecondaryContainer: '#14161C',

      background: '#FBFBFC',
      surface: '#FFFFFF',
      surfaceContainerLow: '#F6F7F9',
      surfaceContainer: '#F0F1F4',
      surfaceContainerHigh: '#E5E7EC',

      text: {
        primary: '#10121B',
        secondary: '#5A6072',
        disabled: 'rgba(16, 18, 27, 0.5)',
        placeholder: '#5C6274',
        inverse: '#F6F7F9'
      },

      border: '#E2E4EA',
      borderStrong: '#7B8194',
      borderLight: '#EDEEF2',

      inverseSurface: '#14161C',
      inverseOnSurface: '#F6F7F9',
      inversePrimary: '#A5B4FC',

      overlay: 'rgba(16, 18, 27, 0.5)',
      codeBackground: '#14161C'
    },
    shadows: {
      sm: '0 1px 2px 0 rgb(16 18 27 / 0.06), 0 1px 1px 0 rgb(16 18 27 / 0.04)',
      md: '0 4px 10px -2px rgb(16 18 27 / 0.08), 0 2px 4px -2px rgb(16 18 27 / 0.06)',
      lg: '0 12px 24px -6px rgb(16 18 27 / 0.12), 0 4px 8px -4px rgb(16 18 27 / 0.06)',
      xl: '0 24px 48px -12px rgb(16 18 27 / 0.18), 0 8px 16px -8px rgb(16 18 27 / 0.08)'
    }
  },
  dark: {
    colors: {
      primary: '#A5ABFF',
      onPrimary: '#14143D',
      primaryHover: '#BCC0FF',
      primaryContainer: '#23254A',
      onPrimaryContainer: '#E0E2FF',

      secondary: '#B4B9C8',
      onSecondary: '#14161C',
      secondaryContainer: '#22252D',
      onSecondaryContainer: '#F2F3F6',

      background: '#0C0D11',
      surface: '#121419',
      surfaceContainerLow: '#16181E',
      surfaceContainer: '#1C1F26',
      surfaceContainerHigh: '#272A33',

      text: {
        primary: '#F2F3F6',
        secondary: '#A3A9B8',
        disabled: 'rgba(242, 243, 246, 0.5)',
        placeholder: '#9399AA',
        inverse: '#14161C'
      },

      border: '#2A2D37',
      borderStrong: '#80879A',
      borderLight: '#1E2128',

      inverseSurface: '#F2F3F6',
      inverseOnSurface: '#14161C',
      inversePrimary: '#4F46E5',

      overlay: 'rgba(0, 0, 0, 0.6)',
      codeBackground: '#07080A'
    },
    shadows: {
      sm: '0 1px 2px 0 rgb(0 0 0 / 0.4)',
      md: '0 4px 10px -2px rgb(0 0 0 / 0.5), 0 2px 4px -2px rgb(0 0 0 / 0.4)',
      lg: '0 12px 24px -6px rgb(0 0 0 / 0.55), 0 4px 8px -4px rgb(0 0 0 / 0.4)',
      xl: '0 24px 48px -12px rgb(0 0 0 / 0.65), 0 8px 16px -8px rgb(0 0 0 / 0.45)'
    }
  },
  defaults: { labelPlacement: 'stacked' as const },
  density: { compact: { hooks: ownCompactHooks } },
  hooksSpecificity: 'zero' as const
}

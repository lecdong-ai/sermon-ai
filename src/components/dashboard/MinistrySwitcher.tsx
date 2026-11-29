'use client'

import ServiceSwitcher, {
  SERVICE_SWITCHER_ITEMS,
  type ServiceId,
  type ServiceSwitcherProps,
} from '@/components/ServiceSwitcher'

export type { ServiceId }
export type MinistrySwitcherProps = ServiceSwitcherProps

export type MinistryToolItem = (typeof SERVICE_SWITCHER_ITEMS)[number] & {
  shortLabel: string
}

export const MINISTRY_TOOLS: MinistryToolItem[] = SERVICE_SWITCHER_ITEMS.map((item) => ({
  ...item,
  shortLabel: item.id === 'workspace' ? '워크스페이스' : item.label,
}))

export function MinistrySwitcher({
  variant = 'dark',
  ...props
}: MinistrySwitcherProps) {
  return <ServiceSwitcher variant={variant} {...props} />
}

export default MinistrySwitcher

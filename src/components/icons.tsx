// Small hand-drawn line icons in the brand's style: square caps, 2.25px ink strokes.
// They replace emoji, which look different on every phone and feel off-brand.
// All are decorative (aria-hidden): the text next to them says what they mean.

import type { ReactNode } from 'react'

type IconProps = { size?: number }

function Icon({ size = 22, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      {children}
    </svg>
  )
}

export function BagIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 8h16l-1 13H5L4 8Z" />
      <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" />
    </Icon>
  )
}

// UPI: a lightning bolt (instant transfer).
export function BoltIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M13 2 5 13h6l-1 9 8-11h-6l1-9Z" />
    </Icon>
  )
}

export function CardIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2.5" y="5" width="19" height="14" />
      <path d="M2.5 9.5h19M6 15h4" />
    </Icon>
  )
}

export function BankIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 9.5 12 4l9 5.5H3Z" />
      <path d="M5.5 10v8M10 10v8M14 10v8M18.5 10v8M3 20.5h18" />
    </Icon>
  )
}

export function CashIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2.5" y="6" width="19" height="12" />
      <circle cx="12" cy="12" r="2.75" />
      <path d="M6 9.5v5M18 9.5v5" />
    </Icon>
  )
}

// Coupon: a ticket with a notch and perforation, matching the coupon cards.
export function TicketIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V6Z" />
      <path d="M14 6v2.5M14 11v2M14 15.5V18" />
    </Icon>
  )
}

// Fallback for a product photo that fails to load: a simple sneaker side view.
export function ShoeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 17.5V9l4 1.5 2-3.5 3 3.5c2.5 1.5 6 1.5 8.5 3.5 1 .8 1.5 2 1.5 3.5H2.5Z" />
      <path d="M2.5 17.5h19M9 10.5l1.5-1.5M11 12l1.5-1.5" />
    </Icon>
  )
}

// Shown next to the reason a coupon is locked.
export function LockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="4.5" y="10.5" width="15" height="10" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </Icon>
  )
}

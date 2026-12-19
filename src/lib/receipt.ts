import { formatPhone } from '../data/addresses'
import { formatDateTime, formatINR, formatWeekdayDate } from './format'
import type { Order } from './order'

/** A plain-text receipt for the "Download receipt" button. Uses the snapshot's numbers only. */
export function buildReceiptText(order: Order): string {
  const { totals, address } = order
  const row = (label: string, value: string) => `${label.padEnd(24, '.')} ${value.padStart(12)}`
  const isCod = order.method === 'cod'

  return [
    'KICKBACK: RETRO SNEAKERS',
    '(mock store, not a real purchase)',
    '='.repeat(37),
    `Order ID:   ${order.id}`,
    `Placed on:  ${formatDateTime(new Date(order.placedAt))}`,
    `Payment:    ${order.paymentLabel}`,
    `Arriving:   ${formatWeekdayDate(new Date(order.estimatedDelivery))}`,
    '',
    'ITEMS',
    ...order.lines.map(
      (l) =>
        `${l.qty} x ${l.brand} ${l.name} (${l.size}, ${l.colour})\n   ${formatINR(l.lineTotal)}`,
    ),
    '',
    row('Total MRP', formatINR(totals.totalMRP)),
    row('Discount on MRP', `-${formatINR(totals.discount)}`),
    row(
      order.couponCode ? `Coupon (${order.couponCode})` : 'Coupon',
      totals.couponDiscount ? `-${formatINR(totals.couponDiscount)}` : '-',
    ),
    row('Delivery', totals.delivery ? formatINR(totals.delivery) : 'FREE'),
    '-'.repeat(37),
    row(isCod ? 'To pay on delivery' : 'Amount paid', formatINR(totals.payable)),
    '',
    'DELIVER TO',
    address.name,
    address.line,
    `${address.city}, ${address.state} ${address.pincode}`,
    `Phone: ${formatPhone(address.phone)}`,
    '',
  ].join('\n')
}

/** Saves text as a file by pointing a temporary link at an in-memory Blob. */
export function downloadTextFile(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url) // free the memory once the download has started
}

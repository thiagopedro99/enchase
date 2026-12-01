export const defaultSize = 'md'

export const defaultStriped = false

export const defaultBordered = false

export const defaultStickyHeader = false

export const defaultRowOffset = 0

export type Order = {
  id: string
  customer: string
  status: 'paid' | 'pending' | 'late'
  date: string
  total: number
}

export const statusLabels = { paid: 'Paid', pending: 'Pending', late: 'Late' } as const

export const statusVariants = { paid: 'success', pending: 'warning', late: 'error' } as const

export const pageSize = 5

export const serverTotal = 100

export const serverPageSize = 10

const serverNames = ['Alice Johnson', 'Ben Carter', 'Chloe Martin', 'Daniel Foster', 'Emma Brooks', 'Felix Hayes', 'Grace Bennett', 'Henry Walsh', 'Isla Morgan', 'Jack Turner']

const serverStatuses = ['paid', 'pending', 'late'] as const

export const serverOrderAt = (index: number): Order => ({
  id: `#${2000 + index}`,
  customer: serverNames[index % serverNames.length],
  status: serverStatuses[index % serverStatuses.length],
  date: `2026-09-${String(1 + (index % 28)).padStart(2, '0')}`,
  total: 40 + ((index * 137) % 1900)
})

export const serverKeys = Array.from({ length: serverTotal }, (_, index) => serverOrderAt(index).id)

export const compareOrders = (a: Order, b: Order, key: string) => (key === 'total' ? a.total - b.total : String(a[key as keyof Order]).localeCompare(String(b[key as keyof Order])))

export const orders: Order[] = [
  { id: '#1042', customer: 'Alice Johnson', status: 'paid', date: '2026-10-12', total: 1289.9 },
  { id: '#1041', customer: 'Ben Carter', status: 'pending', date: '2026-10-11', total: 349 },
  { id: '#1040', customer: 'Chloe Martin', status: 'paid', date: '2026-10-11', total: 87.5 },
  { id: '#1039', customer: 'Daniel Foster', status: 'late', date: '2026-10-09', total: 2150 },
  { id: '#1038', customer: 'Emma Brooks', status: 'paid', date: '2026-10-08', total: 560.4 },
  { id: '#1037', customer: 'Felix Hayes', status: 'pending', date: '2026-10-08', total: 99.9 },
  { id: '#1036', customer: 'Grace Bennett', status: 'paid', date: '2026-10-07', total: 1740 },
  { id: '#1035', customer: 'Henry Walsh', status: 'late', date: '2026-10-05', total: 312.75 },
  { id: '#1034', customer: 'Isla Morgan', status: 'paid', date: '2026-10-05', total: 45 },
  { id: '#1033', customer: 'Jack Turner', status: 'pending', date: '2026-10-04', total: 820 },
  { id: '#1032', customer: 'Kate Sullivan', status: 'paid', date: '2026-10-03', total: 1999.99 },
  { id: '#1031', customer: 'Liam Parker', status: 'paid', date: '2026-10-02', total: 275.3 }
]

export type Shipment = Order & {
  city: string
  carrier: string
  items: number
}

const cities = ['Austin', 'Denver', 'Seattle', 'Boston', 'Chicago', 'Portland']

const carriers = ['Northline Freight', 'Harbor Express', 'Summit Courier']

export const shipments: Shipment[] = orders.map((order, index) => ({ ...order, city: cities[index % cities.length], carrier: carriers[index % carriers.length], items: 1 + ((index * 3) % 7) }))

export const wideTableWidth = '56rem'

export const hasShipmentDetails = (shipment: Shipment) => shipment.status !== 'pending'

export const virtualTotal = 10000

export const virtualOrders: Order[] = Array.from({ length: virtualTotal }, (_, index) => serverOrderAt(index))

export const virtualHeight = '30rem'

export const isTallOrder = (order: Order) => Number(order.id.slice(1)) % 7 === 3

export const orderNote = (order: Order) => `${order.customer} asked for a delivery window\nthat needs a call before the carrier leaves\nand the dock number of the warehouse.`

export const products = [
  {
    id: 'sku-001',
    title: 'Collar colgante Solsticio',
    price: 40427,
    description: 'Un delicado collar dorado con colgante y acabado pulido, ideal para combinar a diario.',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'sku-002',
    title: 'Pulsera de cadena Duna',
    price: 29071,
    description: 'Una ligera pulsera de cadena dorada, ajustable y con un brillo sutil.',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'sku-003',
    title: 'Pendientes colgantes Arco',
    price: 50875,
    description: 'Pendientes colgantes de líneas esculturales y acabado pulido, perfectos para cualquier ocasión.',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'sku-004',
    title: 'Collar de perlas Marea',
    price: 26346,
    description: 'Un elegante collar de perlas que aporta un toque clásico y delicado a cualquier conjunto.',
    image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'sku-005',
    title: 'Pulsera rígida Sol',
    price: 32705,
    description: 'Una pulsera rígida abierta de líneas sencillas, forma redondeada y acabado dorado pulido.',
    image: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 'sku-006',
    title: 'Aros Mira',
    price: 19078,
    description: 'Unos aros ligeros para el día a día, de diseño sencillo y acabado brillante.',
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=85',
  },
]

const crcFormatter = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  maximumFractionDigits: 0,
})

export function formatPrice(price: number) {
  return crcFormatter.format(price)
}
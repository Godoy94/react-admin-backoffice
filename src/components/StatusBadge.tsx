import { statusLabel } from '../utils/labels'

const tones: Record<string, string> = {
  ativo: 'green',
  inativo: 'gray',
  pendente: 'amber',
  pago: 'blue',
  enviado: 'violet',
  entregue: 'green',
  cancelado: 'red',
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge badge--${tones[status] ?? 'gray'}`}>{statusLabel(status)}</span>
}

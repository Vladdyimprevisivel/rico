import { clsx } from 'clsx'

const categoryColors: Record<string, string> = {
  Acessórios: 'bg-purple-100 text-purple-700',
  Gear: 'bg-blue-100 text-blue-700',
  Áudio: 'bg-green-100 text-green-700',
  Tecnologia: 'bg-orange-100 text-orange-700',
}

const statusColors: Record<string, string> = {
  new: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  replied: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-600',
}

const statusLabels: Record<string, string> = {
  new: 'Novo',
  in_progress: 'Em andamento',
  replied: 'Respondido',
  closed: 'Fechado',
}

interface BadgeProps {
  type?: 'category' | 'status'
  value: string
  className?: string
}

export default function Badge({ type = 'category', value, className }: BadgeProps) {
  const colorMap = type === 'category' ? categoryColors : statusColors
  const label = type === 'status' ? (statusLabels[value] || value) : value

  return (
    <span className={clsx(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
      colorMap[value] || 'bg-gray-100 text-gray-700',
      className
    )}>
      {label}
    </span>
  )
}

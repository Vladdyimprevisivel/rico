'use client'
import { useState, useEffect, useRef } from 'react'

const counters = [
  { value: 5, suffix: '+', label: 'Anos de Experiência' },
  { value: 20, suffix: '+', label: 'Membros da Equipa' },
  { value: 98, suffix: '%', label: 'Satisfação dos Clientes' },
  { value: 200, suffix: '+', label: 'Produtos Disponíveis' },
]

function useCounter(target: number, active: boolean) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!active) return
    let start = 0
    const step = target / 60
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [active, target])
  return count
}

function Counter({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const count = useCounter(value, active)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setActive(true) }, { threshold: 0.3 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl font-black text-[#FF6B35]">{count}{suffix}</div>
      <div className="text-gray-600 text-sm mt-1">{label}</div>
    </div>
  )
}

export default function CounterSection() {
  return (
    <section className="py-14 bg-white">
      <div className="max-w-4xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
        {counters.map(c => <Counter key={c.label} {...c} />)}
      </div>
    </section>
  )
}

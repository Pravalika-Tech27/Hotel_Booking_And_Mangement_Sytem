'use client'

import { useMemo, useState } from 'react'
import { Download, Search } from 'lucide-react'
import { Card, Input } from '../kit'

export interface Column<T> {
  key: string
  label: string
  render: (row: T) => React.ReactNode
  text?: (row: T) => string
}

export function exportCsv<T>(filename: string, columns: Column<T>[], rows: T[]) {
  const exportable = columns.filter((c) => c.text)
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`
  const csv = [exportable.map((c) => esc(c.label)).join(','), ...rows.map((r) => exportable.map((c) => esc(c.text!(r))).join(','))].join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function DataTable<T extends { id: string }>({
  title,
  columns,
  rows,
  actions,
  toolbar,
}: {
  title: string
  columns: Column<T>[]
  rows: T[]
  actions?: (row: T) => React.ReactNode
  toolbar?: React.ReactNode
}) {
  const [q, setQ] = useState('')
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return rows
    return rows.filter((r) => columns.some((c) => c.text?.(r).toLowerCase().includes(term)))
  }, [q, rows, columns])

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
        <h2 className="font-sans text-base font-semibold">{title} <span className="font-normal text-muted-foreground">({filtered.length})</span></h2>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <label htmlFor={`search-${title}`} className="sr-only">Search {title}</label>
            <Input id={`search-${title}`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="h-9 w-48 pl-9" />
          </div>
          <button type="button" onClick={() => exportCsv(`${title.toLowerCase().replace(/\s+/g, '-')}.csv`, columns, filtered)} className="flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted">
            <Download className="size-4" /> CSV
          </button>
          {toolbar}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              {columns.map((c) => <th key={c.key} scope="col" className="whitespace-nowrap px-4 py-3 font-medium">{c.label}</th>)}
              {actions && <th scope="col" className="px-4 py-3 text-right font-medium"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-muted/40">
                {columns.map((c) => <td key={c.key} className="whitespace-nowrap px-4 py-3">{c.render(r)}</td>)}
                {actions && <td className="whitespace-nowrap px-4 py-3 text-right">{actions(r)}</td>}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-muted-foreground">No results</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export function RowButton({ children, tone = 'default', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'default' | 'danger' }) {
  return (
    <button
      type="button"
      {...props}
      className={tone === 'danger' ? 'ml-1 rounded-md px-2 py-1 text-xs font-medium text-destructive hover:bg-destructive/10' : 'ml-1 rounded-md px-2 py-1 text-xs font-medium text-primary hover:bg-primary/10'}
    >
      {children}
    </button>
  )
}

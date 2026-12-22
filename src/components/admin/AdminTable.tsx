import { Children, type ReactNode } from 'react'
import Card from '@/components/ui/Card'
import { cx } from '@/components/ui/cx'

interface Props {
  columns: { key: string; label: string; className?: string }[]
  children: ReactNode
  empty?: string
}

export const cell = 'px-5 py-4 align-top'

/** Rows are <tr>s; group several in a <tbody> to keep a record's lines together. */
export default function AdminTable({ columns, children, empty }: Props) {
  if (empty && Children.count(children) === 0) {
    return (
      <Card className="px-6 py-20 text-center">
        <p className="font-mono text-sm text-muted">{empty}</p>
      </Card>
    )
  }
  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-[#080808]">
              {columns.map(c => (
                <th key={c.key} scope="col" className={cx('px-5 py-3 font-mono text-[11px] font-normal text-dim', c.className)}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          {children}
        </table>
      </div>
    </Card>
  )
}

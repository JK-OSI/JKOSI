import { Children, type ReactNode } from 'react'
import Card from '@/components/ui/Card'
import { cx } from '@/components/ui/cx'

interface Props {
  columns: { key: string; label: string; className?: string }[]
  children: ReactNode
  empty?: string
}

// Below xl the columns no longer fit, so each record stacks into a labelled card.
export const record = 'border-b border-line last:border-b-0 max-xl:block max-xl:py-3'
export const row = 'max-xl:grid max-xl:sm:grid-cols-2'
export const cell =
  'min-w-0 px-5 py-4 align-top max-xl:block max-xl:py-2 max-xl:before:mb-1 max-xl:before:block max-xl:before:font-mono max-xl:before:text-[11px] max-xl:before:text-dim max-xl:before:content-[attr(data-label)]'

/** Pass one <tbody className={record}> per record, with <tr className={row}> and <td className={cell} data-label=...>. */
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
        <table className="w-full table-fixed text-left text-sm max-xl:block">
          <thead className="max-xl:sr-only">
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

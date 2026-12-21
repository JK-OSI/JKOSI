import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import Card from './Card'
import Icon from './Icon'
import type { ComponentProps } from 'react'

type HeadingTag = 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

// Renders a markdown heading one level lower, dropping react-markdown's `node` prop.
const shift = (Tag: HeadingTag, className: string) =>
  function ShiftedHeading(props: ComponentProps<'h2'> & { node?: unknown }) {
    const rest = { ...props }
    delete rest.node
    return <Tag className={className} {...rest} />
  }

interface Props {
  markdown: string
  rawBaseUrl: string
}

export default function ReadmeCard({ markdown, rawBaseUrl }: Props) {
  return (
    <Card className="min-w-0">
      <div className="flex items-center justify-between gap-4 border-b border-line bg-[#080808] px-5 py-3">
        <span className="inline-flex items-center gap-2 font-mono text-xs text-fg">
          <Icon name="layers" className="text-accent" />
          README.md
        </span>
        <span className="hidden font-mono text-[11px] text-dim sm:inline">rendered from GitHub</span>
      </div>
      <article className="jk-readme px-5 py-7 md:px-9 md:py-9">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw]}
          components={{
            // The page already has its own h1, so README headings move down one level and keep their look.
            h1: shift('h2', 'jk-h1'),
            h2: shift('h3', 'jk-h2'),
            h3: shift('h4', 'jk-h3'),
            h4: shift('h5', 'jk-h4'),
            h5: shift('h6', 'jk-h4'),
            img: ({ src, alt, ...props }) => {
              let resolved = typeof src === 'string' ? src : undefined
              if (resolved && !resolved.startsWith('http://') && !resolved.startsWith('https://') && !resolved.startsWith('data:')) {
                resolved = `${rawBaseUrl}/${resolved}`
              }
              // eslint-disable-next-line @next/next/no-img-element
              return <img src={resolved} alt={alt || ''} loading="lazy" {...props} />
            },
          }}
        >
          {markdown}
        </ReactMarkdown>
      </article>
    </Card>
  )
}

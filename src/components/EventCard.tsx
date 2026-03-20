import type { ReactNode } from 'react'
import { PrismicImage, PrismicRichText } from '@prismicio/react'
import { asDate } from '@prismicio/client'
import type { ImageField, RichTextField } from '@prismicio/client'

type EventNode = {
  _meta: { id: string; uid?: string | null; tags?: string[] }
  title: RichTextField
  description: string | null
  place: string | null
  image: ImageField | null
  date: string | null
}

type EventCardProps = {
  node: EventNode
  onSelect: () => void
  isSelected?: boolean
}

const eventTitleComponents = {
  heading2: ({ children }: { children: ReactNode }) => (
    <h3 className="font-medium">{children}</h3>
  ),
}

const EventCard = ({ node, onSelect, isSelected }: EventCardProps) => {
  return (
    <li
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      className={`grid h-full min-h-0 cursor-pointer grid-rows-[auto_1fr] overflow-hidden rounded-lg border transition-shadow hover:shadow-md ${
        isSelected ? 'ring-2 ring-blue-500' : ''
      }`}
    >
      <PrismicImage field={node.image} className="h-40 w-full object-cover" />

      <div className="grid gap-2 p-4">
        <PrismicRichText field={node.title} components={eventTitleComponents} />

        <p className="text-sm font-medium text-gray-500">
          {asDate(node.date)?.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </p>

        <p className="text-sm text-gray-600 line-clamp-2">{node.description}</p>

        <p className="text-sm text-gray-500">{node.place}</p>

        {node._meta?.tags && node._meta.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {node._meta.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </li>
  )
}

export default EventCard

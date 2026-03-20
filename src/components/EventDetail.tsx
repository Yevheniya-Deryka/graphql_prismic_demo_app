import type { ReactNode } from 'react'
import { PrismicImage, PrismicRichText } from '@prismicio/react'
import { asDate } from '@prismicio/client'
import type { ImageField, RichTextField } from '@prismicio/client'

type VenueNode = {
  _meta: { uid: string }
  name: string
  adress: string
}

type DetailEvent = {
  _meta?: { firstPublicationDate?: string; tags?: string[] }
  title: RichTextField
  description: string | null
  place: string | null
  image: ImageField | null
  date: string | null
  venue?: VenueNode | null
}

type EventDetailProps = {
  event: DetailEvent | null
  loading: boolean
  onClose: () => void
}

const eventTitleComponents = {
  heading2: ({ children }: { children: ReactNode }) => (
    <h3 className="font-medium">{children}</h3>
  ),
}

const EventDetail = ({ event, loading, onClose }: EventDetailProps) => {
  return (
    <div className="rounded-lg border bg-gray-50 p-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Event detail</h3>
        <button
          type="button"
          onClick={onClose}
          className="text-sm text-gray-600 hover:text-gray-900"
        >
          Close
        </button>
      </div>
      {loading ? (
        <p>Loading detail…</p>
      ) : event ? (
        <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
          <PrismicImage
            field={event.image}
            className="h-48 w-64 object-cover"
          />
          <div className="grid gap-2">
            <PrismicRichText
              field={event.title}
              components={eventTitleComponents}
            />
            <p className="text-sm font-medium text-gray-500">
              {asDate(event.date)?.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </p>
            <p className="text-sm text-gray-600">{event.description}</p>
            <p className="text-sm text-gray-500">{event.place}</p>
            {event.venue && (
              <div className="rounded border border-blue-100 bg-blue-50 px-3 py-2">
                <p className="text-sm font-medium text-blue-900">
                  {event.venue.name}
                </p>
                <p className="text-xs text-blue-700">{event.venue.adress}</p>
              </div>
            )}
            {event._meta?.tags && event._meta.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {event._meta.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {event._meta?.firstPublicationDate && (
              <p className="text-xs text-gray-400">
                Published:{' '}
                {asDate(event._meta.firstPublicationDate)?.toLocaleDateString(
                  'en-US',
                  { year: 'numeric', month: 'short', day: 'numeric' }
                )}
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500">No event data.</p>
      )}
    </div>
  )
}

export default EventDetail

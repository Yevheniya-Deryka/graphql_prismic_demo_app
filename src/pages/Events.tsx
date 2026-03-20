import { gql } from '@apollo/client'
import { useQuery, useLazyQuery } from '@apollo/client/react'
import { useCallback, useMemo, useState } from 'react'
import type { ImageField, RichTextField } from '@prismicio/client'

import FilterBar from '../components/FilterBar'
import EventCard from '../components/EventCard'
import EventDetail from '../components/EventDetail'

const PAGE_SIZE = 4

const ALL_EVENTS_FILTERED = gql`
  query AllEventsFiltered(
    $fulltext: String
    $sortBy: SortEventy
    $first: Int
    $after: String
    $where: WhereEvent
  ) {
    allEvents(
      fulltext: $fulltext
      sortBy: $sortBy
      first: $first
      after: $after
      where: $where
    ) {
      totalCount
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        node {
          _meta {
            id
            uid
            tags
          }
          title
          description
          place
          image
          date
        }
      }
    }
  }
`

const EVENT_BY_UID = gql`
  query EventByUID($uid: String!, $lang: String!) {
    event(uid: $uid, lang: $lang) {
      _meta {
        id
        uid
        tags
        firstPublicationDate
      }
      title
      description
      place
      image
      date
      venue {
        ... on Venue {
          _meta {
            uid
          }
          name
          adress
        }
      }
    }
  }
`

type EventNode = {
  _meta: { id: string; uid: string; tags?: string[] }
  title: RichTextField
  description: string | null
  place: string | null
  image: ImageField | null
  date: string | null
}

type AllEventsFilteredData = {
  allEvents?: {
    totalCount: number
    pageInfo: { hasNextPage: boolean; endCursor: string | null }
    edges: Array<{ node: EventNode }>
  }
}

type VenueNode = {
  _meta: { uid: string }
  name: string
  adress: string
}

type EventByUIDData = {
  event?: EventNode & {
    _meta: { firstPublicationDate?: string }
    venue?: VenueNode | null
  }
}

const Events = () => {
  const [search, setSearch] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [upcomingOnly, setUpcomingOnly] = useState(false)
  const [sortBy, setSortBy] = useState('date_ASC')
  const [selectedUid, setSelectedUid] = useState<string | null>(null)

  const where = useMemo(
    () =>
      upcomingOnly
        ? { date_after: new Date().toISOString().replace(/\.\d{3}Z$/, '+0000') }
        : undefined,
    [upcomingOnly]
  )

  const { data, loading, error, fetchMore } = useQuery<AllEventsFilteredData>(
    ALL_EVENTS_FILTERED,
    {
      variables: {
        fulltext: searchTerm || undefined,
        sortBy,
        first: PAGE_SIZE,
        after: undefined,
        where,
      },
      notifyOnNetworkStatusChange: true,
    }
  )

  const [loadEventByUid, { data: detailData, loading: detailLoading }] =
    useLazyQuery<EventByUIDData>(EVENT_BY_UID, { fetchPolicy: 'cache-first' })

  const handleSearch = useCallback(() => {
    setSearchTerm(search)
  }, [search])

  const handleLoadMore = useCallback(() => {
    const pageInfo = data?.allEvents?.pageInfo
    if (!pageInfo?.hasNextPage || !pageInfo?.endCursor) return

    fetchMore({
      variables: {
        after: pageInfo.endCursor,
        fulltext: searchTerm || undefined,
        sortBy,
        first: PAGE_SIZE,
        where,
      },
    })
  }, [data?.allEvents?.pageInfo, fetchMore, searchTerm, sortBy, where])

  const handleSelectEvent = useCallback(
    (uid: string | undefined) => {
      if (!uid) return
      setSelectedUid(uid)
      loadEventByUid({ variables: { uid, lang: 'en-us' } })
    },
    [loadEventByUid]
  )

  const handleCloseDetail = useCallback(() => {
    setSelectedUid(null)
  }, [])

  const edges = data?.allEvents?.edges ?? []
  const totalCount = data?.allEvents?.totalCount ?? 0
  const hasNextPage = data?.allEvents?.pageInfo?.hasNextPage ?? false
  const detailEvent = selectedUid ? detailData?.event : null

  if (error) return <p className="p-6 text-red-600">Error: {error.message}</p>

  return (
    <section className="mx-auto grid max-w-4xl gap-6 p-6">
      <h2 className="text-2xl font-semibold">Events</h2>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        onSearch={handleSearch}
        upcomingOnly={upcomingOnly}
        onUpcomingOnlyChange={setUpcomingOnly}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {loading && edges.length === 0 ? (
        <p>Loading events…</p>
      ) : (
        <>
          <p className="text-sm text-gray-600">
            {totalCount} event{totalCount !== 1 ? 's' : ''} found
          </p>

          {selectedUid && (
            <EventDetail
              event={detailEvent ?? null}
              loading={detailLoading}
              onClose={handleCloseDetail}
            />
          )}

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {edges.map(({ node }) => (
              <EventCard
                key={node._meta.id}
                node={node}
                onSelect={() => handleSelectEvent(node._meta.uid)}
                isSelected={selectedUid === node._meta.uid}
              />
            ))}
          </ul>

          {hasNextPage && (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loading}
              className="rounded bg-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-300 disabled:opacity-50"
            >
              {loading ? 'Loading…' : 'Load more'}
            </button>
          )}
        </>
      )}
    </section>
  )
}

export default Events

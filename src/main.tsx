import { StrictMode } from 'react'
import * as prismic from '@prismicio/client'
import { createRoot } from 'react-dom/client'
import { ApolloProvider } from '@apollo/client/react'
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { relayStylePagination } from '@apollo/client/utilities'

import './index.css'
import App from './App.tsx'

// Replace with your Prismic repository name
const repositoryName = 'events-graphql-app'

const prismicClient = prismic.createClient(repositoryName, {
  // If your repository is private, add an access token
  accessToken: import.meta.env.PRISMIC_ACCESS_TOKEN ?? '',
})

const apolloClient = new ApolloClient({
  link: new HttpLink({
    uri: prismic.getGraphQLEndpoint(repositoryName),
    fetch: (input, init) => prismicClient.graphQLFetch(input as RequestInfo, init),
    useGETForQueries: true,
  }),
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          allEvents: relayStylePagination(['fulltext', 'sortBy', 'where']),
        },
      },
    },
  }),
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ApolloProvider client={apolloClient}>
      <App />
    </ApolloProvider>
  </StrictMode>,
)

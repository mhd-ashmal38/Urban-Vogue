import { Navigate, useParams } from 'react-router-dom'

/** /orders/:id moved to /account/orders/:id. */
export function LegacyOrderRedirect() {
  const { id = '' } = useParams<{ id: string }>()
  return <Navigate to={`/account/orders/${id}`} replace />
}

import { useEffect, useState } from 'react'
import { decideReviewCase, listReviewCases } from './api'
import type { VerificationCase, VerificationDecision } from './api'
import { formatUserError, getFrontendMode, logoutSession } from '../auth/api'

type Props = { onLogout: () => void }

export default function ReviewerDashboard({ onLogout }: Props) {
  const [cases, setCases] = useState<VerificationCase[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [loggingOut, setLoggingOut] = useState(false)

  const refresh = () => void listReviewCases().then((result) => setCases(result.items)).catch((reason: unknown) => setError(formatUserError(reason, 'Could not load review cases. Please try again.')))
  const frontendMode = getFrontendMode()
  const apiOrigin = frontendMode.kind === 'connected' ? frontendMode.apiOrigin : ''
  useEffect(() => { refresh() }, [])

  const decide = async (caseId: string, decision: VerificationDecision) => {
    const reason = window.prompt('Enter the review reason:')?.trim()
    if (!reason) return
    setBusy(caseId)
    setError('')
    try {
      await decideReviewCase(caseId, decision, reason)
      refresh()
    } catch (reasonValue) {
      setError(formatUserError(reasonValue, 'Could not save the review decision. Please try again.'))
    } finally {
      setBusy(null)
    }
  }

  const logout = async () => {
    setError('')
    setLoggingOut(true)
    try {
      await logoutSession()
      onLogout()
    } catch (reason) {
      setError(formatUserError(reason, 'Could not sign out. Please try again.'))
    } finally {
      setLoggingOut(false)
    }
  }

  return <main style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}><div><strong>Boardly verification dashboard</strong><p>Review submitted National IDs and business permits.</p></div><button className="button button-secondary" type="button" disabled={loggingOut} onClick={() => void logout()}>{loggingOut ? 'Signing out…' : 'Log out'}</button></header>
    {error && <p role="alert">{error}</p>}
    {!cases.length && <p>No verification cases are waiting for review.</p>}
    {cases.map((item) => <article key={item.id} style={{ margin: '1rem 0', padding: '1rem', border: '1px solid #dbe5ef', borderRadius: '.75rem' }}>
      <h2>Case {item.id}</h2>
      <p>Status: <strong>{item.status}</strong></p>
      <ul>{item.documents.map((document) => <li key={document.id}>{document.document_type}: {document.filename} ({document.status}){' '}<a href={`${apiOrigin}/api/v1/verification/reviewer/cases/${item.id}/documents/${document.id}`} target="_blank" rel="noreferrer">Open securely</a></li>)}</ul>
      <button className="button button-primary" type="button" disabled={busy === item.id} onClick={() => void decide(item.id, 'approved')}>Approve</button>{' '}
      <button className="button button-secondary" type="button" disabled={busy === item.id} onClick={() => void decide(item.id, 'needs_more_information')}>Request more information</button>{' '}
      <button className="button button-secondary" type="button" disabled={busy === item.id} onClick={() => void decide(item.id, 'rejected')}>Reject</button>{' '}
      <button className="button button-secondary" type="button" disabled={busy === item.id} onClick={() => void decide(item.id, 'suspended')}>Suspend</button>
    </article>)}
  </main>
}

import { useEffect, useState } from 'react'
import { authRequest, formatUserError } from '../auth/api'

type ClosureRequest = {
  status: 'pending' | 'withdrawn' | 'completed'
  requested_at: string
  reviewed_at: string | null
}

export default function AccountPrivacyControls() {
  const [request, setRequest] = useState<ClosureRequest | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    void authRequest<{ request: ClosureRequest | null }>('/api/v1/account/closure-request')
      .then((result) => { if (active) setRequest(result.request) })
      .catch((loadError) => { if (active) setError(formatUserError(loadError, 'Could not load account request status.')) })
    return () => { active = false }
  }, [])

  const exportData = async () => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const data = await authRequest<Record<string, unknown>>('/api/v1/account/export')
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'boardly-account-export.json'
      anchor.click()
      URL.revokeObjectURL(url)
      setNotice('Your account export was downloaded. The export lists data categories that are not included.')
    } catch (exportError) {
      setError(formatUserError(exportError, 'Could not export account data.'))
    } finally {
      setBusy(false)
    }
  }

  const submitClosureRequest = async (cancel = false) => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const result = await authRequest<{ request: ClosureRequest }>(
        cancel ? '/api/v1/account/closure-request/cancel' : '/api/v1/account/closure-request',
        { method: 'POST', ...(cancel ? {} : { body: '{}' }) },
      )
      setRequest(result.request)
      setNotice(cancel
        ? 'Your account closure request was withdrawn.'
        : 'Your request is pending review. Your account and records have not been deleted or changed.')
    } catch (actionError) {
      setError(formatUserError(actionError, 'Could not update the account closure request.'))
    } finally {
      setBusy(false)
    }
  }

  return <section className="panel account-privacy-controls" aria-labelledby="account-privacy-heading">
    <div className="panel-heading"><div><h2 id="account-privacy-heading">Account and privacy</h2><p>Export the account data currently available to you or request account closure review.</p></div></div>
    {error && <p className="connected-owner-alert" role="alert">{error}</p>}
    {notice && <p className="storage-notice" role="status">{notice}</p>}
    <div className="connected-owner-setting-row"><div><strong>Download account data</strong><p>Includes account identity, owner profile metadata, and renter stay requests submitted from this account. The file describes excluded records.</p></div><button className="button button-secondary" type="button" disabled={busy} onClick={() => void exportData()}>Download JSON</button></div>
    <div className="connected-owner-setting-row"><div><strong>Account closure request</strong><p>{request?.status === 'pending' ? 'A request is pending review. This does not close your account or remove records.' : 'Closure requires review because linked business, tenant, financial, and verification records may have separate retention needs.'}</p></div>{request?.status === 'pending' ? <button className="button button-secondary" type="button" disabled={busy} onClick={() => void submitClosureRequest(true)}>Withdraw request</button> : <button className="button button-secondary" type="button" disabled={busy} onClick={() => void submitClosureRequest()}>Request review</button>}</div>
    <p className="auth-demo-disclaimer">This is a review request only. It does not delete, anonymize, disable, or alter your account or linked records.</p>
  </section>
}

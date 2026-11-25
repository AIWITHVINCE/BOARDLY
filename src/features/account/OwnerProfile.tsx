import { useEffect, useState } from 'react'
import { authRequest, formatUserError } from '../auth/api'

type OwnerProfileRecord = {
  phone_number: string | null
  phone_public: boolean
  verification_status: string
}

const verificationLabels: Record<string, string> = {
  unverified: 'Not verified',
  documents_submitted: 'Documents submitted',
  under_review: 'Under review',
  needs_more_information: 'More information needed',
  verified: 'Verified',
  rejected: 'Not verified',
  suspended: 'Suspended',
}

export default function OwnerProfile({ email }: { email: string }) {
  const [profile, setProfile] = useState<OwnerProfileRecord | null>(null)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void authRequest<OwnerProfileRecord>('/api/v1/owner/profile')
      .then((record) => {
        if (!active) return
        setProfile(record)
        setPhoneNumber(record.phone_number ?? '')
      })
      .catch((reason: unknown) => {
        if (active) setError(formatUserError(reason, 'Could not load your profile. Please try again.'))
      })
    return () => { active = false }
  }, [])

  const savePhone = async () => {
    setSaving(true)
    setError('')
    setMessage('')
    try {
      const updated = await authRequest<OwnerProfileRecord>('/api/v1/owner/profile', {
        method: 'PATCH',
        body: JSON.stringify({ phone_number: phoneNumber.trim() || null }),
      })
      setProfile(updated)
      setPhoneNumber(updated.phone_number ?? '')
      setMessage('Phone number saved.')
    } catch (reason) {
      setError(formatUserError(reason, 'Could not save your phone number. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  return <section className="panel connected-owner-profile" aria-labelledby="owner-profile-title">
    <div className="page-heading"><div><span className="eyebrow">ACCOUNT DETAILS</span><h1 id="owner-profile-title">Owner profile</h1><p className="welcome-copy">Review your contact number and verification status.</p></div></div>
    {error && <p role="alert" className="connected-owner-alert">{error}</p>}
    {message && <p role="status" className="storage-notice">{message}</p>}
    {!profile && !error && <p role="status">Loading profile...</p>}
    {profile && <>
      <dl className="connected-owner-profile-details">
        <div><dt>Account email</dt><dd>{email}</dd></div>
        <div><dt>Verification status</dt><dd>{verificationLabels[profile.verification_status] ?? 'Status unavailable'}</dd></div>
      </dl>
      <form className="connected-owner-profile-phone" onSubmit={(event) => { event.preventDefault(); void savePhone() }}>
        <label htmlFor="owner-profile-phone">Phone number</label>
        <input id="owner-profile-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+639171234567" pattern="\+[1-9][0-9]{1,14}" title="Use an international phone number, such as +639171234567." value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} maxLength={16} required />
        <small>Use international format. The number is managed from your owner account.</small>
        <button className="button button-primary" type="submit" disabled={saving || phoneNumber.trim() === (profile.phone_number ?? '')}>{saving ? 'Saving...' : 'Save phone number'}</button>
      </form>
    </>}
  </section>
}

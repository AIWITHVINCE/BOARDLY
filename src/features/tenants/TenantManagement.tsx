import { useCallback, useEffect, useMemo, useState } from 'react'
import { formatUserError } from '../auth/api'
import type { FormEvent } from 'react'
import {
  anonymizeTenant,
  createTenant,
  endRoomAssignment,
  listAssignments,
  listOwnerProperties,
  listTenants,
  startRoomAssignment,
  tenantAction,
  transferRoomAssignment,
  updateAssignmentPresence,
  type PropertyOption,
  type RoomAssignmentRecord,
  type TenantRecord,
} from './api'

const today = new Date().toISOString().slice(0, 10)

export default function TenantManagement() {
  const [tenants, setTenants] = useState<TenantRecord[]>([])
  const [properties, setProperties] = useState<PropertyOption[]>([])
  const [assignments, setAssignments] = useState<RoomAssignmentRecord[]>([])
  const [tenantName, setTenantName] = useState('')
  const [tenantPhone, setTenantPhone] = useState('')
  const [noticeCommunicated, setNoticeCommunicated] = useState(false)
  const [selectedTenant, setSelectedTenant] = useState('')
  const [selectedRoom, setSelectedRoom] = useState('')
  const [startDate, setStartDate] = useState(today)
  const [agreedRent, setAgreedRent] = useState('')
  const [transferRooms, setTransferRooms] = useState<Record<string, string>>({})
  const [presenceDrafts, setPresenceDrafts] = useState<Record<string, RoomAssignmentRecord['presence_status']>>({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const [tenantResult, propertyResult, assignmentResult] = await Promise.all([
        listTenants(true),
        listOwnerProperties(),
        listAssignments(),
      ])
      setTenants(tenantResult.items)
      setProperties(propertyResult.items)
      setAssignments(assignmentResult.items)
      setPresenceDrafts(Object.fromEntries(assignmentResult.items.map((item) => [item.id, item.presence_status])))
      setSelectedTenant((current) => current || tenantResult.items.find((tenant) => !tenant.archived_at)?.id || '')
      setSelectedRoom((current) => current || propertyResult.items.flatMap((property) => property.rooms)[0]?.id || '')
    } catch (loadError) {
      setError(formatUserError(loadError, 'Could not load your records. Please try again.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0)
    return () => window.clearTimeout(timer)
  }, [load])

  const rooms = useMemo(
    () => properties.flatMap((property) => property.rooms.map((room) => ({ ...room, propertyName: property.name }))),
    [properties],
  )
  const assignableTenants = tenants.filter((tenant) => !tenant.archived_at && !tenant.anonymized_at)
  const assignableRooms = rooms.filter((room) => room.status !== 'occupied' && room.status !== 'maintenance')

  const runAction = async (action: () => Promise<unknown>, successMessage: string) => {
    setMessage('')
    setError('')
    try {
      await action()
      window.dispatchEvent(new Event('boardly:owner-data-changed'))
      setMessage(successMessage)
      await load()
    } catch (actionError) {
      setError(formatUserError(actionError, 'Could not complete the action. Please check the information and try again.'))
    }
  }

  const submitTenant = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await runAction(
      () => createTenant({
        full_name: tenantName,
        phone_number: tenantPhone.trim() || null,
        privacy_notice_communicated: true,
      }),
      'Tenant record saved.',
    )
    setTenantName('')
    setTenantPhone('')
    setNoticeCommunicated(false)
  }

  const submitAssignment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await runAction(
      () => startRoomAssignment(selectedRoom, {
        tenant_id: selectedTenant,
        start_date: startDate,
        agreed_rent: agreedRent,
      }),
      'Room assignment started.',
    )
    setAgreedRent('')
  }

  return <section aria-labelledby="tenant-management-title" style={{ marginTop: '1.5rem', border: '1px solid #dbe3ee', borderRadius: 16, padding: '1.25rem' }}>
    <h2 id="tenant-management-title" style={{ marginTop: 0 }}>Tenants and room assignments</h2>
    {message && <p role="status">{message}</p>}
    {error && <p className="owner-error-copy" role="alert">{error}</p>}

    <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
      <form onSubmit={(event) => void submitTenant(event)} style={{ display: 'grid', gap: '.65rem' }}>
        <h3 style={{ margin: 0 }}>Add tenant</h3>
        <label>Full name<input value={tenantName} onChange={(event) => setTenantName(event.target.value)} maxLength={200} required /></label>
        <label>Phone number (optional)<input value={tenantPhone} onChange={(event) => setTenantPhone(event.target.value)} placeholder="+639171234567" inputMode="tel" /></label>
        <label style={{ display: 'flex', gap: '.55rem', alignItems: 'flex-start' }}>
          <input type="checkbox" checked={noticeCommunicated} onChange={(event) => setNoticeCommunicated(event.target.checked)} required />
          <span>I confirm that I communicated the tenant privacy notice.</span>
        </label>
        <button className="button button-primary" type="submit" disabled={!noticeCommunicated || loading}>Save tenant</button>
      </form>

      <form onSubmit={(event) => void submitAssignment(event)} style={{ display: 'grid', gap: '.65rem' }}>
        <h3 style={{ margin: 0 }}>Assign a room</h3>
        <label>Tenant<select value={selectedTenant} onChange={(event) => setSelectedTenant(event.target.value)} required>
          <option value="">Select a tenant</option>
          {assignableTenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.full_name}</option>)}
        </select></label>
        <label>Available room<select value={selectedRoom} onChange={(event) => setSelectedRoom(event.target.value)} required>
          <option value="">Select a room</option>
          {assignableRooms.map((room) => <option key={room.id} value={room.id}>{room.propertyName} · Room {room.room_number ?? room.name}</option>)}
        </select></label>
        <label>Start date<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} max={today} required /></label>
        <label>Agreed monthly rent<input type="number" min="0.01" step="0.01" value={agreedRent} onChange={(event) => setAgreedRent(event.target.value)} required /></label>
        <button className="button button-secondary" type="submit" disabled={loading || !selectedTenant || !selectedRoom}>Start assignment</button>
      </form>
    </div>

    <div style={{ marginTop: '1.5rem' }}>
      <h3>Tenant records</h3>
      {loading ? <p role="status">Loading owner records…</p> : tenants.length === 0 ? <p>No tenant records yet.</p> : (
        <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '.75rem' }}>
          {tenants.map((tenant) => {
            const active = assignments.some((assignment) => assignment.tenant_id === tenant.id && assignment.state === 'active')
            return <li key={tenant.id} className="owner-record-card" style={{ borderRadius: 10, padding: '.8rem', display: 'flex', gap: '1rem', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <div><strong>{tenant.full_name}</strong><div className="owner-muted-copy" style={{ fontSize: '.9rem' }}>{tenant.phone_number || 'No phone'} · {active ? 'Active assignment' : tenant.anonymized_at ? 'Identifiers removed' : tenant.archived_at ? 'Archived' : 'No active assignment'}</div></div>
              <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                {!tenant.anonymized_at && !active && tenant.archived_at === null && <button className="button button-secondary" type="button" onClick={() => void runAction(() => tenantAction(tenant.id, 'archive'), 'Tenant archived.')}>Archive</button>}
                {!tenant.anonymized_at && tenant.archived_at !== null && <button className="button button-secondary" type="button" onClick={() => void runAction(() => tenantAction(tenant.id, 'restore'), 'Tenant restored.')}>Restore</button>}
                {!tenant.anonymized_at && !active && <button className="button button-secondary" type="button" onClick={() => {
                  if (window.confirm('Confirm you reviewed applicable retention requirements and no longer need identifiable tenant details?')) {
                    void runAction(() => anonymizeTenant(tenant.id), 'Tenant identifiers removed; linked history was preserved.')
                  }
                }}>Remove identifiers</button>}
              </div>
            </li>
          })}
        </ul>
      )}
    </div>

    <div style={{ marginTop: '1.5rem' }}>
      <h3>Room assignments</h3>
      {assignments.length === 0 ? <p>No assignments yet.</p> : <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '.75rem' }}>
        {assignments.map((assignment) => {
          const destinations = assignableRooms.filter((room) => room.id !== assignment.room_id)
          return <li key={assignment.id} className="owner-record-card" style={{ borderRadius: 10, padding: '.8rem', display: 'flex', gap: '1rem', justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <div><strong>{assignment.tenant_name}</strong><div className="owner-muted-copy" style={{ fontSize: '.9rem' }}>Room {assignment.room_number ?? assignment.room_name ?? '—'} · {assignment.state === 'active' ? 'Currently assigned' : 'Assignment ended'} · {assignment.start_date}{assignment.end_date ? ` to ${assignment.end_date}` : ''}</div>{assignment.state === 'active' && <label style={{ display: 'inline-grid', gap: '.25rem', marginTop: '.5rem' }}>Current presence (manual)<select aria-label={`Presence for ${assignment.tenant_name}`} value={(presenceDrafts[assignment.id] ?? assignment.presence_status) === 'unknown' ? '' : presenceDrafts[assignment.id] ?? assignment.presence_status} onChange={(event) => setPresenceDrafts((current) => ({ ...current, [assignment.id]: event.target.value as RoomAssignmentRecord['presence_status'] }))}><option value="" disabled>Choose presence</option><option value="at_property">At boarding house</option><option value="away">Away</option><option value="at_home">At home</option></select></label>}{assignment.state === 'active' && presenceDrafts[assignment.id] !== assignment.presence_status && <button className="button button-secondary" type="button" disabled={loading} onClick={() => void runAction(() => updateAssignmentPresence(assignment.id, presenceDrafts[assignment.id] ?? 'unknown'), 'Tenant presence updated.')}>Save presence</button>}</div>
            {assignment.state === 'active' && <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <button className="button button-secondary" type="button" onClick={() => void runAction(() => endRoomAssignment(assignment.id, today), 'Assignment ended.')}>End today</button>
              {destinations.length > 0 && <>
                <select aria-label={`Transfer ${assignment.tenant_name} to room`} value={transferRooms[assignment.id] ?? ''} onChange={(event) => setTransferRooms((current) => ({ ...current, [assignment.id]: event.target.value }))}>
                  <option value="">Transfer to…</option>
                  {destinations.map((room) => <option key={room.id} value={room.id}>{room.propertyName} · {room.name}</option>)}
                </select>
                <button className="button button-secondary" type="button" disabled={!transferRooms[assignment.id]} onClick={() => {
                  const destination = rooms.find((room) => room.id === transferRooms[assignment.id])
                  if (destination) void runAction(() => transferRoomAssignment(assignment.id, {
                    new_room_id: destination.id,
                    effective_date: today,
                    agreed_rent: String(destination.rent_amount),
                  }), 'Room assignment transferred.')
                }}>Transfer today</button>
              </>}
            </div>}
          </li>
        })}
      </ul>}
    </div>
  </section>
}

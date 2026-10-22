import { type ChangeEvent, type FormEvent, useEffect, useMemo, useState } from 'react'

const API_BASE_URL = 'http://localhost:8000'
const DEMO_OWNER_ID = 'demo-owner'

type PropertyRecord = {
  id: string
  owner_id: string
  name: string
  address_line1: string
  barangay: string
  city: string
  province: string
  postal_code: string
  description: string
  status: string
  rooms: RoomRecord[]
  created_at: string
  updated_at: string
}

type RoomRecord = {
  id: string
  property_id: string
  name: string
  room_type: string
  rent_amount: number
  status: string
  created_at: string
  updated_at: string
}

type PropertyFormState = {
  name: string
  address_line1: string
  barangay: string
  city: string
  province: string
  postal_code: string
  description: string
  status: string
}

type RoomFormState = {
  property_id: string
  name: string
  room_type: string
  rent_amount: string
  status: string
}

const initialPropertyForm: PropertyFormState = {
  name: '',
  address_line1: '',
  barangay: '',
  city: '',
  province: '',
  postal_code: '',
  description: '',
  status: 'draft',
}

const initialRoomForm: RoomFormState = {
  property_id: '',
  name: '',
  room_type: 'single',
  rent_amount: '',
  status: 'available',
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Owner-Id': DEMO_OWNER_ID,
      ...(options.headers ?? {}),
    },
  })

  let data: unknown
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const detail = typeof data === 'object' && data !== null && 'detail' in data
      ? data.detail
      : null
    if (typeof detail === 'string') {
      throw new Error(detail)
    }
    if (Array.isArray(detail)) {
      const messages = detail.flatMap((issue) => (
        typeof issue === 'object' && issue !== null && 'msg' in issue && typeof issue.msg === 'string'
          ? [issue.msg]
          : []
      ))
      if (messages.length > 0) {
        throw new Error(messages.join(' '))
      }
    }
    throw new Error(`Request failed (${response.status}).`)
  }

  if (data === null) {
    throw new Error('The server returned an empty or invalid response.')
  }
  return data as T
}

export default function OwnerPropertySetup() {
  const [properties, setProperties] = useState<PropertyRecord[]>([])
  const [propertyForm, setPropertyForm] = useState<PropertyFormState>(initialPropertyForm)
  const [roomForm, setRoomForm] = useState<RoomFormState>(initialRoomForm)
  const [propertyMessage, setPropertyMessage] = useState('')
  const [roomMessage, setRoomMessage] = useState('')
  const [propertyLoadError, setPropertyLoadError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isCurrent = true
    void apiRequest<{ items: PropertyRecord[] }>('/api/v1/properties')
      .then((response) => {
        if (!isCurrent) {
          return
        }
        setProperties(response.items)
        setPropertyLoadError('')
        setRoomForm((current) => {
          if (current.property_id || response.items.length === 0) {
            return current
          }
          return { ...current, property_id: response.items[0].id }
        })
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setPropertyLoadError(error instanceof Error ? error.message : 'Failed to load property list.')
        }
      })
      .finally(() => {
        if (isCurrent) {
          setLoading(false)
        }
      })

    return () => {
      isCurrent = false
    }
  }, [])

  const selectedProperty = useMemo(
    () => properties.find((property) => property.id === roomForm.property_id) ?? null,
    [properties, roomForm.property_id],
  )

  const handlePropertyFieldChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    setPropertyForm((current) => ({ ...current, [name]: value }))
  }

  const handleRoomFieldChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    setRoomForm((current) => ({ ...current, [name]: value }))
  }

  const handlePropertySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPropertyMessage('')
    try {
      const payload = {
        ...propertyForm,
        postal_code: propertyForm.postal_code.trim(),
        description: propertyForm.description.trim(),
      }

      const createdProperty = await apiRequest<PropertyRecord>('/api/v1/properties', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      setProperties((current) => [createdProperty, ...current])
      setRoomForm((current) => ({ ...current, property_id: createdProperty.id }))
      setPropertyForm(initialPropertyForm)
      setPropertyMessage(`Property created: ${createdProperty.name}`)
    } catch (error) {
      setPropertyMessage(error instanceof Error ? error.message : 'Unable to create property.')
    }
  }

  const handleRoomSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRoomMessage('')

    if (!roomForm.property_id) {
      setRoomMessage('Create or select a property before adding a room.')
      return
    }

    try {
      const payload = {
        name: roomForm.name.trim(),
        room_type: roomForm.room_type,
        rent_amount: Number(roomForm.rent_amount),
        status: roomForm.status,
      }

      const createdRoom = await apiRequest<RoomRecord>(`/api/v1/properties/${roomForm.property_id}/rooms`, {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      setProperties((current) => current.map((property) =>
        property.id === roomForm.property_id
          ? { ...property, rooms: [...(property.rooms ?? []), createdRoom], updated_at: createdRoom.updated_at }
          : property,
      ))
      setRoomForm((current) => ({ ...current, name: '', rent_amount: '', status: 'available' }))
      setRoomMessage(`Room created: ${createdRoom.name}`)
    } catch (error) {
      setRoomMessage(error instanceof Error ? error.message : 'Unable to create room.')
    }
  }

  return (
    <section className="panel" style={{ marginTop: '1.5rem', padding: '1.25rem' }}>
      <div className="panel-header">
        <div>
          <h2>Owner property setup</h2>
          <p style={{ margin: '0.25rem 0 0', color: '#64748b' }}>Create property records and add rooms for the demo owner.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', marginTop: '1rem' }}>
        <form onSubmit={handlePropertySubmit} style={{ display: 'grid', gap: '0.8rem' }}>
          <h3 style={{ margin: 0 }}>Create property</h3>
          <div style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <input name="name" value={propertyForm.name} onChange={handlePropertyFieldChange} placeholder="Property name" required />
            <input name="address_line1" value={propertyForm.address_line1} onChange={handlePropertyFieldChange} placeholder="Address line 1" required />
            <input name="barangay" value={propertyForm.barangay} onChange={handlePropertyFieldChange} placeholder="Barangay" required />
            <input name="city" value={propertyForm.city} onChange={handlePropertyFieldChange} placeholder="City" required />
            <input name="province" value={propertyForm.province} onChange={handlePropertyFieldChange} placeholder="Province" required />
            <input name="postal_code" value={propertyForm.postal_code} onChange={handlePropertyFieldChange} placeholder="Postal code" required />
            <select name="status" value={propertyForm.status} onChange={handlePropertyFieldChange}>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <textarea name="description" value={propertyForm.description} onChange={handlePropertyFieldChange} placeholder="Short description" rows={3} />
          <button type="submit" className="button button-primary" disabled={loading}>Create property</button>
          {propertyMessage && <div className="storage-notice" role="status">{propertyMessage}</div>}
        </form>

        <form onSubmit={handleRoomSubmit} style={{ display: 'grid', gap: '0.8rem' }}>
          <h3 style={{ margin: 0 }}>Add room</h3>
          <select name="property_id" value={roomForm.property_id} onChange={handleRoomFieldChange} required>
            <option value="">Select a property</option>
            {properties.map((property) => (
              <option key={property.id} value={property.id}>{property.name}</option>
            ))}
          </select>
          <input name="name" value={roomForm.name} onChange={handleRoomFieldChange} placeholder="Room name" required />
          <div style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <select name="room_type" value={roomForm.room_type} onChange={handleRoomFieldChange}>
              <option value="single">Single</option>
              <option value="shared">Shared</option>
              <option value="private-bath">Private bath</option>
              <option value="studio">Studio</option>
            </select>
            <input name="rent_amount" value={roomForm.rent_amount} onChange={handleRoomFieldChange} placeholder="Rent amount" type="number" min="1" required />
          </div>
          <select name="status" value={roomForm.status} onChange={handleRoomFieldChange}>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="reserved">Reserved</option>
            <option value="maintenance">Maintenance</option>
          </select>
          <button type="submit" className="button button-secondary">Add room</button>
          {roomMessage && <div className="storage-notice" role="status">{roomMessage}</div>}
        </form>
      </div>

      <div style={{ marginTop: '1.25rem' }}>
        <h3 style={{ margin: '0 0 0.75rem' }}>Current property list</h3>
        {loading ? (
          <p role="status" style={{ color: '#64748b' }}>Loading properties…</p>
        ) : propertyLoadError ? (
          <p role="alert" style={{ color: '#b42318' }}>Unable to load properties: {propertyLoadError}</p>
        ) : properties.length === 0 ? (
          <p style={{ color: '#64748b' }}>No properties created yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {properties.map((property) => (
              <div key={property.id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0.75rem', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
                  <strong>{property.name}</strong>
                  <span style={{ fontSize: '0.8rem', color: '#475569' }}>{property.status}</span>
                </div>
                <div style={{ color: '#475569', marginTop: '0.25rem' }}>
                  {property.address_line1}, {property.barangay}, {property.city}, {property.province} {property.postal_code}
                </div>
                <div style={{ marginTop: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {(property.rooms ?? []).map((room) => (
                    <span key={room.id} style={{ background: '#dbeafe', color: '#1d4ed8', borderRadius: '999px', padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}>
                      {room.name} · {room.room_type} · ₱{room.rent_amount.toLocaleString('en-PH')}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedProperty && (
        <div style={{ marginTop: '1rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
          <h4 style={{ margin: 0 }}>Selected property: {selectedProperty.name}</h4>
          <p style={{ color: '#475569', margin: '0.5rem 0 0' }}>
            {selectedProperty.rooms.length} room{selectedProperty.rooms.length === 1 ? '' : 's'} currently linked.
          </p>
        </div>
      )}
    </section>
  )
}

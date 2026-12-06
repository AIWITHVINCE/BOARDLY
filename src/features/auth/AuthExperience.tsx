import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import boardlyLogo from '../../assets/boardly-logo.png'
import '../../styles/AuthExperience.css'
import { confirmPasswordReset, establishSession, formatUserError, getFrontendMode, requestPasswordReset, restoreSession } from './api'
import type { AuthResponse } from './api'
import type { OwnerPlanCode } from '../plans/planAccess'

const PILOT_INVITATION_MESSAGE = 'Owner registration is invitation-only during the pilot. Contact the Boardly team for an invitation.'

type Props = {
  onEnterRenter: (nickname: string, notice: string) => void
  onPreviewOwner: (plan?: OwnerPlanCode) => void
  onOwnerAuthenticated: (session: AuthResponse) => void
  onRenterAuthenticated: (session: AuthResponse) => void
}

type Screen = 'landing' | 'login' | 'register' | 'owner-register' | 'owner-demo-verification' | 'forgot' | 'reset' | 'pending' | 'owner-access'
type SignupRole = 'renter' | 'owner'
type OwnerStep = 1 | 2 | 3 | 4
type OwnerAccount = {
  fullName: string
  nickname: string
  email: string
  phone: string
}
type PropertyDetails = {
  name: string
  address: string
  city: string
  province: string
  roomCount: string
  propertyType: string
  rentRange: string
  description: string
}
type UploadedDocument = {
  name: string
  size: number
  file: File
}
type DocumentKind = 'governmentId' | 'ownershipProof' | 'permit'
type PaidPlan = 'PRO' | 'PREMIUM'

const documentLimit = 10 * 1024 * 1024
const acceptedExtensions = ['jpg', 'jpeg', 'png', 'pdf']
const extensionMimeTypes: Record<string, string[]> = {
  jpg: ['image/jpeg'],
  jpeg: ['image/jpeg'],
  png: ['image/png'],
  pdf: ['application/pdf'],
}
const featureItems = [
  { number: '01', title: 'Room management', description: 'Keep room details, rates, and availability organized in one clear view.' },
  { number: '02', title: 'Tenant management', description: 'Keep track of tenant details, room assignments, and move-ins.' },
  { number: '03', title: 'Payment tracking', description: 'See what rent is paid, due soon, or still outstanding.' },
  { number: '04', title: 'Expense tracking', description: 'Record property costs and understand where your money goes.' },
  { number: '05', title: 'Profit monitoring', description: 'Review income, expenses, occupancy, and estimated profit.' },
  { number: '06', title: 'Vacancy management', description: 'Make available rooms easier to discover by room seekers.' },
  { number: '07', title: 'AI business assistant', description: 'A future assistant can help owners make sense of their property data.' },
]
const pricingPlans = [
  {
    name: 'FREE',
    price: '₱0',
    description: 'Starter plan • Try Boardly',
    features: [
      '1 property',
      'Up to 5 rooms',
      'Basic tenant records',
      'Room occupancy status',
      'Basic rent payment recording',
      'Basic dashboard',
      'No advanced financial reports',
      'No expense analytics',
    ],
    action: 'Get Started Free',
  },
  {
    name: 'PRO',
    price: '₱99',
    description: 'Growth plan • Manage efficiently',
    features: [
      '1 property',
      'Up to 20 rooms',
      'Full tenant management',
      'Complete rent payment history',
      'Expense tracking',
      'Overdue payment monitoring',
      'Monthly income and expense reports',
      'Payment reminders',
      'Downloadable reports',
    ],
    action: 'Choose Pro',
  },
  {
    name: 'PREMIUM',
    price: '₱199',
    description: 'Business plan • Advanced insights',
    features: [
      'Multiple properties',
      'Unlimited rooms (fair-use policy)',
      'Everything in Pro',
      'Advanced financial dashboard',
      'Profit and performance analysis',
      'Vacancy insights',
      'AI business assistant',
      'AI listing generator',
      'Advanced reports',
      'Priority customer support',
    ],
    action: 'Choose Premium',
  },
] as const

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

function isValidPassword(password: string) {
  return password.length >= 12 && password.length <= 128
}

function isValidPhilippinePhone(phone: string) {
  const compact = phone.replace(/[\s()-]/g, '')
  return /^(?:09\d{9}|\+639\d{9}|639\d{9})$/.test(compact)
}

function formatFileSize(size: number) {
  return size >= 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(size / 1024))} KB`
}

function AuthExperience({ onEnterRenter, onPreviewOwner, onOwnerAuthenticated, onRenterAuthenticated }: Props) {
  const connected = getFrontendMode().kind === 'connected'
  const [screen, setScreen] = useState<Screen>(() => new URLSearchParams(window.location.hash.slice(1)).has('reset_token') ? 'reset' : 'landing')
  const [resetToken, setResetToken] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('reset_token') ?? '')
  const [signupRole, setSignupRole] = useState<SignupRole>('renter')
  const [demoSignupPlan, setDemoSignupPlan] = useState<OwnerPlanCode>('free')
  const [ownerStep, setOwnerStep] = useState<OwnerStep>(1)
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formMessage, setFormMessage] = useState('')
  const [ownerAccount, setOwnerAccount] = useState<OwnerAccount>({ fullName: '', nickname: '', email: '', phone: '' })
  const [property, setProperty] = useState<PropertyDetails>({
    name: '',
    address: '',
    city: '',
    province: '',
    roomCount: '',
    propertyType: '',
    rentRange: '',
    description: '',
  })
  const [documents, setDocuments] = useState<Record<DocumentKind, UploadedDocument | null>>({
    governmentId: null,
    ownershipProof: null,
    permit: null,
  })
  const [confirmedAccurate, setConfirmedAccurate] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<PaidPlan | null>(null)
  const [sessionRestored, setSessionRestored] = useState(!connected)
  const sessionRestorePromise = useRef<ReturnType<typeof restoreSession> | null>(null)
  const fileInputs = useRef<Record<DocumentKind, HTMLInputElement | null>>({
    governmentId: null,
    ownershipProof: null,
    permit: null,
  })

  useEffect(() => {
    if (!new URLSearchParams(window.location.hash.slice(1)).has('reset_token')) return
    window.history.replaceState(null, '', window.location.pathname)
  }, [])

  useEffect(() => {
    if (!selectedPlan) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedPlan(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [selectedPlan])

  useEffect(() => {
    if (!connected) return
    let mounted = true
    sessionRestorePromise.current ??= restoreSession()
    void sessionRestorePromise.current
      .then((session) => {
        if (mounted) {
          if (session.platform_role === 'renter') onRenterAuthenticated(session)
          else onOwnerAuthenticated(session)
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setSessionRestored(true)
      })
    return () => { mounted = false }
  }, [connected, onOwnerAuthenticated, onRenterAuthenticated])

  const resetMessages = () => {
    setFieldErrors({})
    setFormMessage('')
  }

  const startRegistration = () => {
    if (connected) {
      setScreen('owner-access')
      return
    }
    resetMessages()
    setSignupRole('renter')
    setOwnerStep(1)
    setOwnerAccount({ fullName: '', nickname: '', email: '', phone: '' })
    setProperty({
      name: '',
      address: '',
      city: '',
      province: '',
      roomCount: '',
      propertyType: '',
      rentRange: '',
      description: '',
    })
    setDocuments({ governmentId: null, ownershipProof: null, permit: null })
    setConfirmedAccurate(false)
    setScreen('register')
  }

  const startOwnerRegistration = () => {
    if (connected) {
      resetMessages()
      setScreen('owner-access')
      return
    }
    resetMessages()
    setDemoSignupPlan('free')
    setScreen('owner-register')
  }

  const startPaidPlanSignup = (plan: PaidPlan) => {
    setDemoSignupPlan(plan.toLowerCase() as OwnerPlanCode)
    setSelectedPlan(null)
    resetMessages()
    setScreen('owner-register')
  }

  const openLogin = () => {
    resetMessages()
    setShowPassword(false)
    setScreen('login')
  }

  const validatePassword = (values: FormData, errors: Record<string, string>) => {
    const password = String(values.get('password') ?? '')
    const confirmation = String(values.get('confirmPassword') ?? '')
    if (!isValidPassword(password)) {
      errors.password = 'Use a password between 12 and 128 characters.'
    }
    if (!confirmation || confirmation !== password) {
      errors.confirmPassword = 'Confirm password must match the password.'
    }
  }

  const submitRenterRegistration = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const nickname = String(values.get('nickname') ?? '').trim().replace(/\s+/g, ' ')
    const email = String(values.get('email') ?? '').trim()
    const errors: Record<string, string> = {}
    if (nickname.length < 2 || nickname.length > 30) errors.nickname = 'Enter a nickname between 2 and 30 characters.'
    if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'
    validatePassword(values, errors)
    setFieldErrors(errors)
    if (Object.keys(errors).length) return
    if (!connected) {
      onEnterRenter('', 'Renter sample preview opened. No account was created or information stored.')
      return
    }
    void establishSession('/api/v1/auth/renter/register', email, String(values.get('password') ?? ''))
      .then(onRenterAuthenticated)
      .catch((error) => setFormMessage(formatUserError(error, 'Unable to create your renter account. Please try again.')))
  }

  const continueOwnerAccount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const account = {
      fullName: String(values.get('fullName') ?? '').trim().replace(/\s+/g, ' '),
      nickname: String(values.get('nickname') ?? '').trim().replace(/\s+/g, ' '),
      email: String(values.get('email') ?? '').trim(),
      phone: String(values.get('phone') ?? '').trim(),
    }
    const errors: Record<string, string> = {}
    if (Array.from(account.fullName.matchAll(/\p{L}/gu)).length < 3 || !/^[\p{L}][\p{L}\s.'-]{1,78}[\p{L}]$/u.test(account.fullName)) {
      errors.fullName = 'Enter your full name using at least 3 letters.'
    }
    if (account.nickname.length < 2 || account.nickname.length > 30) errors.nickname = 'Enter a nickname between 2 and 30 characters.'
    if (!isValidEmail(account.email)) errors.email = 'Enter a valid email address.'
    if (!isValidPhilippinePhone(account.phone)) errors.phone = 'Enter a Philippine mobile number, such as 09XXXXXXXXX or +639XXXXXXXXX.'
    validatePassword(values, errors)
    setFieldErrors(errors)
    if (Object.keys(errors).length) return
    setOwnerAccount(account)
    setOwnerStep(2)
    resetMessages()
  }

  const continuePropertyDetails = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const details: PropertyDetails = {
      name: String(values.get('propertyName') ?? '').trim(),
      address: String(values.get('address') ?? '').trim(),
      city: String(values.get('city') ?? '').trim(),
      province: String(values.get('province') ?? '').trim(),
      roomCount: String(values.get('roomCount') ?? ''),
      propertyType: String(values.get('propertyType') ?? ''),
      rentRange: String(values.get('rentRange') ?? ''),
      description: String(values.get('description') ?? '').trim(),
    }
    const errors: Record<string, string> = {}
    if (details.name.length < 3) errors.propertyName = 'Enter a boarding-house name with at least 3 characters.'
    if (details.address.length < 8) errors.address = 'Enter a complete street or property address.'
    if (details.city.length < 2) errors.city = 'Enter the city or municipality.'
    if (details.province.length < 2) errors.province = 'Enter the province or region.'
    if (!details.roomCount) errors.roomCount = 'Choose the closest room-count range.'
    if (!details.propertyType) errors.propertyType = 'Choose a property type.'
    if (!details.rentRange) errors.rentRange = 'Choose an estimated monthly rent range.'
    if (details.description.length < 25) errors.description = 'Add a short description of at least 25 characters.'
    setFieldErrors(errors)
    if (Object.keys(errors).length) return
    setProperty(details)
    setOwnerStep(3)
    resetMessages()
  }

  const handleDocument = (kind: DocumentKind, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
    if (!acceptedExtensions.includes(extension)
      || Boolean(file.type) && !extensionMimeTypes[extension]?.includes(file.type)) {
      setFieldErrors((current) => ({ ...current, [kind]: 'Choose a JPG, JPEG, PNG, or PDF file.' }))
      event.target.value = ''
      return
    }
    if (file.size > documentLimit) {
      setFieldErrors((current) => ({ ...current, [kind]: 'File is larger than the 10 MB limit. Choose a smaller document.' }))
      event.target.value = ''
      return
    }
    setDocuments((current) => ({ ...current, [kind]: { name: file.name, size: file.size, file } }))
    setFieldErrors((current) => {
      const next = { ...current }
      delete next[kind]
      return next
    })
    setFormMessage('')
  }

  const goToReview = () => {
    const errors: Record<string, string> = {}
    if (!documents.governmentId) errors.governmentId = 'Please upload a valid government-issued ID.'
    if (!documents.ownershipProof) errors.ownershipProof = 'Please upload proof of ownership or authorization.'
    setFieldErrors(errors)
    if (Object.keys(errors).length) return
    setOwnerStep(4)
    resetMessages()
  }

  const submitOwnerApplication = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!confirmedAccurate) {
      setFieldErrors({ confirmation: 'Confirm that the information you provided is accurate before submitting.' })
      return
    }
    setFieldErrors({})
    setFormMessage('Backend unavailable in this frontend-only demo. Your application and documents were not submitted or saved. Open the owner sample preview to explore Boardly.')
  }

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const email = String(values.get('email') ?? '').trim()
    const password = String(values.get('password') ?? '')
    const errors: Record<string, string> = {}
    if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'
    if (!password) errors.password = 'Enter a password to continue.'
    setFieldErrors(errors)
    if (Object.keys(errors).length) return
    setFormMessage('')
    if (!connected) {
      onEnterRenter('', 'Demo log-in opened the renter preview. No account was authenticated or information stored.')
      return
    }
    try {
      const result = await establishSession('/api/v1/auth/login', email, password)
      if (result.platform_role === 'renter') onRenterAuthenticated(result)
      else onOwnerAuthenticated(result)
    } catch (error) {
      setFormMessage(formatUserError(error, 'Unable to sign in. Please check your connection and try again.'))
    }
  }

  const submitPasswordResetRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const email = String(values.get('email') ?? '').trim()
    if (!isValidEmail(email)) {
      setFieldErrors({ email: 'Enter a valid email address.' })
      return
    }
    setFieldErrors({})
    setFormMessage('')
    try {
      const result = await requestPasswordReset(email)
      setFormMessage(result.message)
    } catch (error) {
      setFormMessage(formatUserError(error, 'Unable to request a password reset. Please try again.'))
    }
  }

  const submitPasswordReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const errors: Record<string, string> = {}
    validatePassword(values, errors)
    setFieldErrors(errors)
    if (!resetToken) {
      setFormMessage('This password reset link is missing or invalid. Request a new link to continue.')
      return
    }
    if (Object.keys(errors).length) return
    setFormMessage('')
    try {
      await confirmPasswordReset(resetToken, String(values.get('password') ?? ''))
      setResetToken('')
      setScreen('login')
      setFormMessage('Your password was updated. Sign in with your new password.')
    } catch (error) {
      setFormMessage(formatUserError(error, 'This password reset link is invalid or expired. Request a new link to continue.'))
    }
  }

  const submitOwnerRegistration = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (connected) {
      setFormMessage(PILOT_INVITATION_MESSAGE)
      return
    }
    const values = new FormData(event.currentTarget)
    const email = String(values.get('email') ?? '').trim()
    const password = String(values.get('password') ?? '')
    const confirmation = String(values.get('confirmPassword') ?? '')
    const errors: Record<string, string> = {}
    if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'
    if (!isValidPassword(password)) errors.password = 'Use a password between 12 and 128 characters.'
    if (password !== confirmation) errors.confirmPassword = 'Confirm password must match the password.'
    setFieldErrors(errors)
    if (Object.keys(errors).length) return
    setScreen('owner-demo-verification')
    return
  }

  const selectLoginExperience = (role: SignupRole) => {
    if (role === 'renter') {
      if (connected) setScreen('register')
      else onEnterRenter('', 'You are viewing the renter preview. No account was authenticated.')
      return
    }
    setScreen('owner-access')
  }

  const renderError = (field: string) => fieldErrors[field]
    ? <span className="auth-field-error" role="alert">{fieldErrors[field]}</span>
    : null

  const passwordFields = (confirmPassword = true) => <>
    <label className="auth-label">Password
      <span className="auth-password-wrap">
        <input name="password" type={showPassword ? 'text' : 'password'} autoComplete={screen === 'login' ? 'current-password' : 'new-password'} required />
        <button className="auth-show-password" type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
      </span>
      {renderError('password')}
      {screen !== 'login' && <small>Use 12 to 128 characters. No special character pattern is required.</small>}
    </label>
    {confirmPassword && <label className="auth-label">Confirm password
      <input name="confirmPassword" type="password" autoComplete="new-password" required />
      {renderError('confirmPassword')}
    </label>}
  </>

  const documentUpload = (kind: DocumentKind, title: string, required: boolean) => {
    const uploaded = documents[kind]
    return <div className="document-upload" key={kind}>
      <div className="document-upload-heading"><span><strong>{title}</strong>{required && <em>Required</em>}{!required && <em>Optional</em>}</span>
        {uploaded && <span className="document-pending">Local preview</span>}
      </div>
      <p>JPG, JPEG, PNG, or PDF · Maximum file size 10 MB</p>
      <input
        ref={(element) => { fileInputs.current[kind] = element }}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
        onChange={(event) => handleDocument(kind, event)}
        aria-label={`Upload ${title}`}
      />
      {uploaded ? <div className="uploaded-document">
        <span className="document-file-mark">{uploaded.name.split('.').pop()?.toUpperCase()}</span>
        <span className="uploaded-document-info"><strong>{uploaded.name}</strong><small>{formatFileSize(uploaded.size)} · Stored in this page only</small></span>
        <button type="button" onClick={() => fileInputs.current[kind]?.click()}>Replace</button>
        <button type="button" aria-label={`Remove ${title}`} onClick={() => {
          setDocuments((current) => ({ ...current, [kind]: null }))
          if (fileInputs.current[kind]) fileInputs.current[kind]!.value = ''
        }}>Remove</button>
      </div> : <button className="document-choose-button" type="button" onClick={() => fileInputs.current[kind]?.click()}>Choose file</button>}
      {renderError(kind)}
    </div>
  }

  if (connected && !sessionRestored) return <div className="auth-shell"><main className="auth-card" role="status" aria-live="polite"><h1>Checking your Boardly session…</h1><p>Please wait while Boardly checks your signed-in session.</p></main></div>

  if (screen === 'landing') return <div className="public-site">
    <header className="public-header">
      <a className="public-brand" href="#home" aria-label="Boardly home"><img src={boardlyLogo} alt="Boardly" /></a>
      <nav className="public-nav" aria-label="Main navigation">
        <a href="#home">Home</a><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="#pricing">Pricing</a>
      </nav>
      <div className="public-header-actions"><button className="public-login-button" type="button" onClick={openLogin}>Log in</button>{!connected && <button className="public-register-button" type="button" onClick={startRegistration}>Get started</button>}</div>
    </header>
    <main>
      <section className="landing-hero" id="home">
        <div className="landing-hero-copy">
          <span className="landing-kicker"><i /> MADE FOR BOARDING-HOUSE OWNERS</span>
          <h1>Manage your boarding house <span>smarter.</span></h1>
          <p>Boardly helps boarding-house owners manage rooms, tenants, payments, expenses, vacancies, and business performance in one simple platform.</p>
          <div className="landing-hero-actions">{!connected && <button className="public-register-button large" type="button" onClick={startRegistration}>Get started <span>→</span></button>}<button className="landing-secondary-button" type="button" onClick={openLogin}>Log in</button></div>
          <div className="landing-trust-row"><span><b>✓</b> Room &amp; tenant overview</span><span><b>✓</b> Rent &amp; expense tracking</span><span><b>✓</b> Vacancy management</span></div>
        </div>
        <div className="landing-visual" aria-label="Interactive 3D Boardly boarding-house and owner dashboard preview"
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect()
            const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
            const y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1
            event.currentTarget.style.setProperty('--scene-rotate-y', `${x * 10 - 8}deg`)
            event.currentTarget.style.setProperty('--scene-rotate-x', `${y * -6 + 8}deg`)
            event.currentTarget.style.setProperty('--dashboard-shift-x', `${x * 7}px`)
            event.currentTarget.style.setProperty('--dashboard-shift-y', `${y * 5}px`)
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.setProperty('--scene-rotate-y', '-8deg')
            event.currentTarget.style.setProperty('--scene-rotate-x', '8deg')
            event.currentTarget.style.setProperty('--dashboard-shift-x', '0px')
            event.currentTarget.style.setProperty('--dashboard-shift-y', '0px')
          }}>
          <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
          <div className="visual-property-scene" aria-hidden="true">
            <div className="visual-property-shadow" />
            <div className="visual-property-building">
              <div className="visual-roof" />
              <div className="visual-building-face">
                <span className="visual-building-sign">MAPLE HOUSE</span>
                <div className="visual-building-windows"><i /><i /><i /><i /><i /><i /></div>
                <div className="visual-building-door"><i /></div>
              </div>
              <div className="visual-building-side"><i /><i /><i /></div>
              <div className="visual-building-ground"><i /><i /><i /></div>
            </div>
            <span className="visual-property-pin pin-one">ROOMS <b>18</b></span>
            <span className="visual-property-pin pin-two">OCCUPANCY <b>82%</b></span>
          </div>
          <div className="visual-dashboard-window">
            <div className="visual-window-top"><span className="visual-dots"><i /><i /><i /></span><span>Maple House <b>⌄</b></span><span className="visual-avatar">JD</span></div>
            <div className="visual-window-content"><div className="visual-greeting"><span>OWNER OVERVIEW</span><strong>Good morning, Jamie <i>✦</i></strong><small>Here’s how your property is doing.</small></div>
              <div className="visual-stat-grid"><div><span>OCCUPANCY</span><strong>82<span>%</span></strong><i>↑ 8.2% this month</i></div><div><span>RENT COLLECTED</span><strong>₱42,500</strong><i>of ₱49,000 expected</i></div><div><span>AVAILABLE ROOMS</span><strong>4 rooms</strong><i>Ready for tenants</i></div></div>
              <div className="visual-dashboard-note"><span>PROPERTY SNAPSHOT</span><strong>Everything for Maple House, in one clear view.</strong><i><b /> 6 rooms available for move-in</i></div>
              <div className="visual-bottom"><span><i className="visual-legend-blue" /> Income</span><span><i className="visual-legend-lilac" /> Expenses</span><strong><b>●</b> 18 rooms occupied</strong></div>
            </div>
          </div>
          <div className="visual-float-card"><span className="visual-float-icon">⌂</span><span><small>MONTHLY ESTIMATE</small><strong>₱33,750 <i>↑</i></strong></span></div>
        </div>
      </section>
      <section className="landing-proof"><span>ONE CLEAR VIEW OF YOUR PROPERTY</span><div><b>Rooms</b><i /><b>Tenants</b><i /><b>Payments</b><i /><b>Expenses</b><i /><b>Performance</b></div></section>
      <section className="landing-features" id="features"><div className="landing-section-heading"><span>LESS GUESSWORK, MORE CLARITY</span><h2>Everything your property needs, <em>all in one place.</em></h2><p>Spend less time juggling lists and more time taking care of the people who call your property home.</p></div><div className="landing-feature-grid">{featureItems.map((feature) => <article className="landing-feature-card tilt-card" key={feature.number}><span>{feature.number}</span><h3>{feature.title}</h3><p>{feature.description}</p><i>↗</i></article>)}</div></section>
      <section className="landing-process" id="how-it-works"><div className="landing-section-heading"><span>A SIMPLE PLACE TO START</span><h2>From setup to a clearer picture.</h2><p>Set up your property and bring the day-to-day details together.</p></div><div className="process-steps">{['Create your owner account', 'Register your boarding house', 'Add rooms and tenants', 'Track rent and expenses', 'Monitor performance'].map((step, index) => <div className="process-step" key={step}><span>{String(index + 1).padStart(2, '0')}</span><i /><strong>{step}</strong></div>)}</div></section>
      <section className="landing-pricing" id="pricing">
        <div className="pricing-heading">
          <span>STRAIGHTFORWARD PLANS FOR OWNERS</span>
          <h2>Run your boarding house with <em>more clarity.</em></h2>
          <p>Spend less time keeping track of the details and get a clearer view of rent, expenses, and vacancies as your business grows.</p>
        </div>
        <div className="pricing-grid">
          {pricingPlans.map((plan) => (
            <article className={`pricing-plan tilt-card${plan.name === 'PREMIUM' ? ' pricing-plan-featured' : ''}`} key={plan.name}>
              {plan.name === 'PREMIUM' && <span className="pricing-popular">Most Popular</span>}
              <div className="pricing-plan-title">
                <h3>{plan.name}</h3>
                <p>{plan.description}</p>
              </div>
              <div className="pricing-price"><strong>{plan.price}</strong><span>per month</span></div>
              <ul>
                {plan.features.map((feature, index) => (
                  <li className={index === 0 && plan.name !== 'FREE' ? 'pricing-includes' : ''} key={feature}>
                    <span aria-hidden="true">{index === 0 && plan.name !== 'FREE' ? '↳' : '✓'}</span>{feature}
                  </li>
                ))}
              </ul>
              <button
                className={`pricing-cta${plan.name === 'PREMIUM' ? ' pricing-cta-featured' : ''}`}
                type="button"
                disabled={connected}
                onClick={plan.name === 'FREE'
                  ? startOwnerRegistration
                  : () => setSelectedPlan(plan.name)}
              >
                {connected ? 'Unavailable for pilot' : plan.action}
              </button>
              {plan.name === 'FREE' && <small className="pricing-card-note">No credit card required.</small>}
            </article>
          ))}
        </div>
        <div className="pricing-reassurance">
          <span className="pricing-reassurance-icon" aria-hidden="true">↗</span>
          <div>
            <h3>Start free. Upgrade when you need more.</h3>
            <p>Boardly lets boarding-house owners start with essential management tools for free. As their business grows, they can upgrade to access advanced financial management and AI-assisted features.</p>
          </div>
        </div>
        <p className="pricing-disclaimer">Prices shown are monthly. Pro and Premium selections use a demo signup and sample workspace; no account, payment, or subscription is created.</p>
        <button className="pricing-dashboard-preview" type="button" onClick={() => onPreviewOwner('free')}>Preview Free owner dashboard (mock data)</button>
      </section>
      {selectedPlan && !connected && <div className="pricing-modal-backdrop" onMouseDown={(event) => {
        if (event.target === event.currentTarget) setSelectedPlan(null)
      }}>
        <section className="pricing-modal" role="dialog" aria-modal="true" aria-labelledby="pricing-modal-title">
          <button className="pricing-modal-close" type="button" aria-label="Close plan confirmation" onClick={() => setSelectedPlan(null)}>×</button>
          <span className="pricing-modal-icon" aria-hidden="true">✓</span>
          <h2 id="pricing-modal-title">You selected the {selectedPlan} plan.</h2>
          <p>Continue through the demo owner signup and synthetic document review to open this plan's sample workspace.</p>
          <small>This is a mock-data preview. No payment or subscription will be created.</small>
          <button className="public-register-button large" type="button" onClick={() => { if (selectedPlan) startPaidPlanSignup(selectedPlan) }}>Create {selectedPlan} demo account</button>
        </section>
      </div>}
    </main>
    <footer className="public-footer"><span>Boardly · Boarding-house management, made clearer.</span><span>Frontend prototype · No real accounts or verification</span></footer>
  </div>

  if (screen === 'pending') return <div className="auth-shell">
    <header className="auth-topbar"><button className="auth-back-home" type="button" onClick={() => { resetMessages(); setScreen('landing') }}>← Back to home</button><img src={boardlyLogo} alt="Boardly" /></header>
    <main className="pending-page">
      <div className="pending-mark">✓</div><span className="auth-kicker">OWNER APPLICATION</span>
      <h1>Your owner application is being reviewed.</h1>
      <p>Thank you for registering with Boardly. We've received your information and verification documents. Your owner application will remain pending until a future secure verification process is connected.</p>
      <div className="pending-status"><span><i /> Verification Pending</span><small>Frontend preview · No documents were uploaded to a server</small></div>
      <div className="security-notice"><strong>This is not a verification decision.</strong><span>This prototype does not verify identity, approve owner applications, or create an authenticated account.</span></div>
      <button className="public-register-button" type="button" onClick={() => { resetMessages(); setScreen('landing') }}>Back to home</button>
    </main>
  </div>

  if (screen === 'owner-access') return <div className="auth-shell">
    <header className="auth-topbar"><button className="auth-back-home" type="button" onClick={openLogin}>← Back to log in</button><img src={boardlyLogo} alt="Boardly" /></header>
    <main className="pending-page">
      <div className="pending-mark">i</div><span className="auth-kicker">OWNER ACCESS</span>
      <h1>{connected ? 'Pilot enrollment is invitation-only.' : 'Owner sign-in isn’t connected yet.'}</h1>
      <p>{connected ? 'Sign in with your invited pilot owner account. New owner accounts require an invitation; public registration is unavailable.' : 'This frontend preview cannot authenticate an owner or look up an application status. Choosing “Continue as Owner” does not grant owner access.'}</p>
      {!connected && <><div className="security-notice"><strong>Want to explore the owner screens?</strong><span>Open the public sample dashboard preview. It uses mock data and is not an authenticated owner account.</span></div><button className="public-register-button" type="button" onClick={() => onPreviewOwner('free')}>Preview owner dashboard (mock data)</button></>}
      <button className="auth-back-home owner-access-back" type="button" onClick={openLogin}>Back to log in</button>
    </main>
  </div>

  if (screen === 'owner-register') return <div className="auth-shell">
    <header className="auth-topbar"><button className="auth-back-home" type="button" onClick={() => { resetMessages(); setScreen('landing') }}>Back to home</button><img src={boardlyLogo} alt="Boardly" /></header>
    <main className="auth-card auth-small-card">
      <span className="auth-kicker">OWNER ACCOUNT</span><h1>Create your owner account</h1>
      <p className="prototype-unavailable" role="note">This guided signup is a presentation demo. It does not create an account or save your information.</p>
      <p>Continue with fictional documents to preview the owner verification step and dashboard.</p>
      <form className="auth-form" onSubmit={submitOwnerRegistration} noValidate>
        <label className="auth-label">Email<input name="email" type="email" autoComplete="email" required />{renderError('email')}</label>
        {passwordFields()}
        {formMessage && <div className="auth-inline-notice" role="alert">{formMessage}</div>}
        <button className="public-register-button auth-full-button" type="submit">Create account</button>
      </form>
      <p className="auth-switch">Already registered? <button type="button" onClick={openLogin}>Log in</button></p>
      <p className="auth-demo-disclaimer">Account recovery works in connected mode. Demo preview accounts do not have saved credentials.</p>
    </main>
  </div>

  if (screen === 'owner-demo-verification') return <div className="auth-shell">
    <header className="auth-topbar"><button className="auth-back-home" type="button" onClick={() => setScreen('owner-register')}>← Back to signup</button><img src={boardlyLogo} alt="Boardly" /></header>
    <main className="auth-card auth-small-card">
      <span className="auth-kicker">OWNER VERIFICATION - DEMO</span><h1>Verification preview</h1>
      <p>Public sample identity and business documents were removed. This preview does not collect or verify documents, create an account, or change verification status.</p>
      <p className="auth-demo-disclaimer">Continue to the sample workspace to explore Boardly with fictional data.</p>
      <button className="public-register-button large auth-full-button" type="button" onClick={() => onPreviewOwner(demoSignupPlan)}>Continue to {demoSignupPlan === 'free' ? 'Free' : demoSignupPlan === 'pro' ? 'Pro' : 'Premium'} demo workspace</button>
    </main>
  </div>

  if (screen === 'forgot') return <div className="auth-shell">
    <header className="auth-topbar"><button className="auth-back-home" type="button" onClick={openLogin}>← Back to log in</button><img src={boardlyLogo} alt="Boardly" /></header>
    <main className="auth-card auth-small-card"><span className="auth-kicker">ACCOUNT HELP</span><h1>Password recovery</h1><p>{connected ? 'Enter your account email. If it matches an active account, Boardly will send a one-time reset link.' : 'Password recovery is available in connected mode. This static demo has no account credentials.'}</p>{connected && <form className="auth-form" onSubmit={(event) => void submitPasswordResetRequest(event)} noValidate><label className="auth-label">Email<input name="email" type="email" autoComplete="email" required />{renderError('email')}</label>{formMessage && <div className="auth-inline-notice" role="status">{formMessage}</div>}<button className="public-register-button auth-full-button" type="submit">Send reset link</button></form>}<button className="auth-back-home" type="button" onClick={openLogin}>Return to log in</button></main>
  </div>

  if (screen === 'reset') return <div className="auth-shell">
    <header className="auth-topbar"><button className="auth-back-home" type="button" onClick={openLogin}>← Back to log in</button><img src={boardlyLogo} alt="Boardly" /></header>
    <main className="auth-card auth-small-card"><span className="auth-kicker">ACCOUNT HELP</span><h1>Choose a new password</h1><p>The reset link works once and expires after 30 minutes.</p>{connected && <form className="auth-form" onSubmit={(event) => void submitPasswordReset(event)} noValidate><label className="auth-label">New password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />{renderError('password')}</label><label className="auth-label">Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />{renderError('confirmPassword')}</label>{formMessage && <div className="auth-inline-notice" role="status">{formMessage}</div>}<button className="public-register-button auth-full-button" type="submit">Update password</button></form>}{!connected && <p>Password reset is unavailable in this static demo.</p>}</main>
  </div>

  if (screen === 'login') return <div className="auth-shell">
    <header className="auth-topbar"><button className="auth-back-home" type="button" onClick={() => { resetMessages(); setScreen('landing') }}>← Back to home</button><img src={boardlyLogo} alt="Boardly" /></header>
    <main className="auth-card">
      <span className="auth-kicker">WELCOME TO BOARDLY</span><h1>Log in to your account</h1><p className="prototype-unavailable" role="note">{connected ? 'Sign in with your Boardly owner or renter account.' : 'Owner sign-in is unavailable because this static demo has no backend. Use the sample owner preview below.'}</p>
      <form className="auth-form" onSubmit={submitLogin} noValidate>
        <label className="auth-label">Email<input name="email" type="email" autoComplete="email" required />{renderError('email')}</label>
        {passwordFields(false)}
        {renderError('password')}
        <button className="auth-forgot-link" type="button" onClick={() => setScreen('forgot')}>Forgot password?</button>
        {Object.keys(fieldErrors).length > 0 && <span className="auth-field-error" role="alert">Please correct the highlighted fields.</span>}
        {formMessage && <div className="auth-inline-notice" role="status">{formMessage}</div>}
        <button className="public-register-button auth-full-button" type="submit">Log in</button>
      </form>
      <p className="auth-switch">Looking around first? <button type="button" onClick={() => selectLoginExperience('renter')}>{connected ? 'Create a renter account' : 'Open renter mock preview'}</button></p>
      {!connected && <div className="login-owner-preview"><p>Explore the owner workspace with fictional sample data.</p><button className="public-register-button" type="button" onClick={() => onPreviewOwner('free')}>Preview owner dashboard (mock data)</button></div>}
      {!connected && <p className="auth-switch">New to Boardly? <button type="button" onClick={startOwnerRegistration}>Create an owner account</button></p>}
    </main>
  </div>

  return <div className="auth-shell">
    <header className="auth-topbar"><button className="auth-back-home" type="button" onClick={() => { resetMessages(); setScreen('landing') }}>← Back to home</button><img src={boardlyLogo} alt="Boardly" /></header>
    <main className={`auth-card registration-card${signupRole === 'owner' ? ' owner-registration-card' : ''}`}>
      <span className="auth-kicker">JOIN BOARDLY</span><h1>Create your account</h1>
      <div className="role-selector" aria-label="Choose account experience">
        <button type="button" className={signupRole === 'renter' ? 'selected' : ''} onClick={() => { setSignupRole('renter'); resetMessages() }}>User / Renter <small>Find a room</small></button>
        <button type="button" className={signupRole === 'owner' ? 'selected' : ''} onClick={startOwnerRegistration}>Boarding-house Owner <small>Manage a property</small></button>
      </div>

      {signupRole === 'renter' ? <section className="registration-form-section">
        <h2>Renter account details</h2><p>Just the basics to explore the room-finder preview.</p>
        <form className="auth-form" onSubmit={submitRenterRegistration} noValidate>
          <label className="auth-label">Nickname<input name="nickname" autoComplete="nickname" required minLength={2} maxLength={30} />{renderError('nickname')}</label>
          <label className="auth-label">Email<input name="email" type="email" autoComplete="email" required />{renderError('email')}</label>
          {passwordFields()}
          {Object.keys(fieldErrors).length > 0 && <span className="auth-field-error" role="alert">Please correct the highlighted fields before continuing.</span>}
          <button className="public-register-button auth-full-button" type="submit">Continue to room finder</button>
        </form>
      </section> : <>
        <div className="owner-stepper" aria-label="Owner application steps">
          {['Account', 'Property', 'Verification', 'Review', 'Submitted'].map((label, index) => {
            const stepNumber = index + 1
            const isDone = ownerStep > Math.min(stepNumber, 4)
            const isCurrent = ownerStep === stepNumber
            return <div className={`owner-step${isDone ? ' done' : ''}${isCurrent ? ' current' : ''}`} key={label}><span>{isDone ? '✓' : stepNumber}</span><small>{label}</small></div>
          })}
        </div>
        {ownerStep === 1 && <section className="registration-form-section">
          <h2>Account information</h2><p>These details help identify the operator responsible for this application.</p>
          <form className="auth-form owner-form-grid" onSubmit={continueOwnerAccount} noValidate>
            <label className="auth-label">Full name<input name="fullName" autoComplete="name" required />{renderError('fullName')}</label>
            <label className="auth-label">Nickname<input name="nickname" autoComplete="nickname" required minLength={2} maxLength={30} />{renderError('nickname')}</label>
            <label className="auth-label">Email<input name="email" type="email" autoComplete="email" required />{renderError('email')}</label>
            <label className="auth-label">Phone number<input name="phone" type="tel" autoComplete="tel" required placeholder="09XXXXXXXXX or +639XXXXXXXXX" />{renderError('phone')}</label>
            {passwordFields()}
            {Object.keys(fieldErrors).length > 0 && <span className="auth-field-error owner-form-wide" role="alert">Please correct the highlighted fields to continue.</span>}
            <button className="public-register-button auth-full-button owner-form-wide" type="submit">Continue to property details <span>→</span></button>
          </form>
        </section>}
        {ownerStep === 2 && <section className="registration-form-section">
          <h2>Boarding-house information</h2><p>Tell us about the property you operate. Please provide realistic details.</p>
          <form className="auth-form owner-form-grid" onSubmit={continuePropertyDetails} noValidate>
            <label className="auth-label owner-form-wide">Boarding-house name<input name="propertyName" required defaultValue={property.name} />{renderError('propertyName')}</label>
            <label className="auth-label owner-form-wide">Complete property address<input name="address" autoComplete="street-address" required defaultValue={property.address} />{renderError('address')}</label>
            <label className="auth-label">City / municipality<input name="city" required defaultValue={property.city} />{renderError('city')}</label>
            <label className="auth-label">Province<input name="province" required defaultValue={property.province} />{renderError('province')}</label>
            <label className="auth-label">Number of rooms<select name="roomCount" required defaultValue={property.roomCount}><option value="">Select range</option><option>1–5</option><option>6–10</option><option>11–20</option><option>21+</option></select>{renderError('roomCount')}</label>
            <label className="auth-label">Property type<select name="propertyType" required defaultValue={property.propertyType}><option value="">Select type</option><option>Boarding House</option><option>Dormitory</option><option>Bedspace</option><option>Other</option></select>{renderError('propertyType')}</label>
            <label className="auth-label owner-form-wide">Monthly rental price range<select name="rentRange" required defaultValue={property.rentRange}><option value="">Select a range</option><option>Below ₱5,000</option><option>₱5,000–₱8,000</option><option>₱8,001–₱12,000</option><option>₱12,001–₱20,000</option><option>Above ₱20,000</option></select>{renderError('rentRange')}</label>
            <label className="auth-label owner-form-wide">Boarding-house description<textarea name="description" minLength={25} maxLength={500} rows={4} required defaultValue={property.description} placeholder="Describe your rooms, shared spaces, and what makes the property a good place to stay." />{renderError('description')}<small>At least 25 characters; up to 500.</small></label>
            {Object.keys(fieldErrors).length > 0 && <span className="auth-field-error owner-form-wide" role="alert">Please correct the highlighted property details.</span>}
            <div className="owner-form-actions owner-form-wide"><button className="auth-secondary-button" type="button" onClick={() => { setOwnerStep(1); resetMessages() }}>Back</button><button className="public-register-button" type="submit">Continue to verification <span>→</span></button></div>
          </form>
        </section>}
        {ownerStep === 3 && <section className="registration-form-section">
          <h2>Verification information</h2><p>Documents remain in this page's local memory. Nothing is uploaded or verified in this prototype.</p>
          <div className="document-upload-list">
            {documentUpload('governmentId', 'Government-issued ID', true)}
            {documentUpload('ownershipProof', 'Proof of ownership or authorization to operate', true)}
            {documentUpload('permit', 'Property / business permit', false)}
          </div>
          <div className="security-notice"><strong>Your documents will be reviewed after submission.</strong><span>Verification Pending. This frontend does not inspect, verify, or approve identity or property documents.</span></div>
          <div className="owner-form-actions"><button className="auth-secondary-button" type="button" onClick={() => { setOwnerStep(2); resetMessages() }}>Back</button><button className="public-register-button" type="button" onClick={goToReview}>Review application <span>→</span></button></div>
        </section>}
        {ownerStep === 4 && <section className="registration-form-section">
          <h2>Review your application</h2><p>Check the information before submitting it for future review.</p>
          <form className="auth-form" onSubmit={submitOwnerApplication} noValidate>
            <div className="review-section"><h3>Account information</h3><dl><div><dt>Full name</dt><dd>{ownerAccount.fullName}</dd></div><div><dt>Nickname</dt><dd>{ownerAccount.nickname}</dd></div><div><dt>Email</dt><dd>{ownerAccount.email}</dd></div><div><dt>Phone</dt><dd>{ownerAccount.phone}</dd></div></dl></div>
            <div className="review-section"><h3>Property information</h3><dl><div><dt>Boarding house</dt><dd>{property.name}</dd></div><div><dt>Address</dt><dd>{property.address}, {property.city}, {property.province}</dd></div><div><dt>Number of rooms</dt><dd>{property.roomCount}</dd></div><div><dt>Property type</dt><dd>{property.propertyType}</dd></div><div><dt>Rental range</dt><dd>{property.rentRange}</dd></div></dl></div>
            <div className="review-section"><h3>Verification documents</h3><dl><div><dt>Government ID</dt><dd>{documents.governmentId ? `Selected · ${documents.governmentId.name}` : 'Not uploaded'}</dd></div><div><dt>Ownership / authorization</dt><dd>{documents.ownershipProof ? `Selected · ${documents.ownershipProof.name}` : 'Not uploaded'}</dd></div><div><dt>Permit</dt><dd>{documents.permit ? `Selected · ${documents.permit.name}` : 'Not provided (optional)'}</dd></div></dl></div>
            <label className="confirm-accuracy"><input type="checkbox" checked={confirmedAccurate} onChange={(event) => setConfirmedAccurate(event.target.checked)} /><span>I confirm that the information I provided is accurate.</span></label>
            {renderError('confirmation')}
            {formMessage && <div className="auth-inline-notice" role="status">{formMessage}</div>}
            <div className="owner-form-actions"><button className="auth-secondary-button" type="button" onClick={() => { setOwnerStep(3); resetMessages() }}>Back</button><button className="public-register-button" type="submit">Submit for Verification</button></div>
          </form>
        </section>}
      </>}
      <p className="auth-demo-disclaimer">Frontend prototype only. Validation is not authentication or identity verification. Passwords and documents are not sent or stored.</p>
      <p className="auth-switch">Already have an account? <button type="button" onClick={openLogin}>Log in</button></p>
    </main>
  </div>
}

export default AuthExperience

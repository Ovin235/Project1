import React from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { getUserProfile, setUserProfile, getAccounts, upsertAccount } from '../lib/storage'
import { getUsers } from '../lib/api'
import { hashPassword } from '../lib/security'
import dayjs from 'dayjs'

export const SignIn: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = React.useState<string>(searchParams.get('email') || '')
  const [password, setPassword] = React.useState<string>('')
  const [error, setError] = React.useState<string>('')
  // kept for potential future validation/errors
  // const [error, setError] = React.useState<string>('')

  const { data: usersData } = useQuery({ queryKey: ['users'], queryFn: getUsers })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const normalized = email.trim().toLowerCase()
    const passwordHash = await hashPassword(password)
    const profile = getUserProfile()
    const whitelist = usersData?.items || []

    const wlUser = whitelist.find(u => u.email.toLowerCase() === normalized)
    if (wlUser) {
      if (wlUser.passwordHash === passwordHash) {
        // Check if we already have a local account saved for stable userId
        const existingAccounts = getAccounts()
        let acc = existingAccounts.find(a => a.email.toLowerCase() === normalized)
        if (!acc) {
          const localPart = normalized.split('@')[0]
          const firstGuess = localPart.replace(/[^a-z0-9]+/gi, ' ').trim()
          const firstName = firstGuess ? firstGuess.charAt(0).toUpperCase() + firstGuess.slice(1) : 'User'
          acc = {
            id: crypto.randomUUID(),
            email: normalized,
            firstname: firstName,
            lastname: '',
            phone: '',
            createdAt: dayjs().toISOString(),
            passwordHash: wlUser.passwordHash,
          }
          upsertAccount(acc)
        }
        if (!profile || profile.email.toLowerCase() !== normalized) {
          setUserProfile({
            id: acc.id,
            email: acc.email,
            firstname: acc.firstname,
            lastname: acc.lastname,
            phone: acc.phone,
            createdAt: acc.createdAt,
          })
        }
        navigate('/account')
        return
      } else {
        setError('Incorrect email or password')
        return
      }
    }

    // Check locally created accounts
    const accounts = getAccounts()
    const acc = accounts.find(a => a.email.toLowerCase() === normalized)
    if (acc && acc.passwordHash === passwordHash) {
      if (!profile || profile.email.toLowerCase() !== normalized) {
        setUserProfile({
          id: acc.id,
          email: acc.email,
          firstname: acc.firstname,
          lastname: acc.lastname,
          phone: acc.phone,
          createdAt: acc.createdAt,
        })
      }
      navigate('/account')
      return
    }

    // No existing account: suggest creating one
    navigate(`/create-account?email=${encodeURIComponent(normalized)}`)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow">
        <div className="max-w-md mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Sign in</h1>
            <p className="mt-2 text-gray-600">Enter your email and password to access your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 input-primary w-full"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1 input-primary w-full"
              />
              {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
            </div>

            <button type="submit" className="btn-primary w-full">Continue</button>

            <div className="text-center text-sm text-gray-600">
              Don&apos;t have an account?{' '}
              <Link
                to={`/create-account${email ? `?email=${encodeURIComponent(email.trim())}` : ''}`}
                className="text-primary-600 hover:text-primary-700"
              >
                Create one
              </Link>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}

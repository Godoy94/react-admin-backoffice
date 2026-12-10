import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { resetDb, setLatency } from '../services/api'

beforeEach(() => {
  setLatency(0)
  resetDb()
  localStorage.clear()
})

afterEach(() => cleanup())

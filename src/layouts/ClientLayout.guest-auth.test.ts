// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ClientLayout from '@/layouts/ClientLayout.vue'
import { useAuthStore } from '@/stores/auth.store'

afterEach(() => {
  localStorage.clear()
})

describe('ClientLayout public auth initialization', () => {
  it.each(['fresh', 'bootstrapping', 'failed', 'authenticated', 'hinted'] as const)(
    'resolves only a fresh no-hint visitor as guest: %s',
    (state) => {
      const pinia = createPinia()
      const auth = useAuthStore(pinia)
      const bootstrap = vi.spyOn(auth, 'ensureBootstrapped').mockResolvedValue()
      if (state === 'bootstrapping') auth.isBootstrapping = true
      if (state === 'failed') auth.bootstrapError = new Error('offline')
      if (state === 'authenticated') auth.status = 'authenticated'
      if (state === 'hinted') localStorage.setItem('bookora.session_hint', '1')
      const wrapper = mount(ClientLayout, {
        global: {
          plugins: [pinia],
          stubs: {
            ClientHeader: true,
            ClientFooter: true,
            RouterView: true,
            MembershipCelebrationHost: true,
          },
        },
      })
      expect(auth.status).toBe(
        state === 'fresh' ? 'anonymous' : state === 'authenticated' ? 'authenticated' : 'unknown',
      )
      expect(bootstrap).toHaveBeenCalledTimes(state === 'hinted' ? 1 : 0)
      wrapper.unmount()
    },
  )
})

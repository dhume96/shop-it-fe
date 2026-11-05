import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { PostHog } from 'posthog-js'

const FeatureFlagsContext = createContext<PostHog | null>(null)

interface FeatureFlagsProviderProps {
  children: ReactNode
}

export function FeatureFlagsProvider({ children }: FeatureFlagsProviderProps) {
  const [posthog, setPosthog] = useState<PostHog | null>(null)

  useEffect(() => {
    const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN
    const host = import.meta.env.VITE_POSTHOG_HOST

    if (!token || !host) {
      console.error(
        'PostHog feature flags are disabled. Set VITE_POSTHOG_PROJECT_TOKEN and VITE_POSTHOG_HOST.',
      )
      return
    }

    let active = true

    void import('posthog-js')
      .then(({ default: client }) => {
        if (!active) return

        client.init(token, {
          api_host: host,
          autocapture: false,
          capture_pageview: false,
          capture_pageleave: false,
          disable_session_recording: true,
          disable_surveys: true,
          disable_surveys_automatic_display: true,
          opt_out_capturing_by_default: true,
        })
        setPosthog(client)
      })
      .catch((error: unknown) => {
        console.error('Failed to initialize PostHog feature flags.', error)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <FeatureFlagsContext.Provider value={posthog}>
      {children}
    </FeatureFlagsContext.Provider>
  )
}

export function useFeatureFlagEnabled(flag: string): boolean | undefined {
  const posthog = useContext(FeatureFlagsContext)
  const [enabled, setEnabled] = useState<boolean>()

  useEffect(() => {
    if (!posthog) {
      setEnabled(undefined)
      return
    }

    const updateFlag = () => {
      setEnabled(posthog.isFeatureEnabled(flag, { send_event: false }))
    }

    const unsubscribe = posthog.onFeatureFlags(updateFlag)
    updateFlag()

    return unsubscribe
  }, [flag, posthog])

  return enabled
}

import { useCallback, useEffect, useRef } from 'react'

export function useDebouncedCallback<CallbackArguments extends unknown[]>(
  callback: (...callbackArguments: CallbackArguments) => void,
  delayInMilliseconds: number,
) {
  const latestCallbackRef = useRef(callback)
  const pendingTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    latestCallbackRef.current = callback
  }, [callback])

  const cancel = useCallback(() => {
    clearTimeout(pendingTimeoutRef.current)
  }, [])

  const debouncedCallback = useCallback(
    (...callbackArguments: CallbackArguments) => {
      cancel()
      pendingTimeoutRef.current = setTimeout(() => {
        latestCallbackRef.current(...callbackArguments)
      }, delayInMilliseconds)
    },
    [cancel, delayInMilliseconds],
  )

  useEffect(() => cancel, [cancel])

  return { debouncedCallback, cancel }
}

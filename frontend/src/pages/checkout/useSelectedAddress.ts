import { useEffect, useState } from 'react'
import { accountApi, type Address } from '@/services/account'
import { useCheckoutStore } from '@/store/checkoutStore'

/** The address chosen in step 1; null while loading or if it no longer exists. */
export function useSelectedAddress(): Address | null {
  const addressId = useCheckoutStore((s) => s.addressId)
  const [address, setAddress] = useState<Address | null>(null)

  useEffect(() => {
    if (!addressId) return
    let live = true
    accountApi
      .listAddresses()
      .then((list) => live && setAddress(list.find((a) => a.id === addressId) ?? null))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [addressId])

  return address
}

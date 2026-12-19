"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { CccpHomepage } from "@/components/home/cccp-homepage"
import { useSession } from "@/lib/auth-client"

export default function HomePage() {
  const router = useRouter()
  const { data: session } = useSession()

  // Someone who is already signed in belongs in the dashboard.
  useEffect(() => {
    if (session?.user) {
      router.push("/dashboard")
    }
  }, [session, router])

  return <CccpHomepage />
}

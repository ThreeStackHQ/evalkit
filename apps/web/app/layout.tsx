import type { Metadata } from "next"
import type { ReactNode } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "EvalKit — CI/CD for your AI features",
  description: "Write test cases in a web UI, run on every commit. Know when your prompts break before your users do.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

"use client"

export default function ErrorPage({ error }: { error: Error }) {
  console.error(error)
  return <p>An error has occurred. Please try again later.</p>
}
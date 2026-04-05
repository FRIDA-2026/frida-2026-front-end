"use client"

export default function ErrorPage({ error }: { error:Error}) {
  return <p>An error has occurred: {error.message}</p>
}
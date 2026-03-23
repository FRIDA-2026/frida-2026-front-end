"use client"

export default function ErrorPage({ error }: { error:Error}) {
  return <p>An error has occured: {error.message}</p>
}
"use client"

export default function ErrorPage({ error }: { error: Error }) {
  if (process.env.NODE_ENV === 'development') console.error(error);
  return <p>An error has occurred. Please try again later.</p>
}
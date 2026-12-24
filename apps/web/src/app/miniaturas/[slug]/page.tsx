"use client"

export const dynamic = "force-dynamic"

export default async function MiniaturaDetail({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  return (
    <section className="px-6 py-12 flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h2 className="font-heading text-3xl mb-2">Miniatura "{slug}"</h2>
      <p className="text-muted-foreground">Detalhes da miniatura em breve.</p>
    </section>
  )
}

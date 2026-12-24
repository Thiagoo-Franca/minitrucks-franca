"use client"

import { getFeaturedMiniatures, MiniaturaCard } from "@/modules/miniatures"

export function MiniaturesPage() {
  const miniatures = getFeaturedMiniatures()

  return (
    <section className="px-6 py-12">
      <h2 className="font-heading text-3xl mb-8">Catálogo de miniaturas</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {miniatures.map((miniatura) => (
          <MiniaturaCard key={miniatura.slug} miniatura={miniatura} />
        ))}
      </div>
    </section>
  )
}

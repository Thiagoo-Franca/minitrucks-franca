"use client"

import { getFeaturedMiniatures } from "@/modules/miniatures"
import { MiniaturaCard } from "@/modules/miniatures"
import { Button } from "@/components/ui/button"
import { Hero } from "./hero"

export function HomePage() {
  const featured = getFeaturedMiniatures()

  return (
    <section className="space-y-20">
      <Hero />

      <section className="px-6">
        <h2 className="font-heading text-3xl mb-8">Nossas miniaturas</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((miniatura) => (
            <MiniaturaCard key={miniatura.slug} miniatura={miniatura} />
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <Button onClick={() => {}}>Ver catálogo completo</Button>
        </div>
      </section>

      <section className="px-6 py-16 bg-secondary">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-heading text-3xl mb-6">Quem somos</h2>
          <p className="text-lg text-muted-foreground mb-8">
            A Minitrucks Franca reúne miniaturas de caminhões detalhadas em
            escala, produzidas com acabamento de colecionador. Conheça nossos
            modelos e monte sua coleção.
          </p>
          <Button className="px-8">Ver catálogo</Button>
        </div>
      </section>
    </section>
  )
}

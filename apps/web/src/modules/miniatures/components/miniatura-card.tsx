"use client"

import Link from "next/link"
import { type Miniatura } from "@/modules/miniatures"
import { Button } from "@/components/ui/button"

export function MiniaturaCard({ miniatura }: { miniatura: Miniatura }) {
  return (
    <Link href={`/miniaturas/${miniatura.slug}`} className="block">
      <div className="flex flex-col gap-3 rounded-lg border border-background p-4 hover:border-accent transition-colors">
        <div className="aspect-video rounded-md bg-muted" />
        <div>
          <h3 className="font-heading text-lg">{miniatura.nome}</h3>
          <p className="text-sm text-muted-foreground">
            {miniatura.modelo} • {miniatura.escala}
          </p>
        </div>
        <p className="text-sm font-medium">{miniatura.preco}</p>
        <Button size="sm" className="mt-auto">
          Ver detalhes
        </Button>
      </div>
    </Link>
  )
}

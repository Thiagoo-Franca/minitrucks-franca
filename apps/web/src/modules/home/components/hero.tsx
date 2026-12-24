"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export function Hero() {
  const router = useRouter()

  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-24">
      <h1 className="font-heading text-5xl font-bold leading-tight mb-6">
        Miniaturas de caminhões{" "}
        <span className="text-primary">para coleção</span>
      </h1>
      <p className="text-lg text-muted-foreground max-w-2xl mb-10">
        Modelos detalhados em escala, prontos para visitação e coleção.
      </p>
      <Button className="px-8" onClick={() => router.push("/miniaturas")}>
        Ver catálogo
      </Button>
      <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
        <span className="w-3 h-3 rounded-full bg-accent" />{" "}
        <span>Frete para todo o Brasil</span>
      </div>
    </div>
  )
}

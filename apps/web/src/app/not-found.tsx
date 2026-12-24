"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
      <h1 className="font-heading text-6xl font-bold mb-2">404</h1>
      <p className="mb-6 text-muted-foreground">Página não encontrada</p>
      <Link href="/" className="rounded-md border border-input bg-background px-4 py-2 text-sm hover:bg-accent transition-colors">
        Voltar para a home
      </Link>
    </div>
  )
}

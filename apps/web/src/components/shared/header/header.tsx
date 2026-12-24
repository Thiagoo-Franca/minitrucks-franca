"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { Menu, X, Home, Truck, Building2, Phone } from "lucide-react"
import { Logo } from "@/components/icons"

type SectionId = "home" | "miniaturas" | "sobre-nos" | "contato"

const navItems: { id: SectionId; label: string; icon: React.ElementType }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "miniaturas", label: "Miniaturas", icon: Truck },
  { id: "sobre-nos", label: "Sobre nós", icon: Building2 },
  { id: "contato", label: "Contato", icon: Phone },
]

const USER_NAME = "Thiago Franca"
const USER_INITIAL = USER_NAME.charAt(0).toUpperCase()

function UserAvatar({ size = 32 }: { size?: number }) {
  return (
    <div
      style={{ height: size, width: size }}
      className="flex items-center justify-center p-1 rounded-full bg-muted text-muted-foreground font-medium hover:bg-accent transition-colors"
    >
      {USER_INITIAL}
    </div>
  )
}

export function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [activeSection, setActiveSection] = useState<SectionId>("home")
  const menuRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace("#", "") as SectionId
      if (navItems.some((item) => item.id === hash)) {
        setActiveSection(hash)
      }
    }
    window.addEventListener("hashchange", onHashChange)
    const current = window.location.hash.replace("#", "") as SectionId
    if (navItems.some((item) => item.id === current)) {
      setActiveSection(current)
    }
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  // Fecha o menu ao clicar fora dele (no backdrop)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (backdropRef.current && !menuRef.current?.contains(event.target as Node)) {
        setMobileOpen(false)
      }
    }
    if (mobileOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.body.style.overflow = ""
    }
  }, [mobileOpen])

  const isActive = (id: SectionId) => activeSection === id

  const scrollToSection = (id: SectionId) => {
    setActiveSection(id)
    setMobileOpen(false)
    window.location.hash = id
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-background/80 bg-background/80 backdrop-blur">
      <div className="flex h-16 shrink-0 items-center justify-between px-6">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center"
          onClick={() => setMobileOpen(false)}
        >
          <Logo className="h-8 w-auto" />
        </Link>

        {/* Nav desktop — âncoras dentro da home */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.id}
                href={`#${item.id}`}
                onClick={() => scrollToSection(item.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-md transition-colors border-b-2 border-transparent",
                  isActive(item.id)
                    ? "text-primary border-primary"
                    : "text-foreground hover:text-accent",
                )}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* User (ícone + nome ao lado) + menu mobile */}
        <div className="flex items-center gap-3">
          <button
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-md text-foreground hover:bg-accent transition-colors"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Abrir menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="hidden md:flex items-center gap-2">
            <UserAvatar size={32} />
            <span className="text-xs font-medium text-foreground">{USER_NAME}</span>
          </div>

          {/* Backdrop escuro ao abrir o menu móvel */}
          {mobileOpen && (
            <>
              <div
                ref={backdropRef}
                className="fixed top-[4rem] left-0 right-0 bottom-0 z-[60] bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
                onClick={() => setMobileOpen(false)}
              />
              <div
                ref={menuRef}
                className="fixed top-[4rem] left-0 z-[61] flex flex-col w-full sm:w-[280px] bg-white border-l border-background/80 shadow-lg max-h-[calc(100vh-4rem)] overflow-y-auto animate-in fade-in-0 slide-in-from-left-2 duration-200"
                onClick={(e) => e.stopPropagation()}
              >
                <nav className="flex flex-col gap-1 px-6 pt-4 pb-6">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={() => scrollToSection(item.id)}
                        className={cn(
                          "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors border-l-3 border-transparent",
                          isActive(item.id)
                            ? "bg-primary/10 text-primary border-primary"
                            : "text-foreground hover:bg-muted hover:text-accent",
                        )}
                      >
                        <Icon size={18} />
                        {item.label}
                      </Link>
                    )
                  })}
                </nav>
                <div className="border-t border-background/80 pt-6 px-6">
                  <div className="flex items-center gap-2 mb-4">
                    <UserAvatar size={32} />
                    <span className="text-xs font-medium text-foreground">{USER_NAME}</span>
                  </div>
                  {!isLoggedIn && (
                    <div className="grid gap-2">
                      <Link
                        href="/login"
                        className="rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-medium hover:bg-accent transition-colors"
                      >
                        Entrar
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

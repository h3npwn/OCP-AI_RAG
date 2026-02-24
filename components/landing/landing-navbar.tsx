import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

interface LandingNavbarProps {
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
}

const navLinks = [
  { href: "#home", label: "HOME" },
  { href: "#about", label: "ABOUT" },
  { href: "#team", label: "TEAM" },
  { href: "#contact", label: "CONTACT" },
]

export function LandingNavbar({ mobileMenuOpen, setMobileMenuOpen }: LandingNavbarProps) {
  return (
    <>
      <nav className="p-3 md:p-4 flex justify-between items-center text-white border-b border-white/20 backdrop-blur-sm bg-black/10">
        <div className="w-24 sm:w-32 h-10 sm:h-12 relative">
          <Image
            src="/logo-white.svg"
            alt="OCP Group Logo"
            fill
            className="object-contain"
          />
        </div>

        <ul className="hidden md:flex space-x-6 lg:space-x-10 xl:space-x-15 text-sm font-medium tracking-wide items-center">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="hover:text-primary hover:underline underline-offset-4 transition-all duration-200"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <Button asChild variant="secondary" size="sm">
              <a href="/login">Log in</a>
            </Button>
          </li>
        </ul>

        <button
          className="md:hidden p-2 text-white hover:text-primary transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {mobileMenuOpen && (
        <div className="md:hidden absolute top-[60px] left-0 right-0 bg-black/95 backdrop-blur-md border-b border-white/10 z-50">
          <ul className="flex flex-col py-4 px-6 space-y-4 text-sm font-medium tracking-wide">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="block py-2 text-white hover:text-primary transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="pt-2">
              <Button asChild variant="secondary" size="sm" className="w-full">
                <a href="/login">Log in</a>
              </Button>
            </li>
          </ul>
        </div>
      )}
    </>
  )
}

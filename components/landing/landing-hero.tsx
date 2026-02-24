"use client"

import Image from "next/image"
import { useState } from "react"
import { LandingNavbar } from "./landing-navbar"
import { LandingAbout } from "./landing-about"
import { LandingTeam } from "./landing-team"
import { LandingContact } from "./landing-contact"

export function LandingHero() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <>
      <div className="relative min-h-screen overflow-x-hidden">
        <Image
          src="/agriculture-background.jpeg"
          alt="A vibrant green agricultural landscape"
          fill
          className="object-cover -z-10"
          priority
        />

        <div className="absolute inset-0 bg-linear-to-b from-black/50 via-black/40 to-black z-0" />

        <div className="relative z-10">
          <LandingNavbar mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />

          <div className="flex flex-col items-center justify-center min-h-[calc(100vh-96px)] text-white px-4 sm:px-6">
            <div className="max-w-5xl mx-auto text-center space-y-4 sm:space-y-6">
              <div className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-primary/20 backdrop-blur-sm rounded-full border border-primary/30 mb-2 sm:mb-4">
                <span className="text-xs sm:text-sm font-medium text-primary-foreground">
                  OCP Industrial AI Hackathon 2025
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extrabold leading-tight tracking-tight">
                TSP Pilot
                <span className="block text-primary">Assistant</span>
              </h1>

              <p className="text-base sm:text-lg md:text-xl text-gray-200 max-w-2xl mx-auto font-light px-2">
                Agentic conversational AI for TSP process operations. Query sensor data, 
                monitor KPIs, detect anomalies, and receive safe, actionable recommendations 
                in natural language.
              </p>
            </div>

            <a
              href="#about"
              className="absolute bottom-4 sm:bottom-2 animate-bounce text-3xl sm:text-4xl hover:text-primary transition-colors duration-200"
              aria-label="Scroll to about section"
            >
              ↓
            </a>
          </div>
        </div>
      </div>

      <LandingAbout />
      <LandingTeam />
      <LandingContact />
    </>
  )
}
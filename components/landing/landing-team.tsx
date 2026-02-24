import Image from "next/image"

const teamMembers = [
  {
    name: "Ahmad Bahja",
    role: "AI Developer",
    image: "/abahja.jpg",
  },
  {
    name: "Hatim Abdellaoui",
    role: "Full-Stack Developer",
    image: "/habdella.jpg",
  },
  {
    name: "Ayoub Diri",
    role: "AI Developer",
    image: "/adiri.jpg",
  },
  {
    name: "Mohammed Akarkaou",
    role: "Front-end Developer",
    image: "/makarkao.jpg",
  },
]

export function LandingTeam() {
  return (
    <section id="team" className="py-12 sm:py-16 md:py-24 px-4 sm:px-6 bg-zinc-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-size-[32px_32px] sm:bg-size-[64px_64px]" />
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-10 sm:mb-12 md:mb-16">
          <span className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 bg-primary/10 border border-primary/20 rounded-full text-primary text-xs sm:text-sm font-medium mb-3 sm:mb-4">
            The Builders
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
            Our <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-primary/60">Team</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto px-2">
            Engineers and developers building the future of industrial AI assistance
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {teamMembers.map((member, index) => (
            <div
              key={index}
              className="group relative bg-linear-to-b from-zinc-900/80 to-zinc-900/40 backdrop-blur-sm border border-white/5 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-6 text-center hover:border-primary/30 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10"
            >
              <div className="relative mb-3 sm:mb-4 md:mb-6">
                <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28 mx-auto relative rounded-xl sm:rounded-2xl overflow-hidden ring-2 ring-white/10 group-hover:ring-primary/50 transition-all duration-300">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="absolute -bottom-1 sm:-bottom-2 left-1/2 -translate-x-1/2 w-8 sm:w-12 h-0.5 sm:h-1 bg-linear-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <h3 className="text-sm sm:text-base md:text-lg font-semibold text-white mb-0.5 sm:mb-1 group-hover:text-primary transition-colors duration-300 truncate">
                {member.name}
              </h3>
              <p className="text-xs sm:text-sm text-gray-400 font-medium truncate">{member.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

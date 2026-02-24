import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Mail, MapPin, Phone } from "lucide-react"

const contactInfo = [
  {
    icon: Mail,
    title: "Email Us",
    content: "tsp-pilot@ocp.ma",
    href: "mailto:tsp-pilot@ocp.ma",
  },
  {
    icon: Phone,
    title: "Call Us",
    content: "+212 (523) 391-717",
    href: "tel:+212523391717",
  },
  {
    icon: MapPin,
    title: "Location",
    content: "OCP Group, Jorf Lasfar\nEl Jadida, Morocco",
  },
]

export function LandingContact() {
  return (
    <section id="contact" className="py-12 sm:py-16 md:py-24 px-4 sm:px-6 bg-linear-to-b from-zinc-950 to-black relative overflow-hidden">
      <div className="absolute top-1/2 left-0 w-36 sm:w-48 md:w-72 h-36 sm:h-48 md:h-72 bg-primary/5 rounded-full blur-3xl -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-36 sm:w-48 md:w-72 h-36 sm:h-48 md:h-72 bg-primary/5 rounded-full blur-3xl -translate-y-1/2" />

      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-10 sm:mb-12 md:mb-16">
          <span className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 bg-primary/10 border border-primary/20 rounded-full text-primary text-xs sm:text-sm font-medium mb-3 sm:mb-4">
            Let&apos;s Connect
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
            Get in <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-primary/60">Touch</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto px-2">
            Questions about our TSP Pilot Assistant? Feedback on the demo? We&apos;d love to hear from you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 sm:gap-8">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {contactInfo.map((item, index) => (
              <div
                key={index}
                className="bg-zinc-900/50 backdrop-blur-sm border border-white/5 rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:border-primary/20 transition-all duration-300"
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0">
                    <item.icon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-white font-semibold mb-1 text-sm sm:text-base">{item.title}</h3>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="text-gray-400 hover:text-primary transition-colors text-sm sm:text-base break-all"
                      >
                        {item.content}
                      </a>
                    ) : (
                      <p className="text-gray-400 text-sm sm:text-base whitespace-pre-line">{item.content}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-3">
            <form className="bg-zinc-900/50 backdrop-blur-sm border border-white/5 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-1.5 sm:space-y-2">
                  <label htmlFor="name" className="block text-xs sm:text-sm font-medium text-gray-300">
                    Name
                  </label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="NextAI"
                    className="bg-zinc-800/50 border-white/10 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20 rounded-lg sm:rounded-xl h-10 sm:h-12 text-sm sm:text-base"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <label htmlFor="email" className="block text-xs sm:text-sm font-medium text-gray-300">
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="example@ocp.com"
                    className="bg-zinc-800/50 border-white/10 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20 rounded-lg sm:rounded-xl h-10 sm:h-12 text-sm sm:text-base"
                  />
                </div>
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <label htmlFor="subject" className="block text-xs sm:text-sm font-medium text-gray-300">
                  Subject
                </label>
                <Input
                  id="subject"
                  type="text"
                  placeholder="How can we help?"
                  className="bg-zinc-800/50 border-white/10 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20 rounded-lg sm:rounded-xl h-10 sm:h-12 text-sm sm:text-base"
                />
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <label htmlFor="message" className="block text-xs sm:text-sm font-medium text-gray-300">
                  Message
                </label>
                <Textarea
                  id="message"
                  placeholder="Your feedback..."
                  rows={4}
                  className="bg-zinc-800/50 border-white/10 text-white placeholder:text-gray-500 focus:border-primary focus:ring-primary/20 resize-none rounded-lg sm:rounded-xl text-sm sm:text-base"
                />
              </div>
              <Button type="submit" size="lg" className="w-full h-10 sm:h-12 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base">
                Send Message
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

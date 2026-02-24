import Image from "next/image"

const features = [
  "Real-time anomaly detection",
  "Predictive maintenance insights",
  "24/7 industrial monitoring",
]

export function LoginHeroPanel() {
  return (
    <div className="hidden lg:flex lg:w-1/2 relative bg-linear-to-br from-black via-zinc-900 to-black overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-size-[:64px_64px]" />
      <div className="relative z-10 flex flex-col justify-center items-center w-full p-12">
        <div className="w-40 h-16 relative mb-8">
          <Image
            src="/logo-white.svg"
            alt="OCP Group Logo"
            fill
            className="object-contain"
          />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white text-center mb-4">
          The Next AI
          <span className="block text-transparent bg-clip-text bg-linear-to-r from-primary to-primary/60">
            Platform
          </span>
        </h1>
        <p className="text-gray-400 text-center max-w-md text-lg">
          Advanced anomaly detection system powered by artificial intelligence
          for industrial monitoring.
        </p>

        <div className="mt-12 space-y-4">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center gap-3 text-gray-300">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span>{feature}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

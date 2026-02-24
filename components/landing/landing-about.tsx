import { MessageSquare, Activity, Shield, BrainCircuit, BookOpen, LineChart } from "lucide-react"

const features = [
  {
    icon: MessageSquare,
    title: "Conversational AI",
    description: "Natural language queries over TSP process data, lab analyses, and operational consignes",
  },
  {
    icon: Activity,
    title: "Real-time KPI Monitoring",
    description: "Automatic KPI computation, anomaly detection, and trend visualization for P2O5, acidité, température",
  },
  {
    icon: Shield,
    title: "Safe Recommendations",
    description: "Actionable guidance with impact analysis, risk assessment, and procedure references",
  },
  {
    icon: BrainCircuit,
    title: "Agentic Intelligence",
    description: "Context-aware assistant that understands process conditions and suggests corrective actions",
  },
  {
    icon: BookOpen,
    title: "RAG Knowledge Base",
    description: "Indexed TSP procedures, logigrammes, and bilans with accurate citations for every response",
  },
  {
    icon: LineChart,
    title: "Interactive Dashboards",
    description: "Visualize sensor trends, production metrics, and quality indicators with real-time data replay",
  },
]

export function LandingAbout() {
  return (
    <section id="about" className="py-12 sm:py-16 md:py-24 px-4 sm:px-6 bg-linear-to-b from-black to-zinc-950 relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-48 sm:w-72 md:w-96 h-48 sm:h-72 md:h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-48 sm:w-72 md:w-96 h-48 sm:h-72 md:h-96 bg-primary/5 rounded-full blur-3xl" />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-10 sm:mb-12 md:mb-16">
          <span className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 bg-primary/10 border border-primary/20 rounded-full text-primary text-xs sm:text-sm font-medium mb-3 sm:mb-4">
            The Challenge
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
            About <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-primary/60">The Project</span>
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed px-2">
            An agentic conversational assistant for piloting TSP (Triple Super Phosphate) production, 
            making operational data accessible and actionable through natural language.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-10 sm:mb-12 md:mb-16">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="group relative bg-zinc-900/50 backdrop-blur-sm border border-white/5 rounded-2xl p-6 sm:p-8 hover:border-primary/30 transition-all duration-500 hover:shadow-xl hover:shadow-primary/5"
            >
              <div className="w-12 sm:w-14 h-12 sm:h-14 bg-linear-to-br from-primary/20 to-primary/5 rounded-xl flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="w-6 sm:w-7 h-6 sm:h-7 text-primary" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-white mb-2 sm:mb-3">{feature.title}</h3>
              <p className="text-sm sm:text-base text-gray-400 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="bg-zinc-900/30 backdrop-blur-sm border border-white/5 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12">
          <p className="text-base sm:text-lg md:text-xl text-gray-300 leading-relaxed text-center">
            Our platform enables operators to interrogate TSP process data using natural language 
            from real-time sensor feeds and lab analyses to operational procedures. It automatically 
            computes KPIs (P2O5, acidité libre, granulométrie, humidité), detects anomalies, visualizes 
            trends, and provides actionable recommendations with impact analysis, risk assessment, 
            safety prerequisites, and direct links to relevant procedures.
          </p>
        </div>
      </div>
    </section>
  )
}

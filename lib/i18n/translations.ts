export const translations = {
  en: {
    // Navigation
    navigation: "Navigation",
    dashboard: "Dashboard",
    overview: "Overview",
    lines: "Lines",
    line107D: "Line 107D",
    line107E: "Line 107E",
    line107F: "Line 107F",
    quality: "Quality",
    lab: "Lab & Chemistry",
    cadence: "Cadence",
    csp: "CSP & Efficiency",
    reports: "Reports",
    incidents: "Incidents",
    alerts: "Alerts",
    analytics: "Analytics",
    models: "Models",

    // Dashboard Pages
    globalOverview: "Global Overview",
    overviewDescription: "Real-time monitoring of all production lines",
    productionLines: "Production Lines Status",
    productionTrend: "Production Trend",
    qualityAlerts: "Quality Alerts",
    todaySummary: "Today's Summary",

    // Line Page
    shiftView: "Shift View",
    dailyReport: "Daily Report",
    trends: "Trends",

    // Quality Page
    qualityControl: "Quality & Non-Conformities",
    qualityDescription: "Monitor and manage quality parameters and non-conformities",

    // Lab Page
    labResults: "Lab & Chemistry",
    labDescription: "Laboratory analysis results and chemical parameters",

    // Cadence Page
    cadenceCapacity: "Cadence & Capacity",
    cadenceDescription: "Production rate monitoring and capacity utilization",

    // CSP Page
    cspEfficiency: "CSP & Efficiency",
    cspDescription: "Continuous Sustainability Performance monitoring",

    // Reports Page
    reportsExports: "Reports & Exports",
    reportsDescription: "Generate and download production reports and data exports",

    // User menu
    user: "User",
    account: "Account",
    profile: "Profile",
    settings: "Settings",
    signOut: "Sign out",
    logout: "Logout",

    // Theme
    light: "Light",
    dark: "Dark",
    system: "System",
    toggleTheme: "Toggle theme",

    // Language
    selectLanguage: "Select language",
    english: "English",
    french: "Français",
  },
  fr: {
    // Navigation
    navigation: "Navigation",
    dashboard: "Tableau de bord",
    overview: "Vue d'ensemble",
    lines: "Lignes",
    line107D: "Ligne 107D",
    line107E: "Ligne 107E",
    line107F: "Ligne 107F",
    quality: "Qualité",
    lab: "Labo & Chimie",
    cadence: "Cadence",
    csp: "CSP & Efficacité",
    reports: "Rapports",
    incidents: "Incidents",
    alerts: "Alertes",
    analytics: "Analytique",
    models: "Modèles",

    // Dashboard Pages
    globalOverview: "Vue d'ensemble globale",
    overviewDescription: "Surveillance en temps réel de toutes les lignes de production",
    productionLines: "État des lignes de production",
    productionTrend: "Tendance de production",
    qualityAlerts: "Alertes qualité",
    todaySummary: "Résumé du jour",

    // Line Page
    shiftView: "Vue par équipe",
    dailyReport: "Rapport journalier",
    trends: "Tendances",

    // Quality Page
    qualityControl: "Qualité & Non-conformités",
    qualityDescription: "Surveiller et gérer les paramètres de qualité et les non-conformités",

    // Lab Page
    labResults: "Labo & Chimie",
    labDescription: "Résultats d'analyses de laboratoire et paramètres chimiques",

    // Cadence Page
    cadenceCapacity: "Cadence & Capacité",
    cadenceDescription: "Surveillance du taux de production et utilisation de la capacité",

    // CSP Page
    cspEfficiency: "CSP & Efficacité",
    cspDescription: "Surveillance de la Performance de Durabilité Continue",

    // Reports Page
    reportsExports: "Rapports & Exports",
    reportsDescription: "Générer et télécharger les rapports de production et exports de données",

    // User menu
    user: "Utilisateur",
    account: "Compte",
    profile: "Profil",
    settings: "Paramètres",
    signOut: "Déconnexion",
    logout: "Déconnexion",

    // Theme
    light: "Clair",
    dark: "Sombre",
    system: "Système",
    toggleTheme: "Changer le thème",

    // Language
    selectLanguage: "Choisir la langue",
    english: "English",
    french: "Français",
  },
} as const;

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;

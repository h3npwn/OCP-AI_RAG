"""
Simulated KPI layer for the TSP Industrial AI system.

This module is purely synthetic: it fabricates KPI values, history,
summaries and alerts so the FastAPI layer can expose workable endpoints
even before real-time data sources are connected.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta
from enum import Enum
import random
from typing import Dict, List, Optional

# =============================================================================
# Definitions
# =============================================================================


class KPIStatus(str, Enum):
    """Status levels exposed by the API."""

    EXCELLENT = "excellent"
    GOOD = "good"
    WARNING = "warning"
    CRITICAL = "critical"


@dataclass(frozen=True)
class KPIConfig:
    """Static definition of a KPI."""

    name: str
    unit: str
    category: str
    target: float
    min_threshold: float
    max_threshold: float
    description: str


@dataclass
class KPIValue:
    """Runtime KPI value returned to the API."""

    id: str
    name: str
    value: float
    unit: str
    target: float
    min_threshold: float
    max_threshold: float
    status: KPIStatus
    timestamp: datetime
    description: str


KPI_CATEGORIES = [
    "quality",
    "production",
    "process",
    "energy",
    "environment",
    "safety",
]

# Catalog derived from hackathon documents (README/api docs).
TSP_KPIS: Dict[str, KPIConfig] = {
    "p2o5_total": KPIConfig(
        name="P2O5 Total",
        unit="%",
        category="quality",
        target=47.0,
        min_threshold=46.0,
        max_threshold=48.0,
        description="Tenor P2O5 total produit fini (spécifications AFCOME).",
    ),
    "p2o5_se": KPIConfig(
        name="P2O5 SE",
        unit="%",
        category="quality",
        target=45.5,
        min_threshold=44.5,
        max_threshold=46.5,
        description="P2O5 soluble dans l'eau (SE) du produit fini.",
    ),
    "p2o5_se_sc": KPIConfig(
        name="P2O5 SE+SC",
        unit="%",
        category="quality",
        target=46.2,
        min_threshold=45.0,
        max_threshold=47.5,
        description="P2O5 soluble eau + citrate (SE+SC).",
    ),
    "humidity": KPIConfig(
        name="Humidité Produit",
        unit="%",
        category="quality",
        target=10.0,
        min_threshold=8.0,
        max_threshold=12.0,
        description="Humidité Tq produit fini après séchage.",
    ),
    "granulometry": KPIConfig(
        name="Granulométrie 2-4mm",
        unit="%",
        category="quality",
        target=92.0,
        min_threshold=88.0,
        max_threshold=100.0,
        description="Fraction granulométrique comprise entre 2 et 4 mm.",
    ),
    "production_rate": KPIConfig(
        name="Cadence Production",
        unit="t/h",
        category="production",
        target=50.0,
        min_threshold=45.0,
        max_threshold=55.0,
        description="Cadence instantanée de l'unité TSP.",
    ),
    "daily_production": KPIConfig(
        name="Production Journalière",
        unit="t/j",
        category="production",
        target=1200.0,
        min_threshold=1000.0,
        max_threshold=1400.0,
        description="Tonnage total produit par jour.",
    ),
    "availability": KPIConfig(
        name="Disponibilité",
        unit="%",
        category="production",
        target=92.0,
        min_threshold=85.0,
        max_threshold=100.0,
        description="Disponibilité opérationnelle de l'atelier.",
    ),
    "reactor_temperature": KPIConfig(
        name="Température Réacteur",
        unit="°C",
        category="process",
        target=104.0,
        min_threshold=100.0,
        max_threshold=110.0,
        description="Température cuve d'attaque (bouillie).",
    ),
    "steam_consumption": KPIConfig(
        name="Consommation Vapeur",
        unit="t/h",
        category="energy",
        target=4.0,
        min_threshold=3.0,
        max_threshold=5.0,
        description="Débit de vapeur alimentant la cuve.",
    ),
    "acid_consumption": KPIConfig(
        name="Consommation Acide 42%",
        unit="m³/h",
        category="process",
        target=38.0,
        min_threshold=35.0,
        max_threshold=42.0,
        description="Débit d'acide phosphorique 42% envoyé au réacteur.",
    ),
    "hf_emission": KPIConfig(
        name="Émission HF Cheminée",
        unit="mg/Nm³",
        category="environment",
        target=2.0,
        min_threshold=0.0,
        max_threshold=5.0,
        description="Émissions HF captées sur la cheminée principale.",
    ),
    "energy_consumption": KPIConfig(
        name="Consommation Énergie",
        unit="kWh/t",
        category="energy",
        target=42.0,
        min_threshold=38.0,
        max_threshold=48.0,
        description="Consommation spécifique d'énergie électrique.",
    ),
    "safety_incidents": KPIConfig(
        name="Incidents Sécurité",
        unit="evt/mois",
        category="safety",
        target=0.0,
        min_threshold=0.0,
        max_threshold=1.0,
        description="Incidents ou presqu'accidents déclarés.",
    ),
}


# =============================================================================
# Helper functions
# =============================================================================


def _determine_status(value: float, config: KPIConfig) -> KPIStatus:
    tolerance = max(config.target * 0.02, 0.5)  # at least 0.5 unit tolerance
    if abs(value - config.target) <= tolerance:
        return KPIStatus.EXCELLENT
    if config.min_threshold <= value <= config.max_threshold:
        return KPIStatus.GOOD
    # warning if within 5% outside threshold, else critical
    lower_band = config.min_threshold * 0.95
    upper_band = config.max_threshold * 1.05
    if lower_band <= value <= upper_band:
        return KPIStatus.WARNING
    return KPIStatus.CRITICAL


def _simulate_value(config: KPIConfig) -> float:
    spread = (config.max_threshold - config.min_threshold) * 0.1 or 1.0
    value = random.gauss(config.target, spread / 2)
    return round(max(config.min_threshold * 0.8, min(config.max_threshold * 1.2, value)), 2)


# =============================================================================
# Public API
# =============================================================================


def get_current_kpis(category: Optional[str] = None) -> List[KPIValue]:
    """Return the latest KPI snapshot, optionally filtered by category."""
    values: List[KPIValue] = []
    for kpi_id, config in TSP_KPIS.items():
        if category and config.category != category:
            continue
        current_value = _simulate_value(config)
        status = _determine_status(current_value, config)
        values.append(
            KPIValue(
                id=kpi_id,
                name=config.name,
                value=current_value,
                unit=config.unit,
                target=config.target,
                min_threshold=config.min_threshold,
                max_threshold=config.max_threshold,
                status=status,
                timestamp=datetime.utcnow(),
                description=config.description,
            )
        )
    return values


def get_kpi_history(kpi_id: str, hours: int = 24) -> List[Dict[str, str]]:
    """Produce hourly history for the requested KPI."""
    config = TSP_KPIS[kpi_id]
    now = datetime.utcnow()
    history: List[Dict[str, str]] = []
    base_value = _simulate_value(config)
    for i in range(hours):
        timestamp = now - timedelta(hours=hours - i)
        drift = random.gauss(0, (config.max_threshold - config.min_threshold) * 0.02)
        value = round(base_value + drift, 2)
        status = _determine_status(value, config)
        history.append(
            {
                "timestamp": timestamp.isoformat(),
                "value": value,
                "status": status.value,
            }
        )
    return history


def get_kpi_summary() -> Dict[str, object]:
    """Aggregate KPI status by category and level."""
    current = get_current_kpis()
    summary = {
        "total_kpis": len(current),
        "by_status": {status.value: 0 for status in KPIStatus},
        "by_category": {},
        "timestamp": datetime.utcnow().isoformat(),
    }
    for value in current:
        summary["by_status"][value.status.value] += 1
        config = TSP_KPIS[value.id]
        category_key = config.category
        summary["by_category"].setdefault(category_key, {"total": 0, "warning": 0, "critical": 0})
        summary["by_category"][category_key]["total"] += 1
        if value.status == KPIStatus.WARNING:
            summary["by_category"][category_key]["warning"] += 1
        if value.status == KPIStatus.CRITICAL:
            summary["by_category"][category_key]["critical"] += 1
    return summary


def get_alerts() -> List[Dict[str, object]]:
    """Return KPI entries that are outside nominal bounds."""
    alerts: List[Dict[str, object]] = []
    for config in TSP_KPIS.values():
        value = _simulate_value(config)
        status = _determine_status(value, config)
        if status in (KPIStatus.WARNING, KPIStatus.CRITICAL):
            alerts.append(
                {
                    "kpi_name": config.name,
                    "value": value,
                    "unit": config.unit,
                    "target": config.target,
                    "status": status.value,
                    "message": f"{config.name}: {value}{config.unit} (cible: {config.target}{config.unit})",
                    "timestamp": datetime.utcnow().isoformat(),
                }
            )
    return alerts


__all__ = [
    "KPIStatus",
    "KPI_CATEGORIES",
    "TSP_KPIS",
    "get_current_kpis",
    "get_kpi_history",
    "get_kpi_summary",
    "get_alerts",
]

"""
Response Handlers - Different handlers for each intent type
"""
import random
import plotly.graph_objects as go
from datetime import datetime, timedelta
from .llm import query_llm
from .embeddings import search_chunks
from .config import (
    TSP_PROCESS_FLOW, SENSORS, RAG_PROMPT_TEMPLATE, 
    SYSTEM_PROMPT, TOP_K, LLM_TEMPERATURE
)


# =============================================================================
# KNOWLEDGE HANDLER (RAG)
# =============================================================================
def handle_knowledge(query: str) -> dict:
    """
    Handle knowledge queries using RAG.
    Search ChromaDB → Build context → Generate answer with LLM.
    """
    # Search for relevant chunks
    results = search_chunks(query, top_k=TOP_K)
    
    if not results:
        return {
            "type": "text",
            "content": "Je n'ai pas trouvé d'information pertinente dans la base de connaissances.",
            "sources": []
        }
    
    # Build context from retrieved chunks
    context_parts = []
    sources = []
    for i, r in enumerate(results, 1):
        context_parts.append(f"[{i}] ({r['source']} - {r['topic']})\n{r['text']}")
        if r['source'] not in sources:
            sources.append(r['source'])
    
    context = "\n\n".join(context_parts)
    
    # Generate answer using template
    prompt = RAG_PROMPT_TEMPLATE.format(context=context, query=query)
    
    answer = query_llm(prompt, temperature=0.3)
    
    return {
        "type": "text",
        "content": answer,
        "sources": sources,
        "retrieved_chunks": len(results)
    }


# =============================================================================
# DATA VISUALIZATION HANDLER
# =============================================================================
def handle_data_viz(query: str) -> dict:
    """
    Handle data visualization requests.
    Generate Plotly charts for sensor/production data.
    """
    # Determine which sensor to visualize based on query
    query_lower = query.lower()
    
    sensor_key = None
    for key in SENSORS.keys():
        key_words = key.replace("_", " ")
        if any(word in query_lower for word in key_words.split()):
            sensor_key = key
            break
    
    # Default to temperature if not specified
    if not sensor_key:
        if "température" in query_lower or "temperature" in query_lower:
            sensor_key = "reactor_temperature"
        elif "pression" in query_lower or "pressure" in query_lower:
            sensor_key = "reactor_pressure"
        elif "débit" in query_lower or "flow" in query_lower:
            sensor_key = "acid_flow_rate"
        else:
            sensor_key = "reactor_temperature"  # Default
    
    sensor = SENSORS[sensor_key]
    
    # Generate simulated time series data
    now = datetime.now()
    times = [now - timedelta(hours=i) for i in range(24, 0, -1)]
    
    # Simulate realistic values around target
    values = []
    base = sensor["target"]
    for i in range(24):
        noise = random.gauss(0, (sensor["max"] - sensor["min"]) * 0.05)
        trend = 2 * (0.5 - abs(i/24 - 0.5))  # Slight daily pattern
        value = base + noise + trend
        value = max(sensor["min"], min(sensor["max"], value))
        values.append(round(value, 2))
    
    # Create Plotly figure
    fig = go.Figure()
    
    fig.add_trace(go.Scatter(
        x=times,
        y=values,
        mode='lines+markers',
        name=sensor_key.replace("_", " ").title(),
        line=dict(color='#2196F3', width=2),
        marker=dict(size=6)
    ))
    
    # Add target line
    fig.add_hline(
        y=sensor["target"],
        line_dash="dash",
        line_color="green",
        annotation_text=f"Target: {sensor['target']}{sensor['unit']}"
    )
    
    # Add threshold lines
    fig.add_hline(y=sensor["max"], line_dash="dot", line_color="red", 
                  annotation_text=f"Max: {sensor['max']}{sensor['unit']}")
    fig.add_hline(y=sensor["min"], line_dash="dot", line_color="orange",
                  annotation_text=f"Min: {sensor['min']}{sensor['unit']}")
    
    # Get sensor description
    sensor_desc = sensor.get("description", sensor_key.replace("_", " ").title())
    
    fig.update_layout(
        title=f"{sensor_desc} - Dernières 24h",
        xaxis_title="Temps",
        yaxis_title=f"Valeur ({sensor['unit']})",
        template="plotly_white",
        hovermode="x unified"
    )
    
    return {
        "type": "chart",
        "content": fig,
        "description": f"Graphique: {sensor_desc} sur les dernières 24 heures.",
        "current_value": values[-1],
        "unit": sensor["unit"]
    }


# =============================================================================
# PROCESS FLOW HANDLER
# =============================================================================
def handle_process_flow(query: str) -> dict:
    """
    Handle process flow diagram requests.
    Returns Mermaid diagram for TSP production.
    """
    return {
        "type": "mermaid",
        "content": TSP_PROCESS_FLOW,
        "description": "Diagramme du processus de production TSP (Triple Super Phosphate)"
    }


# =============================================================================
# CALCULATION HANDLER
# =============================================================================
def handle_calculation(query: str) -> dict:
    """
    Handle calculation/conversion requests.
    """
    prompt = f"""Tu es un calculateur industriel pour la production de TSP.
Effectue le calcul demandé et explique les étapes.
Utilise les unités appropriées (tonnes, kg, m³, heures, etc.)

CALCUL DEMANDÉ: {query}

Fournis:
1. Le résultat du calcul
2. Les étapes de calcul
3. Les formules utilisées si applicable

RÉPONSE:"""
    
    result = query_llm(prompt, temperature=0.2)
    
    return {
        "type": "calculation",
        "content": result
    }


# =============================================================================
# SENSOR STATUS HANDLER
# =============================================================================
def handle_sensor_status(query: str) -> dict:
    """
    Handle real-time sensor status queries.
    Returns simulated current values.
    """
    # Generate current simulated values
    current_values = {}
    alerts = []
    
    for key, sensor in SENSORS.items():
        # Simulate current value
        noise = random.gauss(0, (sensor["max"] - sensor["min"]) * 0.03)
        value = sensor["target"] + noise
        value = round(max(sensor["min"] * 0.95, min(sensor["max"] * 1.05, value)), 2)
        
        status = "✅ Normal"
        if value > sensor["max"]:
            status = "🔴 HIGH"
            alerts.append(f"{key}: {value}{sensor['unit']} (max: {sensor['max']})")
        elif value < sensor["min"]:
            status = "🟡 LOW"
            alerts.append(f"{key}: {value}{sensor['unit']} (min: {sensor['min']})")
        
        current_values[key] = {
            "value": value,
            "unit": sensor["unit"],
            "target": sensor["target"],
            "status": status
        }
    
    # Format as table
    table = "| Capteur | Description | Valeur | Cible | Status |\n|---------|-------------|--------|-------|--------|\n"
    for key, data in current_values.items():
        name = key.replace("_", " ").title()
        desc = SENSORS[key].get("description", name)
        table += f"| {name} | {desc} | {data['value']}{data['unit']} | {data['target']}{data['unit']} | {data['status']} |\n"
    
    return {
        "type": "sensor_table",
        "content": table,
        "values": current_values,
        "alerts": alerts
    }


# =============================================================================
# ALARM HANDLER
# =============================================================================
def handle_alarm(query: str) -> dict:
    """
    Handle alarm status queries.
    """
    # Get current sensor status
    sensor_status = handle_sensor_status("")
    alerts = sensor_status.get("alerts", [])
    
    if alerts:
        content = f"⚠️ **{len(alerts)} ALARME(S) ACTIVE(S):**\n\n"
        for alert in alerts:
            content += f"- {alert}\n"
        content += "\nVeuillez vérifier les équipements concernés."
    else:
        content = "✅ **Aucune alarme active.**\n\nTous les paramètres sont dans les limites normales."
    
    return {
        "type": "alarm",
        "content": content,
        "alerts": alerts,
        "sensor_data": sensor_status["values"]
    }


# =============================================================================
# GENERAL HANDLER
# =============================================================================
def handle_general(query: str) -> dict:
    """
    Handle general/unclear queries.
    """
    prompt = f"""Tu es un assistant industriel pour une usine TSP (Triple Super Phosphate).
Réponds de manière professionnelle et utile.
Si la question n'est pas claire, demande des précisions.

QUESTION: {query}

RÉPONSE:"""
    
    response = query_llm(prompt, temperature=0.5)
    
    return {
        "type": "text",
        "content": response
    }


# =============================================================================
# MAIN QUERY HANDLER
# =============================================================================
def handle_query(query: str, intent: str) -> dict:
    """
    Route query to appropriate handler based on intent.
    
    Args:
        query: User's query
        intent: Classified intent (process, quality, safety, sensors, automation, 
                troubleshooting, calculation, data_viz, process_flow, general)
    
    Returns:
        Response dict with type and content
    """
    # Map new intents to handlers
    # Knowledge-based intents all use RAG
    knowledge_intents = ["process", "quality", "safety", "sensors", "automation", "troubleshooting"]
    
    handlers = {
        # Knowledge-based intents (RAG)
        "process": handle_knowledge,
        "quality": handle_knowledge,
        "safety": handle_knowledge,
        "sensors": handle_knowledge,
        "automation": handle_knowledge,
        "troubleshooting": handle_knowledge,
        # Legacy support
        "knowledge": handle_knowledge,
        "sensor_status": handle_sensor_status,
        "alarm": handle_alarm,
        # Other handlers
        "data_viz": handle_data_viz,
        "process_flow": handle_process_flow,
        "calculation": handle_calculation,
        "general": handle_general
    }
    
    handler = handlers.get(intent, handle_general)
    
    try:
        result = handler(query)
        result["intent"] = intent
        return result
    except Exception as e:
        return {
            "type": "error",
            "content": f"Erreur lors du traitement: {str(e)}",
            "intent": intent
        }

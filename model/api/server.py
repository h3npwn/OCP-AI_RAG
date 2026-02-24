"""
TSP RAG Chat API Server
FastAPI server exposing the RAG chat system as REST API endpoints.
"""
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import uvicorn

# Import core modules
from core.config import INTENTS, COLLECTION_NAME
from core.embeddings import get_collection, search_chunks
from core.intent import classify_intent
from core.handlers import handle_query
from core.kpi import (
    TSP_KPIS, KPI_CATEGORIES, KPIStatus,
    get_current_kpis, get_kpi_history, get_kpi_summary, get_alerts
)

# =============================================================================
# API Models
# =============================================================================

class ChatRequest(BaseModel):
    """Request model for chat endpoint"""
    query: str = Field(..., description="User's question or message")
    include_sources: bool = Field(default=True, description="Include source documents in response")
    top_k: int = Field(default=5, description="Number of relevant chunks to retrieve")

class ChatResponse(BaseModel):
    """Response model for chat endpoint"""
    query: str
    intent: str
    intent_description: str
    response: str
    response_type: str
    sources: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None

class SearchRequest(BaseModel):
    """Request model for search endpoint"""
    query: str = Field(..., description="Search query")
    top_k: int = Field(default=5, description="Number of results to return")
    source_filter: Optional[str] = Field(default=None, description="Filter by source document")

class SearchResult(BaseModel):
    """Single search result"""
    text: str
    source: str
    topic: str
    score: float

class SearchResponse(BaseModel):
    """Response model for search endpoint"""
    query: str
    results: List[SearchResult]
    total_results: int

class IntentRequest(BaseModel):
    """Request model for intent classification"""
    query: str = Field(..., description="Text to classify")

class IntentResponse(BaseModel):
    """Response model for intent classification"""
    query: str
    intent: str
    description: str

class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    collection: str
    document_count: int
    available_intents: List[str]

# KPI Models
class KPIValueResponse(BaseModel):
    """Single KPI value"""
    name: str
    value: float
    unit: str
    target: float
    min_threshold: float
    max_threshold: float
    status: str
    timestamp: str
    description: str

class KPIListResponse(BaseModel):
    """List of KPI values"""
    kpis: List[KPIValueResponse]
    total: int
    category: Optional[str] = None

class KPIHistoryPoint(BaseModel):
    """Single point in KPI history"""
    timestamp: str
    value: float
    status: str

class KPIHistoryResponse(BaseModel):
    """KPI historical data"""
    kpi_id: str
    kpi_name: str
    unit: str
    target: float
    history: List[KPIHistoryPoint]

class KPISummaryResponse(BaseModel):
    """KPI summary statistics"""
    total_kpis: int
    by_status: Dict[str, int]
    by_category: Dict[str, Dict[str, int]]
    timestamp: str

class KPIAlertResponse(BaseModel):
    """KPI alert"""
    kpi_name: str
    value: float
    unit: str
    target: float
    status: str
    message: str
    timestamp: str

class KPIAlertsResponse(BaseModel):
    """List of KPI alerts"""
    alerts: List[KPIAlertResponse]
    total: int

# =============================================================================
# FastAPI App
# =============================================================================

app = FastAPI(
    title="TSP RAG Chat API",
    description="API for TSP Industrial AI Assistant with RAG-based knowledge retrieval",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware - Allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure specific origins in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =============================================================================
# API Endpoints
# =============================================================================

@app.get("/", response_model=Dict[str, str])
async def root():
    """Root endpoint with API info"""
    return {
        "message": "TSP RAG Chat API",
        "docs": "/docs",
        "health": "/health"
    }


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint - verify system status"""
    try:
        collection = get_collection()
        return HealthResponse(
            status="healthy",
            collection=COLLECTION_NAME,
            document_count=collection.count(),
            available_intents=list(INTENTS.keys())
        )
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Service unhealthy: {str(e)}")


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Main chat endpoint - Process user query with intent detection and RAG.
    
    This endpoint:
    1. Classifies the user's intent
    2. Routes to the appropriate handler
    3. Returns the response with sources (if applicable)
    """
    try:
        # Classify intent
        intent = classify_intent(request.query)
        intent_description = INTENTS.get(intent, "Unknown intent")
        
        # Handle query
        result = handle_query(request.query, intent)
        
        # Build response
        response_content = result.get("content", "")
        response_type = result.get("type", "text")
        
        # Handle special response types
        if response_type == "chart":
            response_content = result.get("description", "Chart generated")
            # Note: Actual chart data could be serialized as JSON if needed
        elif response_type == "mermaid":
            response_content = result.get("content", "")
        elif response_type == "sensor_table":
            response_content = result.get("content", "")
        
        # Get sources if available
        sources = result.get("sources", []) if request.include_sources else None
        
        # Additional metadata
        metadata = {
            "retrieved_chunks": result.get("retrieved_chunks", 0),
            "alerts": result.get("alerts", []),
        }
        
        return ChatResponse(
            query=request.query,
            intent=intent,
            intent_description=intent_description,
            response=response_content,
            response_type=response_type,
            sources=sources,
            metadata=metadata
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing query: {str(e)}")


@app.post("/search", response_model=SearchResponse)
async def search(request: SearchRequest):
    """
    Semantic search endpoint - Search the knowledge base directly.
    
    Returns relevant chunks without LLM processing.
    """
    try:
        results = search_chunks(
            query=request.query,
            top_k=request.top_k,
            source_filter=request.source_filter
        )
        
        search_results = [
            SearchResult(
                text=r["text"],
                source=r["source"],
                topic=r["topic"],
                score=r["score"]
            )
            for r in results
        ]
        
        return SearchResponse(
            query=request.query,
            results=search_results,
            total_results=len(search_results)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search error: {str(e)}")


@app.post("/intent", response_model=IntentResponse)
async def classify_intent_endpoint(request: IntentRequest):
    """
    Intent classification endpoint - Classify query intent without full processing.
    """
    try:
        intent = classify_intent(request.query)
        description = INTENTS.get(intent, "Unknown intent")
        
        return IntentResponse(
            query=request.query,
            intent=intent,
            description=description
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Classification error: {str(e)}")


@app.get("/intents", response_model=Dict[str, str])
async def get_intents():
    """Get all available intent categories"""
    return INTENTS


@app.get("/sources", response_model=List[str])
async def get_sources():
    """Get list of all source documents in the knowledge base"""
    try:
        collection = get_collection()
        # Get unique sources from metadata
        results = collection.get(include=["metadatas"])
        sources = list(set(m.get("source", "unknown") for m in results["metadatas"]))
        return sorted(sources)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting sources: {str(e)}")


# =============================================================================
# KPI Endpoints
# =============================================================================

@app.get("/kpi", response_model=KPIListResponse)
async def get_kpis(category: Optional[str] = None):
    """
    Get current KPI values.
    
    Optional category filter: quality, production, process, energy, environment, safety
    """
    try:
        if category and category not in KPI_CATEGORIES:
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid category. Choose from: {KPI_CATEGORIES}"
            )
        
        kpis = get_current_kpis(category)
        
        return KPIListResponse(
            kpis=[
                KPIValueResponse(
                    name=k.name,
                    value=k.value,
                    unit=k.unit,
                    target=k.target,
                    min_threshold=k.min_threshold,
                    max_threshold=k.max_threshold,
                    status=k.status.value,
                    timestamp=k.timestamp.isoformat(),
                    description=k.description
                )
                for k in kpis
            ],
            total=len(kpis),
            category=category
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting KPIs: {str(e)}")


@app.get("/kpi/categories", response_model=List[str])
async def get_kpi_categories():
    """Get available KPI categories"""
    return KPI_CATEGORIES


@app.get("/kpi/definitions", response_model=Dict[str, Any])
async def get_kpi_definitions():
    """Get all KPI definitions with targets and thresholds"""
    return TSP_KPIS


@app.get("/kpi/summary", response_model=KPISummaryResponse)
async def get_kpis_summary():
    """Get summary statistics for all KPIs"""
    try:
        summary = get_kpi_summary()
        return KPISummaryResponse(**summary)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting summary: {str(e)}")


@app.get("/kpi/alerts", response_model=KPIAlertsResponse)
async def get_kpi_alerts():
    """Get current KPI alerts (warning and critical status)"""
    try:
        alerts = get_alerts()
        return KPIAlertsResponse(
            alerts=[KPIAlertResponse(**a) for a in alerts],
            total=len(alerts)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting alerts: {str(e)}")


@app.get("/kpi/{kpi_id}", response_model=KPIValueResponse)
async def get_single_kpi(kpi_id: str):
    """Get current value for a specific KPI"""
    try:
        if kpi_id not in TSP_KPIS:
            raise HTTPException(status_code=404, detail=f"KPI '{kpi_id}' not found")
        
        kpis = get_current_kpis()
        kpi_config = TSP_KPIS[kpi_id]
        
        # Find the matching KPI
        for k in kpis:
            if k.name == kpi_config["name"]:
                return KPIValueResponse(
                    name=k.name,
                    value=k.value,
                    unit=k.unit,
                    target=k.target,
                    min_threshold=k.min_threshold,
                    max_threshold=k.max_threshold,
                    status=k.status.value,
                    timestamp=k.timestamp.isoformat(),
                    description=k.description
                )
        
        raise HTTPException(status_code=404, detail=f"KPI '{kpi_id}' not found")
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting KPI: {str(e)}")


@app.get("/kpi/{kpi_id}/history", response_model=KPIHistoryResponse)
async def get_kpi_history_endpoint(kpi_id: str, hours: int = 24):
    """
    Get historical values for a specific KPI.
    
    Default: last 24 hours
    """
    try:
        if kpi_id not in TSP_KPIS:
            raise HTTPException(status_code=404, detail=f"KPI '{kpi_id}' not found")
        
        if hours < 1 or hours > 168:  # Max 1 week
            raise HTTPException(status_code=400, detail="Hours must be between 1 and 168")
        
        config = TSP_KPIS[kpi_id]
        history = get_kpi_history(kpi_id, hours)
        
        return KPIHistoryResponse(
            kpi_id=kpi_id,
            kpi_name=config["name"],
            unit=config["unit"],
            target=config["target"],
            history=[KPIHistoryPoint(**h) for h in history]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting history: {str(e)}")


# =============================================================================
# Run Server
# =============================================================================

if __name__ == "__main__":
    print("🚀 Starting TSP RAG Chat API Server...")
    print("📖 API Docs: http://localhost:8000/docs")
    print("🔍 Health Check: http://localhost:8000/health")
    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )

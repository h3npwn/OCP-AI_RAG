"""
Intent Classification - LLM-based query intent detection
"""
from .llm import query_llm
from .config import INTENTS, INTENT_PROMPT_TEMPLATE, INTENT_TEMPERATURE


def classify_intent(query: str) -> str:
    """
    Classify user query intent using LLM.
    
    Args:
        query: User's input query
    
    Returns:
        Intent string: 'process', 'quality', 'safety', 'sensors', 'automation', 
                       'troubleshooting', 'calculation', 'data_viz', 'process_flow', 'general'
    """
    prompt = INTENT_PROMPT_TEMPLATE.format(query=query)
    
    response = query_llm(prompt, temperature=INTENT_TEMPERATURE)
    
    # Clean and validate response
    intent = response.lower().strip().split()[0] if response else "general"
    
    # Validate against known intents
    valid_intents = list(INTENTS.keys())
    if intent not in valid_intents:
        # Try to find partial match
        for valid in valid_intents:
            if valid in intent or intent in valid:
                return valid
        return "general"
    
    return intent


def get_intent_description(intent: str) -> str:
    """Get human-readable description of an intent."""
    return INTENTS.get(intent, "Unknown intent")

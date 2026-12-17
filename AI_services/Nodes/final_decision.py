from typing import Dict,Any
from models.state import AgentState
from prompts.Agent_prompt import FINAL_DECISION_PROMPT
from services.llm_services import LLMService
from models.schema import FinalDecisionSchema


def final_decision(state: AgentState) -> Dict[str, Any]:

    if (
        state["candidate_status"] == "Qualified"
        and state["task_passed"]
        and state["review_score"] >= 70
        and state["human_interviewer"] == "Selected"
    ):
        status = "Hired"
    else:
        status = "Not Hired"

    return {
        "final_status": status
    }


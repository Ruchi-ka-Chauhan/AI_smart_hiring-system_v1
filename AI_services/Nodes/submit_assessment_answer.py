
from typing import Dict, Any
from models.state import AgentState
from langgraph.types import interrupt


def submit_assessment_answer(state: AgentState) -> Dict[str, Any]:

    submission = interrupt(
        {
            "message": "Please answer the technical assessment question.",
            "question": state["assessment_question"],
            "difficulty": state["assessment_level"],
            "topic": state["assessment_topic"],
            "question_number": state["assessment_question_number"],
            "required_fields": ["assessment_answer"]
        }
    )

    return {
        "assessment_answer": submission["assessment_answer"]
    }

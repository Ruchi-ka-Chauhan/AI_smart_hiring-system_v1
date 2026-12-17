from typing import Dict, Any
from models.state import AgentState
from langgraph.types import interrupt


def submit_task(state: AgentState) -> Dict[str, Any]:

    submission = interrupt(
        {
            "message": "Please submit the completed technical task.",
            "task": state["assigned_task"],
            "description": state["task_description"],
            "required_fields": ["submitted_task"]
        }
    )

    return {
        "submitted_task": submission["submitted_task"]
    }

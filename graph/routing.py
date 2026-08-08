from models.state import AgentState
from langgraph.graph import END

def routing_for_resume(state:AgentState):
    candidate_status=state["candidate_status"]

    if state["candidate_status"] == "Qualified":
        return "task_assignment"
    else:
         return END


def route_after_task_review(state:AgentState):
    if state["task_passed"]:
        return "interview"
    else:
        return END
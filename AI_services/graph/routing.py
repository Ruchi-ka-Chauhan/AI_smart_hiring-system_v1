
# from models.state import AgentState
# from langgraph.graph import END


# def routing_for_resume(state: AgentState):
#     candidate_status = state["candidate_status"]

#     if candidate_status == "Qualified":
#         return "adaptive_question"
#     else:
#         return END


# def route_after_task_review(state: AgentState):
#     if state["task_passed"]:
#         return "interview"
#     else:
#         return END


# def route_after_assessment(state: AgentState):

#     question_number = state.get("assessment_question_number", 0)
#     max_questions = state.get("assessment_max_questions", 9)

#     if question_number >= max_questions:
#         return "task_assignment"

#     return "adaptive_question"
from models.state import AgentState
from langgraph.graph import END


def routing_for_resume(state: AgentState):
    candidate_status = state["candidate_status"]
    if candidate_status == "Qualified":
        return "adaptive_question"
    return END


def route_after_task_review(state: AgentState):
    if state["task_passed"]:
        return "interview"
    return END


def route_after_assessment(state: AgentState):
    question_number = state.get("assessment_question_number", 0)
    max_questions = state.get("assessment_max_questions", 3)
    if question_number >= max_questions:
        return END
    return "adaptive_question"

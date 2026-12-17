
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver

from Nodes.resume_review import resume_review
from Nodes.adaptive_question import adaptive_question
from Nodes.submit_assessment_answer import submit_assessment_answer
from Nodes.adaptive_answer_review import adaptive_answer_review

from Nodes.task_assignment import task_assignment
from Nodes.submit_task import submit_task
from Nodes.task_review import task_review
from Nodes.interview import interview
from Nodes.final_decision import final_decision

from models.state import AgentState

from graph.routing import (
    routing_for_resume,
    route_after_task_review,
    route_after_assessment
)


class GraphBuilder:

    def __init__(self):
        self.graph = StateGraph(AgentState)

    def build_graph(self):

        # Register nodes
        self.graph.add_node("resume_review", resume_review)

        self.graph.add_node("adaptive_question", adaptive_question)
        self.graph.add_node("submit_assessment_answer", submit_assessment_answer)
        self.graph.add_node("adaptive_answer_review", adaptive_answer_review)

        self.graph.add_node("task_assignment", task_assignment)
        self.graph.add_node("submit_task", submit_task)
        self.graph.add_node("task_review", task_review)

        self.graph.add_node("interview", interview)
        self.graph.add_node("final_decision", final_decision)

        # Starting point
        self.graph.add_edge(START, "resume_review")

        # Resume routing
        self.graph.add_conditional_edges(
            "resume_review",
            routing_for_resume
        )

        # Adaptive assessment flow
        self.graph.add_edge("adaptive_question", "submit_assessment_answer")
        self.graph.add_edge("submit_assessment_answer", "adaptive_answer_review")

        self.graph.add_conditional_edges(
            "adaptive_answer_review",
            route_after_assessment
        )

        # Existing practical task flow
        self.graph.add_edge("task_assignment", "submit_task")
        self.graph.add_edge("submit_task", "task_review")

        self.graph.add_conditional_edges(
            "task_review",
            route_after_task_review
        )

        # Existing interview and final decision
        self.graph.add_edge("interview", "final_decision")
        self.graph.add_edge("final_decision", END)

        # Checkpointing for HITL
        checkpointer = MemorySaver()

        return self.graph.compile(
            checkpointer=checkpointer
        )

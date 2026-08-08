from langgraph.graph import StateGraph,START, END
from Nodes.resume_review import resume_review
from Nodes.task_assignment import task_assignment
from Nodes.task_review import task_review
from Nodes.interview import interview
from Nodes.final_decision import final_decision
from models.state import AgentState
from graph.routing import routing_for_resume
from graph.routing import route_after_task_review
from Nodes.submit_task import submit_task
from langgraph.checkpoint.memory import MemorySaver
class GraphBuilder:
    def __init__(self):
        self.graph=StateGraph(AgentState)
    def build_graph(self):
      self.graph.add_node("resume_review",resume_review)
      self.graph.add_node("task_assignment",task_assignment)
      self.graph.add_node("submit_task", submit_task) 
      self.graph.add_node("task_review",task_review)
      self.graph.add_node("interview", interview)
      self.graph.add_node("final_decision",final_decision)
      self.graph.add_edge(START,"resume_review")
      self.graph.add_conditional_edges("resume_review",routing_for_resume)
      self.graph.add_edge("task_assignment", "submit_task")
      self.graph.add_edge("submit_task", "task_review")
      self.graph.add_conditional_edges("task_review",route_after_task_review)
      self.graph.add_edge("interview","final_decision")
      self.graph.add_edge("final_decision",END)
      checkpointer = MemorySaver()

      return self.graph.compile(
         checkpointer=checkpointer
      )
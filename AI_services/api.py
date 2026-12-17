
from graph.graph_builder import GraphBuilder
from pydantic import BaseModel,Field
from uuid import uuid4
from fastapi import FastAPI, HTTPException
from langgraph.types import Command
from fastapi import UploadFile, File, Form
from pypdf import PdfReader
from io import BytesIO
app = FastAPI(
    title="AI Smart Hiring System API",
    description="API for the LangGraph-based AI Hiring System",
    version="1.0.0"
)

# Initialize LangGraph workflow
builder = GraphBuilder()
graph = builder.build_graph()
class HiringRequest(BaseModel):
    resume: str = Field(min_length=1)
    job_description:  str= Field(min_length=1)
class AssessmentAnswerRequest(BaseModel):
    thread_id: str = Field(min_length=1)
    assessment_answer: str = Field(min_length=1)

class TaskSubmissionRequest(BaseModel):
    thread_id: str = Field(min_length=1)
    submitted_task: str = Field(min_length=1)
class InterviewDecisionRequest(BaseModel):
    thread_id: str = Field(min_length=1)
    decision: str = Field(min_length=1)
    feedback: str = Field(min_length=1)
@app.get("/")
def home():
    return {
        "message": "AI Smart Hiring System API is running!",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
@app.post("/hiring/start")
def start_hiring(request: HiringRequest):

    # Generate a unique ID for this hiring session
    thread_id = str(uuid4())

    # Initialize LangGraph state
    initial_state = {
        "resume": request.resume,
        "job_description": request.job_description,
        "assessment_question_number": 0,
        "assessment_max_questions": 3,
        "assessment_answers": [],
        "assessment_complete": False
    }

    # Configuration for LangGraph checkpointing
    config = {
        "configurable": {
            "thread_id": thread_id
        }
    }

    # Start the hiring workflow
    result = graph.invoke(initial_state, config=config)

    # Check whether LangGraph paused for candidate input
    if "__interrupt__" in result:

        interrupt_data = result["__interrupt__"][0].value

        return {
            "thread_id": thread_id,
            "status": "assessment_started",
            "resume_review": {
                "candidate_status": result.get("candidate_status"),
                "resume_score": result.get("resume_score"),
                "feedback": result.get("feedback"),
                "matched_skills": result.get("matched_skills", []),
                "missing_skills": result.get("missing_skills", [])
            },
            "assessment": interrupt_data
        }

    return {
        "thread_id": thread_id,
        "status": "workflow_completed",
        "result": result
    }

@app.get("/hiring/assessment/current")
def get_current_assessment(thread_id: str):
    config = {"configurable": {"thread_id": thread_id}}
    snapshot = graph.get_state(config)
    state = snapshot.values or {}
    if not state or not state.get("assessment_question"):
        raise HTTPException(status_code=404, detail="No pending assessment question found.")
    return {
        "thread_id": thread_id,
        "status": "assessment_started",
        "assessment": {
            "question": state.get("assessment_question"),
            "difficulty": state.get("assessment_level"),
            "topic": state.get("assessment_topic"),
            "question_number": state.get("assessment_question_number", 1),
            "total_questions": state.get("assessment_max_questions", 3),
            "required_fields": ["assessment_answer"]
        }
    }


@app.post("/hiring/assessment/answer")
def submit_assessment_answer(request: AssessmentAnswerRequest):
    config = {"configurable": {"thread_id": request.thread_id}}
    snapshot = graph.get_state(config)
    if not snapshot.values:
        raise HTTPException(status_code=404, detail="Hiring session not found.")

    graph.invoke(
        Command(resume={"assessment_answer": request.assessment_answer}),
        config=config
    )

    updated = graph.get_state(config)
    state = updated.values or {}
    answers = state.get("assessment_answers", [])
    average_score = round(
        sum(item.get("score", 0) for item in answers) / len(answers), 2
    ) if answers else 0

    summary = {
        "answers": answers,
        "assessment_score": average_score,
        "assessment_feedback": state.get("assessment_feedback"),
        "assessment_strengths": state.get("assessment_strengths", []),
        "assessment_improvement_areas": state.get("assessment_improvement_areas", [])
    }

    if updated.next:
        return {
            "thread_id": request.thread_id,
            "status": "assessment_started",
            **summary,
            "assessment": {
                "question": state.get("assessment_question"),
                "difficulty": state.get("assessment_level"),
                "topic": state.get("assessment_topic"),
                "question_number": state.get("assessment_question_number", 1),
                "total_questions": state.get("assessment_max_questions", 3),
                "required_fields": ["assessment_answer"]
            }
        }

    return {
        "thread_id": request.thread_id,
        "status": "assessment_completed",
        **summary
    }


@app.post("/hiring/task/submit")
def submit_practical_task(request: TaskSubmissionRequest):

    config = {
        "configurable": {
            "thread_id": request.thread_id
        }
    }

    result = graph.invoke(
        Command(
            resume={
                "submitted_task": request.submitted_task
            }
        ),
        config=config
    )

    if "__interrupt__" in result:

        interrupt_data = result["__interrupt__"][0].value

        return {
            "thread_id": request.thread_id,
            "status": "workflow_paused",
            "message": "Task submitted successfully.",
            "next_stage": interrupt_data
        }

    return {
        "thread_id": request.thread_id,
        "status": "workflow_completed",
        "result": result
    }
@app.post("/hiring/interview/decision")
def submit_interview_decision(request: InterviewDecisionRequest):

    config = {
        "configurable": {
            "thread_id": request.thread_id
        }
    }

    result = graph.invoke(
        Command(
            resume={
                "decision": request.decision,
                "feedback": request.feedback
            }
        ),
        config=config
    )

    if "__interrupt__" in result:
        interrupt_data = result["__interrupt__"][0].value

        return {
            "thread_id": request.thread_id,
            "status": "workflow_paused",
            "next_stage": interrupt_data
        }

    return {
        "thread_id": request.thread_id,
        "status": "workflow_completed",
        "result": result
    }

@app.post("/hiring/recalculate-final-decision")
def recalculate_final_decision(request: InterviewDecisionRequest):

    config = {
        "configurable": {
            "thread_id": request.thread_id
        }
    }

    # Retrieve the completed workflow state
    snapshot = graph.get_state(config)

    if not snapshot.values:
        raise HTTPException(
            status_code=404,
            detail="Hiring session not found."
        )

    state = snapshot.values

    # Recalculate final decision using existing state
    from nodes.final_decision import final_decision

    updated_state = {
        **state,
        "human_interviewer": request.decision,
        "interview_feedback": request.feedback
    }

    result = final_decision(updated_state)

    # Save the corrected final decision in LangGraph state
    graph.update_state(
        config,
        result,
        as_node="final_decision"
    )

    return {
        "thread_id": request.thread_id,
        "status": "workflow_completed",
        "final_status": result["final_status"]
    }

@app.post("/hiring/start-from-pdf")
async def start_hiring_from_pdf(
    resume: UploadFile = File(...),
    job_description: str = Form(...)
):
    try:
        if resume.content_type != "application/pdf":
            raise HTTPException(
                status_code=400,
                detail="Only PDF resumes are allowed"
            )

        pdf_content = await resume.read()

        if len(pdf_content) > 5 * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail="Resume must be under 5 MB"
            )

        reader = PdfReader(BytesIO(pdf_content))
        resume_text = "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        )

        if not resume_text.strip():
            raise HTTPException(
                status_code=400,
                detail="Could not extract text from PDF"
            )

        # Start existing hiring workflow
        return start_hiring(
            HiringRequest(
                resume=resume_text,
                job_description=job_description
            )
        )

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

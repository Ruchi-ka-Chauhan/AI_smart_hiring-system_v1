
from pydantic import BaseModel, Field
from typing import Literal


class ResumeReviewSchema(BaseModel):
    matched_skills: list[str] = Field(
        description="List of technical and professional skills"
    )
    missing_skills: list[str] = Field(
        description="List of required job skills missing from the resume"
    )
    experience: int
    feedback: str = Field(
        description="Feedback after resume analysis"
    )



class AdaptiveQuestionSchema(BaseModel):

    question: str = Field(
        description="One technical assessment question"
    )

    difficulty: Literal[
        "Fundamental",
        "Intermediate",
        "Advanced"
    ] = Field(
        description="Question difficulty level"
    )

    topic: str = Field(
        description="Technical topic being assessed"
    )



class AdaptiveAnswerReviewSchema(BaseModel):
    score: int = Field(
        ge=0,
        le=10,
        description="Candidate answer score out of 10"
    )
    feedback: str = Field(
        description="Constructive feedback on the candidate's answer"
    )
    strengths: list[str] = Field(
        description="Correct concepts demonstrated by the candidate"
    )
    improvement_areas: list[str] = Field(
        description="Concepts the candidate needs to improve"
    )


class TaskAssignmentSchema(BaseModel):
    assigned_task: str = Field(
        description="Practical technical task based on job description"
    )
    task_description: str = Field(
        description="Detailed explanation of assigned task"
    )


class TaskReviewSchema(BaseModel):
    review_score: float = Field(
        description="Score out of 100"
    )
    review_feedback: str = Field(
        description="2-3 line feedback"
    )


class FinalDecisionSchema(BaseModel):
    final_status: str = Field(
        description="Final decision: candidate hired or not"
    )

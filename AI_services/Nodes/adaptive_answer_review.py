
from models.schema import AdaptiveAnswerReviewSchema
from services.llm_services import LLMService


def adaptive_answer_review(state):

    # Initialize Gemini through the central LLM service
    service = LLMService()
    llm = service.get_llm()

    structured_llm = llm.with_structured_output(
        AdaptiveAnswerReviewSchema
    )

    prompt = f"""
    You are an experienced technical interviewer.

    JOB DESCRIPTION:
    {state['job_description']}

    QUESTION:
    {state['assessment_question']}

    DIFFICULTY:
    {state['assessment_level']}

    TOPIC:
    {state['assessment_topic']}

    CANDIDATE ANSWER:
    {state['assessment_answer']}

    Evaluate the candidate's answer fairly.

    Rules:
    1. Give a score from 0 to 10.
    2. Evaluate technical correctness and understanding.
    3. Give constructive feedback.
    4. Identify strengths and improvement areas.
    5. Do not reward answers merely for being lengthy.
    """
    print("\n========== ASSESSMENT DEBUG ==========")
    print("QUESTION NUMBER:", state.get("assessment_question_number"))
    print("QUESTION:", state.get("assessment_question"))
    print("TOPIC:", state.get("assessment_topic"))
    print("ANSWER:", state.get("assessment_answer"))
    print("======================================\n")
    response = structured_llm.invoke(prompt)

    previous_answers = state.get("assessment_answers", [])

    answer_record = {
        "question": state["assessment_question"],
        "difficulty": state["assessment_level"],
        "topic": state["assessment_topic"],
        "answer": state["assessment_answer"],
        "score": response.score,
        "feedback": response.feedback
    }

    updated_answers = previous_answers + [answer_record]

    return {
        "assessment_answers": updated_answers,
        "assessment_score": response.score,
        "assessment_feedback": response.feedback,
        "assessment_strengths": response.strengths,
        "assessment_improvement_areas": response.improvement_areas
    }


from models.schema import AdaptiveQuestionSchema
from services.llm_services import LLMService


def adaptive_question(state):

    # Initialize Gemini through the central LLM service
    service = LLMService()
    llm = service.get_llm()

    structured_llm = llm.with_structured_output(
        AdaptiveQuestionSchema
    )

    question_number = state.get("assessment_question_number", 0) + 1
    max_questions = state.get("assessment_max_questions", 9)

    previous_answers = state.get("assessment_answers", [])

    # Determine difficulty based on the previous answer
    if question_number == 1:
        difficulty = "Fundamental"
    else:
        previous_score = state.get("assessment_score", 0)

        if previous_score >= 8:
            difficulty = "Advanced"
        elif previous_score >= 5:
            difficulty = "Intermediate"
        else:
            difficulty = "Fundamental"

    prompt = f"""
    You are an experienced technical interviewer.

    JOB DESCRIPTION:
    {state['job_description']}

    CANDIDATE RESUME:
    {state['resume']}

    PREVIOUS ASSESSMENT ANSWERS:
    {previous_answers}

    CURRENT QUESTION NUMBER: {question_number}
    MAXIMUM QUESTIONS: {max_questions}

    REQUIRED DIFFICULTY: {difficulty}

    Instructions:
    1. Generate exactly ONE technical question.
    2. Follow the REQUIRED DIFFICULTY exactly.
    3. Base the question on skills relevant to the job description.
    4. Consider the candidate's previous answers.
    5. Avoid repeating previously asked questions.
    6. Prefer practical and conceptual questions.
    7. Do not reveal the answer.
    """

    response = structured_llm.invoke(prompt)

    return {
        "assessment_question": response.question,
        "assessment_level": response.difficulty,
        "assessment_topic": response.topic,
        "assessment_question_number": question_number
    }

import streamlit as st

st.set_page_config(
    page_title="Smart AI Hiring System",
    page_icon="🤖",
    layout="wide"
)

from graph.graph_builder import GraphBuilder
from services.file_loader import load_file
from langgraph.types import Command
import tempfile

if "graph" not in st.session_state:
    builder = GraphBuilder()
    st.session_state.graph = builder.build_graph()


graph = st.session_state.graph

# -----------------------------
# Session State
# -----------------------------
if "result" not in st.session_state:
    st.session_state.result = None

if "config" not in st.session_state:
    st.session_state.config = None

if "resume_files" not in st.session_state:
    st.session_state.resume_files = []

if "job_description_text" not in st.session_state:
    st.session_state.job_description_text = None

if "current_index" not in st.session_state:
    st.session_state.current_index = 0

if "step" not in st.session_state:
    st.session_state.step = "upload"

if "final_results" not in st.session_state:
    st.session_state.final_results = []

st.divider()
step = st.session_state.step
stage_names = {
     "upload": "Upload Files",
    "process_resume": "Resume Review",
    "assessment": "Technical Assessment",
    "task": "Practical Task",
    "task_review": "Task Review",
    "interview": "Interview",
    "final": "Final Decision",
    "rejected": "Candidate Rejected"
}
st.markdown(
    """
    <div style="
        background-color:#1E293B;
        padding:25px;
        border-radius:12px;
        text-align:center;
        color:white;
        margin-bottom:20px;
    ">
        <h1>🤖 AI Hiring System</h1>
        <h4>Intelligent Resume Screening using LangGraph</h4>
        <h6>Screen resumes • Assign technical tasks • Review submissions • Conduct interview evaluation • </h6>
    </div>
    """,
    unsafe_allow_html=True,
)
col1, col2, col3, col4 = st.columns(4)
def metric_card(title, value):
    st.markdown(
        f"""
        <div style="
            background:#1E293B;
            padding:12px;
            border-radius:10px;
            text-align:center;
            color:white;
            min-height:90px;
        ">
            <div style="
                font-size:14px;
                color:#CBD5E1;
                margin-bottom:6px;
            ">
                {title}
            </div>

            <div style="
                font-size:24px;
                font-weight:700;
            ">
                {value}
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )
with col1:
    st.metric(
        label="📄 Resume Score",
        value=st.session_state.result.get("resume_score", "--")
        if st.session_state.result else "--"
    )

with col2:
    st.metric(
        label="📝 Task Score",
        value=st.session_state.result.get("review_score", "--")
        if st.session_state.result else "--"
    )

with col3:
    st.metric(
        label="📍 Current Stage",
        value=stage_names.get(step, "Upload")
    )

with col4:
    if st.session_state.result:
        status = (
            st.session_state.result.get("final_status")
            or st.session_state.result.get("candidate_status")
            or "--"
        )
    else:
        status = "--"

    st.metric(
        label="🏆 Status",
        value=status
    )
st.divider()
if step == "upload":
    workflow = [
        "⚪ Resume Review",
        "⚪ Task Assignment",
        "⚪ Technical Task",
        "⚪ Interview",
        "⚪ Final Decision",
    ]


elif step == "assessment":
    workflow = [
        "🟢 Resume Review",
        "🟡 Adaptive Technical Assessment",
        "⚪ Practical Task",
        "⚪ Task Review",
        "⚪ Interview",
        "⚪ Final Decision",
    ]


elif step == "task":
    workflow = [
        "🟢 Resume Review",
        "🟢 Task Assignment",
        "🟢 Technical Task",
        "🟡 Task Review",
        "⚪ Interview",
        "⚪ Final Decision",
    ]
elif step == "task_review":
    workflow = [
        "🟢 Resume Review",
        "🟢 Task Assignment",
        "🟢 Technical Task",
        "🟡 Task Review",
        "⚪ Interview",
        "⚪ Final Decision",
    ]
elif step == "interview":
    workflow = [
        "🟢 Resume Review",
        "🟢 Task Assignment",
        "🟢 Technical Task",
        "🟢 Task Review",
        "🟡 Interview",
        "⚪ Final Decision",
    ]

elif step == "final":
    workflow = [
        "🟢 Resume Review",
        "🟢 Task Assignment",
        "🟢 Technical Task",
        "🟢 Task Review",
        "🟢 Interview",
        "🟢 Final Decision",
    ]

else:
    workflow = []
st.sidebar.title("🚀 Hiring Workflow")
for item in workflow:
    st.sidebar.write(item)

st.sidebar.markdown("---")
st.sidebar.subheader("Current Stage")



st.sidebar.success(stage_names.get(step, "Waiting"))

st.sidebar.markdown("---")

st.sidebar.markdown(
    """
    <div style="text-align:center; font-size:14px;">
        <b>Developed by</b><br>
        Ruchika Chauhan
        <br><br>
        <b>Organization</b><br>
         METAUPSPACE
    </div>
    """,
    unsafe_allow_html=True,
)


st.divider()

resume = st.file_uploader(
    "📄 Upload Resume(s)",
    type=["pdf", "txt"],
    accept_multiple_files=True
)

job_description = st.file_uploader(
    "📝 Upload Job Description",
    type=["pdf", "txt"]
)

st.divider()

if st.button("🚀 Start Hiring Process", use_container_width=True):

    if not resume:
        st.error("Please upload at least one resume.")

    elif not job_description:
        st.error("Please upload the Job Description.")

    else:

        # Store uploaded resumes
        st.session_state.resume_files = resume
        st.session_state.current_index = 0
        st.session_state.final_results = []

        # Save Job Description temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_jd:
            temp_jd.write(job_description.getbuffer())
            jd_path = temp_jd.name

        st.session_state.job_description_text = load_file(jd_path)

        st.success("Files uploaded successfully.")
        st.session_state.step = "process_resume"
        st.rerun()
# -----------------------------
# process resume
# -----------------------------

if st.session_state.step == "process_resume":

    uploaded_resume = st.session_state.resume_files[
        st.session_state.current_index
    ]

    st.divider()
    st.subheader(f"📄 {uploaded_resume.name}")

    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_resume:
        temp_resume.write(uploaded_resume.getbuffer())
        resume_path = temp_resume.name

    resume_text = load_file(resume_path)
    st.write("Resume text length:", len(resume_text))
    st.write("Job description text length:", len(st.session_state.job_description_text or ""))

    state = {
        "resume": resume_text,
        "job_description": st.session_state.job_description_text,

        # Adaptive assessment initialization
        "assessment_question": "",
        "assessment_level": "",
        "assessment_topic": "",
        "assessment_question_number": 0,
        "assessment_max_questions": 9,
        "assessment_answer": "",
        "assessment_answers": [],
        "assessment_score": 0,
        "assessment_feedback": "",
        "assessment_strengths": [],
        "assessment_improvement_areas": [],
        "assessment_complete": False
    }


    config = {
        "configurable": {
            "thread_id": uploaded_resume.name
        }
    }

    result = graph.invoke(
        state,
        config=config
    )

    st.session_state.result = result
    st.session_state.config = config

    # Save resume review information
    st.session_state.final_results.append(
        {
            "resume": uploaded_resume.name,
            "candidate_status": result.get("candidate_status"),
            "resume_score": result.get("resume_score"),
            "feedback": result.get("feedback"),
            "assessment_answers": result.get("assessment_answers", []),
            "assessment_score": result.get("assessment_score")

        }
    )

    # Check whether the graph paused for adaptive assessment
    if "__interrupt__" in result:

        st.session_state.step = "assessment"
        st.rerun()

    # Show Resume Review Result
    st.subheader("📄 Resume Review Result")

    st.write(
        "Candidate Status:",
        result.get("candidate_status")
    )

    st.write(
        "Resume Score:",
        result.get("resume_score")
    )

    st.write(
        "Feedback:",
        result.get("feedback")
    )


    # Move to next step only if qualified

    if result.get("candidate_status") == "Qualified":

        st.success("Candidate Qualified ✅")
        st.info("Proceeding to Adaptive Technical Assessment.")

    else:

        st.error("Candidate Rejected ❌")

        st.session_state.step = "rejected"
        st.rerun()


# -----------------------------
# Adaptive Technical Assessment
# -----------------------------

if st.session_state.step == "assessment":

    result = st.session_state.result

    if "__interrupt__" in result:

        interrupt_data = result["__interrupt__"][0].value

        required_fields = interrupt_data.get("required_fields", [])

        # Technical assessment question
        if "assessment_answer" in required_fields:

            st.divider()
            st.subheader("🧠 Adaptive Technical Assessment")
            if st.session_state.get("assessment_feedback"):

                feedback = st.session_state.assessment_feedback

                st.success(
                    f"Previous Answer Score: {feedback['score']}/10"
                )

                st.write("**Feedback:**", feedback["feedback"])

                st.write("**Strengths:**", feedback["strengths"])

                st.write(
                    "**Areas to Improve:**",
                    feedback["improvement_areas"]
                )
            st.write(
                f"**Question:** {interrupt_data['question_number']} of 9"
            )

            st.write(
                f"**Difficulty:** {interrupt_data['difficulty']}"
            )

            st.write(
                f"**Topic:** {interrupt_data['topic']}"
            )

            st.markdown("### Technical Question")
            st.info(interrupt_data["question"])

            answer = st.text_area(
                "Your Answer",
                height=200,
                key=f"assessment_answer_{interrupt_data['question_number']}"
            )

            if st.button("Submit Answer", key="submit_assessment_answer"):

                if not answer.strip():
                    st.warning("Please enter your answer.")

                else:
                    result = graph.invoke(
                        Command(
                            resume={
                                "assessment_answer": answer
                            }
                        ),
                        config=st.session_state.config
                    )

                    st.session_state.result = result

                    # Display answer evaluation if available
                    assessment_state = graph.get_state(
                        st.session_state.config
                    ).values

                    st.session_state.assessment_feedback = {
                        "score": assessment_state.get("assessment_score"),
                        "feedback": assessment_state.get("assessment_feedback"),
                        "strengths": assessment_state.get("assessment_strengths", []),
                        "improvement_areas": assessment_state.get(
                            "assessment_improvement_areas", []
                        )
                    }

                    st.rerun()

        # Practical task interruption after assessment
        elif "submitted_task" in required_fields:

            st.session_state.step = "task"
            st.rerun()

# -----------------------------
# Rejected Candidate
# -----------------------------

if st.session_state.step == "rejected":

    st.subheader("❌ Candidate Rejected")

    result = st.session_state.result

    st.write(
        "Candidate Status:",
        result.get("candidate_status")
    )

    st.write(
        "Resume Score:",
        result.get("resume_score")
    )

    st.write(
        "Feedback:",
        result.get("feedback")
    )
# -----------------------------
# Technical Task
# -----------------------------

if st.session_state.step == "task":
    uploaded_resume = st.session_state.resume_files[
        st.session_state.current_index
    ]
    result = st.session_state.result

    if "__interrupt__" in result:

        interrupt_data = result["__interrupt__"][0].value

        if "submitted_task" in interrupt_data["required_fields"]:

            st.subheader("📋 Assigned Task")

            st.write(f"**Task:** {interrupt_data['task']}")
            st.write(f"**Description:** {interrupt_data['description']}")

            submitted_task = st.text_area(
                "Paste your solution",
                key=f"task_{uploaded_resume.name}"
            )

            if st.button(
                "Submit Task",
                 key=f"submit_task_{uploaded_resume.name}"
                         ):

                result = graph.invoke(
                    Command(
                        resume={
                            "submitted_task": submitted_task
                        }
                    ),
                    config=st.session_state.config
                )

                st.session_state.result = result
                st.session_state.step = "task_review"
                st.rerun()

# -----------------------------
# Task Review Result
# -----------------------------
if st.session_state.step == "task_review":

    result = st.session_state.result

    st.subheader("📝 Task Review Result")

    st.write("Task Passed:", result.get("task_passed"))
    st.write("Task Review Score:", result.get("review_score"))
    st.write("Review Feedback:", result.get("review_feedback"))

    if result.get("task_passed"):
        if st.button("Continue to Interview"):
            st.session_state.step = "interview"
            st.rerun()
    else:
        if st.button("Continue"):
            st.session_state.step = "final"
            st.rerun()
# -----------------------------
#  Submit Interview
# -----------------------------

# -----------------------------
# Submit Interview
# -----------------------------

if st.session_state.step == "interview":

    uploaded_resume = st.session_state.resume_files[
        st.session_state.current_index
    ]

    result = st.session_state.result

    if "__interrupt__" in result:

        interrupt_data = result["__interrupt__"][0].value

        if "decision" in interrupt_data["required_fields"]:

            st.subheader("🎤 Human Interview")

            decision = st.radio(
                "Interview Decision",
                ["Yes", "No"],
                key=f"decision_{uploaded_resume.name}"
            )

            feedback = st.text_area(
                "Interview Feedback",
                key=f"feedback_{uploaded_resume.name}"
            )

            if st.button("Submit Interview"):

                result = graph.invoke(
                    Command(
                        resume={
                            "decision": decision,
                            "feedback": feedback
                        }
                    ),
                    config=st.session_state.config
                )

                # Get final state after graph completion
                final_state = graph.get_state(
                    st.session_state.config
                ).values

                st.session_state.result = final_state

                # Update candidate result
                st.session_state.final_results = [
                    item for item in st.session_state.final_results
                    if item["resume"] != uploaded_resume.name
                ]

                st.session_state.final_results.append(
                    {
                        "resume": uploaded_resume.name,
                        "candidate_status": final_state.get("candidate_status"),
                        "resume_score": final_state.get("resume_score"),
                        "feedback": final_state.get("feedback"),
                        "task_passed": final_state.get("task_passed"),
                        "review_score": final_state.get("review_score"),
                        "human_interviewer": final_state.get("human_interviewer"),
                        "interview_feedback": final_state.get("interview_feedback"),
                        "final_status": final_state.get("final_status")
                    }
                )

                # Move to next resume
                st.session_state.current_index += 1

                if st.session_state.current_index < len(
                    st.session_state.resume_files
                ):
                    st.session_state.step = "process_resume"

                else:
                    st.session_state.step = "final"

                st.rerun()

# -----------------------------
# Final Result
# -----------------------------

if st.session_state.step == "final":


    st.divider()

    st.subheader("🎯 Final Hiring Decision")


    for candidate in st.session_state.final_results:


        st.write("📄 Resume:", candidate.get("resume"))

        st.write(
            "Candidate Status:",
            candidate.get("candidate_status")
        )

        st.write(
            "Resume Score:",
            candidate.get("resume_score")
        )

        st.write(
            "Feedback:",
            candidate.get("feedback")
        )

        st.write(
            "Task Passed:",
            candidate.get("task_passed")
        )

        st.write(
            "Task Review Score:",
            candidate.get("review_score")
        )

        st.write(
            "Interview Decision:",
            candidate.get("human_interviewer")
        )

        st.write(
            "Interview Feedback:",
            candidate.get("interview_feedback")
        )

        st.write(
            "Final Status:",
            candidate.get("final_status")
        )

        st.divider()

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
    "task": "Technical Task",
    "task_review": "Task Review",
    "interview": "Interview",
    "final": "Final Decision",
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

elif step == "process_resume":
    workflow = [
        "🟡 Resume Review",
        "⚪ Task Assignment",
        "⚪ Technical Task",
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

    state = {
        "resume": resume_text,
        "job_description": st.session_state.job_description_text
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
    st.session_state.final_results.append(
    {
        "resume": uploaded_resume.name,
        "candidate_status": result.get("candidate_status"),
        "resume_score": result.get("resume_score"),
        "feedback": result.get("feedback")
    }
)
    st.session_state.config = config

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

        if st.button(
            "Continue to Technical Task",
            key=f"continue_{uploaded_resume.name}"
        ):
            st.session_state.step = "task"
            st.rerun()

    else:

        st.error("Candidate Rejected ❌")

        st.session_state.step = "rejected"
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

               st.session_state.result = result


    # Save only completed candidate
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

               # Remove previous incomplete records of same resume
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

                    # Check remaining resumes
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
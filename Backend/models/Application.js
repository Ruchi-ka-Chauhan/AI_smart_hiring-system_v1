const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema({
    status: {
        type: String,
        enum: ["Locked", "Available", "In Progress", "Completed"],
        default: "Locked"
    },
    currentQuestion: { type: String, default: null },
    currentDifficulty: { type: String, default: null },
    currentTopic: { type: String, default: null },
    questionNumber: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 3 },
    answers: [{
        question: String,
        difficulty: String,
        topic: String,
        answer: String,
        score: Number,
        feedback: String
    }],
    score: { type: Number, default: null },
    feedback: { type: String, default: null },
    strengths: { type: [String], default: [] },
    improvementAreas: { type: [String], default: [] },
    completedAt: { type: Date, default: null }
}, { _id: false });

const applicationSchema = new mongoose.Schema({
    candidateId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
        required: true
    },
    resumeFileName: { type: String },
    aiEvaluation: {
        resumeScore: { type: Number, default: null },
        candidateStatus: { type: String, default: null },
        feedback: { type: String, default: null },
        matchedSkills: { type: [String], default: [] },
        missingSkills: { type: [String], default: [] },
        threadId: { type: String, default: null }
    },
    assessment: {
        type: assessmentSchema,
        default: () => ({})
    },
    status: {
        type: String,
        enum: ["Applied", "Under Review", "Shortlisted", "Rejected", "Selected"],
        default: "Applied"
    }
}, { timestamps: true });

const Application = mongoose.model("Application", applicationSchema);
module.exports = Application;

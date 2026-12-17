
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },

        company: {
            type: String,
            required: true
        },

        salary: {
            type: String
        },

        description: {
            type: String,
            required: true
        },

        location: {
            type: String
        },

        requiredSkills: {
            type: [String],
            default: []
        },

        recruiterId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        experience: {
            type: String,
            required: true,
            enum: ["Fresher", "0-1 Years", "1-3 Years", "3-5 Years", "5+ Years"]
        }
    },
    {
        timestamps: true
    }
);

const Job = mongoose.model("Job", jobSchema);

module.exports = Job;

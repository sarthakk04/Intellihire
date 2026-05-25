import React from "react";
import jsPDF from "jspdf";
import { parseMarkdownToJSX } from "../utils/textParser";

function getStatusTone(status) {
    if (status === "COMPLETED") return "badge badge--success";
    if (status === "FAILED") return "badge badge--danger";
    return "badge badge--warning";
}

function getScoreClass(score) {
    if (score >= 80) return "score-badge score-badge--green";
    if (score >= 60) return "score-badge score-badge--yellow";
    return "score-badge score-badge--red";
}

function ResumeCard({ resume, onTriggerActions }) {
    const analysisText = resume.aiAnalysis || "AI analysis pending...";

    function handleDownload() {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text("IntelliHire AI Report", 20, 20);
        doc.setFontSize(12);

        const lines = doc.splitTextToSize(analysisText, 170);
        doc.text(lines, 20, 40);
        doc.save(`${resume.candidateName}-report.pdf`);
    }

    // Parse CSV skill arrays into separate pills
    const skillList = resume.skills ? resume.skills.split(",").map(s => s.trim()).filter(Boolean) : [];
    const missingList = resume.missingSkills ? resume.missingSkills.split(",").map(s => s.trim()).filter(Boolean) : [];

    return (
        <article className="resume-card">
            <div className="resume-card__top">
                <div>
                    <h3 className="resume-card__title">{resume.candidateName}</h3>
                    <p className="resume-card__subtitle">{resume.recruiterType} recruiter</p>
                </div>
                <div className="resume-card__badge-row">
                    <span className={getStatusTone(resume.status)}>{resume.status}</span>
                </div>
            </div>

            {/* Demographics Summary */}
            {resume.status === "COMPLETED" && (resume.email || resume.phone || resume.experienceYears !== undefined) && (
                <div className="resume-card__demographics">
                    {resume.email && (
                        <div className="demographics-item">
                            <span className="demographics-label">Email:</span>
                            <span className="demographics-value">{resume.email}</span>
                        </div>
                    )}
                    {resume.phone && (
                        <div className="demographics-item">
                            <span className="demographics-label">Phone:</span>
                            <span className="demographics-value">{resume.phone}</span>
                        </div>
                    )}
                    {resume.experienceYears !== undefined && (
                        <div className="demographics-item">
                            <span className="demographics-label">Experience:</span>
                            <span className="demographics-value">{resume.experienceYears} years</span>
                        </div>
                    )}
                </div>
            )}

            {/* Micro-metrics */}
            <div className="resume-card__metrics">
                <span className={getScoreClass(resume.score)}>Score {resume.score}/100</span>
                <span className="meta-pill">{resume.threadName}</span>
                <span className="meta-pill">{resume.processingTime} ms</span>
            </div>

            {/* Structured Skills Mapping */}
            {resume.status === "COMPLETED" && (skillList.length > 0 || missingList.length > 0) && (
                <div className="resume-card__skills-section">
                    {skillList.length > 0 && (
                        <div className="skills-row">
                            <span className="skills-row__label">Skills:</span>
                            <div className="skills-row__list">
                                {skillList.map((skill, idx) => (
                                    <span key={idx} className="skill-pill">{skill}</span>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {missingList.length > 0 && (
                        <div className="skills-row">
                            <span className="skills-row__label skills-row__label--danger">Missing:</span>
                            <div className="skills-row__list">
                                {missingList.map((skill, idx) => (
                                    <span key={idx} className="skill-pill skill-pill--danger">{skill}</span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Expandable/Scrollable AI Analysis */}
            <div className="resume-card__analysis">{parseMarkdownToJSX(analysisText)}</div>

            {/* Card Actions */}
            <div className="resume-card__actions">
                <button onClick={handleDownload} className="action-button action-button--secondary card-btn">
                    Download PDF Report
                </button>
                {resume.status === "COMPLETED" && (
                    <button 
                        onClick={() => onTriggerActions(resume)} 
                        className="action-button action-button--primary card-btn"
                    >
                        Smart AI Actions
                    </button>
                )}
            </div>
        </article>
    );
}

export { ResumeCard };
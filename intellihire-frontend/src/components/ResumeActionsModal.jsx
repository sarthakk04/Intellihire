import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { parseMarkdownToJSX } from "../utils/textParser";

function ResumeActionsModal({ resume, onClose, token }) {
    const [activeSubTab, setActiveSubTab] = useState("interview"); // "interview" | "email"
    const [emailType, setEmailType] = useState("INVITATION"); // "INVITATION" | "REJECTION"
    
    const [prepContent, setPrepContent] = useState("");
    const [emailContent, setEmailContent] = useState("");
    const [loadingPrep, setLoadingPrep] = useState(false);
    const [loadingEmail, setLoadingEmail] = useState(false);

    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        if (activeSubTab === "interview" && !prepContent) {
            fetchInterviewPrep();
        } else if (activeSubTab === "email" && !emailContent) {
            fetchEmailDraft();
        }
    }, [activeSubTab]);

    useEffect(() => {
        // Refetch email if type changes
        if (activeSubTab === "email") {
            fetchEmailDraft();
        }
    }, [emailType]);

    async function fetchInterviewPrep() {
        setLoadingPrep(true);
        try {
            const response = await axios.get(
                `http://localhost:8080/api/resumes/${resume.id}/interview-prep`,
                { headers }
            );
            setPrepContent(response.data.interviewPrep);
        } catch (error) {
            toast.error("Failed to generate interview prep questions");
            console.error(error);
        } finally {
            setLoadingPrep(false);
        }
    }

    async function fetchEmailDraft() {
        setLoadingEmail(true);
        try {
            const response = await axios.get(
                `http://localhost:8080/api/resumes/${resume.id}/email-draft?type=${emailType}`,
                { headers }
            );
            setEmailContent(response.data.emailDraft);
        } catch (error) {
            toast.error("Failed to generate email template");
            console.error(error);
        } finally {
            setLoadingEmail(false);
        }
    }

    function handleCopyToClipboard(text) {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard!");
    }

    return (
        <div className="modal-backdrop">
            <div className="modal-card">
                <div className="modal-card__header">
                    <div>
                        <span className="modal-card__eyebrow">Smart AI Actions</span>
                        <h3 className="modal-card__title">Candidate: {resume.candidateName}</h3>
                    </div>
                    <button className="modal-card__close-btn" onClick={onClose}>
                        &times;
                    </button>
                </div>

                <div className="modal-tabs">
                    <button
                        onClick={() => setActiveSubTab("interview")}
                        className={`modal-tab-btn ${activeSubTab === "interview" ? "modal-tab-btn--active" : ""}`}
                    >
                        Interview Questions
                    </button>
                    <button
                        onClick={() => setActiveSubTab("email")}
                        className={`modal-tab-btn ${activeSubTab === "email" ? "modal-tab-btn--active" : ""}`}
                    >
                        Email Templates
                    </button>
                </div>

                <div className="modal-card__body">
                    {activeSubTab === "interview" && (
                        <div className="modal-content-area">
                            <div className="modal-content-toolbar">
                                <span className="modal-content-badge">5 Target Technical Questions</span>
                                <button
                                    onClick={() => handleCopyToClipboard(prepContent)}
                                    disabled={loadingPrep || !prepContent}
                                    className="action-button action-button--secondary action-button--small"
                                >
                                    Copy Questions
                                </button>
                            </div>
                            
                            {loadingPrep ? (
                                <div className="modal-loading">
                                    <div className="spinner"></div>
                                    <span>AI is writing customized questions targeting {resume.candidateName}'s background...</span>
                                </div>
                            ) : (
                                <div className="modal-pre-wrap">{parseMarkdownToJSX(prepContent) || "No interview prep found."}</div>
                            )}
                        </div>
                    )}

                    {activeSubTab === "email" && (
                        <div className="modal-content-area">
                            <div className="modal-content-toolbar">
                                <div className="email-selectors">
                                    <button
                                        onClick={() => setEmailType("INVITATION")}
                                        className={`email-selector-btn ${emailType === "INVITATION" ? "email-selector-btn--active" : ""}`}
                                    >
                                        Interview Invite
                                    </button>
                                    <button
                                        onClick={() => setEmailType("REJECTION")}
                                        className={`email-selector-btn ${emailType === "REJECTION" ? "email-selector-btn--active" : ""}`}
                                    >
                                        Polite Rejection
                                    </button>
                                </div>
                                <button
                                    onClick={() => handleCopyToClipboard(emailContent)}
                                    disabled={loadingEmail || !emailContent}
                                    className="action-button action-button--secondary action-button--small"
                                >
                                    Copy Email Body
                                </button>
                            </div>

                            {loadingEmail ? (
                                <div className="modal-loading">
                                    <div className="spinner"></div>
                                    <span>AI is drafting your customized email template...</span>
                                </div>
                            ) : (
                                <div className="modal-pre-wrap">{parseMarkdownToJSX(emailContent) || "No email template found."}</div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export { ResumeActionsModal };

import React, { useState } from "react";

function ResumeUploadForm({
    candidateName,
    recruiterType,
    customRecruiter,
    file,
    files, // array for bulk upload
    isBulk, // boolean toggle
    jobDescription,
    loading,
    onCandidateNameChange,
    onRecruiterTypeChange,
    onCustomRecruiterChange,
    onFileChange,
    onFilesChange,
    onIsBulkToggle,
    onJobDescriptionChange,
    onSubmit
}) {
    const [enableJD, setEnableJD] = useState(false);

    return (
        <section className="panel panel--form" aria-labelledby="upload-resume-title">
            <div className="panel__header">
                <div>
                    <span className="panel__eyebrow">Recruiter workflow</span>
                    <h2 id="upload-resume-title" className="panel__title">
                        {isBulk ? "Bulk Parse Candidates" : "Analyze a New Resume"}
                    </h2>
                </div>
                <div className="upload-toggle-container">
                    <button
                        type="button"
                        onClick={() => onIsBulkToggle(false)}
                        className={`toggle-btn ${!isBulk ? "toggle-btn--active" : ""}`}
                    >
                        Single Upload
                    </button>
                    <button
                        type="button"
                        onClick={() => onIsBulkToggle(true)}
                        className={`toggle-btn ${isBulk ? "toggle-btn--active" : ""}`}
                    >
                        Bulk PDF/ZIP Upload
                    </button>
                </div>
            </div>

            <form className="form-grid" onSubmit={onSubmit}>
                {!isBulk && (
                    <div className="field">
                        <label className="field__label" htmlFor="candidate-name">
                            Candidate name
                        </label>
                        <input
                            id="candidate-name"
                            type="text"
                            placeholder="Enter candidate name"
                            value={candidateName}
                            onChange={(e) => onCandidateNameChange(e.target.value)}
                            className="field__input"
                        />
                    </div>
                )}

                <div className="field">
                    <label className="field__label" htmlFor="recruiter-type">
                        Target Role / Profile
                    </label>
                    <select
                        id="recruiter-type"
                        value={recruiterType}
                        onChange={(e) => onRecruiterTypeChange(e.target.value)}
                        className="field__input"
                    >
                        <option>Frontend</option>
                        <option>Backend</option>
                        <option>DevOps</option>
                        <option>AI/ML</option>
                        <option>Full Stack</option>
                        <option>Custom</option>
                    </select>
                </div>

                {recruiterType === "Custom" && (
                    <div className="field">
                        <label className="field__label" htmlFor="custom-recruiter">
                            Custom target profile
                        </label>
                        <input
                            id="custom-recruiter"
                            type="text"
                            placeholder="Describe target role requirements"
                            value={customRecruiter}
                            onChange={(e) => onCustomRecruiterChange(e.target.value)}
                            className="field__input"
                        />
                    </div>
                )}

                {/* Job Description (JD) matching option */}
                <div className="field field--full">
                    <div className="jd-checkbox-row">
                        <input
                            type="checkbox"
                            id="enable-jd-matcher"
                            checked={enableJD}
                            onChange={(e) => {
                                setEnableJD(e.target.checked);
                                if (!e.target.checked) {
                                    onJobDescriptionChange("");
                                }
                            }}
                            className="custom-checkbox"
                        />
                        <label htmlFor="enable-jd-matcher" className="field__label checkbox-label">
                            Enable Job Description (JD) Matching & ATS Scoring
                        </label>
                    </div>

                    {enableJD && (
                        <div className="jd-textarea-container">
                            <textarea
                                placeholder="Paste the official Job Description (JD) here to match candidate skills, estimate fit percentage, and highlight missing keywords..."
                                value={jobDescription}
                                onChange={(e) => onJobDescriptionChange(e.target.value)}
                                className="field__input field__input--textarea"
                                rows="5"
                            />
                        </div>
                    )}
                </div>

                {/* Drag and Drop Zone */}
                <div className="field field--full">
                    <label className="field__label">
                        {isBulk ? "Select Resumes (Multiple PDFs or ZIP archives)" : "Resume PDF"}
                    </label>
                    <div className="upload-dropzone">
                        <input
                            id="resume-file"
                            type="file"
                            accept={isBulk ? ".pdf,.zip" : ".pdf"}
                            multiple={isBulk}
                            onChange={(e) => {
                                if (isBulk) {
                                    onFilesChange(Array.from(e.target.files));
                                } else {
                                    onFileChange(e.target.files[0]);
                                }
                            }}
                            className="field__input field__input--file-hidden"
                        />
                        <div className="dropzone-prompt">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="dropzone-icon"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                            <span>
                                {isBulk 
                                    ? files.length 
                                        ? `Selected ${files.length} files` 
                                        : "Drag & drop multiple PDF resumes or a .ZIP archive here, or click to browse"
                                    : file 
                                        ? file.name 
                                        : "Drag & drop a candidate's PDF resume here, or click to browse"
                                }
                            </span>
                        </div>
                    </div>
                </div>

                <button type="submit" disabled={loading} className="action-button action-button--primary">
                    {loading ? "Parsing & analyzing with AI..." : isBulk ? "Execute Bulk Pipeline" : "Upload and analyze"}
                </button>
            </form>
        </section>
    );
}

export { ResumeUploadForm };
import { ResumeCard } from "./ResumeCard";

function ResumeFeed({ resumes, onTriggerActions }) {
    return (
        <section className="panel panel--feed" aria-labelledby="recent-resumes-title">
            <div className="panel__header panel__header--stacked">
                <div>
                    <span className="panel__eyebrow">Live feed</span>
                    <h2 id="recent-resumes-title" className="panel__title">
                        Recently processed resumes
                    </h2>
                </div>
                <p className="panel__description">
                    The newest processing results are displayed first so reviewers can focus
                    on what just arrived.
                </p>
            </div>

            <div className="feed-list">
                {resumes.length ? (
                    resumes.map((resume, index) => (
                        <ResumeCard 
                            key={resume.id ?? `${resume.candidateName}-${index}`} 
                            resume={resume} 
                            onTriggerActions={onTriggerActions}
                        />
                    ))
                ) : (
                    <div className="empty-state">
                        <strong>No processed resumes yet.</strong>
                        <span>Upload a resume to populate the live feed.</span>
                    </div>
                )}
            </div>
        </section>
    );
}

export { ResumeFeed };
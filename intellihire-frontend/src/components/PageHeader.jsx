function PageHeader() {
    return (
        <header className="hero-card">
            <div className="hero-card__eyebrow">IntelliHire AI</div>
            <div className="hero-card__body">
                <div>
                    <h1 className="hero-card__title">Resume intelligence, organized for faster review.</h1>
                    <p className="hero-card__copy">
                        Track the latest processed resumes first, inspect AI analysis without
                        noise, and keep the upload flow simple enough to use repeatedly.
                    </p>
                </div>

                <div className="hero-card__note">
                    Newest items stay at the top so the most recent processing results are
                    always the first thing you see.
                </div>
            </div>
        </header>
    );
}

export { PageHeader };
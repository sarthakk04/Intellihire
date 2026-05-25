function ResumeSummary({ resumes, counts }) {
    const completedRate = resumes.length
        ? Math.round((counts.completed / resumes.length) * 100)
        : 0;

    const averageScore = resumes.length
        ? Math.round(
            resumes.reduce((sum, resume) => sum + Number(resume.score || 0), 0) /
            resumes.length
        )
        : 0;

    const items = [
        {
            label: "Total resumes",
            value: resumes.length,
            caption: "Tracked in the live feed"
        },
        {
            label: "Completed",
            value: counts.completed,
            caption: `${completedRate}% of the queue`
        },
        {
            label: "Average score",
            value: averageScore,
            caption: "Across all processed resumes"
        }
    ];

    return (
        <section className="summary-grid" aria-label="Resume overview metrics">
            {items.map((item) => (
                <article key={item.label} className="summary-card">
                    <span className="summary-card__label">{item.label}</span>
                    <strong className="summary-card__value">{item.value}</strong>
                    <span className="summary-card__caption">{item.caption}</span>
                </article>
            ))}
        </section>
    );
}

export { ResumeSummary };
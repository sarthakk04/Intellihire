function getSafeTimeValue(value) {
    if (!value) {
        return 0;
    }

    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
}

function sortResumesNewestFirst(resumes = []) {
    return [...resumes].sort((left, right) => {
        const rightTime = getSafeTimeValue(
            right.processedAt || right.updatedAt || right.createdAt || right.timestamp
        );
        const leftTime = getSafeTimeValue(
            left.processedAt || left.updatedAt || left.createdAt || left.timestamp
        );

        if (rightTime !== leftTime) {
            return rightTime - leftTime;
        }

        return Number(right.id || 0) - Number(left.id || 0);
    });
}

function getResumeStatusCounts(resumes = []) {
    return resumes.reduce(
        (counts, resume) => {
            if (resume.status === "COMPLETED") {
                counts.completed += 1;
            }

            if (resume.status === "FAILED") {
                counts.failed += 1;
            }

            return counts;
        },
        {
            completed: 0,
            failed: 0
        }
    );
}

export { getResumeStatusCounts, sortResumesNewestFirst };
import React from "react";

function AnalyticsDashboard({ resumes }) {
    // 1. Calculations
    const totalCount = resumes.length;
    const completedCount = resumes.filter(r => r.status === "COMPLETED").length;
    const averageScore = totalCount
        ? Math.round(resumes.reduce((sum, r) => sum + (r.score || 0), 0) / totalCount)
        : 0;

    // 2. Score Categories
    const topTier = resumes.filter(r => r.score >= 80).length;
    const strong = resumes.filter(r => r.score >= 60 && r.score < 80).length;
    const average = resumes.filter(r => r.score >= 40 && r.score < 60).length;
    const needsReview = resumes.filter(r => r.score < 40 && r.status === "COMPLETED").length;

    function getPercentage(count) {
        if (!totalCount) return 0;
        return Math.round((count / totalCount) * 100);
    }

    // 3. Recruiter Type Breakdown
    const roleCounts = resumes.reduce((acc, r) => {
        const role = r.recruiterType || "Unknown";
        acc[role] = (acc[role] || 0) + 1;
        return acc;
    }, {});

    const maxRoleCount = Math.max(...Object.values(roleCounts), 1);

    // 4. Processing stats
    const avgProcTime = completedCount
        ? Math.round(resumes.filter(r => r.status === "COMPLETED").reduce((sum, r) => sum + (r.processingTime || 0), 0) / completedCount)
        : 0;

    return (
        <section className="analytics-section">
            <div className="analytics-grid">
                
                {/* 1. Core KPIs */}
                <div className="analytics-card analytics-card--kpi">
                    <span className="summary-card__label">ATS Pipeline Match</span>
                    <strong className="analytics-huge-metric">{averageScore}%</strong>
                    <span className="summary-card__caption">Average candidate suitability score</span>
                    <div className="kpi-gauge-bar">
                        <div className="kpi-gauge-fill" style={{ width: `${averageScore}%` }} />
                    </div>
                </div>

                <div className="analytics-card analytics-card--kpi">
                    <span className="summary-card__label">Processing Efficiency</span>
                    <strong className="analytics-huge-metric">{avgProcTime}ms</strong>
                    <span className="summary-card__caption">Average AI parsing duration</span>
                    <span className="analytics-metric-badge">Stateless Threads active</span>
                </div>

                {/* 2. Candidate Quality Distribution */}
                <div className="analytics-card panel--tall">
                    <div className="panel__header">
                        <div>
                            <span className="panel__eyebrow">Aptitude</span>
                            <h3 className="panel__title">Score Distribution</h3>
                        </div>
                    </div>

                    <div className="chart-distribution">
                        <div className="chart-bar-row">
                            <div className="chart-label-container">
                                <span className="chart-bar-label">Top Tier (80-100)</span>
                                <span className="chart-bar-value">{topTier} ({getPercentage(topTier)}%)</span>
                            </div>
                            <div className="chart-progress-track">
                                <div className="chart-progress-fill chart-progress-fill--success" style={{ width: `${getPercentage(topTier)}%` }} />
                            </div>
                        </div>

                        <div className="chart-bar-row">
                            <div className="chart-label-container">
                                <span className="chart-bar-label">Strong (60-79)</span>
                                <span className="chart-bar-value">{strong} ({getPercentage(strong)}%)</span>
                            </div>
                            <div className="chart-progress-track">
                                <div className="chart-progress-fill chart-progress-fill--accent" style={{ width: `${getPercentage(strong)}%` }} />
                            </div>
                        </div>

                        <div className="chart-bar-row">
                            <div className="chart-label-container">
                                <span className="chart-bar-label">Average (40-59)</span>
                                <span className="chart-bar-value">{average} ({getPercentage(average)}%)</span>
                            </div>
                            <div className="chart-progress-track">
                                <div className="chart-progress-fill chart-progress-fill--warning" style={{ width: `${getPercentage(average)}%` }} />
                            </div>
                        </div>

                        <div className="chart-bar-row">
                            <div className="chart-label-container">
                                <span className="chart-bar-label">Needs Review (&lt;40)</span>
                                <span className="chart-bar-value">{needsReview} ({getPercentage(needsReview)}%)</span>
                            </div>
                            <div className="chart-progress-track">
                                <div className="chart-progress-fill chart-progress-fill--danger" style={{ width: `${getPercentage(needsReview)}%` }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. Role Allocation */}
                <div className="analytics-card panel--tall">
                    <div className="panel__header">
                        <div>
                            <span className="panel__eyebrow">Demographics</span>
                            <h3 className="panel__title">Candidates by Role</h3>
                        </div>
                    </div>

                    <div className="chart-roles-list">
                        {Object.keys(roleCounts).length ? (
                            Object.entries(roleCounts).map(([role, count]) => {
                                const percentage = Math.round((count / maxRoleCount) * 100);
                                return (
                                    <div key={role} className="role-chart-item">
                                        <div className="role-chart-meta">
                                            <span className="role-chart-name">{role}</span>
                                            <span className="role-chart-count">{count} candidates</span>
                                        </div>
                                        <div className="role-chart-track">
                                            <div className="role-chart-fill" style={{ width: `${percentage}%` }} />
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="empty-state">
                                <span>No candidate roles captured.</span>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </section>
    );
}

export { AnalyticsDashboard };

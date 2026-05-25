package com.sarthak.intellihire_ai.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "resumes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String candidateName;

    private String recruiterType;

    @Column(length = 100000)
    private String resumeText;

    @Column(length = 100000)
    private String aiAnalysis;

    private Integer score;

    private String status;

    private String threadName;

    private Long processingTime;

    // Structured Parsing Additions
    private String email;

    private String phone;

    private Integer experienceYears;

    @Column(columnDefinition = "TEXT")
    private String skills;

    @Column(columnDefinition = "TEXT")
    private String jobDescription;

    @Column(columnDefinition = "TEXT")
    private String missingSkills;

    @Column(columnDefinition = "TEXT")
    private String strengths;

    @Column(columnDefinition = "TEXT")
    private String weaknesses;

    @Column(columnDefinition = "TEXT")
    private String suggestedImprovements;

    @Column(columnDefinition = "TEXT")
    private String recommendedTech;
}
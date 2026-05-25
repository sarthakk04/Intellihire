package com.sarthak.intellihire_ai.service;

import com.sarthak.intellihire_ai.config.StatusWebSocketHandler;
import com.sarthak.intellihire_ai.entity.Resume;
import com.sarthak.intellihire_ai.repository.ResumeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class AsyncResumeProcessor {

    private static final Logger logger = LoggerFactory.getLogger(AsyncResumeProcessor.class);

    private final AIService aiService;
    private final ResumeRepository resumeRepository;
    private final StatusWebSocketHandler statusWebSocketHandler;
    private final ObjectMapper mapper = new ObjectMapper();

    public AsyncResumeProcessor(
            AIService aiService,
            ResumeRepository resumeRepository,
            StatusWebSocketHandler statusWebSocketHandler
    ) {
        this.aiService = aiService;
        this.resumeRepository = resumeRepository;
        this.statusWebSocketHandler = statusWebSocketHandler;
    }

    private void notifyClients(Resume resume) {
        try {
            String jsonPayload = mapper.writeValueAsString(resume);
            statusWebSocketHandler.broadcastStatusUpdate(jsonPayload);
        } catch (Exception e) {
            logger.error("Failed to serialize and broadcast WebSocket status for resume id {}", resume.getId(), e);
        }
    }

    @Async("taskExecutor")
    public CompletableFuture<Resume> processResume(Resume resume) {
        long startTime = System.currentTimeMillis();

        try {
            logger.info("Processing started for {}", resume.getCandidateName());
            resume.setStatus("PROCESSING");
            resumeRepository.save(resume);
            notifyClients(resume); // Send status = PROCESSING

            Map<String, Object> aiResult = aiService.analyzeResume(
                    resume.getResumeText(),
                    resume.getRecruiterType(),
                    resume.getJobDescription()
            );

            // Populate all structured database columns
            resume.setAiAnalysis((String) aiResult.get("analysis"));
            resume.setScore((Integer) aiResult.get("score"));
            
            resume.setCandidateName((String) aiResult.get("candidateName"));
            resume.setEmail((String) aiResult.get("email"));
            resume.setPhone((String) aiResult.get("phone"));
            resume.setExperienceYears((Integer) aiResult.get("experienceYears"));
            resume.setSkills((String) aiResult.get("skills"));
            resume.setMissingSkills((String) aiResult.get("missingSkills"));
            resume.setStrengths((String) aiResult.get("strengths"));
            resume.setWeaknesses((String) aiResult.get("weaknesses"));
            resume.setSuggestedImprovements((String) aiResult.get("suggestedImprovements"));
            resume.setRecommendedTech((String) aiResult.get("recommendedTech"));

            resume.setThreadName(Thread.currentThread().getName());
            resume.setProcessingTime(System.currentTimeMillis() - startTime);
            resume.setStatus("COMPLETED");

            resumeRepository.save(resume);
            logger.info("Processing completed for {}", resume.getCandidateName());
            notifyClients(resume); // Send status = COMPLETED with full details

            return CompletableFuture.completedFuture(resume);

        } catch (Exception e) {
            logger.error("Resume processing failed", e);
            resume.setStatus("FAILED");
            resumeRepository.save(resume);
            notifyClients(resume); // Send status = FAILED

            throw new RuntimeException(e);
        }
    }
}
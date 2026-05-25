package com.sarthak.intellihire_ai.controller;

import com.sarthak.intellihire_ai.dto.ExtractedFile;
import com.sarthak.intellihire_ai.entity.Resume;
import com.sarthak.intellihire_ai.service.AIService;
import com.sarthak.intellihire_ai.service.AsyncResumeProcessor;
import com.sarthak.intellihire_ai.service.PDFService;
import com.sarthak.intellihire_ai.service.ResumeService;
import com.sarthak.intellihire_ai.service.ZipService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final ResumeService resumeService;
    private final AsyncResumeProcessor asyncResumeProcessor;
    private final PDFService pdfService;
    private final ZipService zipService;
    private final AIService aiService;

    public ResumeController(
            ResumeService resumeService,
            AsyncResumeProcessor asyncResumeProcessor,
            PDFService pdfService,
            ZipService zipService,
            AIService aiService
    ) {
        this.resumeService = resumeService;
        this.asyncResumeProcessor = asyncResumeProcessor;
        this.pdfService = pdfService;
        this.zipService = zipService;
        this.aiService = aiService;
    }

    @GetMapping
    public List<Resume> getAllResumes() {
        return resumeService.getAllResumes();
    }

    @PostMapping("/upload")
    public String uploadResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam("candidateName") String candidateName,
            @RequestParam("recruiterType") String recruiterType,
            @RequestParam(value = "jobDescription", required = false) String jobDescription
    ) {
        String extractedText = pdfService.extractText(file);

        Resume resume = new Resume();
        resume.setCandidateName(candidateName);
        resume.setRecruiterType(recruiterType);
        resume.setResumeText(extractedText);
        resume.setJobDescription(jobDescription);
        resume.setScore(0);
        resume.setStatus("PENDING");

        asyncResumeProcessor.processResume(resume);

        return "Resume uploaded and processing started!";
    }

    @PostMapping("/upload-bulk")
    public ResponseEntity<String> uploadBulk(
            @RequestParam("files") MultipartFile[] files,
            @RequestParam("recruiterType") String recruiterType,
            @RequestParam(value = "jobDescription", required = false) String jobDescription
    ) {
        try {
            List<ExtractedFile> allPdfs = new ArrayList<>();

            for (MultipartFile file : files) {
                String filename = file.getOriginalFilename();
                if (filename == null) continue;

                if (filename.toLowerCase().endsWith(".zip")) {
                    List<ExtractedFile> extracted = zipService.extractPdfFiles(file);
                    allPdfs.addAll(extracted);
                } else if (filename.toLowerCase().endsWith(".pdf")) {
                    allPdfs.add(new ExtractedFile(filename, file.getBytes()));
                }
            }

            if (allPdfs.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("No valid PDF or ZIP files found!");
            }

            for (ExtractedFile pdf : allPdfs) {
                String extractedText = pdfService.extractText(pdf.getContent());

                // Strip the ".pdf" extension for standard display
                String candidateName = pdf.getFilename().replaceAll("(?i)\\.pdf$", "");

                Resume resume = new Resume();
                resume.setCandidateName(candidateName);
                resume.setRecruiterType(recruiterType);
                resume.setResumeText(extractedText);
                resume.setJobDescription(jobDescription);
                resume.setScore(0);
                resume.setStatus("PENDING");

                // Queue in parallel threads!
                asyncResumeProcessor.processResume(resume);
            }

            return ResponseEntity.ok("Successfully queued " + allPdfs.size() + " resumes for processing!");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Bulk upload failed: " + e.getMessage());
        }
    }

    @GetMapping("/{id}/interview-prep")
    public ResponseEntity<Map<String, String>> getInterviewPrep(@PathVariable("id") Long id) {
        Optional<Resume> resumeOpt = resumeService.getResumeById(id);
        if (resumeOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Resume resume = resumeOpt.get();
        String prep = aiService.generateInterviewPrep(
                resume.getCandidateName(),
                resume.getRecruiterType(),
                resume.getSkills(),
                resume.getWeaknesses()
        );

        return ResponseEntity.ok(Map.of("interviewPrep", prep));
    }

    @GetMapping("/{id}/email-draft")
    public ResponseEntity<Map<String, String>> getEmailDraft(
            @PathVariable("id") Long id,
            @RequestParam("type") String type
    ) {
        Optional<Resume> resumeOpt = resumeService.getResumeById(id);
        if (resumeOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Resume resume = resumeOpt.get();
        String email = aiService.generateEmailDraft(
                resume.getCandidateName(),
                resume.getRecruiterType(),
                resume.getScore() != null ? resume.getScore() : 0,
                type
        );

        return ResponseEntity.ok(Map.of("emailDraft", email));
    }
}
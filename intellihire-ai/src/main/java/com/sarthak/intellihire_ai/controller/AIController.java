package com.sarthak.intellihire_ai.controller;

import com.sarthak.intellihire_ai.service.AIService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/ai")
public class AIController {

    private final AIService aiService;

    public AIController(
            AIService aiService
    ) {
        this.aiService = aiService;
    }

    @PostMapping("/analyze")
    public Map<String, Object> analyzeResume(
            @RequestParam String resumeText,
            @RequestParam String recruiterType
    ) {

        return aiService.analyzeResume(
                resumeText,
                recruiterType
        );
    }
}
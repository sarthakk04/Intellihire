package com.sarthak.intellihire_ai.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AIService {

    private static final Logger logger = LoggerFactory.getLogger(AIService.class);

    @Value("${groq.api.key}")
    private String groqApiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    public Map<String, Object> analyzeResume(String resumeText, String recruiterType) {
        return analyzeResume(resumeText, recruiterType, null);
    }

    public Map<String, Object> analyzeResume(String resumeText, String recruiterType, String jobDescription) {
        logger.info("Sending resume to Groq AI for structured analysis...");

        String prompt;
        if (jobDescription != null && !jobDescription.trim().isEmpty()) {
            prompt = """
                    You are an expert %s recruiter and ATS system.
                    Analyze the following resume against the provided Job Description.
                    Extract candidate details and compare the resume with the JD to compute a match score.
                    
                    Return a JSON object matching this schema EXACTLY:
                    {
                      "candidateName": "Extract full name of the candidate, default to 'Unknown'",
                      "email": "Extract email address, default to 'N/A'",
                      "phone": "Extract phone number, default to 'N/A'",
                      "experienceYears": 5, // Estimate total years of professional experience as an integer, default to 0
                      "skills": ["Skill1", "Skill2"], // List key technical skills found in the resume
                      "education": "Highest degree, field, and school",
                      "score": 85, // JD Match Score as an integer out of 100 based on how well the candidate fits the JD
                      "strengths": ["Strength point 1", "Strength point 2"], // Dynamic analysis of candidate strengths relative to this JD
                      "weaknesses": ["Weakness point 1", "Weakness point 2"], // Dynamic analysis of weaknesses or gaps relative to this JD
                      "suggestedImprovements": ["Improvement 1", "Improvement 2"],
                      "recommendedTech": ["Tech 1", "Tech 2"], // Technologies they should learn to better fit this JD
                      "missingSkills": ["Skill A", "Skill B"] // Specific technical skills or keywords requested in the JD but missing from the resume
                    }

                    Job Description:
                    %s

                    Resume Text:
                    %s
                    """.formatted(recruiterType, jobDescription, resumeText);
        } else {
            prompt = """
                    You are an expert %s recruiter.
                    Analyze the following resume professionally.
                    
                    Return a JSON object matching this schema EXACTLY:
                    {
                      "candidateName": "Extract full name of the candidate, default to 'Unknown'",
                      "email": "Extract email address, default to 'N/A'",
                      "phone": "Extract phone number, default to 'N/A'",
                      "experienceYears": 5, // Estimate total years of professional experience as an integer, default to 0
                      "skills": ["Skill1", "Skill2"], // List key technical skills found in the resume
                      "education": "Highest degree, field, and school",
                      "score": 85, // Overall suitability score for the recruiter type as an integer out of 100
                      "strengths": ["Strength point 1", "Strength point 2"], // Concise professional strengths
                      "weaknesses": ["Weakness point 1", "Weakness point 2"], // Gaps or areas of concern
                      "suggestedImprovements": ["Improvement 1", "Improvement 2"],
                      "recommendedTech": ["Tech 1", "Tech 2"], // Technologies they should learn to improve
                      "missingSkills": [] // Empty array as no Job Description is provided
                    }

                    Resume Text:
                    %s
                    """.formatted(recruiterType, resumeText);
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(groqApiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "llama-3.1-8b-instant");

        // Request JSON formatting from Groq
        Map<String, String> responseFormat = new HashMap<>();
        responseFormat.put("type", "json_object");
        requestBody.put("response_format", responseFormat);

        List<Map<String, String>> messages = List.of(
                Map.of(
                        "role", "user",
                        "content", prompt
                )
        );
        requestBody.put("messages", messages);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(
                "https://api.groq.com/openai/v1/chat/completions",
                request,
                String.class
        );

        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response.getBody());
            String content = root.get("choices").get(0).get("message").get("content").asText();

            JsonNode analysisJson = mapper.readTree(content);

            // Extract basic fields
            String extractedName = analysisJson.path("candidateName").asText("Unknown");
            String email = analysisJson.path("email").asText("N/A");
            String phone = analysisJson.path("phone").asText("N/A");
            int experienceYears = analysisJson.path("experienceYears").asInt(0);
            String education = analysisJson.path("education").asText("N/A");
            int score = analysisJson.path("score").asInt(0);

            // Extract lists as string representation
            List<String> skillsList = new ArrayList<>();
            analysisJson.path("skills").forEach(node -> skillsList.add(node.asText()));
            String skills = String.join(", ", skillsList);

            List<String> missingSkillsList = new ArrayList<>();
            analysisJson.path("missingSkills").forEach(node -> missingSkillsList.add(node.asText()));
            String missingSkills = String.join(", ", missingSkillsList);

            List<String> strengthsList = new ArrayList<>();
            analysisJson.path("strengths").forEach(node -> strengthsList.add(node.asText()));
            String strengths = String.join("; ", strengthsList);

            List<String> weaknessesList = new ArrayList<>();
            analysisJson.path("weaknesses").forEach(node -> weaknessesList.add(node.asText()));
            String weaknesses = String.join("; ", weaknessesList);

            List<String> improvementsList = new ArrayList<>();
            analysisJson.path("suggestedImprovements").forEach(node -> improvementsList.add(node.asText()));
            String suggestedImprovements = String.join("; ", improvementsList);

            List<String> recommendedTechList = new ArrayList<>();
            analysisJson.path("recommendedTech").forEach(node -> recommendedTechList.add(node.asText()));
            String recommendedTech = String.join("; ", recommendedTechList);

            // Render highly professional Markdown representation for backwards-compatible views
            StringBuilder markdown = new StringBuilder();
            markdown.append("### ").append(extractedName).append("\n");
            markdown.append("**Email**: ").append(email).append(" | **Phone**: ").append(phone).append("\n");
            markdown.append("**Experience**: ").append(experienceYears).append(" years | **Education**: ").append(education).append("\n\n");

            if (jobDescription != null && !jobDescription.trim().isEmpty()) {
                markdown.append("#### 🎯 ATS JD Match Score: **").append(score).append("/100**\n\n");
            } else {
                markdown.append("#### 📊 Candidate Fit Score: **").append(score).append("/100**\n\n");
            }

            markdown.append("#### 💪 Strengths\n");
            for (String str : strengthsList) {
                markdown.append("- ").append(str).append("\n");
            }
            markdown.append("\n");

            markdown.append("#### ⚠️ Weaknesses & Gaps\n");
            for (String wk : weaknessesList) {
                markdown.append("- ").append(wk).append("\n");
            }
            markdown.append("\n");

            if (!missingSkillsList.isEmpty()) {
                markdown.append("#### 🚨 Missing Job Requirements\n");
                for (String ms : missingSkillsList) {
                    markdown.append("- **").append(ms).append("** (Not found in resume)\n");
                }
                markdown.append("\n");
            }

            markdown.append("#### 🛠️ Suggested Improvements\n");
            for (String imp : improvementsList) {
                markdown.append("- ").append(imp).append("\n");
            }
            markdown.append("\n");

            markdown.append("#### 🚀 Recommended Technologies to Learn\n");
            for (String rt : recommendedTechList) {
                markdown.append("- ").append(rt).append("\n");
            }

            // Pack into maps
            Map<String, Object> result = new HashMap<>();
            result.put("analysis", markdown.toString());
            result.put("score", score);
            result.put("candidateName", extractedName);
            result.put("email", email);
            result.put("phone", phone);
            result.put("experienceYears", experienceYears);
            result.put("skills", skills);
            result.put("missingSkills", missingSkills);
            result.put("strengths", strengths);
            result.put("weaknesses", weaknesses);
            result.put("suggestedImprovements", suggestedImprovements);
            result.put("recommendedTech", recommendedTech);

            logger.info("AI Analysis completed and structured successfully.");
            return result;

        } catch (Exception e) {
            logger.error("Error processing AI response from Groq", e);
            throw new RuntimeException("Error processing Groq response", e);
        }
    }

    private String callGroqAI(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(groqApiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "llama-3.1-8b-instant");

        List<Map<String, String>> messages = List.of(
                Map.of(
                        "role", "user",
                        "content", prompt
                )
        );
        requestBody.put("messages", messages);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(
                    "https://api.groq.com/openai/v1/chat/completions",
                    request,
                    String.class
            );

            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response.getBody());
            return root.get("choices").get(0).get("message").get("content").asText();
        } catch (Exception e) {
            logger.error("Failed to fetch response from Groq AI", e);
            return "Failed to generate AI response. Error: " + e.getMessage();
        }
    }

    public String generateInterviewPrep(String candidateName, String role, String skills, String weaknesses) {
        String prompt = """
                You are an expert technical interviewer for a %s role.
                Generate exactly 5 specialized, challenging technical interview questions and their detailed model answers for candidate %s.
                
                The questions should target their primary skills: [%s]
                and probe deeper into their potential areas of weakness: [%s].
                
                Return a beautiful, professional markdown formatted guide. Do not include introductory notes, start directly with the first question.
                """.formatted(role, candidateName, skills, weaknesses);
        return callGroqAI(prompt);
    }

    public String generateEmailDraft(String candidateName, String role, int score, String type) {
        String prompt;
        if (type.equalsIgnoreCase("INVITATION")) {
            prompt = """
                    Write a highly professional and warm email invitation to a technical interview for candidate %s applying for the %s role.
                    The candidate scored an impressive %d/100 on our automated AI matching.
                    Keep the email clear, elegant, and provide space for scheduling links. Do not include subject headers inside the body, return the email body directly.
                    """.formatted(candidateName, role, score);
        } else {
            prompt = """
                    Write a highly professional, polite, and constructive rejection email for candidate %s applying for the %s role.
                    They scored %d/100. Mention that while we are not moving forward at this time, we appreciate their interest and will keep their resume in our talent database.
                    Keep the tone warm and encouraging. Return the email body directly.
                    """.formatted(candidateName, role, score);
        }
        return callGroqAI(prompt);
    }
}
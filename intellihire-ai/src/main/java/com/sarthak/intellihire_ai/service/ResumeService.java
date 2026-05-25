package com.sarthak.intellihire_ai.service;

import com.sarthak.intellihire_ai.entity.Resume;
import com.sarthak.intellihire_ai.repository.ResumeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;

    public ResumeService(ResumeRepository resumeRepository) {
        this.resumeRepository = resumeRepository;
    }

    public Resume saveResume(Resume resume) {
        return resumeRepository.save(resume);
    }

    public List<Resume> getAllResumes() {
        return resumeRepository.findAll();
    }

    public java.util.Optional<Resume> getResumeById(Long id) {
        return resumeRepository.findById(id);
    }
}
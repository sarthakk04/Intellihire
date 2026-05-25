package com.sarthak.intellihire_ai.repository;

import com.sarthak.intellihire_ai.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResumeRepository extends JpaRepository<Resume, Long> {

}
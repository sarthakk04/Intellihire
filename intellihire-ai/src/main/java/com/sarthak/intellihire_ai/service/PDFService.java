package com.sarthak.intellihire_ai.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Service
public class PDFService {

    public String extractText(
            MultipartFile file
    ) {
        try {
            return extractText(file.getBytes());
        } catch (IOException e) {
            throw new RuntimeException(
                    "Failed to read multipart file bytes",
                    e
            );
        }
    }

    public String extractText(byte[] bytes) {
        try {
            PDDocument document = Loader.loadPDF(bytes);
            PDFTextStripper pdfStripper = new PDFTextStripper();
            String text = pdfStripper.getText(document);
            document.close();
            return text;
        } catch (IOException e) {
            throw new RuntimeException(
                    "Failed to extract PDF text from bytes",
                    e
            );
        }
    }
}
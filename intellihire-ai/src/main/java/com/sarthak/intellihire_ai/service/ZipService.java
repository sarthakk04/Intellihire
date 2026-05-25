package com.sarthak.intellihire_ai.service;

import com.sarthak.intellihire_ai.dto.ExtractedFile;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

@Service
public class ZipService {

    public List<ExtractedFile> extractPdfFiles(MultipartFile zipFile) throws IOException {
        List<ExtractedFile> pdfFiles = new ArrayList<>();

        try (ZipInputStream zis = new ZipInputStream(zipFile.getInputStream())) {
            ZipEntry entry;
            byte[] buffer = new byte[4096];

            while ((entry = zis.getNextEntry()) != null) {
                // Skip directories or files that aren't PDFs or MAC OS metadata
                if (entry.isDirectory() || !entry.getName().toLowerCase().endsWith(".pdf") || entry.getName().contains("__MACOSX")) {
                    continue;
                }

                // Extract filename only (strip path if nested)
                String filename = entry.getName();
                int lastSlash = filename.lastIndexOf('/');
                if (lastSlash != -1) {
                    filename = filename.substring(lastSlash + 1);
                }

                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                int len;
                while ((len = zis.read(buffer)) > 0) {
                    baos.write(buffer, 0, len);
                }

                pdfFiles.add(new ExtractedFile(filename, baos.toByteArray()));
                zis.closeEntry();
            }
        }

        return pdfFiles;
    }
}

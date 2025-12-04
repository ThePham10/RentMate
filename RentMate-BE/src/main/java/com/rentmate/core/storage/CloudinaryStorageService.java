package com.rentmate.core.storage;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class CloudinaryStorageService implements FileStorageService {

    private final Cloudinary cloudinary;
    
    // Pattern to extract public_id from Cloudinary URL
    // Matches: https://res.cloudinary.com/{cloud_name}/{resource_type}/upload/{version}/{folder}/{public_id}.{format}
    private static final Pattern CLOUDINARY_URL_PATTERN = Pattern.compile(
        "/(?:v\\d+/)?([^/]+/[^/]+(?:/[^/]+)*)\\.[^.]+$"
    );

    @Override
    public String uploadFile(MultipartFile file, String folderName) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File cannot be empty or null.");
        }

        @SuppressWarnings("unchecked")
        Map<String, Object> options = (Map<String, Object>) ObjectUtils.asMap(
                "folder", folderName,
                "resource_type", "auto"
        );

        Map<?, ?> uploadResult = cloudinary.uploader().upload(file.getBytes(), options);

        return uploadResult.get("secure_url").toString();
    }

    @Override
    public List<String> uploadFiles(List<MultipartFile> files, String folderName) throws IOException {
        List<String> urls = new ArrayList<>();

        if (files == null || files.isEmpty()) {
            return urls;
        }

        for (MultipartFile file : files) {
            if (!file.isEmpty()) {
                String url = this.uploadFile(file, folderName);
                urls.add(url);
            }
        }

        return urls;
    }

    @Override
    public void deleteFile(String fileUrl) throws IOException {
        if (fileUrl == null || fileUrl.isEmpty()) {
            log.warn("Attempted to delete file with null or empty URL");
            return;
        }

        try {
            // Extract public_id from Cloudinary URL
            String publicId = extractPublicIdFromUrl(fileUrl);
            
            if (publicId == null) {
                log.warn("Could not extract public_id from URL: {}", fileUrl);
                return;
            }

            // Delete the file from Cloudinary
            Map<?, ?> result = cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
            
            String resultValue = result.get("result").toString();
            if ("not found".equals(resultValue)) {
                log.warn("File not found in Cloudinary: {}", publicId);
            } else {
                log.info("Successfully deleted file from Cloudinary: {}", publicId);
            }
        } catch (Exception e) {
            log.error("Error deleting file from Cloudinary: {}", fileUrl, e);
            throw new IOException("Failed to delete file from Cloudinary: " + e.getMessage(), e);
        }
    }

    /**
     * Extracts the public_id (including folder path) from a Cloudinary URL.
     * Example: https://res.cloudinary.com/cloud/image/upload/v123/properties/uuid/image.jpg
     * Returns: properties/uuid/image
     */
    private String extractPublicIdFromUrl(String url) {
        if (url == null || url.isEmpty()) {
            return null;
        }

        Matcher matcher = CLOUDINARY_URL_PATTERN.matcher(url);
        if (matcher.find()) {
            return matcher.group(1);
        }

        // Fallback: try to extract from URL directly
        // Cloudinary URLs typically have the format: .../upload/{version}/{folder}/{public_id}.{ext}
        int uploadIndex = url.indexOf("/upload/");
        if (uploadIndex != -1) {
            String afterUpload = url.substring(uploadIndex + "/upload/".length());
            // Remove version if present (v123/)
            if (afterUpload.startsWith("v") && afterUpload.indexOf("/") > 0) {
                afterUpload = afterUpload.substring(afterUpload.indexOf("/") + 1);
            }
            // Remove file extension
            int lastDot = afterUpload.lastIndexOf(".");
            if (lastDot != -1) {
                return afterUpload.substring(0, lastDot);
            }
            return afterUpload;
        }

        return null;
    }
}

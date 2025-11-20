package com.rentmate.core.storage;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

public interface FileStorageService {
    /**
     * Upload a file to cloud.
     * @param file File has sent from a client
     * @param folderName Folder name on cloud
     * @return public URL of a file uploaded
     */
    String uploadFile(MultipartFile file, String folderName) throws IOException;
    List<String> uploadFiles(List<MultipartFile> files, String folderName) throws IOException;
}
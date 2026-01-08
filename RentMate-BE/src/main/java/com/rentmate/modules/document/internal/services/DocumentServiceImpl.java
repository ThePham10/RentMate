package com.rentmate.modules.document.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.document.api.DocumentService;
import com.rentmate.modules.document.dto.DocumentResponse;
import com.rentmate.modules.document.internal.model.Document;
import com.rentmate.modules.document.internal.model.RelatedEntityType;
import com.rentmate.modules.document.internal.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DocumentServiceImpl implements DocumentService {

    private final DocumentRepository documentRepository;
    private final FileStorageService fileStorageService;

    @Override
    @Transactional
    public DocumentResponse saveDocument(MultipartFile file, RelatedEntityType relatedEntity, UUID relatedEntityId, String folder) {
        try {
            // Upload file to storage
            String fileUrl = fileStorageService.uploadFile(file, folder);
            
            // Determine file type from content type or extension
            String fileType = file.getContentType();
            if (fileType == null || fileType.isEmpty()) {
                String fileName = file.getOriginalFilename();
                if (fileName != null) {
                    int lastDot = fileName.lastIndexOf('.');
                    if (lastDot > 0) {
                        fileType = fileName.substring(lastDot + 1).toUpperCase();
                    } else {
                        fileType = "UNKNOWN";
                    }
                } else {
                    fileType = "UNKNOWN";
                }
            }
            
            // Create document record
            Document document = new Document();
            document.setFileName(file.getOriginalFilename());
            document.setFileUrl(fileUrl);
            document.setFileType(fileType);
            document.setRelatedEntity(relatedEntity);
            document.setRelatedEntityId(relatedEntityId);
            
            Document savedDocument = documentRepository.save(document);
            log.info("Saved document: {} for entity {}: {}", savedDocument.getId(), relatedEntity, relatedEntityId);
            
            return DocumentResponse.fromDocument(savedDocument);
        } catch (Exception e) {
            log.error("Error saving document: ", e);
            throw new RuntimeException("Failed to save document: " + e.getMessage(), e);
        }
    }

    @Override
    public List<DocumentResponse> getDocumentsByEntity(RelatedEntityType relatedEntity, UUID relatedEntityId) {
        List<Document> documents = documentRepository.findByRelatedEntityAndRelatedEntityId(relatedEntity, relatedEntityId);
        return documents.stream()
                .map(DocumentResponse::fromDocument)
                .collect(Collectors.toList());
    }

    @Override
    public DocumentResponse getDocumentById(UUID documentId) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document", "id", documentId.toString()));
        return DocumentResponse.fromDocument(document);
    }

    @Override
    @Transactional
    public void deleteDocument(UUID documentId) {
        Document document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document", "id", documentId.toString()));
        
        // TODO: Delete file from storage if needed
        documentRepository.delete(document);
        log.info("Deleted document: {}", documentId);
    }
}


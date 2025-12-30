package com.rentmate.modules.document.api;

import com.rentmate.modules.document.dto.DocumentResponse;
import com.rentmate.modules.document.internal.model.RelatedEntityType;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

public interface DocumentService {
    /**
     * Save a document file and create a document record
     * @param file The file to upload
     * @param relatedEntity The type of entity this document is related to
     * @param relatedEntityId The ID of the related entity
     * @param folder The folder to store the file in (e.g., "lease-agreements", "invoices", "receipts")
     * @return The created document response
     */
    DocumentResponse saveDocument(MultipartFile file, RelatedEntityType relatedEntity, UUID relatedEntityId, String folder);
    
    /**
     * Get all documents for a specific entity
     */
    List<DocumentResponse> getDocumentsByEntity(RelatedEntityType relatedEntity, UUID relatedEntityId);
    
    /**
     * Get a specific document by ID
     */
    DocumentResponse getDocumentById(UUID documentId);
    
    /**
     * Delete a document
     */
    void deleteDocument(UUID documentId);
}


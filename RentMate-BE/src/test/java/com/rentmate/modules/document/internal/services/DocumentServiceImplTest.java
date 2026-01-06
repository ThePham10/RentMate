package com.rentmate.modules.document.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.document.dto.DocumentResponse;
import com.rentmate.modules.document.internal.model.Document;
import com.rentmate.modules.document.internal.model.RelatedEntityType;
import com.rentmate.modules.document.internal.repository.DocumentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DocumentServiceImplTest {

    @Mock
    private DocumentRepository documentRepository;

    @Mock
    private FileStorageService fileStorageService;

    @InjectMocks
    private DocumentServiceImpl documentService;

    private MultipartFile file;
    private Document document;
    private UUID documentId;
    private UUID relatedEntityId;
    private RelatedEntityType relatedEntityType;
    private String folder;

    @BeforeEach
    void setUp() {
        documentId = UUID.randomUUID();
        relatedEntityId = UUID.randomUUID();
        relatedEntityType = RelatedEntityType.LEASE;
        folder = "lease-agreements";

        file = mock(MultipartFile.class);

        document = new Document();
        document.setId(documentId);
        document.setFileName("test-document.pdf");
        document.setFileUrl("http://example.com/documents/test-document.pdf");
        document.setFileType("application/pdf");
        document.setRelatedEntity(relatedEntityType);
        document.setRelatedEntityId(relatedEntityId);
        document.setCreatedAt(Instant.now());
        document.setUpdatedAt(Instant.now());
    }

    // Feature 1: saveDocument
    @Test
    void saveDocument_HappyPath_ReturnsDocumentResponse() throws IOException {
        // Arrange
        when(file.getOriginalFilename()).thenReturn("test-document.pdf");
        when(file.getContentType()).thenReturn("application/pdf");
        String fileUrl = "http://example.com/documents/test-document.pdf";
        when(fileStorageService.uploadFile(file, folder)).thenReturn(fileUrl);
        when(documentRepository.save(any(Document.class))).thenAnswer(invocation -> {
            Document savedDocument = invocation.getArgument(0);
            savedDocument.setId(documentId);
            savedDocument.setCreatedAt(Instant.now());
            savedDocument.setUpdatedAt(Instant.now());
            return savedDocument;
        });

        // Act
        DocumentResponse result = documentService.saveDocument(file, relatedEntityType, relatedEntityId, folder);

        // Assert
        assertNotNull(result);
        assertEquals(documentId, result.getId());
        assertEquals("test-document.pdf", result.getFileName());
        assertEquals(fileUrl, result.getFileUrl());
        assertEquals("application/pdf", result.getFileType());
        assertEquals(relatedEntityType, result.getRelatedEntity());
        assertEquals(relatedEntityId, result.getRelatedEntityId());
        verify(fileStorageService).uploadFile(file, folder);
        verify(documentRepository).save(any(Document.class));
    }

    @Test
    void saveDocument_UploadFails_ThrowsRuntimeException() throws IOException {
        // Arrange
        // No need to stub getOriginalFilename() or getContentType() since exception is thrown before they're called
        when(fileStorageService.uploadFile(file, folder)).thenThrow(new IOException("Upload failed"));

        // Act & Assert
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> documentService.saveDocument(file, relatedEntityType, relatedEntityId, folder)
        );
        assertTrue(exception.getMessage().contains("Failed to save document"));
        verify(documentRepository, never()).save(any());
    }

    @Test
    void saveDocument_NoContentType_UsesFileExtension() throws IOException {
        // Arrange
        String fileUrl = "http://example.com/documents/test-document.pdf";
        when(file.getContentType()).thenReturn(null);
        when(file.getOriginalFilename()).thenReturn("test-document.pdf");
        when(fileStorageService.uploadFile(file, folder)).thenReturn(fileUrl);
        when(documentRepository.save(any(Document.class))).thenAnswer(invocation -> {
            Document savedDocument = invocation.getArgument(0);
            savedDocument.setId(documentId);
            return savedDocument;
        });

        // Act
        DocumentResponse result = documentService.saveDocument(file, relatedEntityType, relatedEntityId, folder);

        // Assert
        assertNotNull(result);
        assertEquals("PDF", result.getFileType());
        verify(fileStorageService).uploadFile(file, folder);
    }

    @Test
    void saveDocument_NoFileNameExtension_SetsUnknownType() throws IOException {
        // Arrange
        String fileUrl = "http://example.com/documents/test-document";
        when(file.getContentType()).thenReturn(null);
        when(file.getOriginalFilename()).thenReturn("test-document");
        when(fileStorageService.uploadFile(file, folder)).thenReturn(fileUrl);
        when(documentRepository.save(any(Document.class))).thenAnswer(invocation -> {
            Document savedDocument = invocation.getArgument(0);
            savedDocument.setId(documentId);
            return savedDocument;
        });

        // Act
        DocumentResponse result = documentService.saveDocument(file, relatedEntityType, relatedEntityId, folder);

        // Assert
        assertNotNull(result);
        assertEquals("UNKNOWN", result.getFileType());
    }

    @Test
    void saveDocument_NullFileName_SetsUnknownType() throws IOException {
        // Arrange
        String fileUrl = "http://example.com/documents/file";
        when(file.getContentType()).thenReturn(null);
        when(file.getOriginalFilename()).thenReturn(null);
        when(fileStorageService.uploadFile(file, folder)).thenReturn(fileUrl);
        when(documentRepository.save(any(Document.class))).thenAnswer(invocation -> {
            Document savedDocument = invocation.getArgument(0);
            savedDocument.setId(documentId);
            return savedDocument;
        });

        // Act
        DocumentResponse result = documentService.saveDocument(file, relatedEntityType, relatedEntityId, folder);

        // Assert
        assertNotNull(result);
        assertEquals("UNKNOWN", result.getFileType());
    }

    // Feature 2: getDocumentsByEntity
    @Test
    void getDocumentsByEntity_HappyPath_ReturnsList() {
        // Arrange
        List<Document> documents = Arrays.asList(document);
        when(documentRepository.findByRelatedEntityAndRelatedEntityId(relatedEntityType, relatedEntityId))
                .thenReturn(documents);

        // Act
        List<DocumentResponse> result = documentService.getDocumentsByEntity(relatedEntityType, relatedEntityId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(documentId, result.get(0).getId());
        verify(documentRepository).findByRelatedEntityAndRelatedEntityId(relatedEntityType, relatedEntityId);
    }

    @Test
    void getDocumentsByEntity_NoDocuments_ReturnsEmptyList() {
        // Arrange
        when(documentRepository.findByRelatedEntityAndRelatedEntityId(relatedEntityType, relatedEntityId))
                .thenReturn(List.of());

        // Act
        List<DocumentResponse> result = documentService.getDocumentsByEntity(relatedEntityType, relatedEntityId);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    void getDocumentsByEntity_MultipleDocuments_ReturnsAllDocuments() {
        // Arrange
        Document document2 = new Document();
        document2.setId(UUID.randomUUID());
        document2.setFileName("document2.pdf");
        document2.setFileUrl("http://example.com/documents/document2.pdf");
        document2.setFileType("application/pdf");
        document2.setRelatedEntity(relatedEntityType);
        document2.setRelatedEntityId(relatedEntityId);

        List<Document> documents = Arrays.asList(document, document2);
        when(documentRepository.findByRelatedEntityAndRelatedEntityId(relatedEntityType, relatedEntityId))
                .thenReturn(documents);

        // Act
        List<DocumentResponse> result = documentService.getDocumentsByEntity(relatedEntityType, relatedEntityId);

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
    }

    // Feature 3: getDocumentById
    @Test
    void getDocumentById_HappyPath_ReturnsDocumentResponse() {
        // Arrange
        when(documentRepository.findById(documentId)).thenReturn(Optional.of(document));

        // Act
        DocumentResponse result = documentService.getDocumentById(documentId);

        // Assert
        assertNotNull(result);
        assertEquals(documentId, result.getId());
        assertEquals("test-document.pdf", result.getFileName());
        verify(documentRepository).findById(documentId);
    }

    @Test
    void getDocumentById_DocumentNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(documentRepository.findById(documentId)).thenReturn(Optional.empty());

        // Act & Assert
        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> documentService.getDocumentById(documentId)
        );
        assertTrue(exception.getMessage().contains("Document"));
        assertTrue(exception.getMessage().contains(documentId.toString()));
    }

    @Test
    void getDocumentById_NullId_ThrowsNullPointerException() {
        // Arrange
        when(documentRepository.findById(null)).thenReturn(Optional.empty());

        // Act & Assert
        // Implementation throws NPE when trying to call toString() on null UUID
        assertThrows(NullPointerException.class, () -> documentService.getDocumentById(null));
    }

    // Feature 4: deleteDocument
    @Test
    void deleteDocument_HappyPath_DeletesDocument() {
        // Arrange
        when(documentRepository.findById(documentId)).thenReturn(Optional.of(document));
        doNothing().when(documentRepository).delete(document);

        // Act
        documentService.deleteDocument(documentId);

        // Assert
        verify(documentRepository).findById(documentId);
        verify(documentRepository).delete(document);
    }

    @Test
    void deleteDocument_DocumentNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(documentRepository.findById(documentId)).thenReturn(Optional.empty());

        // Act & Assert
        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> documentService.deleteDocument(documentId)
        );
        assertTrue(exception.getMessage().contains("Document"));
        verify(documentRepository, never()).delete(any());
    }

    @Test
    void deleteDocument_NullId_ThrowsNullPointerException() {
        // Arrange
        when(documentRepository.findById(null)).thenReturn(Optional.empty());

        // Act & Assert
        // Implementation throws NPE when trying to call toString() on null UUID
        assertThrows(NullPointerException.class, () -> documentService.deleteDocument(null));
        verify(documentRepository, never()).delete(any());
    }
}


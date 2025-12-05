package com.rentmate.modules.lease.internal.services;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.text.Normalizer;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
public class LeaseAgreementPdfService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    
    /**
     * Normalizes Vietnamese characters to ASCII-safe equivalents for PDF rendering
     * This prevents encoding errors with fonts that don't support Vietnamese diacritics
     */
    private String normalizeForPdf(String text) {
        if (text == null) {
            return null;
        }
        try {
            // Use Java's Normalizer to decompose characters and remove diacritics
            String normalized = Normalizer.normalize(text, Normalizer.Form.NFD);
            // Remove all combining diacritical marks (Unicode category M)
            normalized = normalized.replaceAll("\\p{M}", "");
            // Handle specific Vietnamese characters that might not be caught
            normalized = normalized
                    .replace("đ", "d").replace("Đ", "D")
                    .replace("ă", "a").replace("Ă", "A")
                    .replace("â", "a").replace("Â", "A")
                    .replace("ê", "e").replace("Ê", "E")
                    .replace("ô", "o").replace("Ô", "O")
                    .replace("ơ", "o").replace("Ơ", "O")
                    .replace("ư", "u").replace("Ư", "U");
            return normalized;
        } catch (Exception e) {
            // Fallback: simple character replacement
            return text
                    .replace("đ", "d").replace("Đ", "D")
                    .replace("ă", "a").replace("Ă", "A")
                    .replace("â", "a").replace("Â", "A")
                    .replace("ê", "e").replace("Ê", "E")
                    .replace("ô", "o").replace("Ô", "O")
                    .replace("ơ", "o").replace("Ơ", "O")
                    .replace("ư", "u").replace("Ư", "U")
                    .replaceAll("[^\\x00-\\x7F]", ""); // Remove all non-ASCII characters as last resort
        }
    }
    
    /**
     * Safely shows text in PDF, normalizing it first and catching any encoding errors
     */
    private void safeShowText(PDPageContentStream contentStream, org.apache.pdfbox.pdmodel.font.PDFont font, 
                             float fontSize, float x, float y, String text) throws IOException {
        try {
            String normalizedText = normalizeForPdf(text);
            contentStream.beginText();
            contentStream.setFont(font, fontSize);
            contentStream.newLineAtOffset(x, y);
            contentStream.showText(normalizedText);
            contentStream.endText();
        } catch (IllegalArgumentException e) {
            // If still fails, try removing all non-ASCII
            String asciiOnly = text != null ? text.replaceAll("[^\\x00-\\x7F]", "") : "N/A";
            contentStream.beginText();
            contentStream.setFont(font, fontSize);
            contentStream.newLineAtOffset(x, y);
            contentStream.showText(asciiOnly);
            contentStream.endText();
        }
    }

    public byte[] generateLeaseAgreementPdf(
            UUID leaseId,
            String landlordName,
            String landlordEmail,
            String landlordPhone,
            String tenantName,
            String tenantEmail,
            String tenantPhone,
            String propertyType,
            String propertyAddress,
            long monthsBetween,
            Instant startDate,
            Instant endDate,
            Long amount,
            String currency) throws IOException {
        
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                // Set up fonts - use Type1 fonts and handle Vietnamese characters by normalizing
                PDType1Font titleFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
                PDType1Font headingFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
                PDType1Font normalFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA);

                float margin = 50;
                float yPosition = 750;
                float lineSpacing = 12;
                float sectionSpacing = 20;

                // Title
                contentStream.beginText();
                contentStream.setFont(titleFont, 20);
                float titleWidth = titleFont.getStringWidth("RESIDENTIAL LEASE AGREEMENT") / 1000 * 20;
                float titleX = (page.getMediaBox().getWidth() - titleWidth) / 2;
                contentStream.newLineAtOffset(titleX, yPosition);
                contentStream.showText("RESIDENTIAL LEASE AGREEMENT");
                contentStream.endText();
                yPosition -= sectionSpacing * 2;

                // Lessor (Landlord) Section
                contentStream.beginText();
                contentStream.setFont(headingFont, 14);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("Lessor:");
                contentStream.endText();
                yPosition -= lineSpacing;

                safeShowText(contentStream, normalFont, 10, margin + 20, yPosition, 
                        "Fullname: " + (landlordName != null ? landlordName : "N/A"));
                yPosition -= lineSpacing;

                safeShowText(contentStream, normalFont, 10, margin + 20, yPosition, 
                        "Email: " + (landlordEmail != null ? landlordEmail : "N/A"));
                yPosition -= lineSpacing;

                safeShowText(contentStream, normalFont, 10, margin + 20, yPosition, 
                        "Phone number: " + (landlordPhone != null ? landlordPhone : "N/A"));
                yPosition -= sectionSpacing;

                // Lessee (Tenant) Section
                contentStream.beginText();
                contentStream.setFont(headingFont, 14);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("Lessee:");
                contentStream.endText();
                yPosition -= lineSpacing;

                safeShowText(contentStream, normalFont, 10, margin + 20, yPosition, 
                        "Fullname: " + (tenantName != null ? tenantName : "N/A"));
                yPosition -= lineSpacing;

                safeShowText(contentStream, normalFont, 10, margin + 20, yPosition, 
                        "Email: " + (tenantEmail != null ? tenantEmail : "N/A"));
                yPosition -= lineSpacing;

                safeShowText(contentStream, normalFont, 10, margin + 20, yPosition, 
                        "Phone number: " + (tenantPhone != null ? tenantPhone : "N/A"));
                yPosition -= sectionSpacing;

                // Property Section
                contentStream.beginText();
                contentStream.setFont(headingFont, 14);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("Property:");
                contentStream.endText();
                yPosition -= lineSpacing;

                String propertyTypeLower = propertyType != null ? propertyType.toLowerCase() : "property";
                String propertyDescription = "Party A agrees to let Party B rent the " + normalizeForPdf(propertyTypeLower) + 
                        " at the address: " + normalizeForPdf(propertyAddress != null ? propertyAddress : "N/A");
                
                // Normalize the entire description to ensure all characters are safe
                propertyDescription = normalizeForPdf(propertyDescription);
                
                // Handle long text by wrapping
                float maxWidth = page.getMediaBox().getWidth() - 2 * margin - 40;
                String[] words = propertyDescription.split(" ");
                StringBuilder line = new StringBuilder();
                float currentX = margin + 20;
                
                for (String word : words) {
                    // Normalize each word to be safe
                    word = normalizeForPdf(word);
                    String testLine = line.length() == 0 ? word : line + " " + word;
                    float textWidth;
                    try {
                        textWidth = normalFont.getStringWidth(testLine) / 1000 * 10;
                    } catch (Exception e) {
                        // Fallback: estimate width based on character count
                        textWidth = testLine.length() * 6; // Approximate width per character
                    }
                    
                    if (textWidth > maxWidth && line.length() > 0) {
                        safeShowText(contentStream, normalFont, 10, currentX, yPosition, line.toString());
                        yPosition -= lineSpacing;
                        line = new StringBuilder(word);
                    } else {
                        if (line.length() > 0) {
                            line.append(" ");
                        }
                        line.append(word);
                    }
                }
                if (line.length() > 0) {
                    safeShowText(contentStream, normalFont, 10, currentX, yPosition, line.toString());
                    yPosition -= sectionSpacing;
                }

                // Term Section
                contentStream.beginText();
                contentStream.setFont(headingFont, 14);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("Term:");
                contentStream.endText();
                yPosition -= lineSpacing;

                String startDateStr = startDate != null ? 
                        startDate.atZone(ZoneId.systemDefault()).format(DATE_FORMATTER) : "N/A";
                String endDateStr = endDate != null ? 
                        endDate.atZone(ZoneId.systemDefault()).format(DATE_FORMATTER) : "N/A";

                contentStream.beginText();
                contentStream.setFont(normalFont, 10);
                contentStream.newLineAtOffset(margin + 20, yPosition);
                contentStream.showText(monthsBetween + " months");
                contentStream.endText();
                yPosition -= lineSpacing;

                contentStream.beginText();
                contentStream.setFont(normalFont, 10);
                contentStream.newLineAtOffset(margin + 20, yPosition);
                contentStream.showText("From: " + startDateStr);
                contentStream.endText();
                yPosition -= lineSpacing;

                contentStream.beginText();
                contentStream.setFont(normalFont, 10);
                contentStream.newLineAtOffset(margin + 20, yPosition);
                contentStream.showText("To: " + endDateStr);
                contentStream.endText();
                yPosition -= sectionSpacing;

                // Payment Section
                contentStream.beginText();
                contentStream.setFont(headingFont, 14);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("Payment:");
                contentStream.endText();
                yPosition -= lineSpacing;

                String formattedAmount = amount != null ? String.format("%,d", amount) : "N/A";
                contentStream.beginText();
                contentStream.setFont(normalFont, 10);
                contentStream.newLineAtOffset(margin + 20, yPosition);
                contentStream.showText(formattedAmount + " " + currency);
                contentStream.endText();
                yPosition -= sectionSpacing;

                // Responsibilities & General Terms Section
                contentStream.beginText();
                contentStream.setFont(headingFont, 14);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("Responsibilities & General Terms");
                contentStream.endText();
                yPosition -= lineSpacing;

                String[] terms = {
                    "The tenant must keep the house clean and not make noise.",
                    "The tenant must not arbitrarily repair the structure of the house.",
                    "The landlord guarantees the legal right of use."
                };

                for (String term : terms) {
                    contentStream.beginText();
                    contentStream.setFont(normalFont, 10);
                    contentStream.newLineAtOffset(margin + 20, yPosition);
                    contentStream.showText("+ " + term);
                    contentStream.endText();
                    yPosition -= lineSpacing;
                }

                // Footer with Lease ID
                yPosition -= sectionSpacing;
                contentStream.beginText();
                contentStream.setFont(normalFont, 8);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("Lease Agreement ID: " + leaseId.toString());
                contentStream.endText();
            }

            // Save to byte array
            ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream();
            document.save(byteArrayOutputStream);
            return byteArrayOutputStream.toByteArray();
        }
    }
}


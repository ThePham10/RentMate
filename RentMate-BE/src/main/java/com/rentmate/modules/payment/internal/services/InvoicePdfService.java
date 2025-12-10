package com.rentmate.modules.payment.internal.services;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
public class InvoicePdfService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    public byte[] generateInvoicePdf(UUID transactionId, String senderName, String receiverName, Long amount, String currency) throws IOException {
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                // Set up fonts
                PDType1Font titleFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
                PDType1Font normalFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
                PDType1Font boldFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);

                float margin = 50;
                float yPosition = 750;
                float lineSpacing = 15;

                // Title
                contentStream.beginText();
                contentStream.setFont(titleFont, 24);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("INVOICE");
                contentStream.endText();
                yPosition -= lineSpacing * 2;

                // Transaction ID
                contentStream.beginText();
                contentStream.setFont(normalFont, 10);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("Transaction ID: " + transactionId.toString());
                contentStream.endText();
                yPosition -= lineSpacing;

                // Date
                String currentDate = LocalDateTime.now().format(DATE_FORMATTER);
                contentStream.beginText();
                contentStream.setFont(normalFont, 10);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("Date: " + currentDate);
                contentStream.endText();
                yPosition -= lineSpacing * 2;

                // Sender Information
                contentStream.beginText();
                contentStream.setFont(boldFont, 12);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("From (Sender):");
                contentStream.endText();
                yPosition -= lineSpacing;

                contentStream.beginText();
                contentStream.setFont(normalFont, 10);
                contentStream.newLineAtOffset(margin + 20, yPosition);
                contentStream.showText("Name: " + (senderName != null ? senderName : "N/A"));
                contentStream.endText();
                yPosition -= lineSpacing * 2;

                // Receiver Information
                contentStream.beginText();
                contentStream.setFont(boldFont, 12);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("To (Receiver):");
                contentStream.endText();
                yPosition -= lineSpacing;

                contentStream.beginText();
                contentStream.setFont(normalFont, 10);
                contentStream.newLineAtOffset(margin + 20, yPosition);
                contentStream.showText("Name: " + (receiverName != null ? receiverName : "N/A"));
                contentStream.endText();
                yPosition -= lineSpacing * 2;

                // Amount Section
                contentStream.beginText();
                contentStream.setFont(boldFont, 14);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("Amount:");
                contentStream.endText();
                yPosition -= lineSpacing;

                String formattedAmount = String.format("%,d", amount);
                contentStream.beginText();
                contentStream.setFont(normalFont, 12);
                contentStream.newLineAtOffset(margin + 20, yPosition);
                contentStream.showText(formattedAmount + " " + currency);
                contentStream.endText();
                yPosition -= lineSpacing * 2;

                // Footer
                contentStream.beginText();
                contentStream.setFont(normalFont, 10);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("This is a system-generated invoice for payment transaction.");
                contentStream.endText();
            }

            // Save to byte array
            ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream();
            document.save(byteArrayOutputStream);
            return byteArrayOutputStream.toByteArray();
        }
    }
}


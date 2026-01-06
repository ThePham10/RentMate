package com.rentmate.modules.maintenance.internal.services;

import com.rentmate.modules.maintenance.dto.MaintenanceStatusResponse;
import com.rentmate.modules.maintenance.internal.model.MaintenanceStatus;
import com.rentmate.modules.maintenance.internal.model.MaintenanceStatusName;
import com.rentmate.modules.maintenance.internal.repository.MaintenanceStatusRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MaintenanceStatusServiceImplTest {

    @Mock
    private MaintenanceStatusRepository maintenanceStatusRepository;

    @InjectMocks
    private MaintenanceStatusServiceImpl maintenanceStatusService;

    private MaintenanceStatus pendingStatus;
    private MaintenanceStatus completedStatus;

    @BeforeEach
    void setUp() {
        pendingStatus = new MaintenanceStatus();
        pendingStatus.setId(1);
        pendingStatus.setName(MaintenanceStatusName.PENDING);

        completedStatus = new MaintenanceStatus();
        completedStatus.setId(2);
        completedStatus.setName(MaintenanceStatusName.DONE);
    }

    // Feature: getAllMaintenanceStatuses
    @Test
    void getAllMaintenanceStatuses_HappyPath_ReturnsList() {
        // Arrange
        List<MaintenanceStatus> statuses = Arrays.asList(pendingStatus, completedStatus);
        when(maintenanceStatusRepository.findAll()).thenReturn(statuses);

        // Act
        List<MaintenanceStatusResponse> result = maintenanceStatusService.getAllMaintenanceStatuses();

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
        verify(maintenanceStatusRepository).findAll();
    }

    @Test
    void getAllMaintenanceStatuses_EmptyList_ReturnsEmptyList() {
        // Arrange
        when(maintenanceStatusRepository.findAll()).thenReturn(Collections.emptyList());

        // Act
        List<MaintenanceStatusResponse> result = maintenanceStatusService.getAllMaintenanceStatuses();

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
        verify(maintenanceStatusRepository).findAll();
    }

    @Test
    void getAllMaintenanceStatuses_SingleStatus_ReturnsSingleItem() {
        // Arrange
        when(maintenanceStatusRepository.findAll()).thenReturn(List.of(pendingStatus));

        // Act
        List<MaintenanceStatusResponse> result = maintenanceStatusService.getAllMaintenanceStatuses();

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(MaintenanceStatusName.PENDING.name(), result.get(0).getName());
    }
}


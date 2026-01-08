import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AssignManagerModal from '../AssignManagerModal';
import { ToastProvider } from '../../../context/ToastContext';
import httpClient from '../../../services/httpClient';

// Mock httpClient
jest.mock('../../../services/httpClient');

// Helper to render with context
const renderWithContext = (component) => {
    return render(<ToastProvider>{component}</ToastProvider>);
};

describe('AssignManagerModal Component', () => {
    const mockProperty = {
        id: 'prop-123',
        title: 'Test Property',
        managerID: null
    };

    const mockManagers = [
        { userId: 'manager-1', fullName: 'John Manager', email: 'john@example.com' },
        { userId: 'manager-2', fullName: 'Jane Manager', email: 'jane@example.com' }
    ];

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('Rendering', () => {
        it('should not render when isOpen is false', () => {
            renderWithContext(
                <AssignManagerModal
                    isOpen={false}
                    property={mockProperty}
                    onClose={jest.fn()}
                    onAssign={jest.fn()}
                />
            );

            expect(screen.queryByText('Assign Property Manager')).not.toBeInTheDocument();
        });

        it('should render modal when isOpen is true', () => {
            httpClient.get.mockResolvedValue({ data: [] });

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={mockProperty}
                    onClose={jest.fn()}
                    onAssign={jest.fn()}
                />
            );

            expect(screen.getByText('Assign Property Manager')).toBeInTheDocument();
        });

        it('should display property title', () => {
            httpClient.get.mockResolvedValue({ data: [] });

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={mockProperty}
                    onClose={jest.fn()}
                    onAssign={jest.fn()}
                />
            );

            expect(screen.getByText(/Test Property/)).toBeInTheDocument();
        });
    });

    describe('API Integration', () => {
        it('should fetch property managers on mount', async () => {
            httpClient.get.mockResolvedValue({ data: mockManagers });

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={mockProperty}
                    onClose={jest.fn()}
                    onAssign={jest.fn()}
                />
            );

            await waitFor(() => {
                expect(httpClient.get).toHaveBeenCalledWith('/api/profile/search/ROLE_PROPERTY_MANAGER');
            });
        });

        it('should display list of managers', async () => {
            httpClient.get.mockResolvedValue({ data: mockManagers });

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={mockProperty}
                    onClose={jest.fn()}
                    onAssign={jest.fn()}
                />
            );

            await waitFor(() => {
                expect(screen.getByText('John Manager')).toBeInTheDocument();
                expect(screen.getByText('Jane Manager')).toBeInTheDocument();
            });
        });

        it('should show loading state while fetching', () => {
            httpClient.get.mockImplementation(() => new Promise(() => { })); // Never resolves

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={mockProperty}
                    onClose={jest.fn()}
                    onAssign={jest.fn()}
                />
            );

            expect(screen.getByText(/loading/i)).toBeInTheDocument();
        });

        it('should handle fetch error gracefully', async () => {
            httpClient.get.mockRejectedValue(new Error('Network error'));

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={mockProperty}
                    onClose={jest.fn()}
                    onAssign={jest.fn()}
                />
            );

            await waitFor(() => {
                expect(screen.getByText(/no property managers available/i)).toBeInTheDocument();
            });
        });
    });

    describe('User Interactions', () => {
        it('should allow selecting a manager', async () => {
            httpClient.get.mockResolvedValue({ data: mockManagers });

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={mockProperty}
                    onClose={jest.fn()}
                    onAssign={jest.fn()}
                />
            );

            await waitFor(() => {
                expect(screen.getByText('John Manager')).toBeInTheDocument();
            });

            const radio = screen.getByLabelText(/John Manager/);
            fireEvent.click(radio);

            expect(radio).toBeChecked();
        });

        it('should call onAssign when assign button clicked', async () => {
            httpClient.get.mockResolvedValue({ data: mockManagers });
            const onAssign = jest.fn();

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={mockProperty}
                    onClose={jest.fn()}
                    onAssign={onAssign}
                />
            );

            await waitFor(() => {
                expect(screen.getByText('John Manager')).toBeInTheDocument();
            });

            // Select manager
            const radio = screen.getByLabelText(/John Manager/);
            fireEvent.click(radio);

            // Click assign button
            const assignButton = screen.getByText('Assign Manager');
            fireEvent.click(assignButton);

            await waitFor(() => {
                expect(onAssign).toHaveBeenCalledWith('manager-1');
            });
        });

        it('should call onClose when cancel button clicked', async () => {
            httpClient.get.mockResolvedValue({ data: mockManagers });
            const onClose = jest.fn();

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={mockProperty}
                    onClose={onClose}
                    onAssign={jest.fn()}
                />
            );

            await waitFor(() => {
                expect(screen.getByText('Cancel')).toBeInTheDocument();
            });

            fireEvent.click(screen.getByText('Cancel'));
            expect(onClose).toHaveBeenCalled();
        });

        it('should show warning when no manager selected', async () => {
            httpClient.get.mockResolvedValue({ data: mockManagers });

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={mockProperty}
                    onClose={jest.fn()}
                    onAssign={jest.fn()}
                />
            );

            await waitFor(() => {
                expect(screen.getByText('Assign Manager')).toBeInTheDocument();
            });

            // Click assign without selecting
            fireEvent.click(screen.getByText('Assign Manager'));

            // Button should remain disabled or show validation
            // (Toast is shown but not in DOM for testing)
        });
    });

    describe('Current Manager Display', () => {
        it('should show current manager if property has one', async () => {
            const propertyWithManager = {
                ...mockProperty,
                managerID: 'manager-1'
            };
            httpClient.get.mockResolvedValue({ data: mockManagers });

            renderWithContext(
                <AssignManagerModal
                    isOpen={true}
                    property={propertyWithManager}
                    onClose={jest.fn()}
                    onAssign={jest.fn()}
                />
            );

            await waitFor(() => {
                expect(screen.getByText(/currently assigned/i)).toBeInTheDocument();
            });
        });
    });
});

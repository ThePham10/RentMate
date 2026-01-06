import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PropertyCard from '../PropertyCard';

// Helper to render with router
const renderWithRouter = (component) => {
    return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('PropertyCard Component', () => {
    const mockProperty = {
        id: '123',
        title: 'Modern 2BR Apartment',
        price: 5000000,
        address: '123 Nguyen Hue, District 1',
        city: 'Ho Chi Minh City',
        status: 'NOT_RENTED',
        type: 'APARTMENT',
        imageUrls: ['https://example.com/image1.jpg']
    };

    describe('Rendering', () => {
        it('should render property information correctly', () => {
            renderWithRouter(<PropertyCard property={mockProperty} />);

            expect(screen.getByText('Modern 2BR Apartment')).toBeInTheDocument();
            expect(screen.getByText(/5\.000\.000/)).toBeInTheDocument();
            expect(screen.getByText(/District 1/)).toBeInTheDocument();
        });

        it('should render property image', () => {
            renderWithRouter(<PropertyCard property={mockProperty} />);

            const image = screen.getByRole('img');
            expect(image).toHaveAttribute('src', 'https://example.com/image1.jpg');
        });

        it('should display status badge', () => {
            renderWithRouter(<PropertyCard property={mockProperty} />);

            expect(screen.getByText('Available')).toBeInTheDocument();
        });

        it('should match snapshot', () => {
            const { container } = renderWithRouter(<PropertyCard property={mockProperty} />);
            expect(container).toMatchSnapshot();
        });
    });

    describe('User Interactions', () => {
        it('should show action buttons when showActions is true', () => {
            const onEdit = jest.fn();
            const onDelete = jest.fn();

            renderWithRouter(
                <PropertyCard
                    property={mockProperty}
                    showActions={true}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            );

            expect(screen.getByLabelText(/edit/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/delete/i)).toBeInTheDocument();
        });

        it('should call onEdit when edit button is clicked', () => {
            const onEdit = jest.fn();

            renderWithRouter(
                <PropertyCard
                    property={mockProperty}
                    showActions={true}
                    onEdit={onEdit}
                />
            );

            fireEvent.click(screen.getByLabelText(/edit/i));
            expect(onEdit).toHaveBeenCalledWith(mockProperty);
            expect(onEdit).toHaveBeenCalledTimes(1);
        });

        it('should call onDelete when delete button is clicked', () => {
            const onDelete = jest.fn();

            renderWithRouter(
                <PropertyCard
                    property={mockProperty}
                    showActions={true}
                    onDelete={onDelete}
                />
            );

            fireEvent.click(screen.getByLabelText(/delete/i));
            expect(onDelete).toHaveBeenCalledWith(mockProperty);
            expect(onDelete).toHaveBeenCalledTimes(1);
        });

        it('should not show action buttons when showActions is false', () => {
            renderWithRouter(
                <PropertyCard
                    property={mockProperty}
                    showActions={false}
                />
            );

            expect(screen.queryByLabelText(/edit/i)).not.toBeInTheDocument();
            expect(screen.queryByLabelText(/delete/i)).not.toBeInTheDocument();
        });
    });

    describe('Edge Cases', () => {
        it('should handle missing image gracefully', () => {
            const propertyWithoutImage = { ...mockProperty, imageUrls: [] };

            renderWithRouter(<PropertyCard property={propertyWithoutImage} />);

            // Should still render without crashing
            expect(screen.getByText('Modern 2BR Apartment')).toBeInTheDocument();
        });

        it('should handle rented status', () => {
            const rentedProperty = { ...mockProperty, status: 'RENTED' };

            renderWithRouter(<PropertyCard property={rentedProperty} />);

            expect(screen.getByText('Rented')).toBeInTheDocument();
        });
    });
});

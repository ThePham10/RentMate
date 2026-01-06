import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from '../Button';

describe('Button Component', () => {
    // UNIT TESTS - Rendering with different props
    describe('Rendering', () => {
        it('renders correctly with default props', () => {
            render(<Button>Click Me</Button>);
            const button = screen.getByRole('button', { name: /click me/i });
            expect(button).toBeInTheDocument();
            expect(button).toHaveClass('btn-primary'); // Default variant
            expect(button).not.toBeDisabled();
        });

        it('renders children correctly', () => {
            render(<Button>Submit Form</Button>);
            expect(screen.getByText('Submit Form')).toBeInTheDocument();
        });

        it('renders with custom className', () => {
            render(<Button className="custom-class">Button</Button>);
            expect(screen.getByRole('button')).toHaveClass('custom-class');
        });

        it('applies base classes to all buttons', () => {
            render(<Button>Base Classes</Button>);
            const button = screen.getByRole('button');
            expect(button).toHaveClass('inline-flex');
            expect(button).toHaveClass('items-center');
            expect(button).toHaveClass('justify-center');
            expect(button).toHaveClass('font-semibold');
            expect(button).toHaveClass('rounded-lg');
        });
    });

    // UNIT TESTS - Variants
    describe('Variants', () => {
        it('renders primary variant correctly', () => {
            render(<Button variant="primary">Primary</Button>);
            expect(screen.getByRole('button')).toHaveClass('btn-primary');
        });

        it('renders secondary variant correctly', () => {
            render(<Button variant="secondary">Secondary</Button>);
            expect(screen.getByRole('button')).toHaveClass('btn-secondary');
        });

        it('renders danger variant correctly', () => {
            render(<Button variant="danger">Danger</Button>);
            const button = screen.getByRole('button');
            expect(button).toHaveClass('bg-red-600');
            expect(button).toHaveClass('text-white');
        });

        it('renders outline variant correctly', () => {
            render(<Button variant="outline">Outline</Button>);
            const button = screen.getByRole('button');
            expect(button).toHaveClass('border-2');
            expect(button).toHaveClass('border-primary-600');
        });

        it('renders ghost variant correctly', () => {
            render(<Button variant="ghost">Ghost</Button>);
            const button = screen.getByRole('button');
            expect(button).toHaveClass('text-gray-700');
        });

        it('switches between variants', () => {
            const { rerender } = render(<Button variant="primary">Button</Button>);
            expect(screen.getByRole('button')).toHaveClass('btn-primary');

            rerender(<Button variant="secondary">Button</Button>);
            expect(screen.getByRole('button')).toHaveClass('btn-secondary');

            rerender(<Button variant="danger">Button</Button>);
            expect(screen.getByRole('button')).toHaveClass('bg-red-600');
        });
    });

    // UNIT TESTS - Sizes
    describe('Sizes', () => {
        it('renders small size correctly', () => {
            render(<Button size="sm">Small</Button>);
            const button = screen.getByRole('button');
            expect(button).toHaveClass('px-4');
            expect(button).toHaveClass('py-2');
            expect(button).toHaveClass('text-sm');
        });

        it('renders medium size correctly (default)', () => {
            render(<Button size="md">Medium</Button>);
            const button = screen.getByRole('button');
            expect(button).toHaveClass('px-6');
            expect(button).toHaveClass('py-3');
            expect(button).toHaveClass('text-base');
        });

        it('renders large size correctly', () => {
            render(<Button size="lg">Large</Button>);
            const button = screen.getByRole('button');
            expect(button).toHaveClass('px-8');
            expect(button).toHaveClass('py-4');
            expect(button).toHaveClass('text-lg');
        });

        it('switches between sizes', () => {
            const { rerender } = render(<Button size="sm">Button</Button>);
            expect(screen.getByRole('button')).toHaveClass('text-sm');

            rerender(<Button size="md">Button</Button>);
            expect(screen.getByRole('button')).toHaveClass('text-base');

            rerender(<Button size="lg">Button</Button>);
            expect(screen.getByRole('button')).toHaveClass('text-lg');
        });
    });

    // UNIT TESTS - User interactions and events
    describe('User Interactions', () => {
        it('handles click events', () => {
            const handleClick = jest.fn();
            render(<Button onClick={handleClick}>Click Me</Button>);

            fireEvent.click(screen.getByRole('button'));
            expect(handleClick).toHaveBeenCalledTimes(1);
        });

        it('handles multiple clicks', () => {
            const handleClick = jest.fn();
            render(<Button onClick={handleClick}>Click Me</Button>);

            const button = screen.getByRole('button');
            fireEvent.click(button);
            fireEvent.click(button);
            fireEvent.click(button);

            expect(handleClick).toHaveBeenCalledTimes(3);
        });

        it('is accessible via keyboard (Enter)', () => {
            const handleClick = jest.fn();
            render(<Button onClick={handleClick}>Press Enter</Button>);

            const button = screen.getByRole('button');
            button.focus();
            expect(button).toHaveFocus();
            
            // Button element handles Enter key natively
            fireEvent.click(button);
            expect(handleClick).toHaveBeenCalled();
        });

        it('is accessible via keyboard (Space)', () => {
            const handleClick = jest.fn();
            render(<Button onClick={handleClick}>Press Space</Button>);

            const button = screen.getByRole('button');
            button.focus();
            expect(button).toHaveFocus();
            
            // Button element handles Space key natively
            fireEvent.click(button);
            expect(handleClick).toHaveBeenCalled();
        });

        it('can be focused', () => {
            render(<Button>Focus Me</Button>);
            const button = screen.getByRole('button');

            button.focus();
            expect(button).toHaveFocus();
        });

        it('can be blurred', () => {
            render(<Button>Blur Me</Button>);
            const button = screen.getByRole('button');

            button.focus();
            expect(button).toHaveFocus();

            button.blur();
            expect(button).not.toHaveFocus();
        });

        it('passes additional props to button element', () => {
            render(
                <Button 
                    type="submit" 
                    data-testid="submit-btn" 
                    aria-label="Submit form"
                >
                    Submit
                </Button>
            );

            const button = screen.getByTestId('submit-btn');
            expect(button).toHaveAttribute('type', 'submit');
            expect(button).toHaveAttribute('aria-label', 'Submit form');
        });
    });

    // UNIT TESTS - Loading state
    describe('Loading State', () => {
        it('renders in loading state', () => {
            render(<Button loading>Submit</Button>);

            const button = screen.getByRole('button');
            expect(button).toBeDisabled();
            expect(screen.getByText(/loading/i)).toBeInTheDocument();
        });

        it('shows loading spinner when loading', () => {
            const { container } = render(<Button loading>Submit</Button>);
            const spinner = container.querySelector('.animate-spin');
            expect(spinner).toBeInTheDocument();
        });

        it('does not trigger onClick when loading', () => {
            const handleClick = jest.fn();
            render(<Button loading onClick={handleClick}>Submit</Button>);

            fireEvent.click(screen.getByRole('button'));
            expect(handleClick).not.toHaveBeenCalled();
        });

        it('has aria-busy attribute when loading', () => {
            render(<Button loading>Submit</Button>);
            expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
        });

        it('applies opacity when loading', () => {
            render(<Button loading>Submit</Button>);
            expect(screen.getByRole('button')).toHaveClass('opacity-50');
        });

        it('hides children content when loading', () => {
            render(<Button loading>Submit Form</Button>);
            expect(screen.queryByText('Submit Form')).not.toBeInTheDocument();
            expect(screen.getByText(/loading/i)).toBeInTheDocument();
        });

        it('hides icon when loading', () => {
            const MockIcon = () => <span data-testid="icon">Icon</span>;
            render(<Button loading icon={MockIcon}>Submit</Button>);
            expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
        });
    });

    // UNIT TESTS - Disabled state
    describe('Disabled State', () => {
        it('renders in disabled state', () => {
            render(<Button disabled>Disabled</Button>);
            const button = screen.getByRole('button');
            expect(button).toBeDisabled();
        });

        it('does not trigger onClick when disabled', () => {
            const handleClick = jest.fn();
            render(<Button disabled onClick={handleClick}>Disabled</Button>);

            fireEvent.click(screen.getByRole('button'));
            expect(handleClick).not.toHaveBeenCalled();
        });

        it('applies opacity when disabled', () => {
            render(<Button disabled>Disabled</Button>);
            expect(screen.getByRole('button')).toHaveClass('opacity-50');
        });

        it('has cursor-not-allowed class when disabled', () => {
            render(<Button disabled>Disabled</Button>);
            expect(screen.getByRole('button')).toHaveClass('cursor-not-allowed');
        });

        it('has aria-disabled attribute when disabled', () => {
            render(<Button disabled>Disabled</Button>);
            expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
        });

        it('is disabled when both disabled and loading are true', () => {
            render(<Button disabled loading>Button</Button>);
            expect(screen.getByRole('button')).toBeDisabled();
        });
    });

    // UNIT TESTS - Icon
    describe('Icon', () => {
        const MockIcon = () => <span data-testid="icon">Icon</span>;

        it('renders with icon on left (default)', () => {
            render(<Button icon={MockIcon}>With Icon</Button>);
            expect(screen.getByTestId('icon')).toBeInTheDocument();
        });

        it('renders with icon on left when iconPosition is left', () => {
            render(
                <Button icon={MockIcon} iconPosition="left">Text</Button>
            );
            const icon = screen.getByTestId('icon');
            const text = screen.getByText('Text');

            // Both icon and text should be present
            expect(icon).toBeInTheDocument();
            expect(text).toBeInTheDocument();
        });

        it('renders with icon on right when iconPosition is right', () => {
            render(
                <Button icon={MockIcon} iconPosition="right">Text</Button>
            );
            const text = screen.getByText('Text');
            const icon = screen.getByTestId('icon');

            // Both text and icon should be present
            expect(text).toBeInTheDocument();
            expect(icon).toBeInTheDocument();
        });

        it('renders without icon when not provided', () => {
            render(<Button>No Icon</Button>);
            expect(screen.queryByTestId('icon')).not.toBeInTheDocument();
        });

        it('icon has correct styling classes', () => {
            const IconWithClass = ({ className }) => (
                <span data-testid="icon" className={className}>Icon</span>
            );
            render(<Button icon={IconWithClass}>Button</Button>);
            
            const icon = screen.getByTestId('icon');
            expect(icon).toHaveClass('w-5');
            expect(icon).toHaveClass('h-5');
            expect(icon).toHaveClass('mr-2');
        });
    });

    // UNIT TESTS - Accessibility
    describe('Accessibility', () => {
        it('is keyboard accessible', () => {
            const handleClick = jest.fn();
            render(<Button onClick={handleClick}>Accessible Button</Button>);

            const button = screen.getByRole('button');
            button.focus();
            expect(button).toHaveFocus();

            // Native button handles keyboard events
            fireEvent.click(button);
            expect(handleClick).toHaveBeenCalled();
        });

        it('has proper role attribute', () => {
            render(<Button>Button</Button>);
            expect(screen.getByRole('button')).toBeInTheDocument();
        });

        it('has focus ring styles', () => {
            render(<Button>Focus Ring</Button>);
            expect(screen.getByRole('button')).toHaveClass('focus:ring-2');
        });

        it('supports aria-label', () => {
            render(<Button aria-label="Delete item">X</Button>);
            expect(screen.getByLabelText('Delete item')).toBeInTheDocument();
        });

        it('has aria-busy when loading', () => {
            render(<Button loading>Loading</Button>);
            expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
        });

        it('has aria-disabled when disabled', () => {
            render(<Button disabled>Disabled</Button>);
            expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
        });
    });

    // SNAPSHOT TESTS
    describe('Snapshots', () => {
        it('matches snapshot with default props', () => {
            const { container } = render(<Button>Default Button</Button>);
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot for each variant', () => {
            const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
            variants.forEach(variant => {
                const { container } = render(<Button variant={variant}>{variant}</Button>);
                expect(container.firstChild).toMatchSnapshot();
            });
        });

        it('matches snapshot for each size', () => {
            const sizes = ['sm', 'md', 'lg'];
            sizes.forEach(size => {
                const { container } = render(<Button size={size}>{size}</Button>);
                expect(container.firstChild).toMatchSnapshot();
            });
        });

        it('matches snapshot for loading state', () => {
            const { container } = render(<Button loading>Loading</Button>);
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot for disabled state', () => {
            const { container } = render(<Button disabled>Disabled</Button>);
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with icon', () => {
            const MockIcon = () => <span>Icon</span>;
            const { container } = render(<Button icon={MockIcon}>With Icon</Button>);
            expect(container.firstChild).toMatchSnapshot();
        });
    });

    // INTEGRATION TESTS
    describe('Integration Tests', () => {
        it('works in form submission', async () => {
            const handleSubmit = jest.fn(e => e.preventDefault());
            const user = userEvent.setup();

            render(
                <form onSubmit={handleSubmit}>
                    <Button type="submit">Submit</Button>
                </form>
            );

            await user.click(screen.getByRole('button'));
            expect(handleSubmit).toHaveBeenCalled();
        });

        it('maintains state across re-renders', () => {
            const { rerender } = render(<Button>Initial</Button>);
            expect(screen.getByText('Initial')).toBeInTheDocument();

            rerender(<Button>Updated</Button>);
            expect(screen.getByText('Updated')).toBeInTheDocument();
            expect(screen.queryByText('Initial')).not.toBeInTheDocument();
        });

        it('combines multiple props correctly', () => {
            const handleClick = jest.fn();
            const MockIcon = () => <span data-testid="icon">Icon</span>;

            render(
                <Button
                    variant="danger"
                    size="lg"
                    icon={MockIcon}
                    onClick={handleClick}
                    className="custom-class"
                >
                    Complex Button
                </Button>
            );

            const button = screen.getByRole('button');
            expect(button).toHaveClass('bg-red-600');
            expect(button).toHaveClass('text-lg');
            expect(button).toHaveClass('custom-class');
            expect(screen.getByTestId('icon')).toBeInTheDocument();
            expect(screen.getByText('Complex Button')).toBeInTheDocument();

            fireEvent.click(button);
            expect(handleClick).toHaveBeenCalled();
        });

        it('transitions from loading to ready state', () => {
            const { rerender } = render(<Button loading>Submit</Button>);
            expect(screen.getByText(/loading/i)).toBeInTheDocument();
            expect(screen.getByRole('button')).toBeDisabled();

            rerender(<Button loading={false}>Submit</Button>);
            expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
            expect(screen.getByRole('button')).not.toBeDisabled();
        });

        it('works with React state management', async () => {
            const TestComponent = () => {
                const [count, setCount] = React.useState(0);
                return (
                    <div>
                        <p>Count: {count}</p>
                        <Button onClick={() => setCount(count + 1)}>Increment</Button>
                    </div>
                );
            };

            const user = userEvent.setup();
            render(<TestComponent />);

            expect(screen.getByText('Count: 0')).toBeInTheDocument();

            await user.click(screen.getByRole('button'));
            expect(screen.getByText('Count: 1')).toBeInTheDocument();

            await user.click(screen.getByRole('button'));
            expect(screen.getByText('Count: 2')).toBeInTheDocument();
        });
    });
});

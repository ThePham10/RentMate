import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Select from '../Select';

describe('Select Component', () => {
    const mockOptions = [
        { value: 'option1', label: 'Option 1' },
        { value: 'option2', label: 'Option 2' },
        { value: 'option3', label: 'Option 3' },
    ];

    // UNIT TESTS - Rendering with different props
    describe('Rendering', () => {
        it('renders correctly with default props', () => {
            render(<Select options={mockOptions} />);
            const select = screen.getByRole('combobox');
            expect(select).toBeInTheDocument();
        });

        it('renders with label', () => {
            render(<Select label="Country" options={mockOptions} />);
            expect(screen.getByText('Country')).toBeInTheDocument();
        });

        it('renders without label when not provided', () => {
            render(<Select options={mockOptions} />);
            expect(screen.queryByRole('label')).not.toBeInTheDocument();
        });

        it('renders with placeholder', () => {
            render(<Select options={mockOptions} placeholder="Choose option" />);
            expect(screen.getByText('Choose option')).toBeInTheDocument();
        });

        it('renders with default placeholder', () => {
            render(<Select options={mockOptions} />);
            expect(screen.getByText('Select an option')).toBeInTheDocument();
        });

        it('renders all options', () => {
            render(<Select options={mockOptions} />);
            
            mockOptions.forEach(option => {
                expect(screen.getByText(option.label)).toBeInTheDocument();
            });
        });

        it('renders with error message', () => {
            render(<Select options={mockOptions} error="This field is required" />);
            expect(screen.getByText('This field is required')).toBeInTheDocument();
            expect(screen.getByRole('combobox')).toHaveClass('input-error');
        });

        it('renders error icon when error is present', () => {
            const { container } = render(<Select options={mockOptions} error="Error" />);
            const errorIcon = container.querySelector('svg.text-red-500');
            expect(errorIcon).toBeInTheDocument();
        });

        it('renders with icon', () => {
            const MockIcon = () => <span data-testid="icon">Icon</span>;
            render(<Select options={mockOptions} icon={MockIcon} />);
            expect(screen.getByTestId('icon')).toBeInTheDocument();
            expect(screen.getByRole('combobox')).toHaveClass('pl-10');
        });

        it('applies custom className', () => {
            render(<Select options={mockOptions} className="custom-class" />);
            expect(screen.getByRole('combobox')).toHaveClass('custom-class');
        });

        it('renders dropdown chevron icon', () => {
            const { container } = render(<Select options={mockOptions} />);
            const chevronIcon = container.querySelector('svg.text-gray-400');
            expect(chevronIcon).toBeInTheDocument();
        });

        it('renders with empty options array', () => {
            render(<Select options={[]} />);
            const select = screen.getByRole('combobox');
            expect(select.options).toHaveLength(1); // Only placeholder
        });

        it('renders with all props combined', () => {
            const MockIcon = () => <span data-testid="icon">Icon</span>;
            render(
                <Select
                    label="Status"
                    placeholder="Select status"
                    options={mockOptions}
                    error="Status is required"
                    icon={MockIcon}
                    className="extra-class"
                    id="status"
                />
            );

            expect(screen.getByText('Status')).toBeInTheDocument();
            expect(screen.getByText('Select status')).toBeInTheDocument();
            expect(screen.getByText('Status is required')).toBeInTheDocument();
            expect(screen.getByTestId('icon')).toBeInTheDocument();
            expect(screen.getByRole('combobox')).toHaveClass('extra-class');
        });
    });

    // UNIT TESTS - User interactions and events
    describe('User Interactions', () => {
        it('handles onChange event', async () => {
            const handleChange = jest.fn();
            const user = userEvent.setup();
            
            render(<Select options={mockOptions} onChange={handleChange} />);
            const select = screen.getByRole('combobox');
            
            await user.selectOptions(select, 'option1');
            
            expect(handleChange).toHaveBeenCalled();
            expect(select).toHaveValue('option1');
        });

        it('changes selected value when user selects option', async () => {
            const user = userEvent.setup();
            render(<Select options={mockOptions} />);
            
            const select = screen.getByRole('combobox');
            await user.selectOptions(select, 'option2');
            
            expect(select).toHaveValue('option2');
        });

        it('handles onFocus event', () => {
            const handleFocus = jest.fn();
            render(<Select options={mockOptions} onFocus={handleFocus} />);
            
            const select = screen.getByRole('combobox');
            fireEvent.focus(select);
            
            expect(handleFocus).toHaveBeenCalledTimes(1);
        });

        it('handles onBlur event', () => {
            const handleBlur = jest.fn();
            render(<Select options={mockOptions} onBlur={handleBlur} />);
            
            const select = screen.getByRole('combobox');
            fireEvent.blur(select);
            
            expect(handleBlur).toHaveBeenCalledTimes(1);
        });

        it('respects disabled attribute', () => {
            render(<Select options={mockOptions} disabled />);
            const select = screen.getByRole('combobox');
            
            expect(select).toBeDisabled();
        });

        it('respects required attribute', () => {
            render(<Select options={mockOptions} required />);
            const select = screen.getByRole('combobox');
            
            expect(select).toBeRequired();
        });

        it('allows multiple selections when multiple attribute is set', async () => {
            const user = userEvent.setup();
            render(<Select options={mockOptions} multiple />);
            
            const select = screen.getByRole('listbox'); // role changes to listbox when multiple
            expect(select).toHaveAttribute('multiple');
        });
    });

    // UNIT TESTS - Controlled component
    describe('Controlled Component', () => {
        it('works as controlled component', async () => {
            const ControlledSelect = () => {
                const [value, setValue] = React.useState('');
                return (
                    <Select
                        options={mockOptions}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        data-testid="controlled-select"
                    />
                );
            };
            
            const user = userEvent.setup();
            render(<ControlledSelect />);
            
            const select = screen.getByTestId('controlled-select');
            expect(select).toHaveValue('');
            
            await user.selectOptions(select, 'option1');
            expect(select).toHaveValue('option1');
        });

        it('respects value prop', () => {
            render(<Select options={mockOptions} value="option2" onChange={() => {}} />);
            const select = screen.getByRole('combobox');
            expect(select).toHaveValue('option2');
        });

        it('respects defaultValue prop', () => {
            render(<Select options={mockOptions} defaultValue="option3" />);
            const select = screen.getByRole('combobox');
            expect(select).toHaveValue('option3');
        });
    });

    // UNIT TESTS - Ref forwarding
    describe('Ref Forwarding', () => {
        it('forwards ref correctly', () => {
            const ref = React.createRef();
            render(<Select options={mockOptions} ref={ref} />);
            expect(ref.current).toBeInstanceOf(HTMLSelectElement);
        });

        it('allows programmatic focus via ref', () => {
            const ref = React.createRef();
            render(<Select options={mockOptions} ref={ref} />);
            
            ref.current.focus();
            expect(ref.current).toHaveFocus();
        });

        it('allows getting value via ref', async () => {
            const ref = React.createRef();
            const user = userEvent.setup();
            render(<Select options={mockOptions} ref={ref} />);
            
            await user.selectOptions(ref.current, 'option1');
            expect(ref.current.value).toBe('option1');
        });
    });

    // UNIT TESTS - Accessibility
    describe('Accessibility', () => {
        it('has proper role attribute', () => {
            render(<Select options={mockOptions} />);
            expect(screen.getByRole('combobox')).toBeInTheDocument();
        });

        it('sets aria-invalid when error is present', () => {
            render(<Select options={mockOptions} error="Error message" />);
            expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
        });

        it('does not set aria-invalid when no error', () => {
            render(<Select options={mockOptions} />);
            const select = screen.getByRole('combobox');
            expect(select).toHaveAttribute('aria-invalid', 'false');
        });

        it('sets aria-describedby when error is present with id', () => {
            render(<Select options={mockOptions} error="Error" id="test-select" />);
            expect(screen.getByRole('combobox')).toHaveAttribute('aria-describedby', 'test-select-error');
        });

        it('sets aria-describedby when error is present with name', () => {
            render(<Select options={mockOptions} error="Error" name="test-name" />);
            expect(screen.getByRole('combobox')).toHaveAttribute('aria-describedby', 'test-name-error');
        });

        it('error container has role="alert"', () => {
            render(<Select options={mockOptions} error="Error message" />);
            expect(screen.getByRole('alert')).toBeInTheDocument();
        });

        it('error icon has aria-hidden attribute', () => {
            const { container } = render(<Select options={mockOptions} error="Error" />);
            const errorIcon = container.querySelector('svg[aria-hidden="true"]');
            expect(errorIcon).toBeInTheDocument();
        });

        it('can be focused via keyboard', () => {
            render(<Select options={mockOptions} />);
            const select = screen.getByRole('combobox');
            
            select.focus();
            expect(select).toHaveFocus();
        });

        it('placeholder option is disabled', () => {
            const { container } = render(<Select options={mockOptions} />);
            const placeholderOption = container.querySelector('option[value=""]');
            expect(placeholderOption).toBeDisabled();
        });
    });

    // SNAPSHOT TESTS
    describe('Snapshots', () => {
        it('matches snapshot with default props', () => {
            const { container } = render(<Select options={mockOptions} />);
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with all props', () => {
            const MockIcon = () => <span>Icon</span>;
            const { container } = render(
                <Select
                    label="Test Select"
                    placeholder="Choose value"
                    options={mockOptions}
                    error="Error message"
                    icon={MockIcon}
                    className="custom"
                />
            );
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with error state', () => {
            const { container } = render(
                <Select label="Status" options={mockOptions} error="Invalid selection" />
            );
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with icon', () => {
            const MockIcon = () => <span>Icon</span>;
            const { container } = render(
                <Select options={mockOptions} icon={MockIcon} />
            );
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with empty options', () => {
            const { container } = render(<Select options={[]} />);
            expect(container.firstChild).toMatchSnapshot();
        });
    });

    // INTEGRATION TESTS
    describe('Integration Tests', () => {
        it('shows error state when validation fails', () => {
            const { rerender } = render(<Select options={mockOptions} />);
            expect(screen.queryByText(/required/i)).not.toBeInTheDocument();
            
            rerender(<Select options={mockOptions} error="This field is required" />);
            expect(screen.getByText('This field is required')).toBeInTheDocument();
            expect(screen.getByRole('combobox')).toHaveClass('input-error');
        });

        it('works in form submission', async () => {
            const handleSubmit = jest.fn((e) => e.preventDefault());
            const user = userEvent.setup();
            
            render(
                <form onSubmit={handleSubmit}>
                    <Select name="country" options={mockOptions} />
                    <button type="submit">Submit</button>
                </form>
            );
            
            const select = screen.getByRole('combobox');
            const submitButton = screen.getByRole('button', { name: 'Submit' });
            
            await user.selectOptions(select, 'option1');
            await user.click(submitButton);
            
            expect(handleSubmit).toHaveBeenCalled();
            expect(select).toHaveValue('option1');
        });

        it('dynamically updates options', () => {
            const { rerender } = render(<Select options={mockOptions} />);
            expect(screen.getByText('Option 1')).toBeInTheDocument();
            
            const newOptions = [
                { value: 'new1', label: 'New Option 1' },
                { value: 'new2', label: 'New Option 2' },
            ];
            
            rerender(<Select options={newOptions} />);
            expect(screen.getByText('New Option 1')).toBeInTheDocument();
            expect(screen.queryByText('Option 1')).not.toBeInTheDocument();
        });

        it('clears selection when reset', async () => {
            const user = userEvent.setup();
            const { rerender } = render(<Select options={mockOptions} value="option1" onChange={() => {}} />);
            
            expect(screen.getByRole('combobox')).toHaveValue('option1');
            
            rerender(<Select options={mockOptions} value="" onChange={() => {}} />);
            expect(screen.getByRole('combobox')).toHaveValue('');
        });

        it('handles form validation with required attribute', async () => {
            const handleSubmit = jest.fn((e) => e.preventDefault());
            
            render(
                <form onSubmit={handleSubmit}>
                    <Select name="required-field" options={mockOptions} required />
                    <button type="submit">Submit</button>
                </form>
            );
            
            const select = screen.getByRole('combobox');
            expect(select).toBeRequired();
        });

        it('displays appropriate icon based on state', () => {
            const MockIcon = ({ className }) => (
                <span data-testid="custom-icon" className={className}>Icon</span>
            );
            
            render(<Select options={mockOptions} icon={MockIcon} />);
            
            const icon = screen.getByTestId('custom-icon');
            expect(icon).toHaveClass('h-5');
            expect(icon).toHaveClass('w-5');
            expect(icon).toHaveClass('text-gray-400');
        });
    });

    // UNIT TESTS - Edge cases
    describe('Edge Cases', () => {
        it('handles options with same labels but different values', () => {
            const duplicateLabelOptions = [
                { value: 'value1', label: 'Same Label' },
                { value: 'value2', label: 'Same Label' },
            ];
            
            render(<Select options={duplicateLabelOptions} />);
            const select = screen.getByRole('combobox');
            
            // Check that both options exist with same text but different values
            expect(select.options).toHaveLength(3); // placeholder + 2 options
            expect(select.options[1]).toHaveAttribute('value', 'value1');
            expect(select.options[2]).toHaveAttribute('value', 'value2');
            expect(select.options[1].textContent).toBe('Same Label');
            expect(select.options[2].textContent).toBe('Same Label');
        });

        it('handles special characters in option labels', () => {
            const specialCharOptions = [
                { value: 'opt1', label: 'Option & <Special>' },
                { value: 'opt2', label: 'Option "quoted"' },
            ];
            
            render(<Select options={specialCharOptions} />);
            expect(screen.getByText('Option & <Special>')).toBeInTheDocument();
            expect(screen.getByText('Option "quoted"')).toBeInTheDocument();
        });

        it('handles numeric values', () => {
            const numericOptions = [
                { value: '1', label: 'One' },
                { value: '2', label: 'Two' },
            ];
            
            render(<Select options={numericOptions} defaultValue="1" />);
            expect(screen.getByRole('combobox')).toHaveValue('1');
        });

        it('handles very long option text', () => {
            const longTextOptions = [
                { value: 'long', label: 'This is a very long option text that might cause layout issues if not handled properly' },
            ];
            
            render(<Select options={longTextOptions} />);
            expect(screen.getByText(/This is a very long option/)).toBeInTheDocument();
        });
    });
});

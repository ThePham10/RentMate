import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Input from '../Input';

describe('Input Component', () => {
    // UNIT TESTS - Rendering with different props
    describe('Rendering', () => {
        it('renders correctly with default props', () => {
            render(<Input placeholder="Enter text" />);
            const input = screen.getByPlaceholderText('Enter text');
            expect(input).toBeInTheDocument();
            expect(input).toHaveAttribute('type', 'text');
        });

        it('renders with label', () => {
            render(<Input label="Username" id="username" />);
            expect(screen.getByText('Username')).toBeInTheDocument();
            expect(screen.getByRole('textbox')).toBeInTheDocument();
        });

        it('renders without label when not provided', () => {
            render(<Input placeholder="No label" />);
            expect(screen.queryByRole('label')).not.toBeInTheDocument();
        });

        it('renders with error message', () => {
            render(<Input error="Invalid input" />);
            expect(screen.getByText('Invalid input')).toBeInTheDocument();
            expect(screen.getByRole('textbox')).toHaveClass('input-error');
        });

        it('renders error icon when error is present', () => {
            const { container } = render(<Input error="Error message" />);
            const errorIcon = container.querySelector('svg.text-red-500');
            expect(errorIcon).toBeInTheDocument();
        });

        it('renders with icon', () => {
            const MockIcon = () => <span data-testid="icon">Icon</span>;
            render(<Input icon={MockIcon} />);
            expect(screen.getByTestId('icon')).toBeInTheDocument();
            expect(screen.getByRole('textbox')).toHaveClass('pl-10');
        });

        it('applies custom className', () => {
            render(<Input className="custom-class" />);
            expect(screen.getByRole('textbox')).toHaveClass('custom-class');
        });

        it('renders with different input types', () => {
            const { rerender } = render(<Input type="email" data-testid="input" />);
            expect(screen.getByTestId('input')).toHaveAttribute('type', 'email');

            rerender(<Input type="number" data-testid="input" />);
            expect(screen.getByTestId('input')).toHaveAttribute('type', 'number');

            rerender(<Input type="tel" data-testid="input" />);
            expect(screen.getByTestId('input')).toHaveAttribute('type', 'tel');
        });

        it('renders with all props combined', () => {
            const MockIcon = () => <span data-testid="icon">Icon</span>;
            render(
                <Input
                    label="Full Name"
                    placeholder="Enter your name"
                    error="Name is required"
                    icon={MockIcon}
                    className="extra-class"
                    id="fullname"
                />
            );

            expect(screen.getByText('Full Name')).toBeInTheDocument();
            expect(screen.getByPlaceholderText('Enter your name')).toBeInTheDocument();
            expect(screen.getByText('Name is required')).toBeInTheDocument();
            expect(screen.getByTestId('icon')).toBeInTheDocument();
            expect(screen.getByRole('textbox')).toHaveClass('extra-class');
        });
    });

    // UNIT TESTS - Password visibility toggle
    describe('Password Visibility Toggle', () => {
        it('toggles password visibility', () => {
            render(<Input type="password" placeholder="Password" />);
            const input = screen.getByPlaceholderText('Password');
            const toggleButton = screen.getByRole('button');

            // Initial state: password hidden
            expect(input).toHaveAttribute('type', 'password');

            // Click toggle: show password
            fireEvent.click(toggleButton);
            expect(input).toHaveAttribute('type', 'text');

            // Click toggle again: hide password
            fireEvent.click(toggleButton);
            expect(input).toHaveAttribute('type', 'password');
        });

        it('does not show toggle button for non-password inputs', () => {
            render(<Input type="text" placeholder="Text input" />);
            expect(screen.queryByRole('button')).not.toBeInTheDocument();
        });

        it('shows correct icon when password is hidden', () => {
            const { container } = render(<Input type="password" />);
            const button = screen.getByRole('button');
            
            // Password hidden - should show "eye" icon (view icon)
            const eyeIcon = button.querySelector('svg');
            expect(eyeIcon).toBeInTheDocument();
        });

        it('shows correct icon when password is visible', () => {
            const { container } = render(<Input type="password" />);
            const button = screen.getByRole('button');
            
            // Click to show password
            fireEvent.click(button);
            
            // Password visible - should show "eye-off" icon (hide icon)
            const eyeOffIcon = button.querySelector('svg');
            expect(eyeOffIcon).toBeInTheDocument();
        });

        it('applies correct classes for password input', () => {
            render(<Input type="password" data-testid="password-input" />);
            expect(screen.getByTestId('password-input')).toHaveClass('pr-10');
        });
    });

    // UNIT TESTS - User interactions and events
    describe('User Interactions', () => {
        it('handles onChange event', async () => {
            const handleChange = jest.fn();
            const user = userEvent.setup();
            
            render(<Input onChange={handleChange} placeholder="Type here" />);
            const input = screen.getByPlaceholderText('Type here');
            
            await user.type(input, 'Hello');
            
            expect(handleChange).toHaveBeenCalled();
            expect(input).toHaveValue('Hello');
        });

        it('handles onFocus event', () => {
            const handleFocus = jest.fn();
            render(<Input onFocus={handleFocus} placeholder="Focus me" />);
            
            const input = screen.getByPlaceholderText('Focus me');
            fireEvent.focus(input);
            
            expect(handleFocus).toHaveBeenCalledTimes(1);
        });

        it('handles onBlur event', () => {
            const handleBlur = jest.fn();
            render(<Input onBlur={handleBlur} placeholder="Blur me" />);
            
            const input = screen.getByPlaceholderText('Blur me');
            fireEvent.blur(input);
            
            expect(handleBlur).toHaveBeenCalledTimes(1);
        });

        it('handles onKeyDown event', () => {
            const handleKeyDown = jest.fn();
            render(<Input onKeyDown={handleKeyDown} placeholder="Press key" />);
            
            const input = screen.getByPlaceholderText('Press key');
            fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' });
            
            expect(handleKeyDown).toHaveBeenCalledTimes(1);
        });

        it('accepts user input correctly', async () => {
            const user = userEvent.setup();
            render(<Input placeholder="Enter text" />);
            
            const input = screen.getByPlaceholderText('Enter text');
            await user.type(input, 'Test input value');
            
            expect(input).toHaveValue('Test input value');
        });

        it('can clear input value', async () => {
            const user = userEvent.setup();
            render(<Input placeholder="Clear me" />);
            
            const input = screen.getByPlaceholderText('Clear me');
            await user.type(input, 'Some text');
            expect(input).toHaveValue('Some text');
            
            await user.clear(input);
            expect(input).toHaveValue('');
        });

        it('respects disabled attribute', () => {
            render(<Input disabled placeholder="Disabled input" />);
            const input = screen.getByPlaceholderText('Disabled input');
            
            expect(input).toBeDisabled();
        });

        it('respects readonly attribute', () => {
            render(<Input readOnly value="Read only" />);
            const input = screen.getByDisplayValue('Read only');
            
            expect(input).toHaveAttribute('readonly');
        });

        it('respects maxLength attribute', () => {
            render(<Input maxLength={10} placeholder="Max 10 chars" />);
            const input = screen.getByPlaceholderText('Max 10 chars');
            
            expect(input).toHaveAttribute('maxLength', '10');
        });

        it('respects required attribute', () => {
            render(<Input required placeholder="Required field" />);
            const input = screen.getByPlaceholderText('Required field');
            
            expect(input).toBeRequired();
        });
    });

    // UNIT TESTS - Ref forwarding
    describe('Ref Forwarding', () => {
        it('forwards ref correctly', () => {
            const ref = React.createRef();
            render(<Input ref={ref} />);
            expect(ref.current).toBeInstanceOf(HTMLInputElement);
        });

        it('allows programmatic focus via ref', () => {
            const ref = React.createRef();
            render(<Input ref={ref} placeholder="Focus via ref" />);
            
            ref.current.focus();
            expect(ref.current).toHaveFocus();
        });

        it('allows getting value via ref', async () => {
            const ref = React.createRef();
            const user = userEvent.setup();
            render(<Input ref={ref} placeholder="Get value" />);
            
            await user.type(ref.current, 'Value via ref');
            expect(ref.current.value).toBe('Value via ref');
        });
    });

    // UNIT TESTS - Accessibility
    describe('Accessibility', () => {
        it('renders label and input with id', () => {
            render(<Input label="Email Address" id="email" />);
            const label = screen.getByText('Email Address');
            const input = screen.getByRole('textbox');
            
            expect(label).toBeInTheDocument();
            expect(input).toHaveAttribute('id', 'email');
        });

        it('has accessible input when label is provided', () => {
            render(<Input label="Username" id="username" />);
            const input = screen.getByRole('textbox');
            expect(input).toBeInTheDocument();
            expect(screen.getByText('Username')).toBeInTheDocument();
        });

        it('password toggle button is keyboard accessible', () => {
            render(<Input type="password" />);
            const button = screen.getByRole('button');
            
            expect(button).toHaveAttribute('type', 'button');
            button.focus();
            expect(button).toHaveFocus();
        });
    });

    // SNAPSHOT TESTS
    describe('Snapshots', () => {
        it('matches snapshot with default props', () => {
            const { container } = render(<Input placeholder="Default" />);
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with all props', () => {
            const MockIcon = () => <span>Icon</span>;
            const { container } = render(
                <Input
                    label="Test Input"
                    placeholder="Enter value"
                    error="Error message"
                    icon={MockIcon}
                    type="text"
                    className="custom"
                />
            );
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot for password input', () => {
            const { container } = render(<Input type="password" label="Password" />);
            expect(container.firstChild).toMatchSnapshot();
        });

        it('matches snapshot with error state', () => {
            const { container } = render(
                <Input label="Email" error="Invalid email format" />
            );
            expect(container.firstChild).toMatchSnapshot();
        });
    });

    // INTEGRATION TESTS - Combined behaviors
    describe('Integration Tests', () => {
        it('handles form submission with input value', async () => {
            const handleSubmit = jest.fn((e) => e.preventDefault());
            const user = userEvent.setup();
            
            const { container } = render(
                <form onSubmit={handleSubmit}>
                    <Input name="username" placeholder="Username" />
                    <button type="submit">Submit</button>
                </form>
            );
            
            const input = screen.getByPlaceholderText('Username');
            const submitButton = screen.getByRole('button', { name: 'Submit' });
            
            await user.type(input, 'testuser');
            await user.click(submitButton);
            
            expect(handleSubmit).toHaveBeenCalled();
            expect(input).toHaveValue('testuser');
        });

        it('shows error state when validation fails', () => {
            const { rerender } = render(<Input label="Email" />);
            expect(screen.queryByText(/invalid/i)).not.toBeInTheDocument();
            
            rerender(<Input label="Email" error="Invalid email address" />);
            expect(screen.getByText('Invalid email address')).toBeInTheDocument();
            expect(screen.getByRole('textbox')).toHaveClass('input-error');
        });

        it('maintains input state during password visibility toggle', async () => {
            const user = userEvent.setup();
            render(<Input type="password" placeholder="Password" />);
            
            const input = screen.getByPlaceholderText('Password');
            const toggleButton = screen.getByRole('button');
            
            // Type password
            await user.type(input, 'mySecretPassword');
            expect(input).toHaveValue('mySecretPassword');
            
            // Toggle visibility
            fireEvent.click(toggleButton);
            expect(input).toHaveValue('mySecretPassword');
            expect(input).toHaveAttribute('type', 'text');
            
            // Toggle back
            fireEvent.click(toggleButton);
            expect(input).toHaveValue('mySecretPassword');
            expect(input).toHaveAttribute('type', 'password');
        });

        it('works with controlled component pattern', async () => {
            const ControlledInput = () => {
                const [value, setValue] = React.useState('');
                return (
                    <Input
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder="Controlled"
                    />
                );
            };
            
            const user = userEvent.setup();
            render(<ControlledInput />);
            
            const input = screen.getByPlaceholderText('Controlled');
            await user.type(input, 'test');
            
            expect(input).toHaveValue('test');
        });
    });
});

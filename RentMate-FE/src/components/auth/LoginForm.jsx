import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useForm } from '../../hooks/useForm';
import { useToast } from '../../context/ToastContext';
import { VALIDATION_RULES } from '../../utils/constants';
import AuthLayout from './AuthLayout';
import Input from '../common/Input';
import Button from '../common/Button';

const LoginForm = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();


  const {
    values,
    errors,
    isSubmitting,
    setIsSubmitting,
    handleChange,
    handleBlur,
    validate
  } = useForm(
    { email: '', password: '' },
    {
      email: VALIDATION_RULES.email,
      password: VALIDATION_RULES.password
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await login(values);
      const userString = localStorage.getItem('user_data');
      let user = null;
      try {
        user = userString ? JSON.parse(userString) : null;
      } catch {
        user = null;
      }
      toast.success('Welcome back!', 'Login Successful');
      if (user && user.roles && user.roles.includes('ROLE_TENANT')) {
        navigate('/browse-properties');
      } else if (user && user.roles && user.roles.includes('ROLE_LANDLORD')) {
        navigate('/landlord/dashboard');
      } else {
        navigate('/manager/my-properties');
      }
    } catch (error) {
      console.log('🔥 Login catch block, about to show toast:', error.message);
      toast.error(error.message || 'Invalid email or password. Please try again.');
      console.log('🔥 Toast.error called');
    } finally {
      setIsSubmitting(false);
    }
  };

  const MailIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );

  const LockIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  );

  return (
    <AuthLayout 
      title="Welcome Back!"
      subtitle="Sign in to manage your properties"
    >
      <form className="space-y-6" onSubmit={handleSubmit}>
        <Input
          label="Email Address"
          type="email"
          name="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          icon={MailIcon}
          placeholder="you@example.com"
          required
        />

        <Input
          label="Password"
          type="password"
          name="password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          icon={LockIcon}
          placeholder="Enter your password"
          required
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded cursor-pointer"
            />
            <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 cursor-pointer">
              Remember me
            </label>
          </div>

          <div className="text-sm">
            <a href="#" className="font-medium text-primary-600 hover:text-primary-500 transition-colors">
              Forgot password?
            </a>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          Sign In
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">New to RentMate?</span>
          </div>
        </div>

        <Link to="/register">
          <Button variant="secondary" className="w-full">
            Create an Account
          </Button>
        </Link>
      </form>
    </AuthLayout>
  );
};

export default LoginForm;
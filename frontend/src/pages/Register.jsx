import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Leaf } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import FormInput from '../components/common/FormInput';
import ErrorMessage from '../components/common/ErrorMessage';

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    college: z.string().min(2, 'College/University is required'),
    department: z.string().min(2, 'Department is required'),
    yearOfStudy: z.enum([
      '1st Year',
      '2nd Year',
      '3rd Year',
      '4th Year',
      '5th Year',
      'Postgraduate',
      'PhD',
      'Other',
    ]),
    phone: z.string().optional(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[a-z]/, 'Include at least one lowercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Postgraduate',
  'PhD',
  'Other',
];

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { yearOfStudy: '1st Year' },
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await registerUser(data);
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <Leaf className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Create your student account</h1>
          <p className="mt-1 text-sm text-slate-500">
            Join ReuseHub to sell, rent, exchange, or lend academic resources
          </p>
        </div>

        <ErrorMessage message={serverError} />

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Full Name"
              placeholder="Aarav Sharma"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <FormInput
              label="Email Address"
              type="email"
              placeholder="aarav@college.edu"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="College / University"
              placeholder="National Institute of Technology"
              error={errors.college?.message}
              {...register('college')}
            />
            <FormInput
              label="Department"
              placeholder="Computer Science"
              error={errors.department?.message}
              {...register('department')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Year of Study
              </label>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                {...register('yearOfStudy')}
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
              {errors.yearOfStudy && (
                <p className="mt-1 text-xs text-red-600">{errors.yearOfStudy.message}</p>
              )}
            </div>

            <FormInput
              label="Phone Number (Optional)"
              placeholder="+91 98765 43210"
              error={errors.phone?.message}
              {...register('phone')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Password"
              type="password"
              placeholder="Min 8 chars, A-z, 0-9"
              error={errors.password?.message}
              {...register('password')}
            />
            <FormInput
              label="Confirm Password"
              type="password"
              placeholder="Re-enter password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-primary-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

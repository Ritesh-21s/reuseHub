import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Star, CheckCircle2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import FormInput from '../components/common/FormInput';
import ErrorMessage from '../components/common/ErrorMessage';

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

const Profile = () => {
  const { user, setUser } = useAuth();
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdErr, setPwdErr] = useState('');

  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    formState: { isSubmitting: savingProfile },
  } = useForm({
    defaultValues: {
      fullName: user?.fullName || '',
      college: user?.college || '',
      department: user?.department || '',
      yearOfStudy: user?.yearOfStudy || '1st Year',
      phone: user?.phone || '',
    },
  });

  const {
    register: regPwd,
    handleSubmit: handlePwdSubmit,
    reset: resetPwd,
    formState: { isSubmitting: savingPwd },
  } = useForm();

  const onUpdateProfile = async (data) => {
    setProfileMsg('');
    setProfileErr('');
    try {
      const res = await api.put('/users/profile', data);
      setUser(res.data.data.user);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Failed to update profile.');
    }
  };

  const onChangePassword = async (data) => {
    setPwdMsg('');
    setPwdErr('');
    try {
      await api.put('/users/change-password', data);
      setPwdMsg('Password changed successfully.');
      resetPwd();
    } catch (err) {
      setPwdErr(err.response?.data?.message || 'Failed to change password.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Card */}
      <div className="mb-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 text-2xl font-bold text-primary-700">
            {user?.fullName?.charAt(0)?.toUpperCase() || <User className="h-8 w-8" />}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{user?.fullName}</h1>
            <p className="text-sm text-slate-500">
              {user?.department} • {user?.yearOfStudy}
            </p>
            <p className="text-xs text-slate-400">{user?.college}</p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 font-bold text-slate-900">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {user?.averageRating?.toFixed(1) || '0.0'}
            </div>
            <p className="text-xs text-slate-500">{user?.totalReviews || 0} reviews</p>
          </div>
          <div className="text-center">
            <div className="font-bold text-slate-900">{user?.completedTransactions || 0}</div>
            <p className="text-xs text-slate-500">Completed</p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Edit Profile */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Edit Profile</h2>
          <ErrorMessage message={profileErr} />
          {profileMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-primary-200 bg-primary-50 px-4 py-2.5 text-sm text-primary-700">
              <CheckCircle2 className="h-4 w-4" />
              {profileMsg}
            </div>
          )}

          <form onSubmit={handleProfileSubmit(onUpdateProfile)} className="mt-3 space-y-4">
            <FormInput label="Full Name" {...regProfile('fullName')} />
            <FormInput label="College / University" {...regProfile('college')} />
            <FormInput label="Department" {...regProfile('department')} />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Year of Study
              </label>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
                {...regProfile('yearOfStudy')}
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
            <FormInput label="Phone Number" {...regProfile('phone')} />

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full rounded-xl bg-primary-600 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-60"
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary-600" />
            <h2 className="text-lg font-semibold text-slate-900">Change Password</h2>
          </div>
          <ErrorMessage message={pwdErr} />
          {pwdMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-primary-200 bg-primary-50 px-4 py-2.5 text-sm text-primary-700">
              <CheckCircle2 className="h-4 w-4" />
              {pwdMsg}
            </div>
          )}

          <form onSubmit={handlePwdSubmit(onChangePassword)} className="mt-3 space-y-4">
            <FormInput
              label="Current Password"
              type="password"
              {...regPwd('currentPassword')}
            />
            <FormInput
              label="New Password"
              type="password"
              helperText="Min 8 chars with uppercase, lowercase, and a number"
              {...regPwd('newPassword')}
            />
            <FormInput
              label="Confirm New Password"
              type="password"
              {...regPwd('confirmNewPassword')}
            />

            <button
              type="submit"
              disabled={savingPwd}
              className="w-full rounded-xl border border-slate-200 bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {savingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Modal, message } from 'antd';
import { FormInput } from '../../atoms/FormInput/FormInput';
import type { LoginCredentials } from '../../../types/auth';
import { getUserPreferences } from '../../../auth/preferences';
import { BrandLogo } from '../../atoms/BrandLogo/BrandLogo';
import { ActionButton } from '../../atoms/ActionButton/ActionButton';
import { LogIn, Mail, X } from 'lucide-react';
import { authApi } from '../../../api/authApi';
import { toErrorMessage } from '../../../api/toErrorMessage';
import './LoginForm.scss';

interface LoginFormProps {
    loading: boolean;
    error: string | null;
    onSubmit: (credentials: LoginCredentials) => void;
}

// Organismo: No lee estado global ni hace peticiones. Solo dibuja.
export const LoginForm = ({ loading, error, onSubmit }: LoginFormProps) => {
    const preferences = getUserPreferences();
    const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
    const [isSendingReset, setIsSendingReset] = useState(false);
    const [messageApi, messageContext] = message.useMessage();
    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm<LoginCredentials>({
        defaultValues: {
            email: preferences.rememberEmail ? preferences.email ?? '' : '',
            rememberMe: preferences.rememberEmail ?? false,
        },
    });

    const {
        register: registerReset,
        handleSubmit: handleResetSubmit,
        reset: resetForgotPassword,
        formState: { errors: resetErrors },
    } = useForm<{ email: string }>();

    const closeForgotPassword = () => {
        resetForgotPassword();
        setIsForgotPasswordOpen(false);
    };

    const handleForgotPassword = async ({ email }: { email: string }) => {
        setIsSendingReset(true);
        try {
            await authApi.forgotPassword(email);
            closeForgotPassword();
            messageApi.success('If the email exists, a password reset link will be sent.');
        } catch (requestError) {
            messageApi.error(toErrorMessage(requestError, 'Could not send the password reset email.'));
        } finally {
            setIsSendingReset(false);
        }
    };

    return (
        <div className="login-container">
            {messageContext}
            <div className="login-card">
                <div className="login-header">
                    <BrandLogo />
                    <h2>AO - Onsite Suitcase Kit</h2>
                    <p>Please enter your details to sign in.</p>
                </div>

                {error && (
                    <div className="error-banner">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="login-form">
                    <FormInput 
                        label='Email'
                        type='email'
                        placeholder='Enter your email'
                        disabled={loading}
                        registration={register("email", { 
                            required: "Email is required",
                            pattern: {
                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                message: "Invalid email address"
                            }
                        })}
                        error={errors.email?.message}
                    />

                    <FormInput 
                        label="Password"
                        type="password"
                        placeholder="••••••••"
                        disabled={loading}
                        registration={register("password", { 
                            required: "Password is required",
                            minLength: {
                                value: 6,
                                message: "Password must be at least 6 characters"
                            }
                        })}
                        autoComplete="current-password"
                        error={errors.password?.message}
                    />

                    <div className="form-options">
                        <label className="remember-me">
                            <input
                                type="checkbox"
                                disabled={loading}
                                {...register("rememberMe")}
                            />
                            <span>Remember me</span>
                        </label>
                        <button
                            type="button"
                            className="forgot-password"
                            onClick={() => setIsForgotPasswordOpen(true)}
                        >
                            Forgot password?
                        </button>
                    </div>

                    <ActionButton
                        htmlType="submit"
                        className="login-button" 
                        disabled={loading}
                        icon={<LogIn size={16} />}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </ActionButton>
                </form>
            </div>

            <Modal
                title="Reset password"
                open={isForgotPasswordOpen}
                onCancel={closeForgotPassword}
                maskClosable={false}
                footer={null}
                destroyOnHidden
            >
                <p className="forgot-password-description">
                    Enter your email address and we will send you a password reset link.
                </p>
                <form
                    className="forgot-password-form"
                    onSubmit={handleResetSubmit(handleForgotPassword)}
                >
                    <FormInput
                        label="Email"
                        type="email"
                        placeholder="Enter your email"
                        disabled={isSendingReset}
                        style={{ border: '1px solid #d9d9d9', borderRadius: '4px', padding: '8px', marginBottom: '8px' }}
                        registration={registerReset('email', {
                            required: 'Email is required',
                            pattern: {
                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                message: 'Invalid email address',
                            },
                        })}
                        error={resetErrors.email?.message}
                    />
                    <div className="forgot-password-actions">
                        <ActionButton
                            variant="ghost"
                            icon={<X size={14} />}
                            onClick={closeForgotPassword}
                            disabled={isSendingReset}
                        >
                            Cancel
                        </ActionButton>
                        <ActionButton
                            htmlType="submit"
                            icon={<Mail size={14} />}
                            loading={isSendingReset}
                        >
                            Send reset link
                        </ActionButton>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

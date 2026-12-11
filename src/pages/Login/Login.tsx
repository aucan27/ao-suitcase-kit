import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    selectAuthLoadStatus,
    selectAuthError,
    selectAuthUser,
    submitLogin
} from '../../state/slices/authSlice';
import { useAppDispatch, useAppSelector } from '../../state/hooks';
import { LoginForm } from '../../components/organisms/LoginForm/LoginForm';
import type { LoginCredentials } from '../../types/auth';
import { getUserPreferences, setUserPreferences } from '../../auth/preferences';

// Page: Conecta el estado global de Auth (Redux) con la UI (LoginForm).
// No maneja estado local (useState) ni peticiones directas.
export const Login = () => {
    const dispatch = useAppDispatch();
    const loadStatus = useAppSelector(selectAuthLoadStatus);
    const user = useAppSelector(selectAuthUser);
    const error = useAppSelector(selectAuthError);
    const navigate = useNavigate();

    // Redirigir si el login es exitoso
    useEffect(() => {
        if (user) {
            navigate('/');
        }
    }, [user, navigate]);

    const handleLoginSubmit = async (credentials: LoginCredentials) => {
        const result = await dispatch(submitLogin(credentials));
        if (!submitLogin.fulfilled.match(result)) return;

        const previousPreferences = getUserPreferences();
        setUserPreferences({
            ...previousPreferences,
            rememberEmail: credentials.rememberMe,
            email: credentials.rememberMe ? credentials.email : undefined,
        });
    };

    return (
        <LoginForm 
            loading={loadStatus === 'loading'} 
            error={error} 
            onSubmit={handleLoginSubmit} 
        />
    );
};
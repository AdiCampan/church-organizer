import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { ArrowLeft } from 'lucide-react';
import { Band, Motif } from '../design/Motif.jsx';
import { PALETTE } from '../design/motifs.js';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [showForgot, setShowForgot] = useState(false);
    const [resetEmail, setResetEmail] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err) {
            setError('Error al iniciar sesión. Verifica tus credenciales.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);
        try {
            await sendPasswordResetEmail(auth, resetEmail);
            setMessage('Se ha enviado un correo para restablecer tu contraseña. Revisa tu bandeja de entrada.');
            setResetEmail('');
        } catch (err) {
            setError('Error al enviar el correo. Verifica que la dirección sea correcta.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const form = showForgot ? (
        <>
            <button
                onClick={() => { setShowForgot(false); setError(''); setMessage(''); }}
                className="login-back"
            >
                <ArrowLeft size={18} />
                Volver al inicio
            </button>

            <div style={styles.logoContainer}>
                <h2 style={styles.title}>Restablecer Contraseña</h2>
                <p style={styles.subtitle}>Escribe tu correo y te enviaremos un enlace para cambiar tu contraseña.</p>
            </div>

            <form onSubmit={handleForgotPassword} style={styles.form}>
                {error && <div role="alert" style={styles.error}>{error}</div>}
                {message && <div role="status" style={styles.success}>{message}</div>}

                <div style={styles.inputGroup}>
                    <label htmlFor="reset-email" style={styles.label}>Correo Electrónico</label>
                    <input
                        id="reset-email"
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        style={styles.input}
                        placeholder="ejemplo@iglesia.com"
                        required
                    />
                </div>

                <button type="submit" disabled={loading} className="login-submit">
                    {loading ? 'Enviando...' : 'Enviar enlace'}
                </button>
            </form>
        </>
    ) : (
        <>
            <div style={styles.logoContainer}>
                <h2 style={styles.title}>Entrar</h2>
                <p style={styles.subtitle}>Inicia sesión para gestionar tu iglesia</p>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
                {error && <div role="alert" style={styles.error}>{error}</div>}

                <div style={styles.inputGroup}>
                    <label htmlFor="login-email" style={styles.label}>Correo Electrónico</label>
                    <input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={styles.input}
                        placeholder="ejemplo@iglesia.com"
                        required
                    />
                </div>

                <div style={styles.inputGroup}>
                    <label htmlFor="login-password" style={styles.label}>Contraseña</label>
                    <input
                        id="login-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={styles.input}
                        placeholder="••••••••"
                        required
                    />
                    <button
                        type="button"
                        onClick={() => { setShowForgot(true); setError(''); setMessage(''); }}
                        style={{ background: 'none', border: 'none', color: '#1F6FB8', fontSize: '13px', fontFamily: 'inherit', textAlign: 'right', cursor: 'pointer', padding: '4px 0' }}
                    >
                        ¿Olvidaste tu contraseña?
                    </button>
                </div>

                <button type="submit" disabled={loading} className="login-submit">
                    {loading ? 'Entrando...' : 'Iniciar Sesión'}
                </button>
            </form>
        </>
    );

    return (
        <div className="login-shell">
            <aside className="login-art" aria-hidden="false">
                <div className="login-brand">
                    <Motif name="soare" color={PALETTE.blueLight} size={34} />
                    <span>ChurchTeams</span>
                </div>
                <div>
                    <Band
                        animate
                        size={6}
                        gap={10}
                        items={[
                            { motif: 'soare', color: PALETTE.redLight },
                            { motif: 'rombo', color: PALETTE.blueLight },
                            { motif: 'flor', color: PALETTE.ocreLight },
                            { motif: 'brad', color: PALETTE.redLight },
                            { motif: 'marco', color: PALETTE.blueLight },
                            { motif: 'zigzag', color: PALETTE.ocreLight },
                        ]}
                    />
                    <h1 className="login-headline">Quién sirve, cuándo y con qué canciones.</h1>
                    <p className="login-lead">Turnos, equipos y repertorio de la iglesia en un solo sitio, también en el móvil.</p>
                </div>
                <span />
            </aside>
            <main className="login-form-side">
                <div style={styles.loginCard}>{form}</div>
            </main>
        </div>
    );
};

const styles = {
    loginCard: {
        width: '100%',
        maxWidth: '380px',
    },
    logoContainer: {
        marginBottom: '28px',
    },
    title: {
        fontSize: '30px',
        color: '#1D2230',
        marginBottom: '8px',
    },
    subtitle: {
        color: '#566075',
        fontSize: '15px',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    label: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#3E4960',
    },
    input: {
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #C5CCD8',
        fontSize: '16px',
        fontFamily: 'inherit',
        background: 'white',
    },
    error: {
        backgroundColor: '#FBEFF0',
        color: '#8F1D24',
        padding: '12px',
        borderRadius: '8px',
        fontSize: '14px',
        border: '1px solid #F6DDDF',
    },
    success: {
        backgroundColor: '#F1F7FC',
        color: '#14497F',
        padding: '12px',
        borderRadius: '8px',
        fontSize: '14px',
        border: '1px solid #E3EEF9',
        marginBottom: '16px',
    }
};

export default Login;

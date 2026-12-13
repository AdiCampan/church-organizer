import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert, Platform, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import Text from './src/design/Text';
import { Band, Stitch, StatusChip, TeamTile } from './src/design/Stitches';
import { PALETTE, stitchKind } from './src/design/motifs';
import { fonts } from './src/design/tokens';

import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, Users, Bell, LogOut, MapPin, Clock, CheckCircle, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Music, FileText, Play, ExternalLink, Megaphone, Info, AlertTriangle, Settings, X, MinusCircle, ClipboardList, MessageCircle } from 'lucide-react-native';
import { auth, db } from './src/firebase';
import { normalizeLoginCredentials, getAuthErrorMessage } from './src/authHelpers';
import { resolveStartupLanguage, readDeviceLocaleTag, isStoredUserChoice } from './src/deviceLanguage';
import { deleteUserAccount, getAccountDeletionErrorKey } from './src/accountDeletion';
import { getVisibleMemberIds } from './src/teamMembership';
import { resolveAgendaItemInteraction } from './src/agendaItemInteraction';
import { resolveSongWithArrangement } from './src/songArrangements';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
} from 'firebase/auth';
import { collection, query, onSnapshot, where, doc, updateDoc, getDocs, orderBy, setDoc, getDoc, arrayUnion, arrayRemove, addDoc, deleteDoc, writeBatch, Timestamp } from 'firebase/firestore';
import * as Linking from 'expo-linking';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import DateTimePicker from '@react-native-community/datetimepicker';

const translations = {
  es: {
    loginTitle: 'ChurchOrg Mobile',
    loginSubtitle: 'Accede a tu agenda de servicio',
    email: 'Email',
    password: 'Contraseña',
    enter: 'Entrar',
    forgotPassword: '¿Olvidaste tu contraseña?',
    loginErrorTitle: 'Error de inicio de sesión',
    fillAllFields: 'Por favor completa todos los campos',
    emailRequiredTitle: 'Email requerido',
    emailRequiredBody: 'Por favor escribe tu email en el campo de arriba para enviarte el enlace de recuperación.',
    resetEmailSentTitle: 'Email enviado',
    resetEmailSentBody: 'Se ha enviado un correo a {email} para restablecer tu contraseña.',
    resetEmailError: 'No pudimos enviar el correo de recuperación. Verifica que el email sea correcto.',
    authInvalidEmail: 'El email no es válido.',
    authInvalidCredential: 'Email o contraseña incorrectos.',
    authUserDisabled: 'Esta cuenta está deshabilitada.',
    authTooManyRequests: 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
    authNetworkError: 'Error de red. Comprueba tu conexión a internet.',
    authEmailRequired: 'El email es obligatorio.',
    authGenericError: 'No se pudo iniciar sesión.',
    profileMissingTitle: 'Perfil no encontrado',
    profileMissingBody: 'Tu cuenta existe en Authentication, pero no hay perfil en la base de datos. Contacta con el administrador.',
    profileLoadErrorTitle: 'Error al cargar el perfil',
    profileLoadErrorBody: 'No se pudo leer tu perfil. Comprueba tu conexión e inténtalo de nuevo.',
    loading: 'Cargando...',
    agenda: 'Agenda',
    teams: 'Equipos',
    wall: 'El Muro',
    myAssignments: 'Mis Asignaciones',
    noAssignments: 'No tienes servicios asignados aún',
    noAnnouncements: 'No hay comunicados recientes',
    noTeams: 'No hay equipos definidos aún',
    settingsTitle: 'Ajustes de Disponibilidad',
    blockedDates: 'Fechas Bloqueadas',
    addBlockout: 'Añadir Bloqueo',
    from: 'Desde',
    until: 'Hasta',
    reason: 'Razón (Opcional)',
    noBlockedDates: 'No tienes fechas bloqueadas.',
    confirm: 'Confirmar',
    decline: 'Rechazar',
    confirmed: 'Confirmado',
    declined: 'Rechazado',
    myTeam: 'MI EQUIPO',
    noOrder: 'No hay orden de servicio detallada aún',
    members: 'integrantes',
    description: 'Descripción',
    language: 'Idioma',
    chords: 'Acordes',
    lyrics: 'Letras',
    audio: 'Audio',
    noLyrics: 'No hay letras disponibles',
    services: 'Servicios',
    orderTab: 'Orden',
    teamsTab: 'Equipos',
    scheduleTab: 'Horario',
    noTeamsAssigned: 'No hay equipos asignados.',
    dateAndTime: 'Fecha y hora',
    location: 'Ubicación',
    dateTimeSeparator: 'a las',
    acceptThanksTitle: '¡Gracias!',
    acceptThanksBody: '¡Gracias por aceptar la solicitud! Por favor, acuérdate que tienes que acudir con antelación 15 min al servicio para prepararte.',
    confirmAssignmentError: 'No se pudo confirmar la asignación',
    declineAssignmentTitle: 'Rechazar asignación',
    declineAssignmentMessage: 'Por favor, indica el motivo del rechazo (obligatorio):',
    declineReasonPlaceholder: 'Escribe el motivo aquí...',
    cancel: 'Cancelar',
    submitDecline: 'Enviar rechazo',
    declineAssignmentError: 'No se pudo rechazar la asignación',
    accountSection: 'Cuenta',
    deleteAccount: 'Eliminar cuenta',
    deleteAccountWarning: 'Esta acción es permanente. Se eliminará tu perfil y no podrás iniciar sesión con estas credenciales.',
    deleteAccountConfirmTitle: '¿Eliminar cuenta?',
    deleteAccountConfirmMessage: '¿Seguro que quieres eliminar tu cuenta de forma permanente? Esta acción no se puede deshacer.',
    deleteAccountPasswordTitle: 'Confirma tu contraseña',
    deleteAccountPasswordMessage: 'Introduce tu contraseña para confirmar la eliminación de la cuenta.',
    deleteAccountPasswordPlaceholder: 'Contraseña',
    deleteAccountConfirmButton: 'Eliminar definitivamente',
    deleteAccountSuccessTitle: 'Cuenta eliminada',
    deleteAccountSuccessBody: 'Tu cuenta se ha eliminado correctamente.',
    deleteAccountWrongPassword: 'La contraseña no es correcta.',
    deleteAccountPasswordRequired: 'La contraseña es obligatoria.',
    deleteAccountRequiresRecentLogin: 'Por seguridad, vuelve a iniciar sesión e inténtalo de nuevo.',
    deleteAccountError: 'No se pudo eliminar la cuenta. Inténtalo de nuevo.',
    deletingAccount: 'Eliminando cuenta...',
  },
  ro: {
    loginTitle: 'ChurchOrg Mobile',
    loginSubtitle: 'Accesează agenda de serviciu',
    email: 'Email',
    password: 'Parolă',
    enter: 'Intră',
    forgotPassword: 'Ai uitat parola?',
    loginErrorTitle: 'Eroare de autentificare',
    fillAllFields: 'Te rugăm să completezi toate câmpurile',
    emailRequiredTitle: 'Email necesar',
    emailRequiredBody: 'Te rugăm să scrii emailul în câmpul de mai sus pentru a-ți trimite linkul de recuperare.',
    resetEmailSentTitle: 'Email trimis',
    resetEmailSentBody: 'Am trimis un email la {email} pentru a-ți reseta parola.',
    resetEmailError: 'Nu am putut trimite emailul de recuperare. Verifică dacă emailul este corect.',
    authInvalidEmail: 'Emailul nu este valid.',
    authInvalidCredential: 'Email sau parolă incorectă.',
    authUserDisabled: 'Acest cont este dezactivat.',
    authTooManyRequests: 'Prea multe încercări. Așteaptă un moment și încearcă din nou.',
    authNetworkError: 'Eroare de rețea. Verifică conexiunea la internet.',
    authEmailRequired: 'Emailul este obligatoriu.',
    authGenericError: 'Nu s-a putut face autentificarea.',
    profileMissingTitle: 'Profil negăsit',
    profileMissingBody: 'Contul există în Authentication, dar nu există profil în baza de date. Contactează administratorul.',
    profileLoadErrorTitle: 'Eroare la încărcarea profilului',
    profileLoadErrorBody: 'Nu s-a putut citi profilul. Verifică conexiunea și încearcă din nou.',
    loading: 'Se încarcă...',
    agenda: 'Agendă',
    teams: 'Echipe',
    wall: 'Anunțuri',
    myAssignments: 'Alocările mele',
    noAssignments: 'Nu ai servicii alocate încă',
    noAnnouncements: 'Nu sunt anunțuri recente',
    noTeams: 'Nu sunt echipe definite încă',
    settingsTitle: 'Setări Disponibilitate',
    blockedDates: 'Date Blocate',
    addBlockout: 'Adaugă Blocaj',
    from: 'De la',
    until: 'Până la',
    reason: 'Motiv (Opțional)',
    noBlockedDates: 'Nu ai date blocate.',
    confirm: 'Confirmă',
    decline: 'Refuză',
    confirmed: 'Confirmat',
    declined: 'Refuzat',
    myTeam: 'ECHIPA MEA',
    noOrder: 'Nu există o ordine de serviciu detaliată încă',
    members: 'membri',
    description: 'Descriere',
    language: 'Limbă',
    chords: 'Acorduri',
    lyrics: 'Versuri',
    audio: 'Audio',
    noLyrics: 'Nu sunt versuri disponibile',
    services: 'Servicii',
    orderTab: 'Ordine',
    teamsTab: 'Echipe',
    scheduleTab: 'Program',
    noTeamsAssigned: 'Nu sunt echipe alocate.',
    dateAndTime: 'Data și ora',
    location: 'Locație',
    dateTimeSeparator: 'la',
    acceptThanksTitle: 'Mulțumim!',
    acceptThanksBody: 'Mulțumim că ai acceptat solicitarea! Te rugăm să ajungi cu 15 minute înainte de serviciu pentru pregătire.',
    confirmAssignmentError: 'Nu s-a putut confirma alocarea',
    declineAssignmentTitle: 'Refuză alocarea',
    declineAssignmentMessage: 'Te rugăm să indici motivul refuzului (obligatoriu):',
    declineReasonPlaceholder: 'Scrie motivul aici...',
    cancel: 'Anulează',
    submitDecline: 'Trimite refuzul',
    declineAssignmentError: 'Nu s-a putut refuza alocarea',
    accountSection: 'Cont',
    deleteAccount: 'Șterge contul',
    deleteAccountWarning: 'Această acțiune este permanentă. Profilul tău va fi șters și nu vei mai putea te autentifica cu aceste date.',
    deleteAccountConfirmTitle: 'Ștergi contul?',
    deleteAccountConfirmMessage: 'Ești sigur că vrei să îți ștergi contul definitiv? Această acțiune nu poate fi anulată.',
    deleteAccountPasswordTitle: 'Confirmă parola',
    deleteAccountPasswordMessage: 'Introdu parola pentru a confirma ștergerea contului.',
    deleteAccountPasswordPlaceholder: 'Parolă',
    deleteAccountConfirmButton: 'Șterge definitiv',
    deleteAccountSuccessTitle: 'Cont șters',
    deleteAccountSuccessBody: 'Contul tău a fost șters cu succes.',
    deleteAccountWrongPassword: 'Parola nu este corectă.',
    deleteAccountPasswordRequired: 'Parola este obligatorie.',
    deleteAccountRequiresRecentLogin: 'Din motive de securitate, autentifică-te din nou și încearcă din nou.',
    deleteAccountError: 'Nu s-a putut șterge contul. Încearcă din nou.',
    deletingAccount: 'Se șterge contul...',
  },
  en: {
    loginTitle: 'ChurchOrg Mobile',
    loginSubtitle: 'Access your service schedule',
    email: 'Email',
    password: 'Password',
    enter: 'Enter',
    forgotPassword: 'Forgot password?',
    loginErrorTitle: 'Sign-in error',
    fillAllFields: 'Please fill in all fields',
    emailRequiredTitle: 'Email required',
    emailRequiredBody: 'Please enter your email above so we can send you a password reset link.',
    resetEmailSentTitle: 'Email sent',
    resetEmailSentBody: 'A password reset email has been sent to {email}.',
    resetEmailError: 'We could not send the recovery email. Check that the email is correct.',
    authInvalidEmail: 'The email is not valid.',
    authInvalidCredential: 'Incorrect email or password.',
    authUserDisabled: 'This account is disabled.',
    authTooManyRequests: 'Too many attempts. Wait a moment and try again.',
    authNetworkError: 'Network error. Check your internet connection.',
    authEmailRequired: 'Email is required.',
    authGenericError: 'Could not sign in.',
    profileMissingTitle: 'Profile not found',
    profileMissingBody: 'Your account exists in Authentication, but there is no profile in the database. Contact the administrator.',
    profileLoadErrorTitle: 'Profile load error',
    profileLoadErrorBody: 'Could not read your profile. Check your connection and try again.',
    loading: 'Loading...',
    agenda: 'Agenda',
    teams: 'Teams',
    wall: 'The Wall',
    myAssignments: 'My Assignments',
    noAssignments: 'You have no assigned services yet',
    noAnnouncements: 'No recent announcements',
    noTeams: 'No teams defined yet',
    settingsTitle: 'Availability Settings',
    blockedDates: 'Blocked Dates',
    addBlockout: 'Add Blockout',
    from: 'From',
    until: 'Until',
    reason: 'Reason (Optional)',
    noBlockedDates: 'You have no blocked dates.',
    confirm: 'Confirm',
    decline: 'Decline',
    confirmed: 'Confirmed',
    declined: 'Declined',
    myTeam: 'MY TEAM',
    noOrder: 'No detailed order of service yet',
    members: 'members',
    description: 'Description',
    language: 'Language',
    chords: 'Chords',
    lyrics: 'Lyrics',
    audio: 'Audio',
    noLyrics: 'No lyrics available',
    services: 'Services',
    orderTab: 'Order',
    teamsTab: 'Teams',
    scheduleTab: 'Schedule',
    noTeamsAssigned: 'No teams assigned.',
    dateAndTime: 'Date and time',
    location: 'Location',
    dateTimeSeparator: 'at',
    acceptThanksTitle: 'Thank you!',
    acceptThanksBody: 'Thank you for accepting the request. Please remember to arrive 15 minutes before the service to prepare.',
    confirmAssignmentError: 'Could not confirm the assignment',
    declineAssignmentTitle: 'Decline assignment',
    declineAssignmentMessage: 'Please enter the rejection reason (required):',
    declineReasonPlaceholder: 'Write the reason here...',
    cancel: 'Cancel',
    submitDecline: 'Submit decline',
    declineAssignmentError: 'Could not decline the assignment',
    accountSection: 'Account',
    deleteAccount: 'Delete account',
    deleteAccountWarning: 'This action is permanent. Your profile will be removed and you will no longer be able to sign in with these credentials.',
    deleteAccountConfirmTitle: 'Delete account?',
    deleteAccountConfirmMessage: 'Are you sure you want to permanently delete your account? This cannot be undone.',
    deleteAccountPasswordTitle: 'Confirm your password',
    deleteAccountPasswordMessage: 'Enter your password to confirm account deletion.',
    deleteAccountPasswordPlaceholder: 'Password',
    deleteAccountConfirmButton: 'Delete permanently',
    deleteAccountSuccessTitle: 'Account deleted',
    deleteAccountSuccessBody: 'Your account has been deleted successfully.',
    deleteAccountWrongPassword: 'The password is incorrect.',
    deleteAccountPasswordRequired: 'Password is required.',
    deleteAccountRequiresRecentLogin: 'For security, sign in again and try once more.',
    deleteAccountError: 'Could not delete the account. Please try again.',
    deletingAccount: 'Deleting account...',
  }
};

const getDateLocale = (language) => {
  if (language === 'ro') return 'ro-RO';
  if (language === 'en') return 'en-US';
  return 'es-ES';
};

const isHttpUrl = (value) => {
  try {
    const parsedUrl = new URL(value);
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch {
    return false;
  }
};

const isYouTubeUrl = (value) => {
  if (!isHttpUrl(value)) return false;

  const allowedHosts = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'];
  const parsedUrl = new URL(value);
  return allowedHosts.includes(parsedUrl.hostname.toLowerCase());
};

const openExternalUrl = (url, options = {}) => {
  const isAllowed = options.youtubeOnly ? isYouTubeUrl(url) : isHttpUrl(url);
  if (!isAllowed) {
    console.warn('Blocked unsafe external URL');
    return;
  }

  Linking.openURL(url);
};


// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Helper function to register for push notifications
async function registerForPushNotificationsAsync() {
  let token;

  try {
    console.log('Starting push registration...');

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        return;
      }

      const EXPO_PROJECT_ID = Constants.expoConfig?.extra?.eas?.projectId || Constants.expoConfig?.extra?.eas?.projectId;

      const expoTokenResponse = await Notifications.getExpoPushTokenAsync({
        projectId: EXPO_PROJECT_ID,
      });

      token = expoTokenResponse.data;
      console.log('Token successfully generated');
    }
  } catch (error) {
    console.error('Push registration error:', error);
  }

  return token;
}

// Save push token to Firestore
async function savePushToken(userId, token, language) {
  try {
    await setDoc(doc(db, 'fcmTokens', userId), {
      userId: userId,
      token: token,
      platform: Platform.OS,
      language: language || 'es',
      updatedAt: new Date()
    });
    console.log('Token saved to Firestore with language:', language);
  } catch (error) {
    console.error('Firestore save error:', error);
  }
}

// --- Authentication Screen ---
const LoginScreen = ({ t }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const credentials = normalizeLoginCredentials(email, password);
    if (!credentials.email || !credentials.password) {
      return Alert.alert(t('loginErrorTitle'), t('fillAllFields'));
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, credentials.email, credentials.password);
    } catch (error) {
      console.error('Login error:', error?.code, error?.message);
      Alert.alert(t('loginErrorTitle'), getAuthErrorMessage(error, t));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const { email: normalizedEmail } = normalizeLoginCredentials(email, '');
    if (!normalizedEmail) {
      return Alert.alert(t('emailRequiredTitle'), t('emailRequiredBody'));
    }

    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
      Alert.alert(
        t('resetEmailSentTitle'),
        t('resetEmailSentBody').replace('{email}', normalizedEmail)
      );
    } catch (error) {
      console.error('Password reset error:', error?.code, error?.message);
      Alert.alert(t('loginErrorTitle'), getAuthErrorMessage(error, t) || t('resetEmailError'));
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.loginContainer}>
          <Calendar size={64} color="#1F6FB8" style={{ marginBottom: 20 }} />
          <View style={{ marginBottom: 20 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Band
              size={4}
              gap={8}
              items={[
                { motif: 'soare', color: PALETTE.red },
                { motif: 'rombo', color: PALETTE.blue },
                { motif: 'flor', color: PALETTE.ocre },
                { motif: 'brad', color: PALETTE.red },
                { motif: 'marco', color: PALETTE.blue },
              ]}
            />
          </View>
          <Text style={styles.loginTitle}>{t('loginTitle')}</Text>
          <Text style={styles.loginSubtitle}>{t('loginSubtitle')}</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('email')}</Text>
            <TextInput
              style={styles.input}
              placeholder="email@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="username"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>{t('password')}</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password"
              textContentType="password"
            />
          </View>

          <TouchableOpacity
            style={styles.forgotPasswordBtn}
            onPress={handleForgotPassword}
          >
            <Text style={styles.forgotPasswordText}>{t('forgotPassword')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.loginButtonText}>{t('enter')}</Text>}
          </TouchableOpacity>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

// --- Settings/Availability Screen ---
const SettingsModal = ({ visible, onClose, user, blockoutDates, onAddBlockout, onRemoveBlockout, language, setLanguage, t }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [pickerMode, setPickerMode] = useState(null); // 'start', 'end' or null
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  const handleAdd = () => {
    if (!startDate || !endDate) return Alert.alert("Error", "Fechas requeridas");
    onAddBlockout(startDate, endDate, reason);
    setStartDate('');
    setEndDate('');
    setReason('');
  };

  const onDateChange = (event, selectedDate) => {
    const currentMode = pickerMode;
    setPickerMode(null); // Close picker on selection (Android behavior mostly)

    if (event.type === 'dismissed') return;

    if (selectedDate) {
      const dateStr = selectedDate.toISOString().split('T')[0];
      if (currentMode === 'start') {
        setStartDate(dateStr);
        // Auto-set end date to start date if empty
        if (!endDate) setEndDate(dateStr);
      } else if (currentMode === 'end') {
        setEndDate(dateStr);
      }
    }
  };

  const resetDeleteFlow = () => {
    setShowDeletePassword(false);
    setDeletePassword('');
    setDeletingAccount(false);
  };

  const handleRequestDeleteAccount = () => {
    Alert.alert(
      t('deleteAccountConfirmTitle'),
      t('deleteAccountConfirmMessage'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('deleteAccount'),
          style: 'destructive',
          onPress: () => setShowDeletePassword(true),
        },
      ]
    );
  };

  const handleConfirmDeleteAccount = async () => {
    if (deletingAccount) return;

    setDeletingAccount(true);
    try {
      await deleteUserAccount({
        authUser: user,
        password: deletePassword,
        db,
        deleteDoc,
        doc,
        EmailAuthProvider,
        reauthenticateWithCredential,
        deleteUser,
        getDocs,
        collection,
        writeBatch,
        arrayRemove,
      });
      resetDeleteFlow();
      onClose();
      Alert.alert(t('deleteAccountSuccessTitle'), t('deleteAccountSuccessBody'));
    } catch (error) {
      console.error('Account deletion error:', error);
      Alert.alert(t('deleteAccountConfirmTitle'), t(getAccountDeletionErrorKey(error)));
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableWithoutFeedback onPress={onClose}><View style={{ flex: 1 }} /></TouchableWithoutFeedback>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('settingsTitle')}</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={24} color="#566075" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionHeader}>{t('language')}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24, marginTop: 12 }}>
              {['es', 'ro', 'en'].map((lang) => (
                <TouchableOpacity
                  key={lang}
                  onPress={() => setLanguage(lang)}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    borderRadius: 12,
                    alignItems: 'center',
                    backgroundColor: language === lang ? '#E3EEF9' : '#F7F9FC',
                    borderWidth: 1,
                    borderColor: language === lang ? '#1F6FB8' : '#DDE2EA'
                  }}
                >
                  <Text style={{
                    fontSize: 14,
                    fontWeight: '700',
                    color: language === lang ? '#1F6FB8' : '#566075',
                    textTransform: 'uppercase'
                  }}>
                    {lang}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionHeader}>{t('blockedDates')}</Text>
            <Text style={styles.sectionSub}>{t('noAssignments') === 'No tienes servicios asignados aún' ? 'Añade rangos de fechas donde NO estarás disponible para servir.' : t('settingsTitle')}</Text>

            <View style={styles.addBlockoutForm}>
              <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>

                {/* Start Date Picker */}
                <View style={{ flex: 1 }}>
                  <Text style={styles.labelSmall}>{t('from')}</Text>
                  <TouchableOpacity
                    style={styles.inputSmall}
                    onPress={() => setPickerMode('start')}
                  >
                    <Text style={{ color: startDate ? '#1D2230' : '#6B7588' }}>
                      {startDate || 'YYYY-MM-DD'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* End Date Picker */}
                <View style={{ flex: 1 }}>
                  <Text style={styles.labelSmall}>{t('until')}</Text>
                  <TouchableOpacity
                    style={styles.inputSmall}
                    onPress={() => setPickerMode('end')}
                  >
                    <Text style={{ color: endDate ? '#1D2230' : '#6B7588' }}>
                      {endDate || 'YYYY-MM-DD'}
                    </Text>
                  </TouchableOpacity>
                </View>

              </View>

              {/* The DateTimePicker Component */}
              {pickerMode && (
                <DateTimePicker
                  value={new Date()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onDateChange}
                  minimumDate={new Date()}
                />
              )}

              <Text style={styles.labelSmall}>{t('reason')}</Text>
              <TextInput
                style={styles.inputSmall}
                placeholder="..."
                value={reason}
                onChangeText={setReason}
              />
              <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
                <Text style={styles.addButtonText}>{t('addBlockout')}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.blockoutList}>
              {blockoutDates.map((block, index) => (
                <View key={index} style={styles.blockoutItem}>
                  <View>
                    <Text style={styles.blockoutDates}>{block.start} - {block.end}</Text>
                    {block.reason ? <Text style={styles.blockoutReason}>{block.reason}</Text> : null}
                  </View>
                  <TouchableOpacity onPress={() => onRemoveBlockout(block)}>
                    <MinusCircle size={20} color="#B3262E" />
                  </TouchableOpacity>
                </View>
              ))}
              {blockoutDates.length === 0 && (
                <Text style={styles.emptyText}>No tienes fechas bloqueadas.</Text>
              )}
            </View>

            <Text style={[styles.sectionHeader, { marginTop: 28 }]}>{t('accountSection')}</Text>
            <Text style={styles.sectionSub}>{t('deleteAccountWarning')}</Text>
            <TouchableOpacity
              style={styles.deleteAccountButton}
              onPress={handleRequestDeleteAccount}
              disabled={deletingAccount}
            >
              <Text style={styles.deleteAccountButtonText}>{t('deleteAccount')}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>

      <Modal
        transparent
        visible={showDeletePassword}
        animationType="fade"
        onRequestClose={() => !deletingAccount && resetDeleteFlow()}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { height: 'auto', maxHeight: '70%', justifyContent: 'flex-start' }]}>
            <Text style={styles.modalTitle}>{t('deleteAccountPasswordTitle')}</Text>
            <Text style={{ fontSize: 14, color: '#566075', marginBottom: 16 }}>
              {t('deleteAccountPasswordMessage')}
            </Text>
            <TextInput
              style={styles.inputSmall}
              placeholder={t('deleteAccountPasswordPlaceholder')}
              secureTextEntry
              value={deletePassword}
              onChangeText={setDeletePassword}
              editable={!deletingAccount}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
              <TouchableOpacity
                style={[styles.addButton, { flex: 1, backgroundColor: '#DDE2EA' }]}
                onPress={resetDeleteFlow}
                disabled={deletingAccount}
              >
                <Text style={[styles.addButtonText, { color: '#3E4960' }]}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deleteAccountButton, { flex: 1, marginBottom: 0 }]}
                onPress={handleConfirmDeleteAccount}
                disabled={deletingAccount}
              >
                {deletingAccount ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.deleteAccountButtonText}>{t('deleteAccountConfirmButton')}</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Modal>
  );
};

const TeamCard = ({ team, usersMap, t }) => {
  const memberIds = getVisibleMemberIds(team.members, usersMap);
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardMain}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TeamTile team={team} size={44} radius={11} />
          <View>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#1D2230' }}>{team.name}</Text>
            <Text style={{ fontSize: 13, color: '#566075' }}>{memberIds.length} {t('members')}</Text>
          </View>
        </View>
        <View>
          {expanded ? <ChevronUp size={20} color="#C5CCD8" /> : <ChevronDown size={20} color="#C5CCD8" />}
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.oosSection}>
          <Text style={{ fontSize: 14, color: '#3E4960', fontStyle: 'italic', marginBottom: 12 }}>
            {team.description || (t('description') === 'Descripción' ? 'Sin descripción' : (t('description') === 'Descriere' ? 'Fără descriere' : 'No description'))}
          </Text>
          <Text style={styles.oosHeader}>{t('myTeam')}</Text>
          {memberIds.length > 0 ? (
            memberIds.map((memberId, idx) => {
              const userProfile = usersMap[memberId];
              const userName = userProfile?.name || '';
              const userRole = userProfile?.role === 'leader' ? 'Líder' : 'Miembro';

              return (
                <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: idx === memberIds.length - 1 ? 0 : 1, borderBottomColor: '#EEF1F6' }}>
                  <Text style={{ fontSize: 14, color: '#1D2230', fontWeight: '500' }}>
                    {userName}
                  </Text>
                  <Text style={{ fontSize: 12, color: '#566075', backgroundColor: '#EEF1F6', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, overflow: 'hidden' }}>
                    {userRole}
                  </Text>
                </View>
              );
            })
          ) : (
            <Text style={{ fontSize: 13, color: '#6B7588', fontStyle: 'italic' }}>No hay integrantes asignados.</Text>
          )}
        </View>
      )}
    </View>
  );
};
// --- Lyrics Modal ---
const LyricsModal = ({ visible, onClose, song, t }) => {
  if (!song) return null;
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <TouchableWithoutFeedback onPress={onClose}><View style={{ flex: 1, width: '100%' }} /></TouchableWithoutFeedback>
        <View style={[styles.modalContent, { maxHeight: '80%', paddingBottom: 32 }]}>
          <View style={styles.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.modalTitle}>{song.title}</Text>
              <Text style={{ fontSize: 14, color: '#566075' }}>{song.artist}</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <X size={24} color="#566075" />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={true}>
            <Text style={{ fontSize: 16, lineHeight: 24, color: '#1D2230', paddingVertical: 10 }}>
              {song.lyrics || t('noLyrics')}
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const OrderOfServiceList = ({ event, globalSongsMap, teammates, user, t, expandedItemIndex, onToggleItem, onSelectLyrics }) => {
  if (!event?.orderOfService || event.orderOfService.length === 0) {
    return <Text style={styles.oosEmpty}>{t('noOrder')}</Text>;
  }

  const userTeamIds = teammates ? teammates.filter(teammate => teammate.userId === user?.uid).map(teammate => teammate.teamId) : [];

  return event.orderOfService.map((item, index) => {
    const sid = item.songId || item.song;
    const baseSong = (sid && globalSongsMap) ? (globalSongsMap[sid] || Object.values(globalSongsMap).find(songItem => songItem.id === sid)) : null;
    const song = baseSong ? resolveSongWithArrangement(baseSong, item.arrangementId) : null;
    const isItemExpanded = expandedItemIndex === index;
    const showNote = item.details && (!item.targetTeams || item.targetTeams.includes('all') || item.targetTeams.some(tid => userTeamIds.includes(tid)));

    return (
      <View key={item.id || index} style={styles.oosItemContainer}>
        <TouchableOpacity onPress={() => onToggleItem(isItemExpanded ? null : index)} style={styles.oosItem}>
          <View style={styles.oosDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.oosTitle}>{item.title}</Text>
            {song && (
              <Text style={styles.oosSongTitle}>
                {song.title}
                {song.key ? ` • ${song.key}` : ''}
                {song.arrangement?.name && song.arrangements?.length > 1 ? ` • ${song.arrangement.name}` : ''}
              </Text>
            )}
          </View>
          {showNote && (
            <View style={{ marginRight: 8, backgroundColor: '#F6DDDF', padding: 4, borderRadius: 12 }}>
              <MessageCircle size={14} color="#B3262E" />
            </View>
          )}
          {item.duration ? <Text style={styles.oosDuration}>{item.duration}m</Text> : null}
        </TouchableOpacity>

        {isItemExpanded && (
          <View style={{ marginLeft: 20, marginTop: 4 }}>
            {showNote && (
              <View style={{ padding: 8, backgroundColor: '#EEF1F6', borderRadius: 4, marginBottom: 8 }}>
                <Text style={{ fontSize: 13, color: '#3E4960', fontStyle: 'italic' }}>
                  {item.details}
                </Text>
              </View>
            )}
            {song && (
              <View style={[styles.songAttachments, { marginLeft: 0 }]}>
                {song.pdfUrl && (
                  <TouchableOpacity style={styles.attachmentBtn} onPress={() => openExternalUrl(song.pdfUrl)}>
                    <FileText size={14} color="#1F6FB8" />
                    <Text style={styles.attachmentText}>{t('chords')}</Text>
                  </TouchableOpacity>
                )}
                {song.lyrics && (
                  <TouchableOpacity style={styles.attachmentBtn} onPress={() => onSelectLyrics(song)}>
                    <Music size={14} color="#1F6FB8" />
                    <Text style={styles.attachmentText}>{t('lyrics')}</Text>
                  </TouchableOpacity>
                )}
                {song.mp3Url && (
                  <TouchableOpacity style={styles.attachmentBtn} onPress={() => openExternalUrl(song.mp3Url)}>
                    <Play size={14} color="#1F6FB8" />
                    <Text style={styles.attachmentText}>{t('audio')}</Text>
                  </TouchableOpacity>
                )}
                {song.youtubeUrl && (
                  <TouchableOpacity style={styles.attachmentBtn} onPress={() => openExternalUrl(song.youtubeUrl, { youtubeOnly: true })}>
                    <ExternalLink size={14} color="#1F6FB8" />
                    <Text style={styles.attachmentText}>YouTube</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        )}
      </View>
    );
  });
};

// --- Assignment Card (Agenda) ---
const AssignmentCard = ({ assignment, event, onAccept, onDecline, t, language, onPress }) => {
  if (!event) return null;

  const interaction = resolveAgendaItemInteraction(assignment);
  const locale = getDateLocale(language);
  const formattedDate = event.date ? event.date.toDate().toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }) : '';
  const formattedTime = event.date ? event.date.toDate().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardMain}
        onPress={interaction.opensDetailOnPress ? onPress : undefined}
        activeOpacity={0.7}
      >
        <View style={styles.cardInfo}>
          {assignment && assignment.position ? (
            <View style={styles.tagContainer}>
              <Text style={styles.positionTag}>{assignment.position}</Text>
            </View>
          ) : null}
          <Text style={styles.cardTitle}>{event.title}</Text>
          <View style={styles.metaRow}>
            <Clock size={12} color="#566075" />
            <Text style={styles.cardTime}>{formattedDate} • {formattedTime}</Text>
          </View>
          {event.location ? (
            <View style={styles.metaRow}>
              <MapPin size={12} color="#566075" />
              <Text style={styles.cardLocation}>{event.location}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.cardActions}>
          {interaction.showStatusBadgeOnList ? (
            <StatusChip
              status={assignment.status}
              label={assignment.status === 'confirmed' ? t('confirmed') : t('declined')}
            />
          ) : null}
          <ChevronRight size={20} color="#C5CCD8" />
        </View>
      </TouchableOpacity>

      {interaction.showConfirmDeclineOnList ? (
        <View style={styles.agendaActionsRow}>
          <TouchableOpacity style={[styles.acceptButton, styles.agendaActionButton]} onPress={() => onAccept(assignment.id)}>
            <Text style={styles.acceptButtonText}>{t('confirm')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.acceptButton, styles.agendaActionButton, styles.agendaDeclineButton]}
            onPress={() => onDecline(assignment.id, event.title)}
          >
            <Text style={{ ...styles.acceptButtonText, color: '#8F1D24' }}>{t('decline')}</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
};

// --- Service Card (For Services Tab) ---
const ServiceCard = ({ event, t, language, onPress }) => {
  if (!event) return null;

  const locale = getDateLocale(language);
  const formattedDate = event.date ? event.date.toDate().toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }) : '';
  const formattedTime = event.date ? event.date.toDate().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardMain}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>{event.title}</Text>
          <View style={styles.metaRow}>
            <Clock size={12} color="#566075" />
            <Text style={styles.cardTime}>{formattedDate} • {formattedTime}</Text>
          </View>
          {event.location ? (
            <View style={styles.metaRow}>
              <MapPin size={12} color="#566075" />
              <Text style={styles.cardLocation}>{event.location}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.cardActions}>
          <ChevronRight size={20} color="#C5CCD8" />
        </View>
      </TouchableOpacity>
    </View>
  );
};

// --- Service Detail Modal ---
const ServiceDetailModal = ({ visible, onClose, event, globalSongsMap, teammates, teams, t, user, language }) => {
  const [activeSubTab, setActiveSubTab] = useState('orden'); // 'orden', 'equipos', 'horario'
  const [expandedItemIndex, setExpandedItemIndex] = useState(null);
  const [showLyrics, setShowLyrics] = useState(false);
  const [selectedSongForLyrics, setSelectedSongForLyrics] = useState(null);

  useEffect(() => {
    if (visible) {
      setActiveSubTab('orden');
      setExpandedItemIndex(null);
      setShowLyrics(false);
      setSelectedSongForLyrics(null);
    }
  }, [visible]);

  if (!event) return null;

  const locale = getDateLocale(language);
  const formattedDate = event.date ? event.date.toDate().toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }) : '';
  const formattedTime = event.date ? event.date.toDate().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F7F9FC' }}>
        {/* Detail Header */}
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 16,
          backgroundColor: 'white',
          borderBottomWidth: 1,
          borderBottomColor: '#EEF1F6'
        }}>
          <TouchableOpacity onPress={onClose} style={{ padding: 4, marginRight: 12 }}>
            <ChevronLeft size={28} color="#1F6FB8" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: '#1D2230' }} numberOfLines={1}>
              {event.title}
            </Text>
            <Text style={{ fontSize: 13, color: '#566075', marginTop: 2 }}>
              {formattedDate} • {formattedTime}
            </Text>
          </View>
        </View>

        <ScrollView style={{ flex: 1, padding: 16 }}>
          {/* Service Info Location */}
          {event.location ? (
            <View style={{
              backgroundColor: 'white',
              borderRadius: 12,
              padding: 16,
              marginBottom: 16,
              borderWidth: 1,
              borderColor: '#DDE2EA',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8
            }}>
              <MapPin size={16} color="#566075" />
              <Text style={{ fontSize: 14, color: '#3E4960', fontWeight: '500' }}>
                {event.location}
              </Text>
            </View>
          ) : null}

          {/* Sub-tabs header */}
          <View style={{ flexDirection: 'row', marginBottom: 16, backgroundColor: '#EEF1F6', borderRadius: 8, padding: 4 }}>
            <TouchableOpacity style={[styles.subTabBtn, activeSubTab === 'orden' && styles.subTabBtnActive]} onPress={() => setActiveSubTab('orden')}>
              <Text style={[styles.subTabTxt, activeSubTab === 'orden' && styles.subTabTxtActive]}>{t('orderTab')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.subTabBtn, activeSubTab === 'equipos' && styles.subTabBtnActive]} onPress={() => setActiveSubTab('equipos')}>
              <Text style={[styles.subTabTxt, activeSubTab === 'equipos' && styles.subTabTxtActive]}>{t('teamsTab')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.subTabBtn, activeSubTab === 'horario' && styles.subTabBtnActive]} onPress={() => setActiveSubTab('horario')}>
              <Text style={[styles.subTabTxt, activeSubTab === 'horario' && styles.subTabTxtActive]}>{t('scheduleTab')}</Text>
            </TouchableOpacity>
          </View>

          {/* Tab content */}
          {activeSubTab === 'orden' && (
            <View style={{ backgroundColor: 'white', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#DDE2EA', marginBottom: 20 }}>
              <OrderOfServiceList
                event={event}
                globalSongsMap={globalSongsMap}
                teammates={teammates}
                user={user}
                t={t}
                expandedItemIndex={expandedItemIndex}
                onToggleItem={setExpandedItemIndex}
                onSelectLyrics={(song) => {
                  setSelectedSongForLyrics(song);
                  setShowLyrics(true);
                }}
              />
            </View>
          )}

          {activeSubTab === 'equipos' && (
            <View style={{ backgroundColor: 'white', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#DDE2EA', marginBottom: 20 }}>
              {teammates && teammates.length > 0 ? (
                (() => {
                  const grouped = {};
                  teammates.forEach(tm => {
                    const pos = tm.position || 'General';
                    if (!grouped[pos]) grouped[pos] = [];
                    grouped[pos].push(tm);
                  });
                  return Object.keys(grouped).map(pos => (
                    <View key={pos} style={{ marginBottom: 12 }}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#566075', textTransform: 'uppercase', marginBottom: 6 }}>{pos}</Text>
                      {grouped[pos].map(tm => (
                        <View key={tm.id} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4, paddingLeft: 8 }}>
                          <View style={{ marginRight: 8 }}><Stitch kind={stitchKind(tm.status)} size={12} /></View>
                          <Text style={{ fontSize: 14, color: '#1D2230' }}>{tm.userName || tm.userEmail?.split('@')[0]}</Text>
                        </View>
                      ))}
                    </View>
                  ));
                })()
              ) : (
                <Text style={styles.oosEmpty}>{t('noTeamsAssigned')}</Text>
              )}
            </View>
          )}

          {activeSubTab === 'horario' && (
            <View style={{ backgroundColor: 'white', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#DDE2EA', marginBottom: 20 }}>
              <View style={{ marginBottom: 12 }}>
                <Text style={{ fontSize: 12, color: '#566075', fontWeight: '600', marginBottom: 2 }}>{t('dateAndTime')}</Text>
                <Text style={{ fontSize: 15, color: '#1D2230', fontWeight: '500' }}>{formattedDate} {t('dateTimeSeparator')} {formattedTime}</Text>
              </View>
              {event.location && (
                <View>
                  <Text style={{ fontSize: 12, color: '#566075', fontWeight: '600', marginBottom: 2 }}>{t('location')}</Text>
                  <Text style={{ fontSize: 15, color: '#1D2230', fontWeight: '500' }}>{event.location}</Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        <LyricsModal
          visible={showLyrics}
          onClose={() => setShowLyrics(false)}
          song={selectedSongForLyrics}
          t={t}
        />
      </SafeAreaView>
    </Modal>
  );
};

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    ZillaSlab_600SemiBold: require('./assets/fonts/ZillaSlab_600SemiBold.ttf'),
    ZillaSlab_700Bold: require('./assets/fonts/ZillaSlab_700Bold.ttf'),
    AlbertSans_400Regular: require('./assets/fonts/AlbertSans_400Regular.ttf'),
    AlbertSans_500Medium: require('./assets/fonts/AlbertSans_500Medium.ttf'),
    AlbertSans_600SemiBold: require('./assets/fonts/AlbertSans_600SemiBold.ttf'),
    AlbertSans_700Bold: require('./assets/fonts/AlbertSans_700Bold.ttf'),
  });
  const [user, setUser] = useState(null);
  const [userName, setUserName] = useState('');
  const [initializing, setInitializing] = useState(true);
  const [assignments, setAssignments] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [eventsMap, setEventsMap] = useState({});
  const [songsMap, setSongsMap] = useState({});
  const [announcements, setAnnouncements] = useState([]);
  const [usersMap, setUsersMap] = useState({}); // Map of userId -> userData
  const [allSchedules, setAllSchedules] = useState([]); // All schedules for relevant events
  const [teams, setTeams] = useState([]);
  const [activeTab, setActiveTab] = useState('turns'); // 'turns', 'wall', or 'teams'
  const [loading, setLoading] = useState(false);
  const [expoPushToken, setExpoPushToken] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [blockoutDates, setBlockoutDates] = useState([]);
  const [isAvailableToday, setIsAvailableToday] = useState(true);
  const [language, setLanguage] = useState(() =>
    resolveStartupLanguage({ deviceLocaleTag: readDeviceLocaleTag() })
  );
  const [languageHydrated, setLanguageHydrated] = useState(false);
  const languageChosenByUserRef = useRef(false);
  const [selectedServiceEvent, setSelectedServiceEvent] = useState(null);

  // Rejection modal state
  const [decliningAssignmentId, setDecliningAssignmentId] = useState(null);
  const [decliningEventTitle, setDecliningEventTitle] = useState('');
  const [declineReason, setDeclineReason] = useState('');
  const [declineSubmitting, setDeclineSubmitting] = useState(false);

  // i18n helper
  const t = (key) => {
    return translations[language][key] || key;
  };
  const tRef = useRef(t);
  tRef.current = t;

  const selectLanguage = (next) => {
    languageChosenByUserRef.current = true;
    setLanguage(next);
    // setLanguage is a no-op when next is already active, so persist here too.
    AsyncStorage.setItem('appLanguage', next);
    AsyncStorage.setItem('appLanguageSource', 'user');
  };

  // Load a saved choice. Ignore Spanish written automatically on first launch.
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      AsyncStorage.getItem('appLanguage'),
      AsyncStorage.getItem('appLanguageSource'),
    ])
      .then(([storedLanguage, languageSource]) => {
        if (cancelled) return;
        const nextLanguage = resolveStartupLanguage({
          storedLanguage,
          languageSource,
          deviceLocaleTag: readDeviceLocaleTag(),
        });
        if (!languageChosenByUserRef.current) {
          if (
            nextLanguage === storedLanguage &&
            (languageSource === 'user' || isStoredUserChoice(storedLanguage, languageSource))
          ) {
            languageChosenByUserRef.current = true;
          }
          setLanguage(nextLanguage);
        }
        setLanguageHydrated(true);
      })
      .catch((error) => {
        console.error('Language preference read failed:', error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save language preference only after storage has been read
  useEffect(() => {
    if (!languageHydrated) return;
    const source = languageChosenByUserRef.current ? 'user' : 'device';
    AsyncStorage.setItem('appLanguage', language);
    AsyncStorage.setItem('appLanguageSource', source);
    if (user && expoPushToken) {
      savePushToken(user.uid, expoPushToken, language);
    }
  }, [language, languageHydrated, user, expoPushToken]);

  // Keep track of event listeners to clean them up
  const eventListeners = useRef({});
  const userProfileUnsubRef = useRef(null);
  const notificationListener = useRef();
  const responseListener = useRef();

  // Check availability when blockout dates change
  useEffect(() => {
    checkAvailability(blockoutDates);
  }, [blockoutDates]);

  useEffect(() => {
    const clearUserProfileListener = () => {
      if (userProfileUnsubRef.current) {
        userProfileUnsubRef.current();
        userProfileUnsubRef.current = null;
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      clearUserProfileListener();
      if (!user) {
        // Clear all data on logout
        setAssignments([]);
        setUpcomingEvents([]);
        setEventsMap({});
        setAllSchedules([]);
        setBlockoutDates([]);
        // Unsubscribe from all event listeners
        if (eventListeners.current) {
          Object.values(eventListeners.current).forEach(unsub => unsub());
          eventListeners.current = {};
        }
      } else {
        const signOutSafely = () => {
          signOut(auth).catch((signOutError) => {
            console.error('Sign out error:', signOutError);
          });
        };

        // Fetch user data including blockout dates
        userProfileUnsubRef.current = onSnapshot(
          doc(db, 'users', user.uid),
          (docSnap) => {
            if (docSnap.exists()) {
              const userData = docSnap.data();
              setBlockoutDates(userData.blockoutDates || []);
              setUserName(userData.name || '');
            } else {
              console.warn('User profile not found. Logging out...');
              Alert.alert(tRef.current('profileMissingTitle'), tRef.current('profileMissingBody'));
              signOutSafely();
            }
          },
          (profileError) => {
            console.error('User profile listener error:', profileError);
            Alert.alert(tRef.current('profileLoadErrorTitle'), tRef.current('profileLoadErrorBody'));
            signOutSafely();
          }
        );
      }
      if (initializing) setInitializing(false);
    });
    return () => {
      unsubscribe();
      clearUserProfileListener();
    };
  }, []);

  // Register for push notifications
  useEffect(() => {
    if (!user) return;

    registerForPushNotificationsAsync().then(token => {
      if (token) {
        setExpoPushToken(token);
        // Save token to Firestore
        savePushToken(user.uid, token, language);
      }
    });

    // Listener for notifications received while app is foregrounded
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
    });

    // Listener for when user taps on notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;

      // Navigate based on notification type
      if (data.type === 'assignment') {
        setActiveTab('turns');
      } else if (data.type === 'announcement') {
        setActiveTab('wall');
      }
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;

    // Fetch all songs
    const unsubSongs = onSnapshot(collection(db, 'songs'), (snapshot) => {
      const songsData = {};
      snapshot.forEach(doc => {
        songsData[doc.id] = { id: doc.id, ...doc.data() };
      });
      setSongsMap(songsData);
    });

    return unsubSongs;
  }, [user]);

  useEffect(() => {
    if (!user) return;

    // Fetch announcements
    const qAnnouncements = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'));
    const unsubAnnouncements = onSnapshot(qAnnouncements, (snapshot) => {
      setAnnouncements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return unsubAnnouncements;
  }, [user]);

  useEffect(() => {
    if (!user) return;
    // Fetch all users for name resolution
    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const uMap = {};
      snapshot.forEach(doc => {
        uMap[doc.id] = doc.data();
      });
      setUsersMap(uMap);
    });
    return unsubUsers;
  }, [user]);

  useEffect(() => {
    if (!user) return;

    // Fetch all teams
    const unsubTeams = onSnapshot(collection(db, 'teams'), (snapshot) => {
      setTeams(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return unsubTeams;
  }, [user]);

  useEffect(() => {
    if (!user) return;

    setLoading(true);

    // 1. Fetch upcoming events
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const rangeEnd = new Date(today);
    rangeEnd.setDate(today.getDate() + 90);
    rangeEnd.setHours(23, 59, 59, 999);

    const qEvents = query(
      collection(db, 'events'),
      where('date', '>=', Timestamp.fromDate(today)),
      where('date', '<=', Timestamp.fromDate(rangeEnd)),
      orderBy('date', 'asc')
    );

    const unsubEvents = onSnapshot(qEvents, (snapshot) => {
      const eventsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const activeEventIds = new Set(eventsData.map(event => event.id));
      setUpcomingEvents(eventsData);

      // Populate eventsMap explicitly for these upcoming events
      setEventsMap(prev => {
        const newEventsMap = { ...prev };
        eventsData.forEach(e => { newEventsMap[e.id] = e; });
        return newEventsMap;
      });

      const scheduleEventIds = eventsData.map(event => event.id);
      const scheduleBatches = [];
      for (let index = 0; index < scheduleEventIds.length; index += 10) {
        scheduleBatches.push(scheduleEventIds.slice(index, index + 10));
      }
      const activeScheduleListenerKeys = new Set(
        scheduleBatches.map(batchIds => `schedules_${batchIds.join('|')}`)
      );

      Object.entries(eventListeners.current).forEach(([listenerKey, unsubscribe]) => {
        if (!listenerKey.startsWith('schedules_')) return;
        if (activeScheduleListenerKeys.has(listenerKey)) return;

        unsubscribe();
        delete eventListeners.current[listenerKey];
      });

      setAllSchedules(prev => prev.filter(schedule => activeEventIds.has(schedule.eventId)));

      // Listen to teammates/schedules for upcoming events in Firestore "in" batches.
      scheduleBatches.forEach(batchIds => {
        const listenerKey = `schedules_${batchIds.join('|')}`;
        if (eventListeners.current[listenerKey]) return;

        const qTeammates = query(collection(db, 'schedules'), where('eventId', 'in', batchIds));
        const unsubTeammates = onSnapshot(qTeammates, (snap) => {
          const teammates = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          setAllSchedules(prev => {
            const batchIdSet = new Set(batchIds);
            const filtered = prev.filter(schedule => !batchIdSet.has(schedule.eventId));
            return [...filtered, ...teammates];
          });
        });
        eventListeners.current[listenerKey] = unsubTeammates;
      });

      setLoading(false);
    }, (error) => {
      console.warn("Events listener error:", error.message);
      setLoading(false);
    });

    // 2. Fetch user's assignments
    const qAssignments = query(
      collection(db, 'schedules'),
      where('userId', '==', user.uid)
    );

    const unsubAssignments = onSnapshot(qAssignments, (snapshot) => {
      const assignmentsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAssignments(assignmentsData);
    }, (error) => {
      console.warn("Assignments listener error:", error.message);
    });

    return () => {
      unsubEvents();
      unsubAssignments();
      Object.values(eventListeners.current).forEach(unsub => unsub());
      eventListeners.current = {};
    };
  }, [user]);

  const checkAvailability = (dates) => {
    const today = new Date().toISOString().split('T')[0];
    const isBlocked = dates.some(d => today >= d.start && today <= d.end);
    setIsAvailableToday(!isBlocked);
  };

  const createNotification = async (type, data) => {
    try {
      await addDoc(collection(db, 'notifications'), {
        type,
        ...data,
        read: false,
        createdAt: new Date()
      });
    } catch (e) {
      console.error("Error creating notification:", e);
    }
  };

  const handleAddBlockout = async (start, end, reason) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        blockoutDates: arrayUnion({ start, end, reason })
      });
      // Notify admin
      await createNotification('blockout_created', {
        userId: user.uid,
        userName: userName || user.email,
        dates: `${start} al ${end}`,
        reason
      });

      Alert.alert('Éxito', 'Fecha bloqueada añadida');
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'No se pudo guardar');
    }
  };

  const handleRemoveBlockout = async (block) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        blockoutDates: arrayRemove(block)
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAccept = async (assignmentId) => {
    try {
      const assignmentRef = doc(db, 'schedules', assignmentId);
      await updateDoc(assignmentRef, {
        status: 'confirmed',
        respondedAt: new Date()
      });
      Alert.alert(
        t('acceptThanksTitle'),
        t('acceptThanksBody')
      );
    } catch (error) {
      console.error("Error accepting assignment:", error);
      Alert.alert("Error", t('confirmAssignmentError'));
    }
  };

  const handleDecline = (assignmentId, eventTitle) => {
    setDecliningAssignmentId(assignmentId);
    setDecliningEventTitle(eventTitle);
    setDeclineReason('');
    setDeclineSubmitting(false);
  };

  const submitDecline = async () => {
    if (!declineReason.trim() || !decliningAssignmentId || declineSubmitting) return;
    setDeclineSubmitting(true);
    try {
      const assignmentRef = doc(db, 'schedules', decliningAssignmentId);
      await updateDoc(assignmentRef, {
        status: 'declined',
        respondedAt: new Date(),
        declineReason: declineReason.trim()
      });

      // Notify admin (local notification collection)
      await createNotification('assignment_declined', {
        userId: user.uid,
        userName: userName || user.email,
        assignmentId: decliningAssignmentId,
        eventTitle: decliningEventTitle,
        reason: declineReason.trim()
      });

      setDecliningAssignmentId(null);
      setDeclineReason('');
      setDecliningEventTitle('');
    } catch (error) {
      console.error("Error declining assignment:", error);
      Alert.alert("Error", t('declineAssignmentError'));
    } finally {
      setDeclineSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (user) {
        // Remove token from Firestore to stop receiving notifications
        await deleteDoc(doc(db, 'fcmTokens', user.uid));
      }
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (initializing || !(fontsLoaded || fontError)) {
    return (
      <View style={styles.loadingCenter}>
        <ActivityIndicator size="large" color="#1F6FB8" />
      </View>
    );
  }

  if (!user) {
    return <LoginScreen t={t} />;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setShowSettings(true)} style={styles.settingsBtn}>
            <Settings size={24} color="#566075" />
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={styles.headerTitle}>{userName || user.email.split('@')[0]}</Text>
            {isAvailableToday ? (
              <View style={styles.statusBadgeAvailable}>
                <CheckCircle size={14} color="#14497F" />
                <Text style={styles.statusTextAvailable}></Text>
              </View>
            ) : (
              <View style={styles.statusBadgeUnavailable}>
                <MinusCircle size={14} color="#8F1D24" />
                <Text style={styles.statusTextUnavailable}></Text>
              </View>
            )}
          </View>

          <TouchableOpacity onPress={handleLogout}>
            <LogOut size={24} color="#566075" />
          </TouchableOpacity>
        </View>

        <SettingsModal
          visible={showSettings}
          onClose={() => setShowSettings(false)}
          user={user}
          blockoutDates={blockoutDates}
          onAddBlockout={handleAddBlockout}
          onRemoveBlockout={handleRemoveBlockout}
          language={language}
          setLanguage={selectLanguage}
          t={t}
        />

        {/* Decline Reason Modal */}
        <Modal transparent visible={!!decliningAssignmentId} animationType="fade" onRequestClose={() => !declineSubmitting && setDecliningAssignmentId(null)}>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { maxWidth: 400 }]}>
              <Text style={styles.modalTitle}>{t('declineAssignmentTitle')}</Text>
              <Text style={{ fontSize: 14, color: '#566075', marginBottom: 16 }}>
                {t('declineAssignmentMessage')}
              </Text>
              <TextInput
                style={{ borderWidth: 1, borderColor: '#DDE2EA', borderRadius: 8, padding: 12, minHeight: 80, textAlignVertical: 'top', marginBottom: 16, fontSize: 14 }}
                placeholder={t('declineReasonPlaceholder')}
                multiline
                value={declineReason}
                onChangeText={setDeclineReason}
                editable={!declineSubmitting}
              />
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>
                <TouchableOpacity disabled={declineSubmitting} onPress={() => setDecliningAssignmentId(null)} style={{ padding: 12 }}>
                  <Text style={{ color: '#566075', fontWeight: '600' }}>{t('cancel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={submitDecline} 
                  disabled={declineReason.trim().length === 0 || declineSubmitting}
                  style={{ backgroundColor: declineReason.trim().length === 0 || declineSubmitting ? '#C5CCD8' : '#B3262E', padding: 12, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text style={{ color: 'white', fontWeight: '600' }}>{declineSubmitting ? t('loading') : t('submitDecline')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <ServiceDetailModal
          visible={!!selectedServiceEvent}
          onClose={() => setSelectedServiceEvent(null)}
          event={selectedServiceEvent}
          globalSongsMap={songsMap}
          teammates={allSchedules.filter(s => s.eventId === selectedServiceEvent?.id)}
          teams={teams}
          t={t}
          user={user}
          language={language}
        />

        <ScrollView style={styles.content}>
          {activeTab === 'turns' ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text style={styles.sectionTitle}>{t('agenda')}</Text>
                {(() => {
                  // Only count pending assignments for UPCOMING events
                  const upcomingEventIds = new Set(upcomingEvents.map(e => e.id));
                  const pendingCount = assignments.filter(
                    a => a.status === 'pending' && upcomingEventIds.has(a.eventId)
                  ).length;
                  if (pendingCount === 0) return null;
                  return (
                    <View style={{ backgroundColor: '#B3262E', borderRadius: 12, minWidth: 24, height: 24, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, marginRight: 4 }}>
                      <Text style={{ color: 'white', fontSize: 13, fontWeight: '700' }}>{pendingCount}</Text>
                    </View>
                  );
                })()}
              </View>
              {loading && <ActivityIndicator color="#1F6FB8" style={{ marginVertical: 20 }} />}
              {(() => {
                const myEvents = upcomingEvents
                  .filter(event => assignments.some(a => a.eventId === event.id))
                  .sort((a, b) => {
                    const dateA = a.date?.toDate ? a.date.toDate() : new Date(a.date);
                    const dateB = b.date?.toDate ? b.date.toDate() : new Date(b.date);
                    return dateA - dateB;
                  });
                if (myEvents.length === 0 && !loading) {
                  return (
                    <View style={styles.emptyState}>
                      <Calendar size={48} color="#6B7588" />
                      <Text style={styles.emptyStateText}>{t('noAssignments')}</Text>
                    </View>
                  );
                }
                return myEvents.map(event => {
                  const assignment = assignments.find(a => a.eventId === event.id);
                  return (
                    <AssignmentCard
                      key={event.id}
                      assignment={assignment || null}
                      event={event}
                      onAccept={handleAccept}
                      onDecline={handleDecline}
                      t={t}
                      language={language}
                      onPress={() => setSelectedServiceEvent(event)}
                    />
                  );
                });
              })()}
            </>
          ) : activeTab === 'services' ? (
            <>
              <Text style={styles.sectionTitle}>{t('services')}</Text>
              {loading && <ActivityIndicator color="#1F6FB8" style={{ marginVertical: 20 }} />}
              {upcomingEvents.length === 0 && !loading ? (
                <View style={styles.emptyState}>
                  <ClipboardList size={48} color="#6B7588" />
                  <Text style={styles.emptyStateText}>{t('noAssignments')}</Text>
                </View>
              ) : (
                upcomingEvents.map(event => (
                  <ServiceCard
                    key={event.id}
                    event={event}
                    t={t}
                    language={language}
                    onPress={() => setSelectedServiceEvent(event)}
                  />
                ))
              )}
            </>
          ) : activeTab === 'wall' ? (
            <>
              <Text style={styles.sectionTitle}>{t('wall')}</Text>
              {announcements.length === 0 ? (
                <View style={styles.emptyState}>
                  <Megaphone size={48} color="#6B7588" />
                  <Text style={styles.emptyStateText}>{t('noAnnouncements')}</Text>
                </View>
              ) : (
                announcements
                  .filter(post => {
                    // Filter: Show if 'all' OR if user is a member of the target team
                    if (!post.targetTeamId || post.targetTeamId === 'all') return true;
                    // Find the team
                    const targetTeam = teams.find(t => t.id === post.targetTeamId);
                    return targetTeam?.members?.includes(user?.uid);
                  })
                  .map(post => {
                    // Resolve Team Name
                    let teamName = null;
                    if (post.targetTeamId && post.targetTeamId !== 'all') {
                      const targetTeam = teams.find(t => t.id === post.targetTeamId);
                      if (targetTeam) teamName = targetTeam.name;
                    }

                    return (
                      <View key={post.id} style={styles.postCard}>
                        <View style={styles.postHeader}>
                          <View style={[styles.typeIcon, { backgroundColor: post.type === 'alert' ? '#FBEFF0' : post.type === 'important' ? '#fffbeb' : '#f0f9ff' }]}>
                            {post.type === 'alert' ? <AlertTriangle size={18} color="#B3262E" /> :
                              post.type === 'important' ? <Bell size={18} color="#B7791F" /> :
                                <Info size={18} color="#1F6FB8" />}
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.postTitle}>{post.title}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                              {teamName && (
                                <View style={{ backgroundColor: '#E3EEF9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                                  <Text style={{ fontSize: 10, color: '#1F6FB8', fontWeight: '700', textTransform: 'uppercase' }}>{teamName}</Text>
                                </View>
                              )}
                              <Text style={styles.postMeta}>{post.authorName} • {post.createdAt?.toDate().toLocaleDateString(getDateLocale(language))}</Text>
                            </View>
                          </View>
                        </View>
                        <Text style={styles.postContent}>{post.content}</Text>
                      </View>
                    );
                  })
              )
              }
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>{t('teams')}</Text>
              {teams.length === 0 ? (
                <View style={styles.emptyState}>
                  <Users size={48} color="#6B7588" />
                  <Text style={styles.emptyStateText}>{t('noTeams')}</Text>
                </View>
              ) : (
                teams.map(team => (
                  <TeamCard key={team.id} team={team} usersMap={usersMap} t={t} />
                ))
              )}
            </>
          )}
        </ScrollView>

        <View style={styles.navBar}>
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('turns')}>
            <Calendar size={24} color={activeTab === 'turns' ? '#1F6FB8' : '#6B7588'} />
            <Text style={[styles.navText, activeTab === 'turns' && { color: '#1F6FB8' }]}>{t('agenda')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('services')}>
            <ClipboardList size={24} color={activeTab === 'services' ? '#1F6FB8' : '#6B7588'} />
            <Text style={[styles.navText, activeTab === 'services' && { color: '#1F6FB8' }]}>{t('services')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('teams')}>
            <Users size={24} color={activeTab === 'teams' ? '#1F6FB8' : '#6B7588'} />
            <Text style={[styles.navText, activeTab === 'teams' && { color: '#1F6FB8' }]}>{t('teams')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('wall')}>
            <View>
              <Megaphone size={24} color={activeTab === 'wall' ? '#1F6FB8' : '#6B7588'} />
              {activeTab !== 'wall' && announcements.length > 0 && <View style={styles.notifDot} />}
            </View>
            <Text style={[styles.navText, activeTab === 'wall' && { color: '#1F6FB8' }]}>{t('wall')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9FC' },
  loadingCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loginContainer: { flex: 1, justifyContent: 'center', padding: 30, backgroundColor: 'white' },
  loginTitle: { fontFamily: fonts.title, fontSize: 30, color: '#1D2230', marginBottom: 8 },
  loginSubtitle: { fontSize: 16, color: '#566075', marginBottom: 40 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#3E4960', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#DDE2EA', borderRadius: 10, padding: 12, fontSize: 16, backgroundColor: '#F7F9FC', color: '#1D2230' },
  loginButton: { backgroundColor: '#1F6FB8', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  loginButtonText: { color: 'white', fontSize: 16, fontWeight: '700' },
  forgotPasswordBtn: { alignSelf: 'flex-end', marginBottom: 20, marginTop: -10 },
  forgotPasswordText: { color: '#1F6FB8', fontSize: 14, fontWeight: '600' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 20, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#EEF1F6' },
  headerSub: { fontSize: 14, color: '#566075' },
  headerTitle: { fontFamily: fonts.title, fontSize: 17, color: '#1D2230' },
  content: { flex: 1, padding: 20 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#6B7588', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 },
  card: { backgroundColor: 'white', borderRadius: 16, marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, overflow: 'hidden' },
  cardMain: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardInfo: { flex: 1 },
  tagContainer: { marginBottom: 8 },
  positionTag: { alignSelf: 'flex-start', backgroundColor: '#E3EEF9', color: '#1F6FB8', fontSize: 11, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, textTransform: 'uppercase' },
  cardTitle: { fontFamily: fonts.title, fontSize: 19, color: '#1D2230', marginBottom: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  cardTime: { fontSize: 13, color: '#566075' },
  cardLocation: { fontSize: 12, color: '#6B7588' },
  cardActions: { marginLeft: 16, alignItems: 'flex-end' },
  acceptButton: { backgroundColor: '#1F6FB8', paddingHorizontal: 10, paddingVertical: 10, minHeight: 48, justifyContent: 'center', borderRadius: 10 },
  acceptButtonText: { color: 'white', fontSize: 14, fontWeight: '700' },
  agendaActionsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#EEF1F6',
    paddingTop: 12,
  },
  agendaActionButton: { flex: 1, alignItems: 'center' },
  agendaDeclineButton: { backgroundColor: '#F6DDDF', borderColor: '#F6DDDF' },
  confirmedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E3EEF9', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  confirmedText: { color: '#14497F', fontSize: 12, fontWeight: '600' },
  oosSection: { backgroundColor: '#F7F9FC', padding: 16, borderTopWidth: 1, borderTopColor: '#EEF1F6' },
  oosHeader: { fontSize: 11, fontWeight: '800', color: '#6B7588', marginBottom: 12, letterSpacing: 1 },
  oosItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  oosDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#C5CCD8', marginRight: 12, marginTop: 8 },
  oosTitle: { fontSize: 14, color: '#1D2230', fontWeight: '600' },
  oosSongTitle: { fontSize: 12, color: '#1F6FB8', marginTop: 2 },
  oosDuration: { fontSize: 12, color: '#6B7588' },
  oosItemContainer: { marginBottom: 16 },
  songAttachments: { flexDirection: 'row', marginLeft: 16, marginTop: 8, gap: 10 },
  attachmentBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E3EEF9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  attachmentText: { fontSize: 11, color: '#1F6FB8', fontWeight: '700' },
  oosEmpty: { fontSize: 13, color: '#6B7588', fontStyle: 'italic', textAlign: 'center' },
  emptyState: { alignItems: 'center', marginTop: 60, gap: 12 },
  emptyStateText: { color: '#6B7588', fontSize: 14 },
  navBar: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: '#EEF1F6' },
  navItem: { alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 48, minWidth: 64 },
  navText: { fontSize: 11, fontWeight: '600', color: '#6B7588' },
  notifDot: { position: 'absolute', top: 0, right: 0, width: 8, height: 8, borderRadius: 4, backgroundColor: '#B3262E', borderWidth: 1, borderColor: 'white' },
  subTabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 },
  subTabBtnActive: { backgroundColor: 'white', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  subTabTxt: { fontSize: 13, fontWeight: '600', color: '#566075' },
  subTabTxtActive: { color: '#1F6FB8' },

  // El Muro styles
  postCard: { backgroundColor: 'white', borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#EEF1F6' },
  postHeader: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  typeIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  postTitle: { fontSize: 16, fontWeight: '700', color: '#1D2230' },
  postMeta: { fontSize: 12, color: '#6B7588', marginTop: 2 },
  postContent: { fontSize: 14, color: '#3E4960', lineHeight: 20 },

  // Settings Modal Styles
  modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end', zIndex: 1000 },
  modalContent: { backgroundColor: '#EEF1F6', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, height: '80%' },
  settingsBox: { backgroundColor: 'white', borderRadius: 16, padding: 20, marginBottom: 16, elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#1D2230' },
  sectionHeader: { fontSize: 16, fontWeight: '700', color: '#1D2230', marginBottom: 4 },
  sectionSub: { fontSize: 13, color: '#566075', marginBottom: 16 },
  addBlockoutForm: { backgroundColor: '#F7F9FC', padding: 16, borderRadius: 12, marginBottom: 20 },
  labelSmall: { fontSize: 12, fontWeight: '600', color: '#3E4960', marginBottom: 6 },
  inputSmall: { backgroundColor: 'white', borderWidth: 1, borderColor: '#DDE2EA', borderRadius: 8, padding: 10, fontSize: 14, marginBottom: 12, color: '#1D2230' },
  addButton: { backgroundColor: '#1F6FB8', padding: 12, borderRadius: 8, alignItems: 'center' },
  addButtonText: { color: 'white', fontWeight: '700', fontSize: 14 },
  blockoutList: { gap: 12 },
  blockoutItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: 'white', borderWidth: 1, borderColor: '#DDE2EA', borderRadius: 12 },
  blockoutDates: { fontSize: 14, fontWeight: '700', color: '#1D2230' },
  blockoutReason: { fontSize: 13, color: '#566075' },
  emptyText: { textAlign: 'center', color: '#6B7588', fontStyle: 'italic', marginTop: 20 },
  deleteAccountButton: {
    backgroundColor: '#B3262E',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 32,
  },
  deleteAccountButtonText: { color: 'white', fontWeight: '700', fontSize: 14 },
  settingsBtn: { padding: 4 },
  statusBadgeAvailable: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E3EEF9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 100 },
  statusTextAvailable: { fontSize: 11, fontWeight: '700', color: '#14497F' },
  statusBadgeUnavailable: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F6DDDF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 100 },
  statusTextUnavailable: { fontSize: 11, fontWeight: '700', color: '#8F1D24' },
});


import type { SignupLanguage } from '../signup/signupCopy'

type LoginCopy = {
  eyebrow: string
  heading: string
  intro: string
  reassurance: string
  title: string
  hint: string
  email: string
  password: string
  submit: string
  submitting: string
  noAccount: string
  signUp: string
  back: string
  successTitle: string
  loginFailed: string
  invalidCredentials: string
  logoutFailed: string
  profileHint: string
  profileError: string
  logout: string
  browse: string
  resendLink: string
  error: string
  homeLabel: string
  languageLabel: string
  emailPlaceholder: string
  googleButton: string
  checking: string
  googleSignupRequired: string
  googleError: string
}

export const loginCopy: Record<SignupLanguage, LoginCopy> = {
  nl: {
    googleButton: 'Doorgaan met Google',
    checking: 'Sessie controleren…',
    googleSignupRequired: 'Er is geen account gekoppeld aan dit Google-account. Meld je eerst aan.',
    googleError: 'Inloggen met Google is niet gelukt. Probeer opnieuw.',
    homeLabel: 'Dentalfind startpagina',
    languageLabel: 'Taal',
    emailPlaceholder: 'jij@voorbeeld.nl',
    eyebrow: 'FIJN DAT JE ER WEER BENT',
    heading: 'Welkom terug.',
    intro: 'Log in op je Dentalfind-account en ga verder met jouw volgende stap in de mondzorg.',
    reassurance: 'Je gegevens zijn veilig bij ons.',
    title: 'Inloggen',
    hint: 'Vul je e-mailadres en wachtwoord in.',
    email: 'E-mailadres',
    password: 'Wachtwoord',
    submit: 'Inloggen',
    submitting: 'Bezig met inloggen…',
    noAccount: 'Nog geen account?',
    signUp: 'Meld je gratis aan',
    back: 'Terug naar Dentalfind',
    successTitle: 'Je bent ingelogd',
    loginFailed: 'Inloggen is niet gelukt. Probeer opnieuw.',
    invalidCredentials:
      'Het e-mailadres of wachtwoord is onjuist, of je e-mailadres is nog niet bevestigd.',
    logoutFailed: 'Uitloggen is niet gelukt. Probeer opnieuw.',
    logout: 'Uitloggen',
    profileHint: 'Voeg een professioneel profiel toe om op vacatures te solliciteren.',
    profileError: 'Je profiel kon niet worden opgeslagen. Probeer opnieuw.',
    browse: 'Bekijk vacatures',
    resendLink: 'Nieuwe bevestigingslink aanvragen',
    error: 'Vul een geldig e-mailadres en je wachtwoord in.',
  },
  en: {
    googleButton: 'Continue with Google',
    checking: 'Checking your session…',
    googleSignupRequired: 'No account is linked to this Google account. Sign up first.',
    googleError: 'Google sign-in didn’t complete. Please try again.',
    homeLabel: 'Dentalfind home',
    languageLabel: 'Language',
    emailPlaceholder: 'you@example.com',
    eyebrow: 'GOOD TO HAVE YOU BACK',
    heading: 'Welcome back.',
    intro: 'Log in to your Dentalfind account and continue with your next step in dental care.',
    reassurance: 'Your information is safe with us.',
    title: 'Log in',
    hint: 'Enter your email address and password.',
    email: 'Email address',
    password: 'Password',
    submit: 'Log in',
    submitting: 'Logging in…',
    noAccount: "Don't have an account yet?",
    signUp: 'Join for free',
    back: 'Back to Dentalfind',
    successTitle: 'You’re signed in',
    loginFailed: 'Couldn’t sign in. Please try again.',
    invalidCredentials: 'The email or password is incorrect, or your email isn’t verified yet.',
    logoutFailed: 'Couldn’t sign out. Please try again.',
    logout: 'Sign out',
    profileHint: 'Add a professional profile to apply for vacancies.',
    profileError: 'Couldn’t save your profile. Try again.',
    browse: 'Browse vacancies',
    resendLink: 'Request another verification link',
    error: 'Enter a valid email address and your password.',
  },
  es: {
    googleButton: 'Continuar con Google',
    checking: 'Comprobando tu sesión…',
    googleSignupRequired:
      'No hay una cuenta vinculada a esta cuenta de Google. Regístrate primero.',
    googleError: 'No se pudo iniciar sesión con Google. Volvé a intentarlo.',
    homeLabel: 'Inicio de Dentalfind',
    languageLabel: 'Idioma',
    emailPlaceholder: 'tu@ejemplo.com',
    eyebrow: 'NOS ALEGRA VERTE DE NUEVO',
    heading: 'Te damos la bienvenida.',
    intro: 'Inicia sesión en tu cuenta de Dentalfind y continúa tu próximo paso en salud dental.',
    reassurance: 'Tus datos están seguros con nosotros.',
    title: 'Iniciar sesión',
    hint: 'Introduce tu correo electrónico y contraseña.',
    email: 'Correo electrónico',
    password: 'Contraseña',
    submit: 'Iniciar sesión',
    submitting: 'Iniciando sesión…',
    noAccount: '¿Aún no tienes una cuenta?',
    signUp: 'Regístrate gratis',
    back: 'Volver a Dentalfind',
    successTitle: 'Has iniciado sesión',
    loginFailed: 'No se pudo iniciar sesión. Inténtalo de nuevo.',
    invalidCredentials:
      'El correo o la contraseña no son correctos, o aún no has verificado tu correo.',
    logoutFailed: 'No se pudo cerrar la sesión. Inténtalo de nuevo.',
    logout: 'Cerrar sesión',
    profileHint: 'Añade un perfil profesional para postularte a vacantes.',
    profileError: 'No se pudo guardar tu perfil. Inténtalo de nuevo.',
    browse: 'Ver vacantes',
    resendLink: 'Solicitar otro enlace de verificación',
    error: 'Introduce un correo electrónico válido y tu contraseña.',
  },
}

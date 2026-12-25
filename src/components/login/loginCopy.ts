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
  successMessage: string
  successAction: string
  loginFailed: string
  error: string
  homeLabel: string
  languageLabel: string
  emailPlaceholder: string
  googleButton: string
  googleChecking: string
  googleSuccess: string
  googleError: string
  googleSignupRequired: string
  resendVerification: string
}

export const loginCopy: Record<SignupLanguage, LoginCopy> = {
  nl: {
    googleButton: 'Doorgaan met Google',
    googleChecking: 'Google-login controleren…',
    googleSuccess: 'Je bent ingelogd met Google.',
    googleError: 'Inloggen met Google is niet gelukt. Probeer opnieuw.',
    googleSignupRequired:
      'Maak eerst een account aan om Google te gebruiken. Heb je al een account met een wachtwoord? Log dan hieronder in.',
    resendVerification: 'Bevestigingsmail opnieuw versturen',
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
    successTitle: 'Je bent ingelogd.',
    successMessage: 'Je kunt nu solliciteren op vacatures.',
    successAction: 'Bekijk vacatures',
    loginFailed:
      'Inloggen is niet gelukt. Controleer je gegevens en of je e-mailadres is bevestigd.',
    error: 'Vul een geldig e-mailadres en je wachtwoord in.',
  },
  en: {
    googleButton: 'Continue with Google',
    googleChecking: 'Checking your Google sign-in…',
    googleSuccess: 'You’re signed in with Google.',
    googleError: 'Google sign-in didn’t complete. Please try again.',
    googleSignupRequired:
      'Create an account to use Google sign-in. If you already use a password, log in below.',
    resendVerification: 'Resend verification email',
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
    successTitle: 'You are logged in.',
    successMessage: 'You can now apply for vacancies.',
    successAction: 'Browse vacancies',
    loginFailed: 'Login failed. Check your details and confirm your email address is verified.',
    error: 'Enter a valid email address and your password.',
  },
  es: {
    googleButton: 'Continuar con Google',
    googleChecking: 'Verificando tu inicio de sesión con Google…',
    googleSuccess: 'Iniciaste sesión con Google.',
    googleError: 'No se pudo iniciar sesión con Google. Volvé a intentarlo.',
    googleSignupRequired:
      'Crea una cuenta para iniciar sesión con Google. Si ya tienes una contraseña, inicia sesión abajo.',
    resendVerification: 'Reenviar correo de verificación',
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
    successTitle: 'Has iniciado sesión.',
    successMessage: 'Ya puedes solicitar vacantes.',
    successAction: 'Ver vacantes',
    loginFailed: 'No se pudo iniciar sesión. Comprueba tus datos y que tu correo esté verificado.',
    error: 'Introduce un correo electrónico válido y tu contraseña.',
  },
}

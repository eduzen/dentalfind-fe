import type { SignupProfession } from './signupProfessions'

export type SignupLanguage = 'nl' | 'en' | 'es'

export type SignupCopy = {
  homeLabel: string
  languageLabel: string
  eyebrow: string
  heading: string
  intro: string
  reassurance: string
  chooseTitle: string
  chooseHint: string
  workTitle: string
  workDescription: string
  practiceTitle: string
  practiceDescription: string
  workAction: string
  practiceAction: string
  pageBack: string
  backToChoice: string
  backToCredentials: string
  backToMethods: string
  credentialsTitle: string
  credentialsHint: string
  methodHint: string
  googleMethod: string
  emailMethod: string
  hasAccount: string
  logIn: string
  accountEmail: string
  continue: string
  workFormTitle: string
  practiceFormTitle: string
  fields: {
    firstName: string
    lastName: string
    email: string
    password: string
    profession: string
    city: string
    practiceName: string
    phone: string
  }
  placeholders: {
    firstName: string
    lastName: string
    email: string
    profession: string
    city: string
    practiceName: string
    phone: string
  }
  professions: Record<SignupProfession, string>
  passwordHint: string
  consent: string
  submit: string
  submitting: string
  emailSuccessTitle: string
  emailSuccessIntro: string
  emailSuccessNote: string
  resendVerification: string
  googleSuccessTitle: string
  googleSuccessIntro: string
  googleChecking: string
  googleStartError: string
  googleUnavailable: string
  googleExpired: string
  googleStatusError: string
  googleCompletionError: string
  restartSignup: string
  error: string
  emailSignupError: string
  profileError: string
}

export const signupCopy: Record<SignupLanguage, SignupCopy> = {
  nl: {
    homeLabel: 'Dentalfind startpagina',
    languageLabel: 'Taal',
    eyebrow: 'JOUW VOLGENDE STAP IN DE MONDZORG',
    heading: 'Aanmelden bij Dentalfind.',
    intro:
      'Meld je gratis aan. Kies eerst wat je zoekt, kies hoe je je wilt aanmelden en vul daarna je profiel aan.',
    reassurance: 'Gratis aanmelden, zonder verplichtingen.',
    chooseTitle: 'Waar ben je naar op zoek?',
    chooseHint: 'Kies de route die bij je past.',
    workTitle: 'Ik zoek werk',
    workDescription: 'Ik ben mondzorgprofessional en zoek passende vacatures.',
    practiceTitle: 'Ik zoek personeel',
    practiceDescription: 'Ik vertegenwoordig een praktijk en zoek personeel.',
    workAction: 'Verder als mondzorgprofessional',
    practiceAction: 'Verder als praktijk',
    pageBack: 'Terug naar Dentalfind',
    backToChoice: 'Andere route kiezen',
    backToCredentials: 'Terug naar je accountgegevens',
    backToMethods: 'Terug naar aanmeldopties',
    credentialsTitle: 'Maak je account aan',
    credentialsHint: 'Begin met je e-mailadres en wachtwoord. Je profielgegevens vul je hierna in.',
    methodHint: 'Kies hoe je je wilt aanmelden. Je vult je profiel hierna in.',
    googleMethod: 'Doorgaan met Google',
    emailMethod: 'Doorgaan met e-mail',
    hasAccount: 'Heb je al een account?',
    logIn: 'Inloggen',
    accountEmail: 'Account e-mailadres',
    continue: 'Verder',
    workFormTitle: 'Jouw professionele profiel',
    practiceFormTitle: 'Jouw praktijkprofiel',
    fields: {
      firstName: 'Voornaam',
      lastName: 'Achternaam',
      email: 'E-mailadres',
      password: 'Wachtwoord',
      profession: 'Mijn beroep',
      city: 'Plaats of regio',
      practiceName: 'Naam van de praktijk',
      phone: 'Telefoonnummer (optioneel)',
    },
    placeholders: {
      firstName: 'Bijv. Sam',
      lastName: 'Bijv. de Vries',
      email: 'jij@voorbeeld.nl',
      profession: 'Kies je beroep',
      city: 'Bijv. Amsterdam',
      practiceName: 'Bijv. Tandartspraktijk De Jordaan',
      phone: '+31 6 12345678',
    },
    professions: {
      dentist: 'Tandarts',
      hygienist: 'Mondhygiënist',
      dental_assistant: 'Tandartsassistent',
      prevention_assistant: 'Preventieassistent',
      receptionist: 'Receptionist',
      other: 'Anders',
    },
    passwordHint: 'Minimaal 8 tekens.',
    consent: 'Door verder te gaan ga je akkoord met de voorwaarden en privacyverklaring.',
    submit: 'Maak mijn profiel aan',
    submitting: 'Even geduld…',
    emailSuccessTitle: 'Controleer je inbox',
    emailSuccessIntro: 'We hebben een verificatiemail gestuurd naar',
    emailSuccessNote:
      'Open de verificatielink voordat je inlogt. Controleer ook je spammap als je de mail niet ziet.',
    resendVerification: 'Verificatiemail opnieuw versturen',
    googleSuccessTitle: 'Je profiel is klaar!',
    googleSuccessIntro: 'Je bent ingelogd met',
    googleChecking: 'Je Google-aanmelding controleren…',
    googleStartError:
      'Aanmelden met Google is niet gelukt. Probeer het opnieuw of ga verder met e-mail.',
    googleUnavailable:
      'Aanmelden met Google is momenteel niet beschikbaar. Ga verder met e-mail of probeer het later opnieuw.',
    googleExpired:
      'Deze Google-aanmelding is verlopen of hoort bij een andere route. Begin opnieuw of log in.',
    googleStatusError: 'We konden je Google-aanmelding niet controleren. Begin opnieuw of log in.',
    googleCompletionError:
      'We konden je Google-aanmelding niet afronden. Begin opnieuw of log in als je al een account hebt.',
    restartSignup: 'Opnieuw beginnen',
    error: 'Aanmelden lukte niet. Probeer het nog eens.',
    emailSignupError:
      'Controleer je e-mailadres en probeer een sterker wachtwoord. Heb je al een account?',
    profileError: 'Controleer je account- en profielgegevens en probeer het opnieuw.',
  },
  en: {
    homeLabel: 'Dentalfind home',
    languageLabel: 'Language',
    eyebrow: 'YOUR NEXT STEP IN DENTAL CARE',
    heading: 'Join Dentalfind.',
    intro:
      'Sign up for free. Choose what you’re looking for and how you want to sign up, then complete your profile.',
    reassurance: 'Free to join, with no obligation.',
    chooseTitle: 'What are you looking for?',
    chooseHint: 'Choose the path that fits you.',
    workTitle: 'I’m looking for work',
    workDescription: 'I’m a dental professional looking for opportunities.',
    practiceTitle: 'I’m looking for staff',
    practiceDescription: 'I represent a practice looking for staff.',
    workAction: 'Continue as a dental professional',
    practiceAction: 'Continue as a practice',
    pageBack: 'Back to Dentalfind',
    backToChoice: 'Choose a different path',
    backToCredentials: 'Back to account details',
    backToMethods: 'Back to signup options',
    credentialsTitle: 'Create your account',
    credentialsHint: 'Start with your email and password. You can add your profile details next.',
    methodHint: 'Choose how you want to sign up. You’ll complete your profile next.',
    googleMethod: 'Continue with Google',
    emailMethod: 'Continue with email',
    hasAccount: 'Already have an account?',
    logIn: 'Log in',
    accountEmail: 'Account email',
    continue: 'Continue',
    workFormTitle: 'Your professional profile',
    practiceFormTitle: 'Your practice profile',
    fields: {
      firstName: 'First name',
      lastName: 'Last name',
      email: 'Email address',
      password: 'Password',
      profession: 'My profession',
      city: 'City or region',
      practiceName: 'Practice name',
      phone: 'Phone number (optional)',
    },
    placeholders: {
      firstName: 'e.g. Sam',
      lastName: 'e.g. Taylor',
      email: 'you@example.com',
      profession: 'Choose your profession',
      city: 'e.g. Amsterdam',
      practiceName: 'e.g. Dental Practice De Jordaan',
      phone: '+31 6 12345678',
    },
    professions: {
      dentist: 'Dentist',
      hygienist: 'Dental hygienist',
      dental_assistant: 'Dental assistant',
      prevention_assistant: 'Prevention assistant',
      receptionist: 'Receptionist',
      other: 'Other',
    },
    passwordHint: 'At least 8 characters.',
    consent: 'By continuing, you agree to the terms and privacy policy.',
    submit: 'Create my profile',
    submitting: 'Please wait…',
    emailSuccessTitle: 'Check your inbox',
    emailSuccessIntro: 'We sent a verification email to',
    emailSuccessNote:
      'Open the verification link before logging in. If you don’t see the email, check your spam folder.',
    resendVerification: 'Resend verification email',
    googleSuccessTitle: 'Your profile is ready!',
    googleSuccessIntro: 'You’re signed in as',
    googleChecking: 'Checking your Google signup…',
    googleStartError: 'Google signup didn’t finish. Try again or continue with email.',
    googleUnavailable:
      'Google signup is unavailable right now. Continue with email or try again later.',
    googleExpired:
      'This Google signup expired or doesn’t match the selected role. Start again or log in.',
    googleStatusError: 'We couldn’t check your Google signup. Start again or log in.',
    googleCompletionError:
      'We couldn’t complete your Google signup. Start again, or log in if you already have an account.',
    restartSignup: 'Restart signup',
    error: 'Signup failed. Please try again.',
    emailSignupError:
      'Check your email address and try a stronger password. Already have an account?',
    profileError: 'Check your account and profile details, then try again.',
  },
  es: {
    homeLabel: 'Inicio de Dentalfind',
    languageLabel: 'Idioma',
    eyebrow: 'TU PRÓXIMO PASO EN SALUD DENTAL',
    heading: 'Únete a Dentalfind.',
    intro:
      'Regístrate gratis. Elige lo que buscas y cómo quieres registrarte. Después, completa tu perfil.',
    reassurance: 'Registro gratis y sin compromiso.',
    chooseTitle: '¿Qué estás buscando?',
    chooseHint: 'Elige la opción que mejor encaje contigo.',
    workTitle: 'Busco trabajo',
    workDescription: 'Soy profesional dental y busco oportunidades.',
    practiceTitle: 'Busco personal',
    practiceDescription: 'Represento una clínica que busca personal.',
    workAction: 'Continuar como profesional dental',
    practiceAction: 'Continuar como clínica',
    pageBack: 'Volver a Dentalfind',
    backToChoice: 'Elegir otra opción',
    backToCredentials: 'Volver a los datos de la cuenta',
    backToMethods: 'Volver a las opciones de registro',
    credentialsTitle: 'Crea tu cuenta',
    credentialsHint: 'Empieza con tu correo y contraseña. Después podrás completar tu perfil.',
    methodHint: 'Elige cómo quieres registrarte. Después podrás completar tu perfil.',
    googleMethod: 'Continuar con Google',
    emailMethod: 'Continuar con correo',
    hasAccount: '¿Ya tienes una cuenta?',
    logIn: 'Iniciar sesión',
    accountEmail: 'Correo de la cuenta',
    continue: 'Continuar',
    workFormTitle: 'Tu perfil profesional',
    practiceFormTitle: 'El perfil de tu clínica',
    fields: {
      firstName: 'Nombre',
      lastName: 'Apellido',
      email: 'Correo electrónico',
      password: 'Contraseña',
      profession: 'Mi profesión',
      city: 'Ciudad o región',
      practiceName: 'Nombre de la clínica',
      phone: 'Teléfono (opcional)',
    },
    placeholders: {
      firstName: 'Por ejemplo, Sam',
      lastName: 'Por ejemplo, García',
      email: 'tu@ejemplo.com',
      profession: 'Elige tu profesión',
      city: 'Por ejemplo, Ámsterdam',
      practiceName: 'Por ejemplo, Clínica Dental De Jordaan',
      phone: '+31 6 12345678',
    },
    professions: {
      dentist: 'Dentista',
      hygienist: 'Higienista dental',
      dental_assistant: 'Auxiliar dental',
      prevention_assistant: 'Asistente de prevención',
      receptionist: 'Recepcionista',
      other: 'Otro',
    },
    passwordHint: 'Al menos 8 caracteres.',
    consent: 'Al continuar, aceptas las condiciones y la política de privacidad.',
    submit: 'Crear mi perfil',
    submitting: 'Un momento…',
    emailSuccessTitle: 'Revisa tu bandeja de entrada',
    emailSuccessIntro: 'Enviamos un correo de verificación a',
    emailSuccessNote:
      'Abre el enlace de verificación antes de iniciar sesión. Si no encuentras el correo, revisa la carpeta de spam.',
    resendVerification: 'Reenviar el correo de verificación',
    googleSuccessTitle: '¡Tu perfil está listo!',
    googleSuccessIntro: 'Has iniciado sesión como',
    googleChecking: 'Comprobando tu registro con Google…',
    googleStartError:
      'No se completó el registro con Google. Vuelve a intentarlo o continúa con correo.',
    googleUnavailable:
      'El registro con Google no está disponible en este momento. Continúa con correo o inténtalo más tarde.',
    googleExpired:
      'Este registro con Google ha caducado o no coincide con la opción elegida. Empieza de nuevo o inicia sesión.',
    googleStatusError:
      'No pudimos comprobar tu registro con Google. Empieza de nuevo o inicia sesión.',
    googleCompletionError:
      'No pudimos completar tu registro con Google. Empieza de nuevo o inicia sesión si ya tienes una cuenta.',
    restartSignup: 'Empezar de nuevo',
    error: 'No se pudo completar el registro. Inténtalo de nuevo.',
    emailSignupError: 'Revisa tu correo y prueba una contraseña más segura. ¿Ya tienes una cuenta?',
    profileError: 'Revisa los datos de tu cuenta y de tu perfil. Después, inténtalo de nuevo.',
  },
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import {
  Settings as SettingsIcon,
  Palette,
  Bell,
  Globe,
  Database,
  Info,
  Save,
  RotateCcw,
  Monitor,
  Moon,
  Sun,
  RefreshCw,
  CheckCircle,
  Languages,
  Clock,
  Shield
} from 'lucide-react';

interface SettingsState {
  theme: 'light' | 'dark';
  notifications: boolean;
  emailAlerts: boolean;
  language: string;
  autoRefresh: boolean;
  refreshInterval: number;
  dataSharing: boolean;
}

// Translation Dictionary for all supported languages
const translations: Record<string, Record<string, string>> = {
  en: {
    title: "Settings",
    subtitle: "Customize your application preferences",
    backBtn: "Back to Dashboard",
    saved: "Settings saved successfully!",
    reset: "Settings reset to defaults!",
    appearance: "Appearance",
    appearanceSub: "Customize how the application looks",
    themeLabel: "Theme",
    themeSub: "Choose between light and dark mode",
    light: "Light Mode",
    dark: "Dark Mode",
    system: "System Default",
    notifications: "Notifications",
    notificationsSub: "Manage how you receive alerts",
    inAppLabel: "In-App Notifications",
    inAppSub: "Receive notifications within the app",
    emailLabel: "Email Alerts",
    emailSub: "Receive medical alerts via email",
    preferences: "Preferences",
    preferencesSub: "Customize your experience",
    langLabel: "Language",
    langSub: "Select your preferred language",
    autoLabel: "Auto Refresh Data",
    autoSub: "Automatically refresh dashboard data",
    intervalLabel: "Refresh Interval",
    intervalSub: "Data will refresh every",
    seconds: "seconds",
    sharingLabel: "Anonymous Data Sharing",
    sharingSub: "Help improve the system by sharing anonymous usage data",
    about: "About",
    sysName: "Gashua University Health Monitoring System",
    version: "Version 2.0.0 | Last updated: June 2026",
    copyright: "© 2026 Gashua University Medical Center. All rights reserved.",
    resetBtn: "Reset to Defaults",
    saveBtn: "Save Settings",
    currentTheme: "Current Theme",
    currentLang: "Current Language",
    privacy: "Privacy & Security",
    privacySub: "Your data is encrypted and secure"
  },
  es: {
    title: "Configuración",
    subtitle: "Personalice las preferencias de su aplicación",
    backBtn: "Volver al Panel",
    saved: "¡Configuración guardada correctamente!",
    reset: "¡Configuración restablecida por defecto!",
    appearance: "Apariencia",
    appearanceSub: "Personaliza cómo se ve la aplicación",
    themeLabel: "Tema",
    themeSub: "Elija entre el modo claro y oscuro",
    light: "Modo Claro",
    dark: "Modo Oscuro",
    system: "Predeterminado del Sistema",
    notifications: "Notificaciones",
    notificationsSub: "Administrar cómo recibe las alertas",
    inAppLabel: "Notificaciones en la aplicación",
    inAppSub: "Recibe notificaciones dentro de la aplicación",
    emailLabel: "Alertas de correo electrónico",
    emailSub: "Reciba alertas médicas por correo electrónico",
    preferences: "Preferencias",
    preferencesSub: "Personaliza tu experiencia",
    langLabel: "Idioma",
    langSub: "Seleccione su idioma preferido",
    autoLabel: "Actualización automática de datos",
    autoSub: "Actualizar automáticamente los datos del panel",
    intervalLabel: "Intervalo de actualización",
    intervalSub: "Los datos se actualizarán cada",
    seconds: "segundos",
    sharingLabel: "Compartir datos anónimos",
    sharingSub: "Ayude a mejorar el sistema compartiendo datos de uso anónimos",
    about: "Acerca de",
    sysName: "Sistema de Monitoreo de Salud de la Universidad de Gashua",
    version: "Versión 2.0.0 | Última actualización: Junio 2026",
    copyright: "© 2026 Centro Médico de la Universidad de Gashua. Todos los derechos reservados.",
    resetBtn: "Restablecer valores",
    saveBtn: "Guardar configuración",
    currentTheme: "Tema Actual",
    currentLang: "Idioma Actual",
    privacy: "Privacidad y Seguridad",
    privacySub: "Tus datos están encriptados y seguros"
  },
  fr: {
    title: "Paramètres",
    subtitle: "Personnalisez les préférences de votre application",
    backBtn: "Retour au Tableau de Bord",
    saved: "Paramètres enregistrés avec succès !",
    reset: "Paramètres réinitialisés par défaut !",
    appearance: "Apparence",
    appearanceSub: "Personnalisez l'apparence de l'application",
    themeLabel: "Thème",
    themeSub: "Choisissez entre le mode clair et sombre",
    light: "Mode Clair",
    dark: "Mode Sombre",
    system: "Système par défaut",
    notifications: "Notifications",
    notificationsSub: "Gérer la réception des alertes",
    inAppLabel: "Notifications dans l'application",
    inAppSub: "Recevoir des notifications dans l'application",
    emailLabel: "Alertes par e-mail",
    emailSub: "Recevoir des alertes médicales par e-mail",
    preferences: "Préférences",
    preferencesSub: "Personnalisez votre expérience",
    langLabel: "Langue",
    langSub: "Sélectionnez votre langue préférée",
    autoLabel: "Actualisation automatique",
    autoSub: "Actualiser automatiquement les données",
    intervalLabel: "Intervalle d'actualisation",
    intervalSub: "Les données s'actualiseront toutes les",
    seconds: "secondes",
    sharingLabel: "Partage anonyme de données",
    sharingSub: "Aidez à améliorer le système en partageant des données d'utilisation anonymes",
    about: "À propos",
    sysName: "Système de surveillance de la santé de l'Université de Gashua",
    version: "Version 2.0.0 | Dernière mise à jour : Juin 2026",
    copyright: "© 2026 Centre médical de l'Université de Gashua. Tous droits réservés.",
    resetBtn: "Réinitialiser",
    saveBtn: "Enregistrer",
    currentTheme: "Thème Actuel",
    currentLang: "Langue Actuelle",
    privacy: "Confidentialité et sécurité",
    privacySub: "Vos données sont cryptées et sécurisées"
  },
  de: {
    title: "Einstellungen",
    subtitle: "Passen Sie Ihre Anwendungspräferenzen an",
    backBtn: "Zurück zum Dashboard",
    saved: "Einstellungen erfolgreich gespeichert!",
    reset: "Einstellungen auf Standard zurückgesetzt!",
    appearance: "Aussehen",
    appearanceSub: "Passen Sie das Erscheinungsbild der Anwendung an",
    themeLabel: "Thema",
    themeSub: "Wählen Sie zwischen hellem und dunklem Modus",
    light: "Heller Modus",
    dark: "Dunkler Modus",
    system: "Systemstandard",
    notifications: "Benachrichtigungen",
    notificationsSub: "Verwalten Sie den Empfang von Warnungen",
    inAppLabel: "In-App-Benachrichtigungen",
    inAppSub: "Benachrichtigungen innerhalb der App erhalten",
    emailLabel: "E-Mail-Benachrichtigungen",
    emailSub: "Medizinische Warnungen per E-Mail erhalten",
    preferences: "Präferenzen",
    preferencesSub: "Passen Sie Ihr Erlebnis an",
    langLabel: "Sprache",
    langSub: "Wählen Sie Ihre bevorzugte Sprache",
    autoLabel: "Daten automatisch aktualisieren",
    autoSub: "Dashboard-Daten automatisch aktualisieren",
    intervalLabel: "Aktualisierungsintervall",
    intervalSub: "Daten werden alle",
    seconds: "Sekunden aktualisiert",
    sharingLabel: "Anonyme Datenfreigabe",
    sharingSub: "Helfen Sie mit, das System zu verbessern",
    about: "Über",
    sysName: "Gesundheitsüberwachungssystem der Gashua-Universität",
    version: "Version 2.0.0 | Zuletzt aktualisiert: Juni 2026",
    copyright: "© 2026 Medizinisches Zentrum der Gashua-Universität. Alle Rechte vorbehalten.",
    resetBtn: "Zurücksetzen",
    saveBtn: "Speichern",
    currentTheme: "Aktuelles Thema",
    currentLang: "Aktuelle Sprache",
    privacy: "Datenschutz und Sicherheit",
    privacySub: "Ihre Daten sind verschlüsselt und sicher"
  },
  zh: {
    title: "设置",
    subtitle: "自定义您的应用偏好",
    backBtn: "返回仪表盘",
    saved: "设置保存成功！",
    reset: "设置已重置为默认值！",
    appearance: "外观",
    appearanceSub: "自定义应用程序的外观",
    themeLabel: "主题",
    themeSub: "选择浅色或深色模式",
    light: "浅色模式",
    dark: "深色模式",
    system: "系统默认",
    notifications: "通知",
    notificationsSub: "管理您接收提醒的方式",
    inAppLabel: "应用内通知",
    inAppSub: "在应用程序内接收通知",
    emailLabel: "邮件提醒",
    emailSub: "通过电子邮件接收医疗提醒",
    preferences: "偏好设置",
    preferencesSub: "自定义您的体验",
    langLabel: "语言",
    langSub: "选择您偏好的语言",
    autoLabel: "自动刷新数据",
    autoSub: "自动刷新仪表盘数据",
    intervalLabel: "刷新间隔",
    intervalSub: "数据将每隔",
    seconds: "秒刷新一次",
    sharingLabel: "匿名数据共享",
    sharingSub: "通过共享匿名使用数据来帮助改进系统",
    about: "关于",
    sysName: "加舒阿大学健康监测系统",
    version: "版本 2.0.0 | 最后更新：2026年6月",
    copyright: "© 2026 加舒阿大学医疗中心。保留所有权利。",
    resetBtn: "恢复默认",
    saveBtn: "保存设置",
    currentTheme: "当前主题",
    currentLang: "当前语言",
    privacy: "隐私与安全",
    privacySub: "您的数据已加密且安全"
  }
};

// Language names for display
const languageNames: Record<string, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  zh: "中文"
};

export function Settings() {
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<SettingsState>({
    theme: theme,
    notifications: true,
    emailAlerts: false,
    language: 'en',
    autoRefresh: true,
    refreshInterval: 30,
    dataSharing: true,
  });

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  // Get active translation block dynamically based on state
  const t = translations[settings.language] || translations['en'];

  // Load configuration safely from localStorage on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsed, theme }));
        localStorage.setItem('appLanguage', parsed.language);
      } catch (e) {
        console.error("Failed to parse local storage configuration", e);
      }
    }
  }, []);

  // Sync component theme state with global theme context
  useEffect(() => {
    setSettings(prev => ({ ...prev, theme }));
  }, [theme]);

  // Instant Theme Switcher Handler - uses global theme context
  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setSettings(prev => ({ ...prev, theme: newTheme }));
    setTheme(newTheme);
  };

  const handleToggle = (key: keyof SettingsState) => {
    if (typeof settings[key] === 'boolean') {
      setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    }
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLanguage = e.target.value;
    setSettings(prev => ({ ...prev, language: newLanguage }));
    // Store language for other components
    localStorage.setItem('appLanguage', newLanguage);
    // Dispatch a custom event so other components can react to language change
    window.dispatchEvent(new CustomEvent('languageChange', { detail: { language: newLanguage } }));
  };

  const handleIntervalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSettings(prev => ({ ...prev, refreshInterval: parseInt(e.target.value) || 30 }));
  };

  // Explicit Save Confirmation Functionality
  const saveSettings = () => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
    setTheme(settings.theme);
    localStorage.setItem('appLanguage', settings.language);
    setMessageType('success');
    setMessage(t.saved);
    setTimeout(() => setMessage(''), 3000);

    // Dispatch events for other components
    window.dispatchEvent(new CustomEvent('settingsSaved', { detail: { settings } }));
    window.dispatchEvent(new CustomEvent('languageChange', { detail: { language: settings.language } }));
  };

  const resetSettings = () => {
    const defaultSettings = {
      theme: 'dark' as const,
      notifications: true,
      emailAlerts: false,
      language: 'en',
      autoRefresh: true,
      refreshInterval: 30,
      dataSharing: true,
    };
    setSettings(defaultSettings);
    setTheme('dark');
    localStorage.setItem('appSettings', JSON.stringify(defaultSettings));
    localStorage.setItem('appLanguage', 'en');
    setMessageType('success');
    setMessage(t.reset);
    setTimeout(() => setMessage(''), 3000);

    window.dispatchEvent(new CustomEvent('settingsSaved', { detail: { settings: defaultSettings } }));
    window.dispatchEvent(new CustomEvent('languageChange', { detail: { language: 'en' } }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 text-slate-800 dark:text-slate-200 font-sans p-6 transition-all duration-300">
      <main className="max-w-5xl mx-auto space-y-6">
        
        {/* Header Block - Modern Design */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <SettingsIcon size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent">
                  {t.title}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {t.subtitle}
                </p>
              </div>
            </div>
            <Link 
              to="/" 
              className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg shadow-cyan-600/20 w-fit"
            >
              <Monitor size={16} />
              {t.backBtn}
            </Link>
          </div>
        </div>

        {/* Dynamic Context Notice Alerts */}
        {message && (
          <div className={`flex items-center gap-3 ${
            messageType === 'success' 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400' 
              : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
            } border rounded-xl px-4 py-3 text-sm font-medium animate-in slide-in-from-top-2 duration-200`}>
            <CheckCircle size={16} />
            {message}
          </div>
        )}

        {/* Current Status Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {settings.theme === 'dark' ? <Moon size={14} className="text-cyan-400" /> : <Sun size={14} className="text-cyan-400" />}
              <span className="text-xs text-slate-600 dark:text-slate-400">{t.currentTheme}:</span>
              <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 capitalize">{settings.theme}</span>
            </div>
          </div>
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Languages size={14} className="text-emerald-400" />
              <span className="text-xs text-slate-600 dark:text-slate-400">{t.currentLang}:</span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{languageNames[settings.language]}</span>
            </div>
          </div>
        </div>

        {/* Appearance Settings Container */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
          <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-800/30 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Palette size={18} className="text-cyan-500" />
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t.appearance}</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.appearanceSub}</p>
          </div>
          <div className="p-6 space-y-4">
            
            {/* Theme Toggle System - Modern Card Style */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <label className="font-medium text-slate-700 dark:text-slate-300">{t.themeLabel}</label>
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.themeSub}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleThemeChange('light')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    settings.theme === 'light'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Sun size={14} />
                  {t.light}
                </button>
                <button
                  type="button"
                  onClick={() => handleThemeChange('dark')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    settings.theme === 'dark'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Moon size={14} />
                  {t.dark}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Notification Settings Container */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
          <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-800/30 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Bell size={18} className="text-cyan-500" />
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t.notifications}</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.notificationsSub}</p>
          </div>
          <div className="p-6 space-y-4">
            
            {/* In-App Alerts */}
            <div className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-slate-800/30 rounded-xl">
              <div>
                <label className="font-medium text-slate-700 dark:text-slate-300">{t.inAppLabel}</label>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.inAppSub}</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('notifications')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ${
                  settings.notifications ? 'bg-gradient-to-r from-cyan-500 to-blue-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ${
                    settings.notifications ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Email Alerts */}
            <div className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-slate-800/30 rounded-xl">
              <div>
                <label className="font-medium text-slate-700 dark:text-slate-300">{t.emailLabel}</label>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.emailSub}</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('emailAlerts')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ${
                  settings.emailAlerts ? 'bg-gradient-to-r from-cyan-500 to-blue-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ${
                    settings.emailAlerts ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* System Preferences Container */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
          <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-800/30 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Globe size={18} className="text-cyan-500" />
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t.preferences}</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.preferencesSub}</p>
          </div>
          <div className="p-6 space-y-4">
            
            {/* Language Selector Dropdown - Enhanced */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-3 bg-slate-50/50 dark:bg-slate-800/30 rounded-xl">
              <div>
                <label className="font-medium text-slate-700 dark:text-slate-300">{t.langLabel}</label>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.langSub}</p>
              </div>
              <select
                value={settings.language}
                onChange={handleLanguageChange}
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
              >
                <option value="en">🇬🇧 English</option>
                <option value="es">🇪🇸 Español</option>
                <option value="fr">🇫🇷 Français</option>
                <option value="de">🇩🇪 Deutsch</option>
                <option value="zh">🇨🇳 中文</option>
              </select>
            </div>

            {/* Auto Refresh Toggle */}
            <div className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-slate-800/30 rounded-xl">
              <div>
                <label className="font-medium text-slate-700 dark:text-slate-300">{t.autoLabel}</label>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.autoSub}</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('autoRefresh')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ${
                  settings.autoRefresh ? 'bg-gradient-to-r from-cyan-500 to-blue-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ${
                    settings.autoRefresh ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Sub Interval Node Block - Animated */}
            {settings.autoRefresh && (
              <div className="pl-4 border-l-2 border-cyan-500 dark:border-cyan-700 animate-in slide-in-from-left-2 duration-300 ml-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <label className="font-medium text-slate-700 dark:text-slate-300">
                      {t.intervalLabel}: {settings.refreshInterval} {t.seconds}
                    </label>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {t.intervalSub} {settings.refreshInterval} {t.seconds}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock size={13} className="text-slate-400" />
                    <input
                      type="range"
                      min="10"
                      max="120"
                      step="5"
                      value={settings.refreshInterval}
                      onChange={handleIntervalChange}
                      className="w-48 accent-cyan-500 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-lg appearance-none cursor-pointer"
                    />
                    <RefreshCw size={14} className="text-slate-400 animate-pulse" />
                  </div>
                </div>
              </div>
            )}

            {/* Data Sharing Toggle */}
            <div className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-slate-800/30 rounded-xl">
              <div>
                <label className="font-medium text-slate-700 dark:text-slate-300">{t.sharingLabel}</label>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.sharingSub}</p>
              </div>
              <button
                type="button"
                onClick={() => handleToggle('dataSharing')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ${
                  settings.dataSharing ? 'bg-gradient-to-r from-cyan-500 to-blue-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-all duration-300 ${
                    settings.dataSharing ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Privacy & Security Card */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-800/30 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-cyan-500" />
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t.privacy}</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.privacySub}</p>
          </div>
          <div className="p-6">
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <Database size={14} />
              <span>End-to-end encryption enabled for all sensitive data transfers</span>
            </div>
          </div>
        </div>

        {/* Institutional Directory Data Card */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
          <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-800/30 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Info size={16} className="text-cyan-500" />
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{t.about}</h2>
            </div>
          </div>
          <div className="p-5 space-y-2">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              <strong className="text-slate-800 dark:text-white">{t.sysName}</strong>
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.version}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t.copyright}
            </p>
          </div>
        </div>

        {/* Action Controls Footers - Enhanced */}
        <div className="flex flex-col sm:flex-row gap-4 justify-end">
          <button
            type="button"
            onClick={resetSettings}
            className="flex items-center justify-center gap-2 px-6 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-300 text-slate-700 dark:text-slate-300"
          >
            <RotateCcw size={13} />
            {t.resetBtn}
          </button>
          <button
            type="button"
            onClick={saveSettings}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-cyan-600/30 transition-all duration-300"
          >
            <Save size={13} />
            {t.saveBtn}
          </button>
        </div>

      </main>
    </div>
  );
}
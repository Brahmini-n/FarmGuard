import type {
  AlertType,
  AnimalType,
  Language,
  PageId,
  SoilStatus,
} from '../types/farmguard';

export const LANGUAGE_OPTIONS: { code: Language; label: string; native: string }[] = [
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'te', label: 'తె', native: 'తెలుగు' },
  { code: 'hi', label: 'हि', native: 'हिन्दी' },
];

export const LOCALE_MAP: Record<Language, string> = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
};

export interface Translations {
  brandName: string;
  brandSubtitle: string;
  tagline: string;
  nav: Record<PageId, string>;
  monitorFarmBtn: string;
  openMenuAria: string;
  closeMenuAria: string;
  common: {
    demoMode: string;
    hardwareMode: string;
    soundMuted: string;
    soundOn: string;
    muteSound: string;
    unmuteSound: string;
    resetDemo: string;
    openModule: string;
    safe: string;
    danger: string;
    warning: string;
    normal: string;
    clear: string;
    offline: string;
    protected: string;
    attention: string;
    actionNeeded: string;
    demoData: string;
    hardware: string;
    notRecorded: string;
    invalidDate: string;
    zone: string;
    reviewed: string;
    acknowledge: string;
    acknowledged: string;
    needsReview: string;
    markFieldSafe: string;
    viewEsp32Schema: string;
    hideEsp32Schema: string;
    switchToDemo: string;
    noLiveSensor: string;
  };
  animals: Record<AnimalType, string>;
  zones: Record<string, string>;
  soilStatus: Record<SoilStatus, string>;
  soilRecs: {
    dry: { rec: string; detail: string };
    moderate: { rec: string; detail: string };
    wet: { rec: string; detail: string };
  };
  alertTypes: Record<AlertType, string>;
  home: {
    kicker: string;
    heroTitle: string;
    heroSubtitle: string;
    heroIntro: string;
    exploreFeatures: string;
    monitorYourFarm: string;
    features: {
      dashboard: { title: string; highlight: string; desc: string };
      security: { title: string; highlight: string; desc: string };
      soil: { title: string; highlight: string; desc: string };
      rain: { title: string; highlight: string; desc: string };
    };
    demoKicker: string;
    demoTitle: string;
    demoDesc: string;
    simulateAnimalBtn: string;
    openFullDashboard: string;
    galleryKicker: string;
    galleryTitle: string;
    visitAwareness: string;
    gallery: { title: string; caption: string }[];
    howKicker: string;
    howTitle: string;
    howDesc: string;
    steps: { num: string; title: string; desc: string }[];
    closingTitle: string;
    closingDesc: string;
    aboutBtn: string;
    openDashboardBtn: string;
  };
  dashboard: {
    kickerHardware: string;
    kickerDemo: string;
    title: string;
    subtitle: string;
    hwBannerTitle: string;
    hwBannerDesc: string;
    demoBannerTitle: string;
    demoBannerDescPrefix: string;
    demoBannerDescStrong: string;
    demoBannerDescSuffix: string;
    demoAnimalAlertBtn: string;
    hwSpecTitle: string;
    hwSpecDesc: string;
    soilCardTitle: string;
    soilCardSubHw: string;
    soilCardSubDemo: string;
    soilHwEmpty: string;
    soilVolumetricLabel: string;
    soilRecPrefix: string;
    soilSliderLabel: string;
    soilOpenLink: string;
    animalCardTitle: string;
    animalCardSubHw: string;
    animalCardSubDemo: string;
    hwWaiting: string;
    animalHwEmpty: string;
    animalDetectedText: string;
    noAnimalText: string;
    animalSafeDesc: string;
    animalDetectedSuffix: string;
    lastDetectionLabel: string;
    simulateIntrusionBtn: string;
    securityOpenLink: string;
    rainCardTitle: string;
    rainCardSubHw: string;
    rainCardSubDemo: string;
    rainHwEmpty: string;
    rainDetectedText: string;
    noRainText: string;
    rainWarningDesc: string;
    rainClearDesc: string;
    lastRainLabel: string;
    setWeatherClear: string;
    simulateRainBtn: string;
    rainOpenLink: string;
    secCardTitle: string;
    secCardSub: string;
    unreviewedAlerts: string;
    loggedEvents: string;
    secHwDesc: string;
    secDangerDesc: string;
    secWarnDesc: string;
    secSafeDesc: string;
    inspectArduinoLink: string;
    hideArduinoLink: string;
  };
  popup: {
    demoTag: string;
    liveTag: string;
    headline: string;
    detectedSubject: string;
    unidentified: string;
    warningBody: string;
    dateTimeLabel: string;
    sourceLabel: string;
    demoSourceDesc: string;
    liveSourceDesc: string;
    soundMutedNote: string;
    soundActiveNote: string;
    acknowledgeBtn: string;
    viewMonitoringBtn: string;
    hideAria: string;
  };
  alertsPanel: {
    defaultTitle: string;
    rainTitle: string;
    securityTitle: string;
    subtitle: string;
    filters: { all: string; animal: string; rain: string; soil: string };
    clearAcknowledged: string;
    emptyTitle: string;
    emptyDesc: string;
    cols: {
      type: string;
      desc: string;
      dateTime: string;
      source: string;
      status: string;
      action: string;
    };
  };
  soilPage: {
    kicker: string;
    hwNote: string;
    demoNote: string;
    title: string;
    intro: string;
    dryLabel: string;
    dryNote: string;
    moderateLabel: string;
    moderateNote: string;
    wetLabel: string;
    wetNote: string;
    meterTitle: string;
    sensorDisconnected: string;
    soilWord: string;
    sliderLabel: string;
    saveReadingBtn: string;
    recTitle: string;
    hwInfo: string;
    underwaterTitle: string;
    underwaterTips: string[];
    overwaterTitle: string;
    overwaterTips: string[];
    placementTip: string;
    cropTableTitle: string;
    cropTableSub: string;
    cropCols: { crop: string; ideal: string; stage: string; tip: string };
    crops: { crop: string; idealRange: string; criticalStage: string; tip: string }[];
  };
  rainPage: {
    kicker: string;
    title: string;
    intro: string;
    offlineTitle: string;
    detectedTitle: string;
    clearTitle: string;
    offlineDesc: string;
    detectedDesc: string;
    clearDescPrefix: string;
    stopRainBtn: string;
    simulateRainBtn: string;
    activeBannerTag: string;
    activeBannerTitle: string;
    activeBannerDesc: string;
    actionsTitle: string;
    actions: { strong: string; text: string }[];
    harvestTitle: string;
    harvestTips: { title: string; detail: string }[];
  };
  securityPage: {
    kicker: string;
    title: string;
    intro: string;
    offlineTitle: string;
    detectedTitle: string;
    safeTitle: string;
    offlineDesc: string;
    detectedDescMid: string;
    simTitle: string;
    simDesc: string;
    unmuteAlarm: string;
    alarmOn: string;
    animalTypeLabel: string;
    zoneLabel: string;
    triggerBtn: string;
    notePrefix: string;
    noteStrong: string;
    noteSuffix: string;
    guideTitle: string;
    guideSub: string;
    guideCols: { animal: string; window: string; crops: string; action: string };
    guides: {
      animal: AnimalType;
      riskWindow: string;
      targetCrops: string;
      prevention: string;
    }[];
  };
  awarenessPage: {
    kicker: string;
    title: string;
    intro: string;
    allCategory: string;
    categories: Record<string, string>;
    topics: Record<
      string,
      { title: string; summary: string; seasonNote: string; tips: string[] }
    >;
  };
  aboutPage: {
    kicker: string;
    title: string;
    p1: string;
    p2: string;
    ctaBtn: string;
    missionTitle: string;
    missionQuote: string;
    visionTitle: string;
    visionQuote: string;
    sensorsTitle: string;
    sensors: { title: string; desc: string }[];
    roadmapKicker: string;
    roadmapTitle: string;
    roadmapDesc: string;
    roadmapSpecs: string[];
    payloadLabel: string;
  };
  footer: {
    description: string;
    location: string;
    quickNav: string;
    contactTitle: string;
    contactDesc: string;
    namePlaceholder: string;
    contactPlaceholder: string;
    msgPlaceholder: string;
    sendBtn: string;
    errName: string;
    errContact: string;
    errMsg: string;
    successTitle: string;
    successDesc: string;
    sendAnother: string;
    copyright: string;
    separationNote: string;
  };
  toasts: {
    switchedHw: string;
    switchedDemo: string;
    savedSoil: (pct: number) => string;
    rainOn: string;
    rainOff: string;
    fieldSafe: string;
    alertAcked: string;
    clearedAcked: string;
    demoReset: string;
  };
  seedAlerts: Record<string, { title: string; description: string }>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'FarmGuard',
    brandSubtitle: 'Smart Agriculture Protection System',
    tagline: 'Smart Farming. Safe Farming. Sustainable Future.',
    nav: {
      home: 'Home',
      dashboard: 'Dashboard',
      soil: 'Soil Monitoring',
      rain: 'Rain Detection',
      security: 'Farm Security',
      disease: 'Crop Disease Detection',
      planner: 'Smart Farm Planner',
      awareness: 'Farmer Awareness',
      about: 'About Us',
      login: 'Login',
      register: 'Create Account',
      'forgot-password': 'Forgot Password',
      profile: 'Profile',
      admin: 'Admin Panel',
    },
    monitorFarmBtn: 'Monitor Farm',
    openMenuAria: 'Open navigation menu',
    closeMenuAria: 'Close navigation menu',
    common: {
      demoMode: 'Demo Mode',
      hardwareMode: 'Hardware Mode',
      soundMuted: 'Sound Muted',
      soundOn: 'Sound On',
      muteSound: 'Mute Alert Sound',
      unmuteSound: 'Unmute Alert Sound',
      resetDemo: 'Reset Demo',
      openModule: 'Open module',
      safe: 'Safe',
      danger: 'Danger',
      warning: 'Warning',
      normal: 'Normal',
      clear: 'Clear',
      offline: 'Offline',
      protected: 'Protected',
      attention: 'Attention',
      actionNeeded: 'Action Needed',
      demoData: 'Demo Data',
      hardware: 'Hardware',
      notRecorded: 'Not recorded yet',
      invalidDate: 'Invalid date',
      zone: 'Zone',
      reviewed: 'Reviewed',
      acknowledge: 'Acknowledge',
      acknowledged: 'Acknowledged',
      needsReview: 'Needs Review',
      markFieldSafe: 'Mark Field Safe',
      viewEsp32Schema: 'View ESP32 JSON Format',
      hideEsp32Schema: 'Hide Sensor Schema',
      switchToDemo: 'Switch to Demo Mode',
      noLiveSensor: 'No live sensor connected',
    },
    animals: {
      'Wild Boar': 'Wild Boar',
      'Stray Cattle': 'Stray Cattle',
      'Nilgai / Deer': 'Nilgai / Deer',
      Monkey: 'Monkey',
      Peacock: 'Peacock',
    },
    zones: {
      'North Gate – Paddy Plot': 'North Gate – Paddy Plot',
      'East Boundary – Groundnut Field': 'East Boundary – Groundnut Field',
      'West Fence – Chilli & Cotton Block': 'West Fence – Chilli & Cotton Block',
      'South Bund – Solar Pump Area': 'South Bund – Solar Pump Area',
    },
    soilStatus: {
      Dry: 'Dry',
      Moderate: 'Moderate',
      Wet: 'Wet',
    },
    soilRecs: {
      dry: {
        rec: 'Water required',
        detail:
          'Soil moisture is low. Schedule drip or furrow irrigation soon to prevent crop wilting and stress.',
      },
      moderate: {
        rec: 'Soil moisture is sufficient.',
        detail:
          'Root-zone moisture is in a healthy balanced range for most groundnut, chilli, and cotton crops.',
      },
      wet: {
        rec: 'Pause irrigation to prevent waterlogging.',
        detail:
          'Soil is heavily saturated. Hold watering and verify field drainage channels around low-lying beds.',
      },
    },
    alertTypes: {
      animal: 'Animal Alert',
      rain: 'Rain Alert',
      soil: 'Soil Alert',
      security: 'Security Alert',
    },
    home: {
      kicker: 'FarmGuard · Smart Agriculture Protection System for India',
      heroTitle: 'Protect Your Farm. Empower Your Future.',
      heroSubtitle:
        'Smart technology for safer, smarter and sustainable Indian agriculture.',
      heroIntro:
        'FarmGuard helps Indian farmers protect valuable crops from animal intrusion, track soil moisture levels, detect unexpected rainfall, and make confident watering decisions — built for real village fields and ready for Arduino UNO & ESP32 sensors.',
      exploreFeatures: 'Explore Features',
      monitorYourFarm: 'Monitor Your Farm',
      features: {
        dashboard: {
          title: 'Smart Farm Monitoring',
          highlight: 'Unified field status',
          desc: 'View soil, rain, and perimeter alerts together on one calm, easy-to-read dashboard built for mobile and desktop screens.',
        },
        security: {
          title: 'Animal Intrusion Detection',
          highlight: 'Instant alert workflow',
          desc: 'Get immediate visual pop-up warnings, audible alarms, and timestamped logs when animals enter crop boundaries.',
        },
        soil: {
          title: 'Soil Moisture Monitoring',
          highlight: 'Water-saving guidance',
          desc: 'Understand Dry, Moderate, and Wet root-zone conditions with plain recommendations to avoid overwatering or drought stress.',
        },
        rain: {
          title: 'Rain Detection',
          highlight: 'Harvest protection',
          desc: 'Receive early rain alerts so farmers can pause spraying, check drainage bunds, and cover harvested chilli or groundnut crops.',
        },
      },
      demoKicker: 'Interactive Presentation Demo',
      demoTitle: 'See How FarmGuard Alerts Farmers in Real Time',
      demoDesc:
        'Try our clearly labeled Demo Mode to test the prominent animal intrusion pop-up, audible alarm with mute control, timestamped alert log, soil moisture meter, and rain notifications — no physical hardware required during your project presentation.',
      simulateAnimalBtn: 'Simulate Animal Alert',
      openFullDashboard: 'Open Full Dashboard',
      galleryKicker: 'Grounded in Indian Agriculture',
      galleryTitle: 'Built for Andhra Pradesh & Dryland Village Farms',
      visitAwareness: 'Visit Farmer Awareness',
      gallery: [
        {
          title: 'Empowering Farming Families',
          caption:
            'Designed in simple English, Telugu, and Hindi so every farmer in India can read alerts with confidence.',
        },
        {
          title: 'Chilli & Cotton Field Insights',
          caption:
            'Smartphone-ready monitoring keeps growers informed while checking crops across wide plots.',
        },
        {
          title: 'Solar-Powered Sustainable Farming',
          caption:
            'Pairs naturally with solar pumps and drip lines to conserve water and electricity.',
        },
      ],
      howKicker: 'Simple Architecture · Hardware Ready',
      howTitle: 'How FarmGuard Works in the Field',
      howDesc:
        'The dashboard separates demonstration controls from real hardware feeds, making it easy to present today and connect Arduino UNO or ESP32 sensors later.',
      steps: [
        {
          num: 'Step 01',
          title: 'Field Sensors Gather Readings',
          desc: 'Low-cost soil moisture probes, rain-drop modules, and PIR motion sensors placed around farm boundaries detect dry soil, showers, or moving animals.',
        },
        {
          num: 'Step 02',
          title: 'Microcontroller Sends JSON Alerts',
          desc: 'An Arduino UNO or ESP32 module sends clean sensor payloads to the backend API whenever moisture drops, rain starts, or movement crosses the fence line.',
        },
        {
          num: 'Step 03',
          title: 'Farmers Act Fast & Save Resources',
          desc: 'Green, yellow, and red dashboard indicators plus instant animal warning pop-ups help families protect crops, conserve water, and keep harvest safe.',
        },
      ],
      closingTitle: 'Ready to explore every FarmGuard module?',
      closingDesc:
        'Switch between Soil Monitoring, Rain Detection, Farm Security, and Farmer Awareness using the top menu — or jump straight into the interactive Dashboard to run your live presentation demo.',
      aboutBtn: 'About Mission & Vision',
      openDashboardBtn: 'Open Monitoring Dashboard',
    },
    dashboard: {
      kickerHardware: 'Hardware Integration Mode · Awaiting ESP32 / Arduino Feed',
      kickerDemo: 'Interactive Presentation Mode · Simulated Demo Sensors',
      title: 'FarmGuard Smart Dashboard',
      subtitle:
        'Monitor soil moisture, animal intrusion, rainfall alerts, and overall field security. Green means normal, yellow means warning, and red means immediate action needed.',
      hwBannerTitle: 'No Physical Arduino UNO / ESP32 Connected',
      hwBannerDesc:
        'Real-time monitoring values stay blank until an actual sensor node sends verified JSON data through your backend API. Switch back to Demo Mode anytime to present simulated alerts.',
      demoBannerTitle: 'Demo Mode Controls — Clearly Separated from Live Sensors',
      demoBannerDescPrefix: 'Pick an animal and field zone below, then click ',
      demoBannerDescStrong: 'DEMO MODE: Animal Alert',
      demoBannerDescSuffix:
        ' to demonstrate the pop-up warning, siren sound, and alert log during your presentation.',
      demoAnimalAlertBtn: 'DEMO MODE: Animal Alert',
      hwSpecTitle: 'Future Arduino UNO / ESP32 Integration Contract',
      hwSpecDesc:
        'Configure your ESP32 Wi-Fi firmware or backend proxy to POST this JSON format to POST /api/sensors/reading.',
      soilCardTitle: 'A. Soil Moisture Monitoring',
      soilCardSubHw: 'Awaiting soil probe',
      soilCardSubDemo: 'Demo sensor · Root-zone level',
      soilHwEmpty:
        'Connect a capacitive soil moisture probe to Arduino UNO / ESP32 to stream live values.',
      soilVolumetricLabel: 'volumetric moisture (Demo)',
      soilRecPrefix: 'Recommendation:',
      soilSliderLabel: 'Adjust simulated moisture (Demo)',
      soilOpenLink: 'Open Soil Monitoring Page',
      animalCardTitle: 'B. Animal Detection',
      animalCardSubHw: 'Awaiting PIR / Ultrasonic sensor',
      animalCardSubDemo: 'Demo perimeter sensor',
      hwWaiting: 'Waiting for hardware signal',
      animalHwEmpty: 'No animal intrusion sensors are connected right now.',
      animalDetectedText: 'Animal Detected!',
      noAnimalText: 'No Animal Detected',
      animalSafeDesc: 'All monitored field boundaries are clear in Demo Mode.',
      animalDetectedSuffix: 'Please inspect your field immediately.',
      lastDetectionLabel: 'Last Detection Date & Time',
      simulateIntrusionBtn: 'Simulate Intrusion (Demo)',
      securityOpenLink: 'Open Farm Security Page',
      rainCardTitle: 'C. Rain Detection',
      rainCardSubHw: 'Awaiting rain-drop module',
      rainCardSubDemo: 'Demo rainfall sensor',
      rainHwEmpty: 'Connect a rain-drop sensor module to track real precipitation.',
      rainDetectedText: 'Rain Detected',
      noRainText: 'No Rain',
      rainWarningDesc:
        'Warning: Cover drying chilli, groundnut, and paddy bags with waterproof sheets. Pause irrigation and spraying immediately.',
      rainClearDesc:
        'Dry weather status in Demo Mode. Safe to continue harvesting, drying, or scheduled irrigation.',
      lastRainLabel: 'Last Rain Event (Demo)',
      setWeatherClear: 'Set Weather Clear (Demo)',
      simulateRainBtn: 'Simulate Rain Alert (Demo)',
      rainOpenLink: 'Open Rain Detection Page',
      secCardTitle: 'D. Farm Security',
      secCardSub: 'Overall monitoring status',
      unreviewedAlerts: 'Unreviewed Alerts',
      loggedEvents: 'Logged Events',
      secHwDesc:
        'Ready to receive authenticated events from Arduino UNO / ESP32 devices. Click "View ESP32 JSON Format" above for integration details.',
      secDangerDesc:
        'High Priority: An unacknowledged animal intrusion alert is active. Check perimeter zones and acknowledge once verified.',
      secWarnDesc:
        'Notice: Soil or rain conditions need farmer attention. Check the alert list below for clear steps.',
      secSafeDesc: 'All simulated farm zones look calm and healthy. Last update:',
      inspectArduinoLink: 'Inspect Arduino / ESP32 Integration',
      hideArduinoLink: 'Hide Arduino / ESP32 Payload',
    },
    popup: {
      demoTag: 'Demo Mode Alert · Simulated Detection',
      liveTag: 'Live Hardware Sensor Alert',
      headline: '⚠️ WARNING! ANIMAL DETECTED IN YOUR FARM!',
      detectedSubject: 'Detected Subject',
      unidentified: 'Unidentified Animal',
      warningBody:
        'An animal may be entering your agricultural field. Please check your farm immediately.',
      dateTimeLabel: 'Detection Date & Time',
      sourceLabel: 'Signal Source',
      demoSourceDesc: 'Demo Simulation (Not Live Hardware)',
      liveSourceDesc: 'Connected Field Sensor',
      soundMutedNote: 'Sound muted',
      soundActiveNote: 'Alert alarm active',
      acknowledgeBtn: 'Acknowledge Alert',
      viewMonitoringBtn: 'View Farm Monitoring',
      hideAria: 'Hide alert popup',
    },
    alertsPanel: {
      defaultTitle: 'Recent Alerts and Monitoring History',
      rainTitle: 'Rain Detection History',
      securityTitle: 'Animal Detection & Security History',
      subtitle:
        'Track alert types, exact timestamps, and review status. Demonstration records are clearly labeled as Demo.',
      filters: { all: 'All Events', animal: 'Animal', rain: 'Rain', soil: 'Soil' },
      clearAcknowledged: 'Clear Acknowledged',
      emptyTitle: 'No alerts in this view',
      emptyDesc:
        'Your monitoring history is clear for this filter. Use Demo Mode on the dashboard or security page to test an animal or rain alert.',
      cols: {
        type: 'Alert Type',
        desc: 'Description',
        dateTime: 'Date & Time',
        source: 'Source',
        status: 'Status',
        action: 'Action',
      },
    },
    soilPage: {
      kicker: 'Soil Moisture Monitoring',
      hwNote: 'Hardware Mode (Not Connected)',
      demoNote: 'Demo Simulation',
      title: 'Water Only When Your Soil Needs It',
      intro:
        'Healthy crops depend on balanced moisture at the root zone. FarmGuard turns sensor readings into plain Dry, Moderate, or Wet guidance so farmers avoid both drought stress and wasteful overwatering.',
      dryLabel: 'Dry',
      dryNote: 'Water required',
      moderateLabel: 'Moderate',
      moderateNote: 'Optimal range',
      wetLabel: 'Wet',
      wetNote: 'Hold watering',
      meterTitle: 'Visual Soil Moisture Meter',
      sensorDisconnected: 'Sensor not connected',
      soilWord: 'Soil',
      sliderLabel: 'Simulate soil reading (Demo)',
      saveReadingBtn: 'Save Current Demo Reading to History',
      recTitle: 'Water Requirement Recommendation',
      hwInfo:
        'No hardware soil moisture probe is currently streaming data. Switch to Demo Mode from the top dashboard controls to explore live recommendations.',
      underwaterTitle: 'Preventing Underwatering',
      underwaterTips: [
        'Stops leaf wilting during peak flowering and pod fill.',
        'Helps young roots absorb soil nutrients efficiently.',
        'Protects yields during dry spells in Rayalaseema.',
      ],
      overwaterTitle: 'Preventing Overwatering',
      overwaterTips: [
        'Saves borewell water and lowers pump electricity use.',
        'Reduces root rot and fungal disease risk.',
        'Stops fertilizers from washing below the root zone.',
      ],
      placementTip:
        'Tip for farmers: Place capacitive moisture sensors 10–15 cm deep near the active root zone, away from direct drip emitters for accurate readings.',
      cropTableTitle: 'Typical Moisture Guide for Andhra Pradesh Crops',
      cropTableSub:
        'Reference ranges vary by soil type (red loamy vs. black cotton) and local weather.',
      cropCols: {
        crop: 'Crop',
        ideal: 'Ideal Moisture',
        stage: 'Critical Growth Stage',
        tip: 'Practical Tip',
      },
      crops: [
        {
          crop: 'Groundnut',
          idealRange: '45% – 65%',
          criticalStage: 'Flowering & pod pegging',
          tip: 'Avoid standing water near pods; light, even moisture yields healthier kernels.',
        },
        {
          crop: 'Paddy (Rice)',
          idealRange: '65% – 85%',
          criticalStage: 'Transplanting & panicle initiation',
          tip: 'Alternate wetting and drying saves irrigation water without harming grain yield.',
        },
        {
          crop: 'Red Chilli',
          idealRange: '45% – 60%',
          criticalStage: 'Flowering & fruit setting',
          tip: 'Excess moisture encourages root rot; drip irrigation keeps leaves dry and healthy.',
        },
        {
          crop: 'Cotton',
          idealRange: '40% – 60%',
          criticalStage: 'Square formation & boll filling',
          tip: 'Deep root zones allow spaced watering; monitor top 15 cm before irrigating.',
        },
      ],
    },
    rainPage: {
      kicker: 'Rain Detection & Harvest Safety',
      title: 'Prepare Earlier When Rain Arrives',
      intro:
        'Sudden showers can interrupt spraying, flood low-lying plots, and damage freshly harvested crops left out to dry. FarmGuard monitors rain-drop sensor triggers and alerts farmers immediately.',
      offlineTitle: 'Rain Sensor Offline',
      detectedTitle: 'Rain Detected (Demo Alert)',
      clearTitle: 'No Rain Detected (Demo)',
      offlineDesc: 'No physical rain-drop sensor module is connected yet.',
      detectedDesc: 'Cover harvested crops now and pause irrigation or spraying.',
      clearDescPrefix: 'Last recorded rain event:',
      stopRainBtn: 'Stop Rain Demo',
      simulateRainBtn: 'Simulate Rain',
      activeBannerTag: 'Demo Mode Rainfall Notification',
      activeBannerTitle: 'Rain Detected — Take Immediate Field Precautions',
      activeBannerDesc:
        'Move harvested produce under cover, switch off irrigation pumps, and hold fertilizer or pesticide applications until leaves dry.',
      actionsTitle: 'Farmer Actions During Rainfall',
      actions: [
        {
          strong: 'Pause Irrigation:',
          text: 'Turn off borewell or drip pumps to save water and electricity.',
        },
        {
          strong: 'Delay Spraying:',
          text: 'Rain washes away pesticides and foliar nutrients before plants absorb them.',
        },
        {
          strong: 'Check Electricals:',
          text: 'Keep motor starters, solar inverters, and sensor boxes sealed from splashing rain.',
        },
        {
          strong: 'Capture Runoff:',
          text: 'Direct excess rainwater into farm ponds or percolation trenches for dry-season irrigation.',
        },
      ],
      harvestTitle: 'Protecting Harvested Crops from Unexpected Rain',
      harvestTips: [
        {
          title: 'Cover Drying Yards Quickly',
          detail:
            'Keep waterproof tarpaulin sheets rolled beside red chilli, paddy, and groundnut drying spots so one person can cover heaps within minutes.',
        },
        {
          title: 'Elevate Grain & Pod Bags',
          detail:
            'Stack harvested gunny bags on wooden pallets, bamboo frames, or brick layers at least 15 cm above the floor to prevent rainwater seepage.',
        },
        {
          title: 'Keep Drainage Channels Clear',
          detail:
            'Remove leaves and silt from field bund outlets before rain arrives so standing water does not spoil standing crops or cause root rot.',
        },
        {
          title: 'Dry Thoroughly Before Storage',
          detail:
            'After rain passes, turn damp pods or chillies in open airflow before sealing bags to stop mould and aflatoxin buildup.',
        },
      ],
    },
    securityPage: {
      kicker: 'Farm Security & Animal Intrusion Monitoring',
      title: 'Protect Crops Safely Around the Clock',
      intro:
        'Wildlife and stray cattle can damage months of hard work in a single night. FarmGuard pairs humane detection sensors with loud warning alerts so farmers can respond quickly without harming animals.',
      offlineTitle: 'Perimeter Sensors Offline',
      detectedTitle: 'Animal Detected!',
      safeTitle: 'No Animal Detected',
      offlineDesc: 'Connect PIR or ultrasonic detectors via Arduino UNO / ESP32.',
      detectedDescMid: 'spotted at',
      simTitle: 'Animal Intrusion Simulator (Demo Mode)',
      simDesc:
        'Demonstrate how FarmGuard immediately shows a red warning pop-up, triggers sound alarm, and writes a timestamped event to Alert History.',
      unmuteAlarm: 'Unmute Alarm',
      alarmOn: 'Alarm Sound On',
      animalTypeLabel: 'Animal Type',
      zoneLabel: 'Field Boundary Zone',
      triggerBtn: 'Trigger Demo Alert',
      notePrefix: 'Note: Alerts created here are marked as ',
      noteStrong: 'Demo Data',
      noteSuffix: ' and are never mixed with real hardware sensor events.',
      guideTitle: 'Farm Safety & Humane Deterrence Guide',
      guideSub:
        'Non-lethal methods recommended for rural Indian farms to protect both crops and wildlife.',
      guideCols: {
        animal: 'Animal Type',
        window: 'Common Risk Window',
        crops: 'Vulnerable Crops',
        action: 'Safe Preventive Action',
      },
      guides: [
        {
          animal: 'Wild Boar',
          riskWindow: 'Late evening & night',
          targetCrops: 'Groundnut, paddy, maize',
          prevention:
            'Solar fencing, perimeter PIR motion sensors, buzzer alarms, and trenching along edges.',
        },
        {
          animal: 'Stray Cattle',
          riskWindow: 'Early morning & dusk',
          targetCrops: 'Paddy, fodder, vegetables',
          prevention:
            'Sturdy bio-fencing (agave/thorny hedges), gate sensors, and SMS/sound alert checks.',
        },
        {
          animal: 'Nilgai / Deer',
          riskWindow: 'Dawn & late night',
          targetCrops: 'Pulses, cotton, young shoots',
          prevention:
            'Non-lethal flashing solar LED lights triggered by ultrasonic or infrared detectors.',
        },
        {
          animal: 'Monkey',
          riskWindow: 'Morning & midday',
          targetCrops: 'Chilli, fruits, groundnut',
          prevention:
            'Sound repellers with changing frequencies and active daytime perimeter patrols.',
        },
        {
          animal: 'Peacock',
          riskWindow: 'Sunrise & sunset',
          targetCrops: 'Freshly sown seeds & pods',
          prevention:
            'Humane reflective ribbons and acoustic deterrents — never harm protected wildlife.',
        },
      ],
    },
    awarenessPage: {
      kicker: 'Farmer Awareness & Learning Hub',
      title: 'Practical Knowledge for Sustainable Indian Farming',
      intro:
        'Clear, everyday guidance covering water conservation, soil care, humane crop protection, rainfall readiness, and affordable farm technology.',
      allCategory: 'All',
      categories: {
        'Water Conservation': 'Water Conservation',
        'Soil Health': 'Soil Health',
        'Crop Protection': 'Crop Protection',
        'Rain Protection': 'Rain Protection',
        'Sustainable Farming': 'Sustainable Farming',
        'Smart Technology': 'Smart Technology',
      },
      topics: {
        'water-conservation': {
          title: 'Use Drip & Mulching to Cut Water Loss',
          summary:
            'Simple irrigation habits help dryland farms in regions like Anantapur and Kurnool stretch scarce borewell and pond water through dry spells.',
          seasonNote: 'Rabi & Kharif Dry Spells',
          tips: [
            'Irrigate early morning or evening so less water evaporates in strong sun.',
            'Use drip lines for chilli, cotton, and groundnut to wet only the root zone.',
            'Cover bare soil with dry crop residue (mulch) to keep moisture locked longer.',
            'Check soil moisture before turning on the motor instead of watering by fixed habit.',
          ],
        },
        'soil-health': {
          title: 'Protect Living Soil for Stronger Harvests',
          summary:
            'Healthy soil holds rainwater like a sponge, resists erosion during heavy showers, and feeds crops naturally with less chemical input.',
          seasonNote: 'Pre-Sowing Preparation',
          tips: [
            'Test soil pH and nutrients before sowing so fertilizers are applied accurately.',
            'Mix farmyard manure or vermicompost into red and black soils each season.',
            'Rotate legumes such as groundnut or red gram with cereals to restore nitrogen.',
            'Avoid over-tilling dry fields to reduce wind and topsoil loss.',
          ],
        },
        'crop-protection': {
          title: 'Combine Humane Wildlife Deterrence with Scouting',
          summary:
            'Early detection of stray cattle, wild boar, or birds reduces overnight crop loss while keeping both farmers and local wildlife safe.',
          seasonNote: 'Pod & Grain Maturity Stage',
          tips: [
            'Install motion-triggered sound or LED lights around vulnerable entry paths.',
            'Walk field borders regularly to spot footprints, fence gaps, or burrow holes.',
            'Keep boundary hedges and solar fence wires clear of tall weeds.',
            'Use neem-based sprays and pheromone traps to manage insect pests sustainably.',
          ],
        },
        'rain-protection': {
          title: 'Guard Harvested Crops from Sudden Showers',
          summary:
            'Unexpected rainfall during drying or harvest can spoil chilli, groundnut pods, and paddy grain within hours unless prepared early.',
          seasonNote: 'Monsoon & Harvest Window',
          tips: [
            'Keep waterproof tarpaulin sheets ready beside drying yards and storage sheds.',
            'Stack harvested grain bags on raised wooden pallets or bricks above ground water.',
            'Clear field drainage bunds before heavy rain warnings to avoid waterlogging.',
            'Delay fertilizer or pesticide spraying when a rain alert is active.',
          ],
        },
        'sustainable-farming': {
          title: 'Intercropping & Clean Energy Lower Farm Risk',
          summary:
            'Growing companion crops and adopting solar pumps reduces diesel costs and ensures families still earn income even if one crop faces weather stress.',
          seasonNote: 'Year-Round Resilience',
          tips: [
            'Intercrop groundnut with red gram to shelter soil and diversify harvests.',
            'Store rainwater runoff in small farm ponds for critical crop stages.',
            'Use solar-powered pumps and fencing lights to lower electricity dependency.',
            'Maintain simple seasonal logs of sowing dates, inputs, and irrigation.',
          ],
        },
        'smart-technology': {
          title: 'Affordable Field Sensors for Every Village Farm',
          summary:
            'Low-cost microcontrollers like Arduino UNO and ESP32 connect soil, rain, and motion sensors to a farmer-friendly mobile screen.',
          seasonNote: 'DICE Hardware Integration',
          tips: [
            'Capacitive soil probes resist rust better than basic exposed metal sensors.',
            'Rain-drop modules trigger instant alerts so drying crops can be covered quickly.',
            'PIR infrared and ultrasonic sensors detect movement along field boundaries.',
            'ESP32 Wi-Fi modules can push live JSON readings straight to this dashboard.',
          ],
        },
      },
    },
    aboutPage: {
      kicker: 'About FarmGuard',
      title: 'Affordable Smart Technology Built for Village Fields',
      p1: 'FarmGuard is a smart agriculture protection system created for Indian farmers — especially smallholder and dryland farming families who depend on every harvest for their livelihood.',
      p2: 'Rather than overwhelming users with complex engineering jargon, FarmGuard translates sensor readings into simple colors, plain sentences, and instant alerts that anyone can act upon from a phone or laptop.',
      ctaBtn: 'Try the Dashboard',
      missionTitle: 'Our Mission',
      missionQuote:
        '“To support Indian farmers by combining affordable technology with practical agricultural solutions.”',
      visionTitle: 'Our Vision',
      visionQuote:
        '“Building safer, smarter and more sustainable farms for the future.”',
      sensorsTitle: 'How Smart Sensors Protect Water, Soil & Harvest',
      sensors: [
        {
          title: 'Soil Moisture Probes Save Scarce Water',
          desc: 'Checking real root-zone moisture stops guesswork irrigation so farmers conserve borewell and pond water during dry spells.',
        },
        {
          title: 'PIR & Ultrasonic Modules Stop Crop Losses',
          desc: 'Early movement detection along field edges triggers immediate dashboard pop-ups, alarms, and humane flashing lights.',
        },
        {
          title: 'Rain-Drop Sensors Guard Harvested Produce',
          desc: 'Timely rain alerts give families precious minutes to cover drying chillies, groundnuts, and paddy grain before soaking.',
        },
      ],
      roadmapKicker: 'DICE Project Hardware Roadmap',
      roadmapTitle: 'Ready for Arduino UNO & ESP32 Integration',
      roadmapDesc:
        'This website keeps Demo Mode strictly separated from live hardware data. When your physical prototype is ready, connect a soil moisture probe, rain module, and PIR motion detector to an ESP32 or Arduino UNO with Wi-Fi and push readings in the standard JSON schema shown here.',
      roadmapSpecs: [
        '· Microcontroller: Arduino UNO / ESP32 DevKit',
        '· Sensors: Capacitive Soil Probe · Rain Module · PIR HC-SR501',
        '· Power: 5V Regulated Adapter or Small Solar Panel + Battery',
      ],
      payloadLabel: 'Expected Hardware Sensor Payload',
    },
    footer: {
      description:
        'A smart agricultural monitoring and awareness platform built for Indian farmers to protect crops from animal intrusion, track soil moisture, and respond quickly to unexpected rainfall. Structured for seamless Arduino UNO and ESP32 sensor integration.',
      location: 'Andhra Pradesh · India (DICE Project Presentation)',
      quickNav: 'Quick Navigation',
      contactTitle: 'Contact Project Team',
      contactDesc:
        'Questions about the FarmGuard system, sensor setup, or DICE demo? Leave a note below. (Local demo form — no external email is sent.)',
      namePlaceholder: 'Your name',
      contactPlaceholder: 'Phone or email',
      msgPlaceholder: 'Write your question about FarmGuard...',
      sendBtn: 'Send Message',
      errName: 'Please enter your name.',
      errContact: 'Please enter a valid email address or phone number.',
      errMsg: 'Please write a short message or question.',
      successTitle: 'Message recorded',
      successDesc:
        'Thank you for reaching out to the FarmGuard team. You can send another inquiry anytime.',
      sendAnother: 'Send another message',
      copyright: 'FarmGuard – Smart Agriculture Protection System. All rights reserved.',
      separationNote:
        'Demo simulation mode clearly separated from live hardware sensor feeds.',
    },
    toasts: {
      switchedHw: 'Switched to Hardware Mode (awaiting Arduino / ESP32 connection).',
      switchedDemo: 'Switched to Demo Mode.',
      savedSoil: (pct) => `Saved demo soil reading (${pct}%).`,
      rainOn: 'Rain alert simulated (Demo Mode).',
      rainOff: 'Rain sensor cleared (Demo Mode).',
      fieldSafe: 'Field marked safe in Demo Mode.',
      alertAcked: 'Alert acknowledged and saved to history.',
      clearedAcked: 'Cleared acknowledged alerts.',
      demoReset: 'Demo readings and sample alerts reset.',
    },
    seedAlerts: {
      'demo-seed-1': {
        title: 'Soil Moisture Healthy (Demo)',
        description:
          'Sample reading at 54% indicates balanced moisture across the East Boundary Groundnut Field.',
      },
      'demo-seed-2': {
        title: 'Light Shower Detected (Demo)',
        description:
          'Sample rain sensor trigger recorded earlier. Farmers advised to cover harvested chilli sacks.',
      },
      'demo-seed-3': {
        title: 'Sample Wild Boar Detection (Demo)',
        description:
          'Demonstration alert showing how FarmGuard logs timestamped perimeter movement near crop rows.',
      },
    },
  },

  te: {
    brandName: 'ఫార్మ్‌గార్డ్',
    brandSubtitle: 'స్మార్ట్ వ్యవసాయ రక్షణ వ్యవస్థ',
    tagline: 'స్మార్ట్ వ్యవసాయం. సురక్షిత వ్యవసాయం. సుస్థిర భవిష్యత్తు.',
    nav: {
      home: 'హోమ్',
      dashboard: 'డ్యాష్‌బోర్డ్',
      soil: 'నేల పర్యవేక్షణ',
      rain: 'వర్షం గుర్తింపు',
      security: 'పొలం భద్రత',
      disease: 'పంట వ్యాధి గుర్తింపు',
      planner: 'స్మార్ట్ ఫార్మ్ ప్లానర్',
      awareness: 'రైతు అవగాహన',
      about: 'మా గురించి',
      login: 'లాగిన్',
      register: 'ఖాతా సృష్టించండి',
      'forgot-password': 'పాస్‌వర్డ్ మర్చిపోయారా',
      profile: 'ప్రొఫైల్',
      admin: 'అడ్మిన్ ప్యానెల్',
    },
    monitorFarmBtn: 'పొలాన్ని చూడండి',
    openMenuAria: 'నావిగేషన్ మెనూ తెరవండి',
    closeMenuAria: 'నావిగేషన్ మెనూ మూసివేయండి',
    common: {
      demoMode: 'డెమో మోడ్',
      hardwareMode: 'హార్డ్‌వేర్ మోడ్',
      soundMuted: 'శబ్దం ఆఫ్‌లో ఉంది',
      soundOn: 'శబ్దం ఆన్‌లో ఉంది',
      muteSound: 'హెచ్చరిక శబ్దం ఆపండి',
      unmuteSound: 'హెచ్చరిక శబ్దం ఆన్ చేయండి',
      resetDemo: 'డెమో రీసెట్',
      openModule: 'విభాగం తెరవండి',
      safe: 'సురక్షితం',
      danger: 'ప్రమాదం',
      warning: 'హెచ్చరిక',
      normal: 'సాధారణం',
      clear: 'నిర్మలం',
      offline: 'ఆఫ్‌లైన్',
      protected: 'రక్షితం',
      attention: 'శ్రద్ధ అవసరం',
      actionNeeded: 'తక్షణ చర్య',
      demoData: 'డెమో డేటా',
      hardware: 'హార్డ్‌వేర్',
      notRecorded: 'ఇంకా నమోదు కాలేదు',
      invalidDate: 'చెల్లని తేదీ',
      zone: 'ప్రాంతం',
      reviewed: 'సమీక్షించబడింది',
      acknowledge: 'నిర్ధారించండి',
      acknowledged: 'నిర్ధారించబడింది',
      needsReview: 'సమీక్ష అవసరం',
      markFieldSafe: 'పొలం సురక్షితమని గుర్తించండి',
      viewEsp32Schema: 'ESP32 JSON ఫార్మాట్ చూడండి',
      hideEsp32Schema: 'సెన్సార్ స్కీమా దాచండి',
      switchToDemo: 'డెమో మోడ్‌కు మారండి',
      noLiveSensor: 'లైవ్ సెన్సార్ కనెక్ట్ కాలేదు',
    },
    animals: {
      'Wild Boar': 'అడవి పంది',
      'Stray Cattle': 'వీధి పశువులు',
      'Nilgai / Deer': 'నీల్‌గాయ్ / జింక',
      Monkey: 'కోతి',
      Peacock: 'నెమలి',
    },
    zones: {
      'North Gate – Paddy Plot': 'ఉత్తర గేట్ – వరి పొలం',
      'East Boundary – Groundnut Field': 'తూర్పు సరిహద్దు – వేరుశెనగ పొలం',
      'West Fence – Chilli & Cotton Block': 'పడమర కంచె – మిర్చి & పత్తి భాగం',
      'South Bund – Solar Pump Area': 'దక్షిణ గట్టు – సోలార్ పంప్ ప్రాంతం',
    },
    soilStatus: {
      Dry: 'పొడిగా ఉంది',
      Moderate: 'సమతుల్యంగా ఉంది',
      Wet: 'తడిగా ఉంది',
    },
    soilRecs: {
      dry: {
        rec: 'నీరు అవసరం',
        detail:
          'నేలలో తేమ తక్కువగా ఉంది. పంట వాడిపోకుండా త్వరగా డ్రిప్ లేదా కాలువ నీటిపారుదల అందించండి.',
      },
      moderate: {
        rec: 'నేల తేమ సరిపోతుంది.',
        detail:
          'వేరుశెనగ, మిర్చి మరియు పత్తి పంటలకు వేర్ల వద్ద తేమ ఆరోగ్యకరమైన స్థాయిలో ఉంది.',
      },
      wet: {
        rec: 'నీరు నిలిచిపోకుండా నీటిపారుదల ఆపండి.',
        detail:
          'నేలలో తేమ ఎక్కువగా ఉంది. నీరు పెట్టడం ఆపి, పల్లపు ప్రాంతాల్లో డ్రైనేజీ కాలువలు పరిశీలించండి.',
      },
    },
    alertTypes: {
      animal: 'జంతు హెచ్చరిక',
      rain: 'వర్షం హెచ్చరిక',
      soil: 'నేల హెచ్చరిక',
      security: 'భద్రతా హెచ్చరిక',
    },
    home: {
      kicker: 'ఫార్మ్‌గార్డ్ · భారతదేశం కోసం స్మార్ట్ వ్యవసాయ రక్షణ వ్యవస్థ',
      heroTitle: 'మీ పొలాన్ని రక్షించుకోండి. మీ భవిష్యత్తును బలపరచుకోండి.',
      heroSubtitle:
        'సురక్షితమైన, స్మార్ట్ మరియు సుస్థిరమైన భారతీయ వ్యవసాయం కోసం ఆధునిక సాంకేతికత.',
      heroIntro:
        'జంతువుల ప్రవేశం నుండి పంటలను రక్షించడం, నేల తేమను గమనించడం, అకస్మాత్తుగా వచ్చే వర్షాలను గుర్తించడం మరియు సరైన నీటిపారుదల నిర్ణయాలు తీసుకోవడంలో ఫార్మ్‌గార్డ్ రైతులకు సహాయపడుతుంది.',
      exploreFeatures: 'ఫీచర్లను చూడండి',
      monitorYourFarm: 'మీ పొలాన్ని పర్యవేక్షించండి',
      features: {
        dashboard: {
          title: 'స్మార్ట్ పొలం పర్యవేక్షణ',
          highlight: 'ఒకే చోట అన్ని వివరాలు',
          desc: 'మొబైల్ మరియు కంప్యూటర్‌లో సులభంగా చదివేలా నేల, వర్షం మరియు పొలం భద్రతా హెచ్చరికలను ఒకే డ్యాష్‌బోర్డ్‌లో చూడండి.',
        },
        security: {
          title: 'జంతువుల ప్రవేశ గుర్తింపు',
          highlight: 'తక్షణ హెచ్చరిక వ్యవస్థ',
          desc: 'పంట సరిహద్దుల్లో జంతువులు ప్రవేశించినప్పుడు వెంటనే పాప్-అప్ హెచ్చరిక, అలారం శబ్దం మరియు సమయ నమోదు పొందండి.',
        },
        soil: {
          title: 'నేల తేమ పర్యవేక్షణ',
          highlight: 'నీటి పొదుపు మార్గదర్శనం',
          desc: 'నేల పొడి, సమతుల్యం లేదా తడి స్థితిని సరళంగా తెలుసుకుని అధిక నీరు లేదా ఎండ ఒత్తిడిని నివారించండి.',
        },
        rain: {
          title: 'వర్షం గుర్తింపు',
          highlight: 'పంట రక్షణ',
          desc: 'ముందస్తు వర్షపు హెచ్చరికలతో మందుల పిచికారీ ఆపండి మరియు కోసిన మిర్చి, వేరుశెనగ పంటలను కప్పి ఉంచండి.',
        },
      },
      demoKicker: 'ఇంటరాక్టివ్ ప్రదర్శన డెమో',
      demoTitle: 'ఫార్మ్‌గార్డ్ రైతులను ఎలా హెచ్చరిస్తుందో చూడండి',
      demoDesc:
        'జంతు హెచ్చరిక పాప్-అప్, మ్యూట్ బటన్‌తో అలారం శబ్దం, సమయ నమోదు, నేల తేమ మీటర్ మరియు వర్ష సూచనలను పరీక్షించడానికి డెమో మోడ్‌ను ప్రయత్నించండి.',
      simulateAnimalBtn: 'జంతు హెచ్చరిక డెమో',
      openFullDashboard: 'డ్యాష్‌బోర్డ్ తెరవండి',
      galleryKicker: 'భారతీయ వ్యవసాయం కోసం రూపొందించబడింది',
      galleryTitle: 'ఆంధ్రప్రదేశ్ & వర్షాధార గ్రామ పొలాల కోసం',
      visitAwareness: 'రైతు అవగాహనకు వెళ్లండి',
      gallery: [
        {
          title: 'రైతు కుటుంబాలకు అండగా',
          caption:
            'ఇంగ్లీష్, తెలుగు మరియు హిందీ భాషలలో సులభంగా అర్థమయ్యేలా హెచ్చరికలను రూపొందించాము.',
        },
        {
          title: 'మిర్చి & పత్తి పొలాల పర్యవేక్షణ',
          caption:
            'స్మార్ట్‌ఫోన్‌తో ఎక్కడి నుంచైనా పంటలు మరియు సరిహద్దుల పరిస్థితిని తెలుసుకోండి.',
        },
        {
          title: 'సౌరశక్తితో సుస్థిర వ్యవసాయం',
          caption:
            'నీరు మరియు విద్యుత్ ఆదా చేయడానికి సోలార్ పంపులు మరియు డ్రిప్ సిస్టమ్స్‌తో సులభంగా జతపడుతుంది.',
        },
      ],
      howKicker: 'సరళమైన రూపకల్పన · హార్డ్‌వేర్ సిద్ధం',
      howTitle: 'పొలంలో ఫార్మ్‌గార్డ్ ఎలా పనిచేస్తుంది',
      howDesc:
        'డెమో నియంత్రణలను అసలు హార్డ్‌వేర్ డేటా నుండి వేరుగా ఉంచింది కాబట్టి నేడు ప్రదర్శనకు, రేపు Arduino UNO / ESP32 కనెక్షన్‌కు సులభంగా వాడవచ్చు.',
      steps: [
        {
          num: 'దశ 01',
          title: 'సెన్సార్లు వివరాలు సేకరిస్తాయి',
          desc: 'తక్కువ ఖర్చు నేల తేమ సెన్సార్, వర్ష సెన్సార్ మరియు PIR మోషన్ సెన్సార్లు పొలం పరిస్థితిని గుర్తిస్తాయి.',
        },
        {
          num: 'దశ 02',
          title: 'మైక్రోకంట్రోలర్ డేటా పంపుతుంది',
          desc: 'Arduino UNO లేదా ESP32 మాడ్యూల్ తేమ తగ్గినప్పుడు, వర్షం వచ్చినప్పుడు లేదా జంతువు కదిలినప్పుడు JSON హెచ్చరికను పంపుతుంది.',
        },
        {
          num: 'దశ 03',
          title: 'రైతులు వెంటనే చర్య తీసుకుంటారు',
          desc: 'ఆకుపచ్చ, పసుపు మరియు ఎరుపు సూచికలు, అలారం పాప్-అప్‌ల ద్వారా పంటలను మరియు నీటిని కాపాడుకోవచ్చు.',
        },
      ],
      closingTitle: 'అన్ని ఫార్మ్‌గార్డ్ విభాగాలను చూడటానికి సిద్ధమా?',
      closingDesc:
        'పైన ఉన్న మెనూ ద్వారా నేల పర్యవేక్షణ, వర్షం గుర్తింపు, పొలం భద్రత మరియు రైతు అవగాహన పేజీలకు వెళ్లండి.',
      aboutBtn: 'లక్ష్యం & దృక్పథం',
      openDashboardBtn: 'పర్యవేక్షణ డ్యాష్‌బోర్డ్ తెరవండి',
    },
    dashboard: {
      kickerHardware: 'హార్డ్‌వేర్ మోడ్ · ESP32 / Arduino కనెక్షన్ కోసం వేచి ఉంది',
      kickerDemo: 'ఇంటరాక్టివ్ ప్రదర్శన మోడ్ · అనుకరించిన డెమో సెన్సార్లు',
      title: 'ఫార్మ్‌గార్డ్ స్మార్ట్ డ్యాష్‌బోర్డ్',
      subtitle:
        'నేల తేమ, జంతు ప్రవేశం, వర్ష హెచ్చరికలు మరియు మొత్తం భద్రతను గమనించండి. ఆకుపచ్చ సాధారణం, పసుపు హెచ్చరిక, ఎరుపు తక్షణ చర్య.',
      hwBannerTitle: 'భౌతిక Arduino UNO / ESP32 కనెక్ట్ కాలేదు',
      hwBannerDesc:
        'నిజమైన సెన్సార్ నుండి డేటా వచ్చే వరకు విలువలు ఖాళీగా ఉంటాయి. ప్రదర్శన కోసం ఎప్పుడైనా డెమో మోడ్‌కు మారండి.',
      demoBannerTitle: 'డెమో మోడ్ నియంత్రణలు — అసలు సెన్సార్ల నుండి వేరుగా',
      demoBannerDescPrefix: 'క్రింద జంతువు మరియు ప్రాంతాన్ని ఎంచుకుని, ',
      demoBannerDescStrong: 'డెమో మోడ్: జంతు హెచ్చరిక',
      demoBannerDescSuffix: ' బటన్‌ను నొక్కి పాప్-అప్ మరియు అలారం పరీక్షించండి.',
      demoAnimalAlertBtn: 'డెమో మోడ్: జంతు హెచ్చరిక',
      hwSpecTitle: 'భవిష్యత్ Arduino UNO / ESP32 ఇంటిగ్రేషన్ ఫార్మాట్',
      hwSpecDesc:
        'మీ ESP32 లేదా Arduino Wi-Fi పరికరం నుండి POST /api/sensors/reading కు ఈ JSON డేటాను పంపండి.',
      soilCardTitle: 'A. నేల తేమ పర్యవేక్షణ',
      soilCardSubHw: 'నేల సెన్సార్ కోసం వేచి ఉంది',
      soilCardSubDemo: 'డెమో సెన్సార్ · వేర్ల స్థాయి',
      soilHwEmpty:
        'లైవ్ విలువలను చూడటానికి నేల తేమ సెన్సార్‌ను Arduino UNO / ESP32 కు కనెక్ట్ చేయండి.',
      soilVolumetricLabel: 'తేమ శాతం (డెమో)',
      soilRecPrefix: 'సూచన:',
      soilSliderLabel: 'డెమో తేమను మార్చండి',
      soilOpenLink: 'నేల పర్యవేక్షణ పేజీ తెరవండి',
      animalCardTitle: 'B. జంతువుల గుర్తింపు',
      animalCardSubHw: 'PIR / అల్ట్రాసోనిక్ సెన్సార్ కోసం వేచి ఉంది',
      animalCardSubDemo: 'డెమో సరిహద్దు సెన్సార్',
      hwWaiting: 'హార్డ్‌వేర్ సిగ్నల్ కోసం వేచి ఉంది',
      animalHwEmpty: 'ప్రస్తుతం ఏ జంతు గుర్తింపు సెన్సార్ కనెక్ట్ కాలేదు.',
      animalDetectedText: 'జంతువు గుర్తించబడింది!',
      noAnimalText: 'జంతువు కనిపించలేదు',
      animalSafeDesc: 'డెమో మోడ్‌లో అన్ని పొలం సరిహద్దులు సురక్షితంగా ఉన్నాయి.',
      animalDetectedSuffix: 'దయచేసి వెంటనే మీ పొలాన్ని తనిఖీ చేయండి.',
      lastDetectionLabel: 'చివరి గుర్తింపు తేదీ & సమయం',
      simulateIntrusionBtn: 'జంతు ప్రవేశ డెమో',
      securityOpenLink: 'పొలం భద్రత పేజీ తెరవండి',
      rainCardTitle: 'C. వర్షం గుర్తింపు',
      rainCardSubHw: 'వర్షం సెన్సార్ కోసం వేచి ఉంది',
      rainCardSubDemo: 'డెమో వర్ష సెన్సార్',
      rainHwEmpty: 'వర్షాన్ని గుర్తించడానికి రైన్-డ్రాప్ సెన్సార్ కనెక్ట్ చేయండి.',
      rainDetectedText: 'వర్షం గుర్తించబడింది',
      noRainText: 'వర్షం లేదు',
      rainWarningDesc:
        'హెచ్చరిక: ఆరబెట్టిన మిర్చి, వేరుశెనగ మరియు ధాన్యాన్ని టార్పాలిన్‌తో కప్పండి. నీరు పెట్టడం మరియు పిచికారీ ఆపండి.',
      rainClearDesc:
        'డెమో మోడ్‌లో వాతావరణం నిర్మలంగా ఉంది. సాధారణ వ్యవసాయ పనులు కొనసాగించవచ్చు.',
      lastRainLabel: 'చివరి వర్షం నమోదు (డెమో)',
      setWeatherClear: 'వర్షం ఆగిందని సెట్ చేయండి',
      simulateRainBtn: 'వర్షం హెచ్చరిక డెమో',
      rainOpenLink: 'వర్షం గుర్తింపు పేజీ తెరవండి',
      secCardTitle: 'D. పొలం భద్రత',
      secCardSub: 'మొత్తం పర్యవేక్షణ స్థితి',
      unreviewedAlerts: 'సమీక్షించని హెచ్చరికలు',
      loggedEvents: 'నమోదైన సంఘటనలు',
      secHwDesc:
        'Arduino UNO / ESP32 పరికరాల నుండి సిగ్నల్స్ స్వీకరించడానికి సిద్ధంగా ఉంది.',
      secDangerDesc:
        'ముఖ్య హెచ్చరిక: ఒక జంతు ప్రవేశ హెచ్చరిక ఇంకా సమీక్షించబడలేదు. సరిహద్దులను తనిఖీ చేయండి.',
      secWarnDesc:
        'గమనిక: నేల లేదా వర్ష పరిస్థితులపై రైతు శ్రద్ధ అవసరం. క్రింది జాబితాను చూడండి.',
      secSafeDesc: 'డెమోలో అన్ని పొలం ప్రాంతాలు ప్రశాంతంగా ఉన్నాయి. చివరి అప్‌డేట్:',
      inspectArduinoLink: 'Arduino / ESP32 వివరాలు చూడండి',
      hideArduinoLink: 'Arduino / ESP32 వివరాలు దాచండి',
    },
    popup: {
      demoTag: 'డెమో మోడ్ హెచ్చరిక · అనుకరించిన గుర్తింపు',
      liveTag: 'లైవ్ హార్డ్‌వేర్ సెన్సార్ హెచ్చరిక',
      headline: '⚠️ హెచ్చరిక! మీ పొలంలో జంతువు గుర్తించబడింది!',
      detectedSubject: 'గుర్తించిన జంతువు',
      unidentified: 'గుర్తించబడని జంతువు',
      warningBody:
        'మీ వ్యవసాయ పొలంలోకి ఒక జంతువు ప్రవేశిస్తున్నట్లు కనిపిస్తోంది. దయచేసి వెంటనే మీ పొలాన్ని తనిఖీ చేయండి.',
      dateTimeLabel: 'గుర్తించిన తేదీ & సమయం',
      sourceLabel: 'సిగ్నల్ మూలం',
      demoSourceDesc: 'డెమో సిమ్యులేషన్ (లైవ్ హార్డ్‌వేర్ కాదు)',
      liveSourceDesc: 'కనెక్ట్ చేసిన పొలం సెన్సార్',
      soundMutedNote: 'శబ్దం ఆఫ్‌లో ఉంది',
      soundActiveNote: 'అలారం శబ్దం ఆన్‌లో ఉంది',
      acknowledgeBtn: 'హెచ్చరికను నిర్ధారించండి',
      viewMonitoringBtn: 'పొలం పర్యవేక్షణ చూడండి',
      hideAria: 'హెచ్చరిక విండో దాచండి',
    },
    alertsPanel: {
      defaultTitle: 'ఇటీవలి హెచ్చరికలు & పర్యవేక్షణ చరిత్ర',
      rainTitle: 'వర్షం గుర్తింపు చరిత్ర',
      securityTitle: 'జంతు గుర్తింపు & భద్రతా చరిత్ర',
      subtitle:
        'హెచ్చరిక రకం, ఖచ్చితమైన సమయం మరియు స్థితిని ట్రాక్ చేయండి. డెమో రికార్డులు స్పష్టంగా గుర్తించబడ్డాయి.',
      filters: { all: 'అన్నీ', animal: 'జంతువు', rain: 'వర్షం', soil: 'నేల' },
      clearAcknowledged: 'నిర్ధారించినవి తొలగించండి',
      emptyTitle: 'ఈ విభాగంలో హెచ్చరికలు లేవు',
      emptyDesc:
        'ఈ ఫిల్టర్‌లో చరిత్ర ఖాళీగా ఉంది. డెమో మోడ్ ద్వారా కొత్త జంతు లేదా వర్ష హెచ్చరికను పరీక్షించండి.',
      cols: {
        type: 'హెచ్చరిక రకం',
        desc: 'వివరణ',
        dateTime: 'తేదీ & సమయం',
        source: 'మూలం',
        status: 'స్థితి',
        action: 'చర్య',
      },
    },
    soilPage: {
      kicker: 'నేల తేమ పర్యవేక్షణ',
      hwNote: 'హార్డ్‌వేర్ మోడ్ (కనెక్ట్ కాలేదు)',
      demoNote: 'డెమో సిమ్యులేషన్',
      title: 'నేలకు అవసరమైనప్పుడు మాత్రమే నీరు పెట్టండి',
      intro:
        'ఆరోగ్యకరమైన పంటలకు వేర్ల వద్ద సమతుల్య తేమ అవసరం. పొడి, సమతుల్యం, తడి సూచనలతో రైతులు నీరు వృధా కాకుండా కాపాడుకోవచ్చు.',
      dryLabel: 'పొడిగా',
      dryNote: 'నీరు అవసరం',
      moderateLabel: 'సమతుల్యం',
      moderateNote: 'సరైన స్థాయి',
      wetLabel: 'తడిగా',
      wetNote: 'నీరు ఆపండి',
      meterTitle: 'నేల తేమ మీటర్',
      sensorDisconnected: 'సెన్సార్ కనెక్ట్ కాలేదు',
      soilWord: 'నేల',
      sliderLabel: 'నేల తేమను అనుకరించండి (డెమో)',
      saveReadingBtn: 'ప్రస్తుత డెమో రీడింగ్‌ను సేవ్ చేయండి',
      recTitle: 'నీటి అవసర సూచన',
      hwInfo:
        'ప్రస్తుతం నేల తేమ సెన్సార్ కనెక్ట్ కాలేదు. డ్యాష్‌బోర్డ్ నుండి డెమో మోడ్‌కు మారి సూచనలను చూడండి.',
      underwaterTitle: 'నీరు తగ్గకుండా నివారించడం',
      underwaterTips: [
        'పూత మరియు కాయ దశలో ఆకులు వాడిపోకుండా కాపాడుతుంది.',
        'చిన్న వేర్లు పోషకాలను బాగా గ్రహించడంలో సహాయపడుతుంది.',
        'రాయలసీమలో ఎండకాలం దిగుబడిని రక్షిస్తుంది.',
      ],
      overwaterTitle: 'అధిక నీరు నివారించడం',
      overwaterTips: [
        'బోర్‌వెల్ నీరు మరియు కరెంట్ ఆదా చేస్తుంది.',
        'వేరు కుళ్ళు మరియు శిలీంధ్ర వ్యాధులను తగ్గిస్తుంది.',
        'ఎరువులు భూమిలోకి కొట్టుకుపోకుండా కాపాడుతుంది.',
      ],
      placementTip:
        'సూచన: సెన్సార్‌ను డ్రిప్ నాజిల్ నుండి కొంచెం దూరంగా, వేర్ల వద్ద 10–15 సెం.మీ లోతులో అమర్చండి.',
      cropTableTitle: 'ఆంధ్రప్రదేశ్ పంటలకు తేమ మార్గదర్శిని',
      cropTableSub: 'ఎర్ర నేలలు, నల్లరేగడి నేలలు మరియు వాతావరణాన్ని బట్టి తేమ మారవచ్చు.',
      cropCols: {
        crop: 'పంట',
        ideal: 'సరైన తేమ',
        stage: 'ముఖ్య దశ',
        tip: 'రైతు సూచన',
      },
      crops: [
        {
          crop: 'వేరుశెనగ',
          idealRange: '45% – 65%',
          criticalStage: 'పూత & ఊడల దశ',
          tip: 'నీరు నిలిచిపోకుండా చూసుకుంటే ఆరోగ్యకరమైన కాయలు వస్తాయి.',
        },
        {
          crop: 'వరి (ధాన్యం)',
          idealRange: '65% – 85%',
          criticalStage: 'నాట్లు & కంకి దశ',
          tip: 'విడతలవారీగా తడపడం వల్ల దిగుబడి తగ్గకుండా నీరు ఆదా అవుతుంది.',
        },
        {
          crop: 'ఎర్ర మిర్చి',
          idealRange: '45% – 60%',
          criticalStage: 'పూత & కాయ దశ',
          tip: 'అధిక తేమ వేరు కుళ్ళుకు దారితీస్తుంది; డ్రిప్ నీటిపారుదల ఉత్తమం.',
        },
        {
          crop: 'పత్తి',
          idealRange: '40% – 60%',
          criticalStage: 'పూత & గూడ దశ',
          tip: 'పై 15 సెం.మీ నేల తేమను చూసి విడతలవారీగా నీరు పెట్టండి.',
        },
      ],
    },
    rainPage: {
      kicker: 'వర్షం గుర్తింపు & పంట భద్రత',
      title: 'వర్షం వచ్చే ముందే సిద్ధంగా ఉండండి',
      intro:
        'అకస్మాత్తుగా వచ్చే వర్షం వల్ల ఆరబెట్టిన పంటలు తడిసి నష్టం జరగవచ్చు. ఫార్మ్‌గార్డ్ వర్ష సెన్సార్ ద్వారా తక్షణమే హెచ్చరిస్తుంది.',
      offlineTitle: 'వర్షం సెన్సార్ ఆఫ్‌లైన్',
      detectedTitle: 'వర్షం గుర్తించబడింది (డెమో)',
      clearTitle: 'వర్షం లేదు (డెమో)',
      offlineDesc: 'ఇంకా భౌతిక రైన్-డ్రాప్ సెన్సార్ కనెక్ట్ కాలేదు.',
      detectedDesc: 'కోసిన పంటలను కప్పి, నీరు పెట్టడం మరియు పిచికారీ ఆపండి.',
      clearDescPrefix: 'చివరి వర్షం నమోదు:',
      stopRainBtn: 'వర్షం డెమో ఆపండి',
      simulateRainBtn: 'వర్షం డెమో ప్రారంభించండి',
      activeBannerTag: 'డెమో మోడ్ వర్ష హెచ్చరిక',
      activeBannerTitle: 'వర్షం గుర్తించబడింది — తక్షణ జాగ్రత్తలు తీసుకోండి',
      activeBannerDesc:
        'బయట ఆరబెట్టిన పంటలను సురక్షితంగా కప్పండి మరియు మోటార్లు ఆపండి.',
      actionsTitle: 'వర్షం సమయంలో రైతుల చర్యలు',
      actions: [
        {
          strong: 'నీటిపారుదల ఆపండి:',
          text: 'నీరు మరియు విద్యుత్ ఆదా చేయడానికి బోర్ లేదా డ్రిప్ పంపులు ఆపండి.',
        },
        {
          strong: 'పిచికారీ వాయిదా వేయండి:',
          text: 'వర్షం పడితే మందులు మరియు ఎరువులు కొట్టుకుపోతాయి.',
        },
        {
          strong: 'విద్యుత్ పరికరాల రక్షణ:',
          text: 'స్టార్టర్లు, సోలార్ ఇన్వర్టర్లు మరియు సెన్సార్ బాక్స్‌లను తడవకుండా రక్షించండి.',
        },
        {
          strong: 'వర్షపు నీటి నిల్వ:',
          text: 'ఎక్కువైన నీటిని పంట కుంటలు లేదా ఇంకుడు గుంతల్లోకి మళ్ళించండి.',
        },
      ],
      harvestTitle: 'కోసిన పంటలను అకాల వర్షాల నుండి రక్షించడం',
      harvestTips: [
        {
          title: 'టార్పాలిన్ షీట్లు సిద్ధంగా ఉంచండి',
          detail:
            'మిర్చి, వరి, వేరుశెనగ ఆరబెట్టే చోట వాటర్‌ప్రూఫ్ షీట్లను దగ్గరలో ఉంచితే వెంటనే కప్పవచ్చు.',
        },
        {
          title: 'బస్తాలను ఎత్తుగా పేర్చండి',
          detail:
            'ధాన్యం బస్తాలను నేరుగా నేలపై కాకుండా కర్రల బల్లలు లేదా ఇటుకలపై ఉంచండి.',
        },
        {
          title: 'డ్రైనేజీ కాలువలు శుభ్రం చేయండి',
          detail:
            'గట్లలో ఆకులు, మట్టి తొలగించి నీరు బయటకు వెళ్లేలా సిద్ధం చేసుకోండి.',
        },
        {
          title: 'నిల్వ ముందు బాగా ఆరబెట్టండి',
          detail:
            'తడిసిన కాయలను గాలి తగిలేలా తిప్పుతూ పూర్తిగా ఆరిన తర్వాతే బస్తాల్లో నిల్వ చేయండి.',
        },
      ],
    },
    securityPage: {
      kicker: 'పొలం భద్రత & జంతువుల ప్రవేశ పర్యవేక్షణ',
      title: 'పంటలను పగలు రాత్రి సురక్షితంగా కాపాడుకోండి',
      intro:
        'జంతువులకు హాని కలగకుండా శబ్ద హెచ్చరికలు మరియు సెన్సార్ల ద్వారా రైతులు వేగంగా స్పందించి పంట నష్టాన్ని తగ్గించుకోవచ్చు.',
      offlineTitle: 'సరిహద్దు సెన్సార్లు ఆఫ్‌లైన్',
      detectedTitle: 'జంతువు గుర్తించబడింది!',
      safeTitle: 'జంతువు కనిపించలేదు',
      offlineDesc: 'Arduino UNO / ESP32 ద్వారా PIR సెన్సార్ కనెక్ట్ చేయండి.',
      detectedDescMid: 'వద్ద గుర్తించబడింది:',
      simTitle: 'జంతు ప్రవేశ సిమ్యులేటర్ (డెమో మోడ్)',
      simDesc:
        'ఎరుపు హెచ్చరిక పాప్-అప్, అలారం శబ్దం మరియు చరిత్ర నమోదును ప్రదర్శన కోసం పరీక్షించండి.',
      unmuteAlarm: 'అలారం ఆన్ చేయండి',
      alarmOn: 'అలారం శబ్దం ఆన్',
      animalTypeLabel: 'జంతువు రకం',
      zoneLabel: 'పొలం సరిహద్దు ప్రాంతం',
      triggerBtn: 'డెమో హెచ్చరిక పంపండి',
      notePrefix: 'గమనిక: ఇక్కడ సృష్టించిన హెచ్చరికలు ',
      noteStrong: 'డెమో డేటా',
      noteSuffix: ' గా గుర్తించబడతాయి మరియు అసలు సెన్సార్లతో కలవవు.',
      guideTitle: 'పొలం భద్రత & సురక్షిత నివారణ మార్గదర్శిని',
      guideSub: 'పంటలు మరియు వన్యప్రాణులను రక్షించే సురక్షిత పద్ధతులు.',
      guideCols: {
        animal: 'జంతువు రకం',
        window: 'ప్రమాద సమయం',
        crops: 'దెబ్బతినే పంటలు',
        action: 'సురక్షిత నివారణ చర్య',
      },
      guides: [
        {
          animal: 'Wild Boar',
          riskWindow: 'సాయంత్రం & రాత్రి',
          targetCrops: 'వేరుశెనగ, వరి, మొక్కజొన్న',
          prevention: 'సోలార్ ఫెన్సింగ్, PIR సెన్సార్లు, బజర్ అలారాలు మరియు కందకాలు.',
        },
        {
          animal: 'Stray Cattle',
          riskWindow: 'తెల్లవారుజామున & సాయంత్రం',
          targetCrops: 'వరి, పశుగ్రాసం, కూరగాయలు',
          prevention: 'బయో-ఫెన్సింగ్ (ముళ్ల కంచె), గేట్ సెన్సార్లు మరియు శబ్ద హెచ్చరికలు.',
        },
        {
          animal: 'Nilgai / Deer',
          riskWindow: 'ఉదయం & అర్థరాత్రి',
          targetCrops: 'పప్పుధాన్యాలు, పత్తి, లేత మొక్కలు',
          prevention: 'సోలార్ ఫ్లాషింగ్ LED లైట్లు మరియు అల్ట్రాసోనిక్ డిటెక్టర్లు.',
        },
        {
          animal: 'Monkey',
          riskWindow: 'ఉదయం & మధ్యాహ్నం',
          targetCrops: 'మిర్చి, పండ్లు, వేరుశెనగ',
          prevention: 'మారే శబ్ద తరంగాల పరికరాలు మరియు పగటి కాపలా.',
        },
        {
          animal: 'Peacock',
          riskWindow: 'సూర్యోదయం & సూర్యాస్తమయం',
          targetCrops: 'కొత్తగా వేసిన విత్తనాలు & కాయలు',
          prevention: 'మెరిసే రిబ్బన్లు మరియు సురక్షిత శబ్ద నివారణ — వన్యప్రాణులకు హాని చేయకండి.',
        },
      ],
    },
    awarenessPage: {
      kicker: 'రైతు అవగాహన & విజ్ఞాన కేంద్రం',
      title: 'సుస్థిర భారతీయ వ్యవసాయం కోసం ఆచరణాత్మక జ్ఞానం',
      intro:
        'నీటి సంరక్షణ, నేల ఆరోగ్యం, పంట రక్షణ, వర్షం జాగ్రత్తలు మరియు సరళమైన వ్యవసాయ సాంకేతికతపై సులభమైన మార్గదర్శనం.',
      allCategory: 'అన్నీ',
      categories: {
        'Water Conservation': 'నీటి సంరక్షణ',
        'Soil Health': 'నేల ఆరోగ్యం',
        'Crop Protection': 'పంట రక్షణ',
        'Rain Protection': 'వర్షం రక్షణ',
        'Sustainable Farming': 'సుస్థిర వ్యవసాయం',
        'Smart Technology': 'స్మార్ట్ టెక్నాలజీ',
      },
      topics: {
        'water-conservation': {
          title: 'డ్రిప్ & మల్చింగ్‌తో నీటి వృధాను తగ్గించండి',
          summary:
            'అనంతపురం, కర్నూలు వంటి వర్షాధార ప్రాంతాల్లో బోర్‌వెల్ మరియు కుంట నీటిని పొదుపుగా వాడుకోవడానికి సరళమైన అలవాట్లు సహాయపడతాయి.',
          seasonNote: 'రబీ & ఖరీఫ్ ఎండ కాలం',
          tips: [
            'నీరు ఆవిరి కాకుండా తెల్లవారుజామున లేదా సాయంత్రం తడపండి.',
            'మిర్చి, పత్తి, వేరుశెనగకు డ్రిప్ పైపుల ద్వారా వేర్ల వద్దే నీరు ఇవ్వండి.',
            'నేలపై ఎండిన పంట అవశేషాలను (మల్చింగ్) పరిచి తేమను కాపాడండి.',
            'మోటార్ ఆన్ చేసే ముందు నేల తేమను తప్పకుండా తనిఖీ చేయండి.',
          ],
        },
        'soil-health': {
          title: 'మెరుగైన దిగుబడి కోసం నేల ఆరోగ్యాన్ని కాపాడండి',
          summary:
            'ఆరోగ్యకరమైన నేల వర్షపు నీటిని పట్టి ఉంచి, తక్కువ రసాయనాలతో పంటకు బలాన్ని అందిస్తుంది.',
          seasonNote: 'విత్తనాలకు ముందు',
          tips: [
            'విత్తే ముందు నేల pH మరియు పోషక పరీక్షలు చేయించండి.',
            'ప్రతి సీజన్‌లో ఎర్ర, నల్ల నేలల్లో పశువుల ఎరువు లేదా వర్మీకంపోస్ట్ కలపండి.',
            'వేరుశెనగ, కందులు వంటి పప్పుధాన్యాలతో పంట మార్పిడి చేయండి.',
            'గాలికి మట్టి కొట్టుకుపోకుండా అధికంగా దున్నడం తగ్గించండి.',
          ],
        },
        'crop-protection': {
          title: 'సురక్షిత జంతు నివారణ & పొలం పర్యవేక్షణ',
          summary:
            'అడవి పందులు, పశువుల ప్రవేశాన్ని ముందే గుర్తించడం వల్ల రాత్రిపూట పంట నష్టం తగ్గుతుంది.',
          seasonNote: 'కాయ & గింజ పక్వ దశ',
          tips: [
            'జంతువులు వచ్చే దారుల్లో మోషన్ సెన్సార్ లైట్లు లేదా శబ్ద అలారాలు అమర్చండి.',
            'పొలం సరిహద్దుల చుట్టూ కంచె ఖాళీలను, పాదముద్రలను తరచూ గమనించండి.',
            'సోలార్ ఫెన్సింగ్ తీగల వద్ద కలుపు మొక్కలు లేకుండా ఉంచండి.',
            'పురుగుల నివారణకు వేప నూనె మరియు లింగాకర్షక బుట్టలు వాడండి.',
          ],
        },
        'rain-protection': {
          title: 'అకస్మాత్తు వర్షాల నుండి కోసిన పంటను కాపాడండి',
          summary:
            'ఆరబెట్టే సమయంలో పడే వర్షం మిర్చి, వేరుశెనగ మరియు ధాన్యాన్ని కొన్ని గంటల్లోనే దెబ్బతీస్తుంది.',
          seasonNote: 'వర్షాకాలం & కోత సమయం',
          tips: [
            'కళ్ళాల్లో మరియు గోదాముల దగ్గర టార్పాలిన్ షీట్లు సిద్ధంగా ఉంచండి.',
            'బస్తాలను కర్రల బల్లలు లేదా ఇటుకలపై ఎత్తుగా నిల్వ చేయండి.',
            'భారీ వర్షం హెచ్చరికకు ముందే గట్లలోని కాలువలను శుభ్రం చేయండి.',
            'వర్షం సూచన ఉన్నప్పుడు మందులు పిచికారీ చేయకండి.',
          ],
        },
        'sustainable-farming': {
          title: 'అంతర పంటలు & సౌరశక్తితో తక్కువ రిస్క్',
          summary:
            'తోడు పంటలు మరియు సోలార్ పంపుల వల్ల ఖర్చులు తగ్గి రైతు కుటుంబాలకు స్థిరమైన ఆదాయం లభిస్తుంది.',
          seasonNote: 'సంవత్సరం పొడవునా',
          tips: [
            'నేల రక్షణ కోసం వేరుశెనగలో కందిని అంతర పంటగా సాగు చేయండి.',
            'వర్షపు నీటిని చిన్న పంట కుంటల్లో నిల్వ చేసుకోండి.',
            'డీజిల్, కరెంట్ ఖర్చు తగ్గించడానికి సోలార్ పంపులు వాడండి.',
            'విత్తిన తేదీలు, ఎరువులు మరియు నీటిపారుదల వివరాలు నమోదు చేయండి.',
          ],
        },
        'smart-technology': {
          title: 'ప్రతి గ్రామ పొలానికి అందుబాటులో సెన్సార్ టెక్నాలజీ',
          summary:
            'Arduino UNO మరియు ESP32 వంటి తక్కువ ఖర్చు పరికరాలు నేల, వర్షం, జంతు సెన్సార్లను మొబైల్‌కు కలుపుతాయి.',
          seasonNote: 'DICE హార్డ్‌వేర్ ఇంటిగ్రేషన్',
          tips: [
            'తుప్పు పట్టకుండా కెపాసిటివ్ నేల తేమ సెన్సార్లు ఎంచుకోండి.',
            'వర్షం సెన్సార్ తక్షణమే హెచ్చరికలు ఇస్తుంది.',
            'PIR మరియు అల్ట్రాసోనిక్ సెన్సార్లు కదలికలను గుర్తిస్తాయి.',
            'ESP32 Wi-Fi ద్వారా లైవ్ డేటాను ఈ డ్యాష్‌బోర్డ్‌కు పంపవచ్చు.',
          ],
        },
      },
    },
    aboutPage: {
      kicker: 'ఫార్మ్‌గార్డ్ గురించి',
      title: 'గ్రామీణ పొలాల కోసం సరసమైన స్మార్ట్ టెక్నాలజీ',
      p1: 'ప్రతి పంటపై ఆధారపడి జీవించే భారతీయ చిన్న మరియు సన్నకారు రైతుల కోసం ఫార్మ్‌గార్డ్ రూపొందించబడింది.',
      p2: 'క్లిష్టమైన సాంకేతిక పదాలకు బదులుగా సాధారణ రంగులు, స్పష్టమైన వాక్యాలు మరియు తక్షణ హెచ్చరికలతో ప్రతి ఒక్కరూ అర్థం చేసుకునేలా రూపొందించబడింది.',
      ctaBtn: 'డ్యాష్‌బోర్డ్ చూడండి',
      missionTitle: 'మా లక్ష్యం',
      missionQuote:
        '“సరసమైన సాంకేతికతను ఆచరణాత్మక వ్యవసాయ పరిష్కారాలతో కలిపి భారతీయ రైతులకు మద్దతు ఇవ్వడం.”',
      visionTitle: 'మా దృక్పథం',
      visionQuote:
        '“భవిష్యత్తు కోసం మరింత సురక్షితమైన, స్మార్ట్ మరియు సుస్థిరమైన పొలాలను నిర్మించడం.”',
      sensorsTitle: 'స్మార్ట్ సెన్సార్లు నీరు, నేల & పంటను ఎలా రక్షిస్తాయి',
      sensors: [
        {
          title: 'నేల తేమ సెన్సార్లు నీటిని ఆదా చేస్తాయి',
          desc: 'వేర్ల వద్ద ఖచ్చితమైన తేమను చూపిస్తూ అనవసర నీటిపారుదలను తగ్గిస్తాయి.',
        },
        {
          title: 'PIR & అల్ట్రాసోనిక్ సెన్సార్లు నష్టాన్ని ఆపుతాయి',
          desc: 'సరిహద్దుల వద్ద కదలికను వెంటనే గుర్తించి పాప్-అప్ మరియు అలారం మోగిస్తాయి.',
        },
        {
          title: 'వర్షం సెన్సార్లు కోసిన పంటను కాపాడతాయి',
          desc: 'సమయానికి హెచ్చరికలు ఇచ్చి ఆరబెట్టిన మిర్చి, ధాన్యాన్ని రక్షించుకోవడానికి సహాయపడతాయి.',
        },
      ],
      roadmapKicker: 'DICE ప్రాజెక్ట్ హార్డ్‌వేర్ ప్రణాళిక',
      roadmapTitle: 'Arduino UNO & ESP32 ఇంటిగ్రేషన్‌కు సిద్ధం',
      roadmapDesc:
        'ఈ వెబ్‌సైట్ డెమో మోడ్‌ను అసలు హార్డ్‌వేర్ డేటా నుండి వేరుగా ఉంచుతుంది. మీ ప్రోటోటైప్ సిద్ధమైనప్పుడు ఈ JSON ఫార్మాట్‌లో డేటాను పంపవచ్చు.',
      roadmapSpecs: [
        '· మైక్రోకంట్రోలర్: Arduino UNO / ESP32 DevKit',
        '· సెన్సార్లు: కెపాసిటివ్ సాయిల్ ప్రోబ్ · రైన్ మాడ్యూల్ · PIR HC-SR501',
        '· విద్యుత్: 5V అడాప్టర్ లేదా చిన్న సోలార్ ప్యానెల్ + బ్యాటరీ',
      ],
      payloadLabel: 'హార్డ్‌వేర్ సెన్సార్ JSON ఫార్మాట్',
    },
    footer: {
      description:
        'జంతు ప్రవేశం నుండి పంటలను రక్షించడానికి, నేల తేమను గమనించడానికి మరియు వర్షాలకు సిద్ధంగా ఉండటానికి భారతీయ రైతుల కోసం రూపొందించిన స్మార్ట్ వ్యవసాయ వేదిక.',
      location: 'ఆంధ్రప్రదేశ్ · భారతదేశం (DICE ప్రాజెక్ట్ ప్రదర్శన)',
      quickNav: 'త్వరిత లింకులు',
      contactTitle: 'ప్రాజెక్ట్ బృందాన్ని సంప్రదించండి',
      contactDesc:
        'ఫార్మ్‌గార్డ్ లేదా సెన్సార్ సెటప్ గురించి ప్రశ్నలు ఉన్నాయా? క్రింద సందేశం పంపండి. (లోకల్ డెమో ఫారమ్.)',
      namePlaceholder: 'మీ పేరు',
      contactPlaceholder: 'ఫోన్ లేదా ఇమెయిల్',
      msgPlaceholder: 'మీ సందేశం రాయండి...',
      sendBtn: 'సందేశం పంపండి',
      errName: 'దయచేసి మీ పేరు నమోదు చేయండి.',
      errContact: 'దయచేసి సరైన ఫోన్ నంబర్ లేదా ఇమెయిల్ నమోదు చేయండి.',
      errMsg: 'దయచేసి చిన్న సందేశం లేదా ప్రశ్న రాయండి.',
      successTitle: 'సందేశం నమోదైంది',
      successDesc: 'ఫార్మ్‌గార్డ్ బృందాన్ని సంప్రదించినందుకు ధన్యవాదాలు.',
      sendAnother: 'మరొక సందేశం పంపండి',
      copyright: 'ఫార్మ్‌గార్డ్ – స్మార్ట్ వ్యవసాయ రక్షణ వ్యవస్థ. అన్ని హక్కులు ప్రత్యేకించబడ్డాయి.',
      separationNote: 'డెమో సిమ్యులేషన్ అసలు హార్డ్‌వేర్ సెన్సార్ల నుండి స్పష్టంగా వేరు చేయబడింది.',
    },
    toasts: {
      switchedHw: 'హార్డ్‌వేర్ మోడ్‌కు మారారు (Arduino / ESP32 కోసం వేచి ఉంది).',
      switchedDemo: 'డెమో మోడ్‌కు మారారు.',
      savedSoil: (pct) => `డెమో నేల రీడింగ్ సేవ్ చేయబడింది (${pct}%).`,
      rainOn: 'వర్షం హెచ్చరిక ప్రారంభమైంది (డెమో).',
      rainOff: 'వర్షం సెన్సార్ సాధారణ స్థితికి వచ్చింది (డెమో).',
      fieldSafe: 'పొలం సురక్షితంగా గుర్తించబడింది (డెమో).',
      alertAcked: 'హెచ్చరిక నిర్ధారించబడి చరిత్రలో సేవ్ అయింది.',
      clearedAcked: 'నిర్ధారించిన హెచ్చరికలు తొలగించబడ్డాయి.',
      demoReset: 'డెమో రీడింగ్‌లు మరియు నమూనా హెచ్చరికలు రీసెట్ అయ్యాయి.',
    },
    seedAlerts: {
      'demo-seed-1': {
        title: 'నేల తేమ ఆరోగ్యంగా ఉంది (డెమో)',
        description:
          'తూర్పు సరిహద్దు వేరుశెనగ పొలంలో 54% సమతుల్య తేమ నమోదైంది.',
      },
      'demo-seed-2': {
        title: 'తేలికపాటి వర్షం గుర్తింపు (డెమో)',
        description:
          'నమూనా వర్ష సెన్సార్ హెచ్చరిక. కోసిన మిర్చి బస్తాలను కప్పమని రైతులకు సూచించబడింది.',
      },
      'demo-seed-3': {
        title: 'నమూనా అడవి పంది గుర్తింపు (డెమో)',
        description:
          'సరిహద్దు వద్ద కదలికలను ఫార్మ్‌గార్డ్ ఎలా నమోదు చేస్తుందో చూపే డెమో హెచ్చరిక.',
      },
    },
  },

  hi: {
    brandName: 'फार्मगार्ड',
    brandSubtitle: 'स्मार्ट कृषि सुरक्षा प्रणाली',
    tagline: 'स्मार्ट खेती। सुरक्षित खेती। टिकाऊ भविष्य।',
    nav: {
      home: 'होम',
      dashboard: 'डैशबोर्ड',
      soil: 'मिट्टी निगरानी',
      rain: 'वर्षा पहचान',
      security: 'खेत सुरक्षा',
      disease: 'फसल रोग पहचान',
      planner: 'स्मार्ट फार्म प्लानर',
      awareness: 'किसान जागरूकता',
      about: 'हमारे बारे में',
      login: 'लॉगिन',
      register: 'खाता बनाएँ',
      'forgot-password': 'पासवर्ड भूल गए',
      profile: 'प्रोफ़ाइल',
      admin: 'एडमिन पैनल',
    },
    monitorFarmBtn: 'खेत देखें',
    openMenuAria: 'नेविगेशन मेनू खोलें',
    closeMenuAria: 'नेविगेशन मेनू बंद करें',
    common: {
      demoMode: 'डेमो मोड',
      hardwareMode: 'हार्डवेयर मोड',
      soundMuted: 'आवाज़ बंद है',
      soundOn: 'आवाज़ चालू है',
      muteSound: 'अलर्ट आवाज़ बंद करें',
      unmuteSound: 'अलर्ट आवाज़ चालू करें',
      resetDemo: 'डेमो रीसेट करें',
      openModule: 'विभाग खोलें',
      safe: 'सुरक्षित',
      danger: 'खतरा',
      warning: 'चेतावनी',
      normal: 'सामान्य',
      clear: 'साफ़',
      offline: 'ऑफ़लाइन',
      protected: 'सुरक्षित',
      attention: 'ध्यान दें',
      actionNeeded: 'तुरंत कार्रवाई',
      demoData: 'डेमो डेटा',
      hardware: 'हार्डवेयर',
      notRecorded: 'अभी दर्ज नहीं',
      invalidDate: 'अमान्य तिथि',
      zone: 'क्षेत्र',
      reviewed: 'समीक्षित',
      acknowledge: 'स्वीकार करें',
      acknowledged: 'स्वीकार किया गया',
      needsReview: 'समीक्षा आवश्यक',
      markFieldSafe: 'खेत सुरक्षित चिह्नित करें',
      viewEsp32Schema: 'ESP32 JSON फ़ॉर्मैट देखें',
      hideEsp32Schema: 'सेंसर स्कीमा छिपाएँ',
      switchToDemo: 'डेमो मोड पर जाएँ',
      noLiveSensor: 'कोई लाइव सेंसर जुड़ा नहीं है',
    },
    animals: {
      'Wild Boar': 'जंगली सूअर',
      'Stray Cattle': 'आवारा मवेशी',
      'Nilgai / Deer': 'नीलगाय / हिरण',
      Monkey: 'बंदर',
      Peacock: 'मोर',
    },
    zones: {
      'North Gate – Paddy Plot': 'उत्तरी गेट – धान का खेत',
      'East Boundary – Groundnut Field': 'पूर्वी सीमा – मूंगफली का खेत',
      'West Fence – Chilli & Cotton Block': 'पश्चिमी बाड़ – मिर्च और कपास ब्लॉक',
      'South Bund – Solar Pump Area': 'दक्षिणी मेड़ – सोलर पंप क्षेत्र',
    },
    soilStatus: {
      Dry: 'सूखी',
      Moderate: 'संतुलित',
      Wet: 'गीली',
    },
    soilRecs: {
      dry: {
        rec: 'पानी की आवश्यकता है',
        detail:
          'मिट्टी में नमी कम है। फसल को सूखने से बचाने के लिए जल्द ही ड्रिप या नाली से सिंचाई करें।',
      },
      moderate: {
        rec: 'मिट्टी में नमी पर्याप्त है।',
        detail:
          'मूंगफली, मिर्च और कपास की अधिकतर फसलों के लिए जड़ों के पास नमी संतुलित है।',
      },
      wet: {
        rec: 'जलभराव रोकने के लिए सिंचाई रोकें।',
        detail:
          'मिट्टी बहुत गीली है। पानी देना रोकें और निचले खेतों में जल निकासी नालियाँ जाँचें।',
      },
    },
    alertTypes: {
      animal: 'पशु चेतावनी',
      rain: 'वर्षा चेतावनी',
      soil: 'मिट्टी चेतावनी',
      security: 'सुरक्षा चेतावनी',
    },
    home: {
      kicker: 'फार्मगार्ड · भारत के लिए स्मार्ट कृषि सुरक्षा प्रणाली',
      heroTitle: 'अपने खेत की रक्षा करें। अपने भविष्य को सशक्त बनाएँ।',
      heroSubtitle:
        'सुरक्षित, स्मार्ट और टिकाऊ भारतीय खेती के लिए आधुनिक तकनीक।',
      heroIntro:
        'फार्मगार्ड भारतीय किसानों को जंगली जानवरों से फसल बचाने, मिट्टी की नमी मापने, अचानक बारिश की पहचान करने और सही सिंचाई निर्णय लेने में मदद करता है।',
      exploreFeatures: 'विशेषताएँ देखें',
      monitorYourFarm: 'अपना खेत मॉनिटर करें',
      features: {
        dashboard: {
          title: 'स्मार्ट खेत निगरानी',
          highlight: 'एक ही स्थान पर पूरी जानकारी',
          desc: 'मोबाइल और कंप्यूटर पर मिट्टी, बारिश और खेत सुरक्षा अलर्ट एक साफ़ डैशबोर्ड में देखें।',
        },
        security: {
          title: 'पशु घुसपैठ पहचान',
          highlight: 'तुरंत अलर्ट सिस्टम',
          desc: 'जब जानवर खेत की सीमा में प्रवेश करें तो तुरंत पॉप-अप चेतावनी, अलार्म और समय सहित रिकॉर्ड प्राप्त करें।',
        },
        soil: {
          title: 'मिट्टी नमी निगरानी',
          highlight: 'पानी बचाने की सलाह',
          desc: 'सूखी, संतुलित और गीली मिट्टी की स्थिति को सरल भाषा में समझकर अधिक सिंचाई से बचें।',
        },
        rain: {
          title: 'वर्षा पहचान',
          highlight: 'फसल सुरक्षा',
          desc: 'समय पर वर्षा अलर्ट पाएँ ताकि छिड़काव रोक सकें और कटी हुई मिर्च या मूंगफली को ढक सकें।',
        },
      },
      demoKicker: 'इंटरैक्टिव प्रस्तुति डेमो',
      demoTitle: 'देखें फार्मगार्ड किसानों को कैसे सतर्क करता है',
      demoDesc:
        'पशु चेतावनी पॉप-अप, म्यूट बटन के साथ अलार्म, अलर्ट इतिहास, मिट्टी नमी मीटर और बारिश की सूचना का परीक्षण करने के लिए डेमो मोड चलाएँ।',
      simulateAnimalBtn: 'पशु अलर्ट डेमो चलाएँ',
      openFullDashboard: 'पूरा डैशबोर्ड खोलें',
      galleryKicker: 'भारतीय कृषि के लिए निर्मित',
      galleryTitle: 'आंध्र प्रदेश और वर्षा आधारित गाँव के खेतों के लिए',
      visitAwareness: 'किसान जागरूकता पर जाएँ',
      gallery: [
        {
          title: 'किसान परिवारों का सहारा',
          caption:
            'सरल अंग्रेज़ी, तेलुगु और हिंदी में तैयार ताकि हर किसान अलर्ट आसानी से पढ़ सके।',
        },
        {
          title: 'मिर्च और कपास खेत जानकारी',
          caption:
            'स्मार्टफ़ोन से कहीं भी रहते हुए अपने खेतों और फसलों की स्थिति जानें।',
        },
        {
          title: 'सौर ऊर्जा से टिकाऊ खेती',
          caption:
            'पानी और बिजली बचाने के लिए सोलर पंप और ड्रिप सिंचाई के साथ बेहतर काम करता है।',
        },
      ],
      howKicker: 'सरल संरचना · हार्डवेयर के लिए तैयार',
      howTitle: 'खेत में फार्मगार्ड कैसे काम करता है',
      howDesc:
        'डेमो नियंत्रण असली हार्डवेयर फ़ीड से अलग हैं, इसलिए आज प्रस्तुति दें और बाद में Arduino UNO या ESP32 सेंसर जोड़ें।',
      steps: [
        {
          num: 'चरण 01',
          title: 'सेंसर डेटा एकत्र करते हैं',
          desc: 'कम लागत वाले मिट्टी नमी सेंसर, रेन मॉड्यूल और PIR मोशन सेंसर खेत की स्थिति का पता लगाते हैं।',
        },
        {
          num: 'चरण 02',
          title: 'माइक्रोकंट्रोलर JSON अलर्ट भेजता है',
          desc: 'Arduino UNO या ESP32 नमी घटने, बारिश शुरू होने या हलचल दिखने पर बैकएंड API को डेटा भेजता है।',
        },
        {
          num: 'चरण 03',
          title: 'किसान तुरंत कदम उठाते हैं',
          desc: 'हरे, पीले और लाल संकेतक तथा पशु चेतावनी पॉप-अप फसल और पानी की रक्षा करने में मदद करते हैं।',
        },
      ],
      closingTitle: 'फार्मगार्ड के सभी विभाग देखने के लिए तैयार हैं?',
      closingDesc:
        'ऊपर के मेनू से मिट्टी निगरानी, वर्षा पहचान, खेत सुरक्षा और किसान जागरूकता पेज पर जाएँ।',
      aboutBtn: 'मिशन और विज़न जानें',
      openDashboardBtn: 'मॉनिटरिंग डैशबोर्ड खोलें',
    },
    dashboard: {
      kickerHardware: 'हार्डवेयर मोड · ESP32 / Arduino कनेक्शन की प्रतीक्षा',
      kickerDemo: 'इंटरैक्टिव प्रस्तुति मोड · डेमो सेंसर सिमुलेशन',
      title: 'फार्मगार्ड स्मार्ट डैशबोर्ड',
      subtitle:
        'मिट्टी की नमी, पशु घुसपैठ, बारिश की चेतावनी और कुल खेत सुरक्षा देखें। हरा सामान्य, पीला चेतावनी और लाल तुरंत कार्रवाई दर्शाता है।',
      hwBannerTitle: 'कोई भौतिक Arduino UNO / ESP32 जुड़ा नहीं है',
      hwBannerDesc:
        'असली सेंसर से डेटा आने तक मान ख़ाली रहते हैं। प्रस्तुति में सिमुलेशन दिखाने के लिए कभी भी डेमो मोड चुनें।',
      demoBannerTitle: 'डेमो मोड नियंत्रण — लाइव सेंसर से स्पष्ट रूप से अलग',
      demoBannerDescPrefix: 'नीचे जानवर और क्षेत्र चुनें, फिर ',
      demoBannerDescStrong: 'डेमो मोड: पशु अलर्ट',
      demoBannerDescSuffix:
        ' बटन दबाकर पॉप-अप चेतावनी, सायरन और अलर्ट इतिहास दिखाएँ।',
      demoAnimalAlertBtn: 'डेमो मोड: पशु अलर्ट',
      hwSpecTitle: 'भविष्य Arduino UNO / ESP32 एकीकरण प्रारूप',
      hwSpecDesc:
        'अपने ESP32 वाई-फ़ाई डिवाइस से POST /api/sensors/reading पर यह JSON भेजें।',
      soilCardTitle: 'A. मिट्टी नमी निगरानी',
      soilCardSubHw: 'मिट्टी सेंसर की प्रतीक्षा',
      soilCardSubDemo: 'डेमो सेंसर · जड़ स्तर',
      soilHwEmpty:
        'लाइव डेटा देखने के लिए Arduino UNO / ESP32 के साथ कैपेसिटिव मिट्टी सेंसर जोड़ें।',
      soilVolumetricLabel: 'नमी प्रतिशत (डेमो)',
      soilRecPrefix: 'सुझाव:',
      soilSliderLabel: 'डेमो नमी बदलें',
      soilOpenLink: 'मिट्टी निगरानी पेज खोलें',
      animalCardTitle: 'B. पशु पहचान',
      animalCardSubHw: 'PIR / अल्ट्रासोनिक सेंसर की प्रतीक्षा',
      animalCardSubDemo: 'डेमो सीमा सेंसर',
      hwWaiting: 'हार्डवेयर सिग्नल की प्रतीक्षा',
      animalHwEmpty: 'अभी कोई पशु पहचान सेंसर जुड़ा नहीं है।',
      animalDetectedText: 'जानवर का पता चला!',
      noAnimalText: 'कोई जानवर नहीं मिला',
      animalSafeDesc: 'डेमो मोड में खेत की सभी सीमाएँ सुरक्षित हैं।',
      animalDetectedSuffix: 'कृपया तुरंत अपने खेत की जाँच करें।',
      lastDetectionLabel: 'अंतिम पहचान तिथि और समय',
      simulateIntrusionBtn: 'पशु घुसपैठ डेमो',
      securityOpenLink: 'खेत सुरक्षा पेज खोलें',
      rainCardTitle: 'C. वर्षा पहचान',
      rainCardSubHw: 'रेन सेंसर की प्रतीक्षा',
      rainCardSubDemo: 'डेमो वर्षा सेंसर',
      rainHwEmpty: 'असली बारिश ट्रैक करने के लिए रेन-ड्रॉप सेंसर मॉड्यूल जोड़ें।',
      rainDetectedText: 'बारिश का पता चला',
      noRainText: 'कोई बारिश नहीं',
      rainWarningDesc:
        'चेतावनी: सूख रही मिर्च, मूंगफली और धान की बोरियों को तिरपाल से ढकें। सिंचाई और छिड़काव तुरंत रोकें।',
      rainClearDesc:
        'डेमो मोड में मौसम साफ़ है। कटाई, सुखाने और सिंचाई का कार्य जारी रखें।',
      lastRainLabel: 'अंतिम वर्षा रिकॉर्ड (डेमो)',
      setWeatherClear: 'मौसम साफ़ करें (डेमो)',
      simulateRainBtn: 'वर्षा अलर्ट डेमो',
      rainOpenLink: 'वर्षा पहचान पेज खोलें',
      secCardTitle: 'D. खेत सुरक्षा',
      secCardSub: 'कुल निगरानी स्थिति',
      unreviewedAlerts: 'असमीक्षित अलर्ट',
      loggedEvents: 'दर्ज घटनाएँ',
      secHwDesc:
        'Arduino UNO / ESP32 डिवाइस से सत्यापित डेटा प्राप्त करने के लिए तैयार।',
      secDangerDesc:
        'उच्च प्राथमिकता: एक पशु घुसपैठ अलर्ट अभी स्वीकार नहीं किया गया है। सीमा जाँचें।',
      secWarnDesc:
        'सूचना: मिट्टी या बारिश की स्थिति पर किसान का ध्यान आवश्यक है। नीचे सूची देखें।',
      secSafeDesc: 'डेमो में सभी खेत क्षेत्र सुरक्षित हैं। अंतिम अपडेट:',
      inspectArduinoLink: 'Arduino / ESP32 विवरण देखें',
      hideArduinoLink: 'Arduino / ESP32 विवरण छिपाएँ',
    },
    popup: {
      demoTag: 'डेमो मोड अलर्ट · सिमुलेटेड पहचान',
      liveTag: 'लाइव हार्डवेयर सेंसर अलर्ट',
      headline: '⚠️ चेतावनी! आपके खेत में जानवर का पता चला है!',
      detectedSubject: 'पहचाना गया जानवर',
      unidentified: 'अज्ञात जानवर',
      warningBody:
        'आपके खेत में कोई जानवर प्रवेश कर सकता है। कृपया तुरंत अपने खेत की जाँच करें।',
      dateTimeLabel: 'पहचान की तिथि और समय',
      sourceLabel: 'सिग्नल स्रोत',
      demoSourceDesc: 'डेमो सिमुलेशन (लाइव हार्डवेयर नहीं)',
      liveSourceDesc: 'जुड़ा हुआ खेत सेंसर',
      soundMutedNote: 'आवाज़ बंद है',
      soundActiveNote: 'अलर्ट अलार्म चालू है',
      acknowledgeBtn: 'अलर्ट स्वीकार करें',
      viewMonitoringBtn: 'खेत निगरानी देखें',
      hideAria: 'अलर्ट पॉप-अप छिपाएँ',
    },
    alertsPanel: {
      defaultTitle: 'हाल के अलर्ट और निगरानी इतिहास',
      rainTitle: 'वर्षा पहचान इतिहास',
      securityTitle: 'पशु पहचान और सुरक्षा इतिहास',
      subtitle:
        'अलर्ट प्रकार, समय और स्थिति को ट्रैक करें। डेमो रिकॉर्ड स्पष्ट रूप से चिह्नित हैं।',
      filters: { all: 'सभी', animal: 'पशु', rain: 'वर्षा', soil: 'मिट्टी' },
      clearAcknowledged: 'स्वीकृत हटाएँ',
      emptyTitle: 'इस दृश्य में कोई अलर्ट नहीं है',
      emptyDesc:
        'इस फ़िल्टर में कोई रिकॉर्ड नहीं है। नया पशु या वर्षा अलर्ट देखने के लिए डेमो मोड का उपयोग करें।',
      cols: {
        type: 'अलर्ट प्रकार',
        desc: 'विवरण',
        dateTime: 'तिथि और समय',
        source: 'स्रोत',
        status: 'स्थिति',
        action: 'कार्य',
      },
    },
    soilPage: {
      kicker: 'मिट्टी नमी निगरानी',
      hwNote: 'हार्डवेयर मोड (जुड़ा नहीं)',
      demoNote: 'डेमो सिमुलेशन',
      title: 'मिट्टी को जब ज़रूरत हो तभी पानी दें',
      intro:
        'स्वस्थ फसलों के लिए जड़ों के पास संतुलित नमी ज़रूरी है। सूखी, संतुलित और गीली सलाह से किसान पानी और फसल दोनों बचा सकते हैं।',
      dryLabel: 'सूखी',
      dryNote: 'पानी आवश्यक',
      moderateLabel: 'संतुलित',
      moderateNote: 'उत्तम स्तर',
      wetLabel: 'गीली',
      wetNote: 'सिंचाई रोकें',
      meterTitle: 'मिट्टी नमी मीटर',
      sensorDisconnected: 'सेंसर जुड़ा नहीं है',
      soilWord: 'मिट्टी',
      sliderLabel: 'मिट्टी नमी सिमुलेट करें (डेमो)',
      saveReadingBtn: 'वर्तमान डेमो रीडिंग इतिहास में सहेजें',
      recTitle: 'पानी की आवश्यकता का सुझाव',
      hwInfo:
        'अभी कोई मिट्टी नमी सेंसर जुड़ा नहीं है। सुझाव देखने के लिए डैशबोर्ड से डेमो मोड चुनें।',
      underwaterTitle: 'कम पानी से बचाव',
      underwaterTips: [
        'फूल और दाने बनने के समय पत्तियों को मुरझाने से बचाता है।',
        'नई जड़ों को पोषक तत्व सोखने में मदद मिलती है।',
        'सूखे के समय पैदावार को सुरक्षित रखता है।',
      ],
      overwaterTitle: 'अधिक पानी से बचाव',
      overwaterTips: [
        'बोरवेल का पानी और बिजली खर्च बचाता है।',
        'जड़ गलन और फफूंद रोग का खतरा कम करता है।',
        'खाद को जड़ों से नीचे बहने से रोकता है।',
      ],
      placementTip:
        'सुझाव: सही रीडिंग के लिए सेंसर को ड्रिप नोज़ल से थोड़ी दूर और जड़ों के पास 10–15 सेमी गहराई में लगाएँ।',
      cropTableTitle: 'प्रमुख फसलों के लिए आदर्श नमी मार्गदर्शिका',
      cropTableSub: 'मिट्टी के प्रकार (लाल दोमट / काली मिट्टी) और मौसम के अनुसार मान बदल सकते हैं।',
      cropCols: {
        crop: 'फसल',
        ideal: 'आदर्श नमी',
        stage: 'महत्वपूर्ण अवस्था',
        tip: 'व्यावहारिक सुझाव',
      },
      crops: [
        {
          crop: 'मूंगफली',
          idealRange: '45% – 65%',
          criticalStage: 'फूल और फली बनना',
          tip: 'फलियों के पास पानी जमा न होने दें; हल्की और समान नमी बेहतर है।',
        },
        {
          crop: 'धान (चावल)',
          idealRange: '65% – 85%',
          criticalStage: 'रोपाई और बाली बनना',
          tip: 'बारी-बारी से सिंचाई करने से पैदावार घटाए बिना पानी बचता है।',
        },
        {
          crop: 'लाल मिर्च',
          idealRange: '45% – 60%',
          criticalStage: 'फूल और फल लगना',
          tip: 'अधिक नमी से जड़ गलन हो सकती है; ड्रिप सिंचाई सबसे सुरक्षित है।',
        },
        {
          crop: 'कपास',
          idealRange: '40% – 60%',
          criticalStage: 'फूल और टिंडे भरना',
          tip: 'सिंचाई से पहले ऊपरी 15 सेमी मिट्टी की नमी ज़रूर जाँचें।',
        },
      ],
    },
    rainPage: {
      kicker: 'वर्षा पहचान और फसल सुरक्षा',
      title: 'बारिश आने से पहले ही तैयार रहें',
      intro:
        'अचानक बारिश से छिड़काव धुल सकता है और सूख रही कटी फसल खराब हो सकती है। फार्मगार्ड तुरंत अलर्ट देकर बचाव का समय देता है।',
      offlineTitle: 'वर्षा सेंसर ऑफ़लाइन',
      detectedTitle: 'बारिश का पता चला (डेमो)',
      clearTitle: 'कोई बारिश नहीं (डेमो)',
      offlineDesc: 'अभी कोई भौतिक रेन-ड्रॉप सेंसर जुड़ा नहीं है।',
      detectedDesc: 'कटी फसल को ढकें और सिंचाई व छिड़काव रोकें।',
      clearDescPrefix: 'अंतिम वर्षा रिकॉर्ड:',
      stopRainBtn: 'वर्षा डेमो बंद करें',
      simulateRainBtn: 'वर्षा डेमो शुरू करें',
      activeBannerTag: 'डेमो मोड वर्षा सूचना',
      activeBannerTitle: 'बारिश का पता चला — तुरंत सावधानी बरतें',
      activeBannerDesc:
        'बाहर रखी फसल को सुरक्षित ढकें और सिंचाई पंप बंद कर दें।',
      actionsTitle: 'बारिश के दौरान किसान के कदम',
      actions: [
        {
          strong: 'सिंचाई रोकें:',
          text: 'पानी और बिजली बचाने के लिए बोरवेल या ड्रिप पंप बंद करें।',
        },
        {
          strong: 'छिड़काव टालें:',
          text: 'बारिश दवाइयों और पोषक तत्वों को पत्तियों से धो देती है।',
        },
        {
          strong: 'बिजली उपकरण सुरक्षित रखें:',
          text: 'स्टार्टर, सोलर इन्वर्टर और सेंसर बॉक्स को पानी से बचाएँ।',
        },
        {
          strong: 'बारिश का पानी सहेजें:',
          text: 'अतिरिक्त पानी को खेत तालाब या रिचार्ज गड्ढे में मोड़ें।',
        },
      ],
      harvestTitle: 'अचानक बारिश से कटी फसल की सुरक्षा',
      harvestTips: [
        {
          title: 'तिरपाल तैयार रखें',
          detail:
            'मिर्च, धान और मूंगफली सुखाने की जगह के पास वाटरप्रूफ तिरपाल रखें ताकि तुरंत ढका जा सके।',
        },
        {
          title: 'बोरियों को ऊँचाई पर रखें',
          detail:
            'अनाज की बोरियाँ सीधे फ़र्श के बजाय लकड़ी के पटरे या ईंटों पर रखें।',
        },
        {
          title: 'नालियाँ साफ़ रखें',
          detail:
            'बारिश से पहले मेड़ के किनारे से पत्तियाँ और मिट्टी हटाकर जल निकासी खुला रखें।',
        },
        {
          title: 'अच्छी तरह सुखाकर भंडारण करें',
          detail:
            'भीगी फसल को हवादार जगह में पूरी तरह सुखाने के बाद ही बोरियों में भरें।',
        },
      ],
    },
    securityPage: {
      kicker: 'खेत सुरक्षा और पशु घुसपैठ निगरानी',
      title: 'फसलों को दिन-रात सुरक्षित रखें',
      intro:
        'जंगली जानवरों और आवारा मवेशियों को नुकसान पहुँचाए बिना सेंसर और अलार्म की मदद से समय रहते फसल को बचाएँ।',
      offlineTitle: 'सीमा सेंसर ऑफ़लाइन',
      detectedTitle: 'जानवर का पता चला!',
      safeTitle: 'कोई जानवर नहीं मिला',
      offlineDesc: 'Arduino UNO / ESP32 के माध्यम से PIR सेंसर जोड़ें।',
      detectedDescMid: 'पर देखा गया:',
      simTitle: 'पशु घुसपैठ सिम्युलेटर (डेमो मोड)',
      simDesc:
        'प्रस्तुति के लिए लाल चेतावनी पॉप-अप, अलार्म आवाज़ और इतिहास रिकॉर्ड दिखाएँ।',
      unmuteAlarm: 'अलार्म चालू करें',
      alarmOn: 'अलार्म आवाज़ चालू',
      animalTypeLabel: 'जानवर का प्रकार',
      zoneLabel: 'खेत सीमा क्षेत्र',
      triggerBtn: 'डेमो अलर्ट चलाएँ',
      notePrefix: 'नोट: यहाँ बने अलर्ट ',
      noteStrong: 'डेमो डेटा',
      noteSuffix: ' के रूप में चिह्नित हैं और असली सेंसर से अलग रहते हैं।',
      guideTitle: 'खेत सुरक्षा और मानवीय बचाव मार्गदर्शिका',
      guideSub: 'फसल और वन्यजीव दोनों की सुरक्षा के लिए गैर-हानिकारक उपाय।',
      guideCols: {
        animal: 'जानवर',
        window: 'सामान्य जोखिम समय',
        crops: 'प्रभावित फसलें',
        action: 'सुरक्षित बचाव उपाय',
      },
      guides: [
        {
          animal: 'Wild Boar',
          riskWindow: 'देर शाम और रात',
          targetCrops: 'मूंगफली, धान, मक्का',
          prevention: 'सोलर फेंसिंग, PIR मोशन सेंसर, बज़र अलार्म और किनारे पर खाई।',
        },
        {
          animal: 'Stray Cattle',
          riskWindow: 'सुबह और शाम',
          targetCrops: 'धान, चारा, सब्ज़ियाँ',
          prevention: 'बायो-फेंसिंग (काँटेदार बाड़), गेट सेंसर और ध्वनि अलर्ट।',
        },
        {
          animal: 'Nilgai / Deer',
          riskWindow: 'तड़के और देर रात',
          targetCrops: 'दालें, कपास, कोमल पौधे',
          prevention: 'अल्ट्रासोनिक डिटेक्टर से चलने वाली सोलर फ़्लैशिंग LED लाइटें।',
        },
        {
          animal: 'Monkey',
          riskWindow: 'सुबह और दोपहर',
          targetCrops: 'मिर्च, फल, मूंगफली',
          prevention: 'बदलती आवृत्ति वाले ध्वनि उपकरण और दिन में निगरानी।',
        },
        {
          animal: 'Peacock',
          riskWindow: 'सूर्योदय और सूर्यास्त',
          targetCrops: 'ताज़े बीज और फलियाँ',
          prevention: 'चमकदार रिबन और सुरक्षित ध्वनि उपाय — वन्यजीवों को नुकसान न पहुँचाएँ।',
        },
      ],
    },
    awarenessPage: {
      kicker: 'किसान जागरूकता और शिक्षा केंद्र',
      title: 'टिकाऊ भारतीय खेती के लिए उपयोगी ज्ञान',
      intro:
        'जल संरक्षण, मिट्टी देखभाल, फसल सुरक्षा, वर्षा तैयारी और किफ़ायती स्मार्ट तकनीक की आसान जानकारी।',
      allCategory: 'सभी',
      categories: {
        'Water Conservation': 'जल संरक्षण',
        'Soil Health': 'मिट्टी स्वास्थ्य',
        'Crop Protection': 'फसल सुरक्षा',
        'Rain Protection': 'वर्षा सुरक्षा',
        'Sustainable Farming': 'टिकाऊ खेती',
        'Smart Technology': 'स्मार्ट तकनीक',
      },
      topics: {
        'water-conservation': {
          title: 'ड्रिप और मल्चिंग से पानी की बचत करें',
          summary:
            'सूखे क्षेत्रों में बोरवेल और तालाब के पानी को लंबे समय तक चलाने के लिए सरल सिंचाई आदतें अपनाएँ।',
          seasonNote: 'रबी और खरीफ शुष्क समय',
          tips: [
            'तेज़ धूप में भाप से बचाव के लिए सुबह या शाम सिंचाई करें।',
            'मिर्च, कपास और मूंगफली में ड्रिप लाइन से केवल जड़ों को पानी दें।',
            'सूखे फसल अवशेष (मल्चिंग) बिछाकर मिट्टी की नमी बचाएँ।',
            'मोटर चलाने से पहले मिट्टी की नमी की जाँच करें।',
          ],
        },
        'soil-health': {
          title: 'बेहतर पैदावार के लिए जीवित मिट्टी की रक्षा करें',
          summary:
            'स्वस्थ मिट्टी बारिश के पानी को सोखकर रखती है और कम रसायन के साथ फसलों को पोषण देती है।',
          seasonNote: 'बुवाई से पहले',
          tips: [
            'बुवाई से पहले मिट्टी का pH और पोषक परीक्षण कराएँ।',
            'हर सीज़न में गोबर की खाद या वर्मीकम्पोस्ट मिलाएँ।',
            'मूंगफली या अरहर जैसी दलहन फसलों से फसल चक्र अपनाएँ।',
            'मिट्टी के कटाव को रोकने के लिए बार-बार गहरी जुताई न करें।',
          ],
        },
        'crop-protection': {
          title: 'सुरक्षित पशु रोकथाम और नियमित निगरानी',
          summary:
            'जानवरों की समय पर पहचान से रात में होने वाले फसल नुकसान को कम किया जा सकता है।',
          seasonNote: 'फली और दाने बनने का समय',
          tips: [
            'संवेदनशील रास्तों पर मोशन सेंसर लाइट या साउंड अलार्म लगाएँ।',
            'बाड़ के छेद और पदचिह्न देखने के लिए किनारे की जाँच करते रहें।',
            'सोलर फेंस तारों के पास से ऊँची खरपतवार साफ़ रखें।',
            'कीट नियंत्रण के लिए नीम आधारित स्प्रे और फेरोमोन ट्रैप अपनाएँ।',
          ],
        },
        'rain-protection': {
          title: 'अचानक बारिश से कटी फसल की रक्षा करें',
          summary:
            'कटाई या सुखाई के समय बारिश मिर्च, मूंगफली और धान को कुछ ही घंटों में नुकसान पहुँचा सकती है।',
          seasonNote: 'मानसून और कटाई समय',
          tips: [
            'सुखाने के स्थान पर वाटरप्रूफ तिरपाल हमेशा तैयार रखें।',
            'अनाज की बोरियों को लकड़ी के पटरे या ईंटों पर रखें।',
            'तेज़ बारिश से पहले जल निकासी नालियाँ साफ़ करें।',
            'वर्षा अलर्ट होने पर छिड़काव रोक दें।',
          ],
        },
        'sustainable-farming': {
          title: 'अंतर-फसल और सौर ऊर्जा से जोखिम घटाएँ',
          summary:
            'साथी फसलें और सोलर पंप डीज़ल खर्च घटाते हैं और परिवार की आय सुरक्षित रखते हैं।',
          seasonNote: 'साल भर सुरक्षा',
          tips: [
            'मूंगफली के साथ अरहर की अंतर-फसल लगाएँ।',
            'छोटे खेत तालाब में बारिश का पानी जमा करें।',
            'बिजली खर्च कम करने के लिए सोलर पंप अपनाएँ।',
            'बुवाई, खाद और सिंचाई की सरल डायरी रखें।',
          ],
        },
        'smart-technology': {
          title: 'हर गाँव के खेत के लिए किफ़ायती सेंसर',
          summary:
            'Arduino UNO और ESP32 जैसे कम लागत मॉड्यूल सेंसर को सीधे किसान के मोबाइल से जोड़ते हैं।',
          seasonNote: 'DICE हार्डवेयर एकीकरण',
          tips: [
            'जंग से बचाव के लिए कैपेसिटिव मिट्टी सेंसर बेहतर हैं।',
            'रेन-ड्रॉप मॉड्यूल तुरंत बारिश का अलर्ट देता है।',
            'PIR और अल्ट्रासोनिक सेंसर सीमा पर हलचल पकड़ते हैं।',
            'ESP32 वाई-फ़ाई से लाइव JSON डेटा डैशबोर्ड पर भेजा जा सकता है।',
          ],
        },
      },
    },
    aboutPage: {
      kicker: 'फार्मगार्ड के बारे में',
      title: 'गाँव के खेतों के लिए किफ़ायती स्मार्ट तकनीक',
      p1: 'फार्मगार्ड भारतीय किसानों — विशेषकर छोटे और वर्षा आधारित किसान परिवारों — के लिए बनाई गई स्मार्ट कृषि सुरक्षा प्रणाली है।',
      p2: 'कठिन तकनीकी शब्दों के बजाय यह सरल रंगों, आसान वाक्यों और तुरंत अलर्ट के ज़रिए हर किसान की मदद करता है।',
      ctaBtn: 'डैशबोर्ड चलाकर देखें',
      missionTitle: 'हमारा मिशन',
      missionQuote:
        '“किफ़ायती तकनीक को व्यावहारिक कृषि समाधानों के साथ जोड़कर भारतीय किसानों का समर्थन करना।”',
      visionTitle: 'हमारा विज़न',
      visionQuote:
        '“भविष्य के लिए अधिक सुरक्षित, स्मार्ट और टिकाऊ खेतों का निर्माण करना।”',
      sensorsTitle: 'स्मार्ट सेंसर पानी, मिट्टी और फसल की रक्षा कैसे करते हैं',
      sensors: [
        {
          title: 'मिट्टी नमी सेंसर पानी बचाते हैं',
          desc: 'असली जड़-नमी देखकर सिंचाई करने से बोरवेल और तालाब का पानी बचता है।',
        },
        {
          title: 'PIR और अल्ट्रासोनिक मॉड्यूल नुकसान रोकते हैं',
          desc: 'खेत किनारे हलचल मिलते ही पॉप-अप, अलार्म और सुरक्षित लाइटें चालू होती हैं।',
        },
        {
          title: 'रेन-ड्रॉप सेंसर कटी फसल बचाते हैं',
          desc: 'समय पर अलर्ट मिलने से सूख रही मिर्च, मूंगफली और धान को ढकने का समय मिलता है।',
        },
      ],
      roadmapKicker: 'DICE प्रोजेक्ट हार्डवेयर रोडमैप',
      roadmapTitle: 'Arduino UNO और ESP32 एकीकरण के लिए तैयार',
      roadmapDesc:
        'यह वेबसाइट डेमो मोड को लाइव हार्डवेयर डेटा से अलग रखती है। प्रोटोटाइप तैयार होने पर इसी JSON फ़ॉर्मैट में डेटा भेज सकते हैं।',
      roadmapSpecs: [
        '· माइक्रोकंट्रोलर: Arduino UNO / ESP32 DevKit',
        '· सेंसर: कैपेसिटिव मिट्टी प्रोब · रेन मॉड्यूल · PIR HC-SR501',
        '· बिजली: 5V अडैप्टर या छोटा सोलर पैनल + बैटरी',
      ],
      payloadLabel: 'अपेक्षित हार्डवेयर सेंसर JSON',
    },
    footer: {
      description:
        'पशु घुसपैठ से सुरक्षा, मिट्टी नमी निगरानी और वर्षा तैयारी के लिए भारतीय किसानों हेतु स्मार्ट कृषि मंच।',
      location: 'आंध्र प्रदेश · भारत (DICE प्रोजेक्ट प्रस्तुति)',
      quickNav: 'त्वरित लिंक',
      contactTitle: 'प्रोजेक्ट टीम से संपर्क करें',
      contactDesc:
        'फार्मगार्ड या सेंसर सेटअप के बारे में प्रश्न हों तो नीचे लिखें। (लोकल डेमो फ़ॉर्म।)',
      namePlaceholder: 'आपका नाम',
      contactPlaceholder: 'फ़ोन या ईमेल',
      msgPlaceholder: 'फार्मगार्ड के बारे में अपना प्रश्न लिखें...',
      sendBtn: 'संदेश भेजें',
      errName: 'कृपया अपना नाम दर्ज करें।',
      errContact: 'कृपया सही फ़ोन नंबर या ईमेल दर्ज करें।',
      errMsg: 'कृपया एक छोटा संदेश या प्रश्न लिखें।',
      successTitle: 'संदेश दर्ज हुआ',
      successDesc: 'फार्मगार्ड टीम से संपर्क करने के लिए धन्यवाद।',
      sendAnother: 'एक और संदेश भेजें',
      copyright: 'फार्मगार्ड – स्मार्ट कृषि सुरक्षा प्रणाली। सर्वाधिकार सुरक्षित।',
      separationNote: 'डेमो सिमुलेशन असली हार्डवेयर सेंसर डेटा से अलग है।',
    },
    toasts: {
      switchedHw: 'हार्डवेयर मोड पर गए (Arduino / ESP32 की प्रतीक्षा)।',
      switchedDemo: 'डेमो मोड पर गए।',
      savedSoil: (pct) => `डेमो मिट्टी रीडिंग सहेजी गई (${pct}%)।`,
      rainOn: 'वर्षा अलर्ट सिमुलेट हुआ (डेमो मोड)।',
      rainOff: 'वर्षा सेंसर साफ़ हुआ (डेमो मोड)।',
      fieldSafe: 'डेमो मोड में खेत सुरक्षित चिह्नित।',
      alertAcked: 'अलर्ट स्वीकार कर इतिहास में सहेजा गया।',
      clearedAcked: 'स्वीकृत अलर्ट हटा दिए गए।',
      demoReset: 'डेमो रीडिंग और नमूना अलर्ट रीसेट हुए।',
    },
    seedAlerts: {
      'demo-seed-1': {
        title: 'मिट्टी नमी स्वस्थ है (डेमो)',
        description:
          'पूर्वी सीमा मूंगफली खेत में 54% संतुलित नमी का नमूना रिकॉर्ड।',
      },
      'demo-seed-2': {
        title: 'हल्की बारिश दर्ज (डेमो)',
        description:
          'नमूना वर्षा सेंसर अलर्ट। कटी मिर्च की बोरियों को ढकने की सलाह।',
      },
      'demo-seed-3': {
        title: 'नमूना जंगली सूअर पहचान (डेमो)',
        description:
          'यह दिखाने के लिए डेमो अलर्ट कि फार्मगार्ड सीमा हलचल का समय कैसे दर्ज करता है।',
      },
    },
  },
};

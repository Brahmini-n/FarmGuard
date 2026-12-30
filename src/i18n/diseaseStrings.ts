import type { DiseaseSeverity, Language } from '../types/farmguard';

export interface DiseaseStrings {
  kicker: string;
  title: string;
  intro: string;
  navShort: string;
  dashboardCardTitle: string;
  dashboardCardSub: string;
  dashboardCardDesc: string;
  dashboardCardBtn: string;
  uploadTitle: string;
  uploadSub: string;
  dropPrompt: string;
  formatHint: string;
  chooseFileBtn: string;
  cameraBtn: string;
  cropHintLabel: string;
  autoDetect: string;
  analyzeBtn: string;
  analyzingBtn: string;
  clearPhotoBtn: string;
  invalidFormatErr: string;
  tooLargeErr: string;
  readErr: string;
  networkErr: string;
  errorTitle: string;
  retryBtn: string;
  unclearTitle: string;
  unclearSub: string;
  healthyBadge: string;
  severityLabel: string;
  severityValues: Record<DiseaseSeverity, string>;
  confidenceLabel: string;
  detectedCropLabel: string;
  possibleDiseaseLabel: string;
  summaryTitle: string;
  symptomsTitle: string;
  immediateTitle: string;
  careTitle: string;
  preventionTitle: string;
  expertTitle: string;
  defaultDisclaimer: string;
  noChemicalNote: string;
  supportedTitle: string;
  supportedCropsLabel: string;
  supportedCrops: string[];
  commonDiseasesLabel: string;
  commonDiseases: string[];
  photoTipsTitle: string;
  photoTips: string[];
  historyTitle: string;
  historySub: string;
  clearHistoryBtn: string;
  emptyHistoryTitle: string;
  emptyHistoryDesc: string;
  viewReportBtn: string;
  deleteBtn: string;
  viewingSavedNote: string;
}

export const DISEASE_STRINGS: Record<Language, DiseaseStrings> = {
  en: {
    kicker: 'AI Crop Disease Detection · Image Screening',
    title: 'Detect Crop Leaf Diseases Early with AI',
    intro:
      'Upload or capture a clear photo of an affected leaf, stem, or fruit. Our AI visual analyzer identifies the crop, highlights possible symptoms, estimates severity, and shares safe farmer-friendly next steps.',
    navShort: 'Crop Disease Detection',
    dashboardCardTitle: 'E. AI Crop Disease Detection',
    dashboardCardSub: 'Real AI photo screening',
    dashboardCardDesc:
      'Upload or snap a leaf photo of Paddy, Groundnut, Cotton, Chilli, Tomato, Maize, or Banana to check for possible diseases and safe preventive care.',
    dashboardCardBtn: 'Open Crop Disease Detection',
    uploadTitle: 'Upload Crop Photograph',
    uploadSub: 'Supports JPG, JPEG, and PNG formats. Clear daylight photos give the best results.',
    dropPrompt: 'Select a clear photo of a leaf, stem, or fruit',
    formatHint: 'JPG, JPEG or PNG · Max 10 MB',
    chooseFileBtn: 'Upload Photo',
    cameraBtn: 'Take Photo (Camera)',
    cropHintLabel: 'Crop Type (Optional hint)',
    autoDetect: 'Auto-detect crop from photo',
    analyzeBtn: 'Analyze Crop',
    analyzingBtn: 'Analyzing Crop Photo...',
    clearPhotoBtn: 'Remove Photo',
    invalidFormatErr: 'Please upload a valid JPG, JPEG, or PNG image file.',
    tooLargeErr: 'Image file is larger than 10 MB. Please choose a smaller photo.',
    readErr: 'Could not open this image. Please try another photograph.',
    networkErr: 'Unable to reach the AI analysis service. Please check your connection and try again.',
    errorTitle: 'AI Analysis Unavailable',
    retryBtn: 'Try Again',
    unclearTitle: 'Please Upload a Clearer Crop Photo',
    unclearSub:
      'The image appears blurry, too dark, or does not clearly show a crop leaf, stem, or fruit. Try taking a closer photo in natural daylight.',
    healthyBadge: 'Healthy Crop',
    severityLabel: 'Disease Severity',
    severityValues: {
      None: 'Healthy / None',
      Low: 'Low Risk',
      Medium: 'Medium Risk',
      High: 'High Risk',
    },
    confidenceLabel: 'AI Confidence Score',
    detectedCropLabel: 'Detected Crop',
    possibleDiseaseLabel: 'Possible Condition / Disease',
    summaryTitle: 'What the AI Observed',
    symptomsTitle: 'Visible Symptoms',
    immediateTitle: 'Immediate Actions',
    careTitle: 'Crop Care Recommendations',
    preventionTitle: 'Prevention Methods',
    expertTitle: 'When to Contact an Agricultural Expert',
    defaultDisclaimer:
      'Preliminary AI screening only: Please confirm this result with your local Agricultural Extension Officer or Krishi Vigyan Kendra (KVK) before taking major treatment decisions.',
    noChemicalNote:
      'Safety note: FarmGuard does not prescribe chemical pesticide brands or dosages. Always follow verified advice from an agricultural officer.',
    supportedTitle: 'Supported Indian Crops & Common Diseases',
    supportedCropsLabel: 'Common Indian Crops',
    supportedCrops: [
      'Rice (Paddy)',
      'Groundnut',
      'Cotton',
      'Chilli',
      'Tomato',
      'Maize',
      'Banana',
    ],
    commonDiseasesLabel: 'Frequently Screened Diseases',
    commonDiseases: [
      'Rice blast',
      'Bacterial leaf blight',
      'Groundnut leaf spot',
      'Cotton leaf curl',
      'Chilli leaf curl',
      'Tomato early blight',
      'Tomato late blight',
    ],
    photoTipsTitle: 'How to Take a Clear Photo for Better Results',
    photoTips: [
      'Hold the phone steady 15–25 cm away from the affected leaf or fruit.',
      'Shoot in natural daylight and avoid harsh shadows over the spots.',
      'Keep one main leaf centered in the frame so textures stay sharp.',
      'Wipe lens dust and avoid blurry close-ups taken in heavy wind.',
    ],
    historyTitle: 'Previous Disease Analysis History',
    historySub: 'Your past AI crop screening reports are saved locally on this device.',
    clearHistoryBtn: 'Clear History',
    emptyHistoryTitle: 'No crop scans saved yet',
    emptyHistoryDesc:
      'Once you analyze a crop photograph above, your report and thumbnail will appear here for quick reference.',
    viewReportBtn: 'View Report',
    deleteBtn: 'Delete',
    viewingSavedNote: 'Viewing saved report from',
  },

  te: {
    kicker: 'AI పంట వ్యాధి గుర్తింపు · ఫోటో పరీక్ష',
    title: 'AI తో పంట ఆకుల వ్యాధులను ముందే గుర్తించండి',
    intro:
      'ప్రభావిత ఆకు, కాండం లేదా పండు యొక్క స్పష్టమైన ఫోటోను అప్‌లోడ్ చేయండి లేదా కెమెరాతో తీయండి. AI పంటను గుర్తించి, లక్షణాలు, తీవ్రత మరియు సురక్షిత సూచనలను అందిస్తుంది.',
    navShort: 'పంట వ్యాధి గుర్తింపు',
    dashboardCardTitle: 'E. AI పంట వ్యాధి గుర్తింపు',
    dashboardCardSub: 'అసలు AI ఫోటో విశ్లేషణ',
    dashboardCardDesc:
      'వరి, వేరుశెనగ, పత్తి, మిర్చి, టమోటా, మొక్కజొన్న లేదా అరటి ఆకు ఫోటో అప్‌లోడ్ చేసి వ్యాధులు మరియు నివారణ చర్యలను తెలుసుకోండి.',
    dashboardCardBtn: 'వ్యాధి గుర్తింపు పేజీ తెరవండి',
    uploadTitle: 'పంట ఫోటో అప్‌లోడ్ చేయండి',
    uploadSub: 'JPG, JPEG మరియు PNG ఫార్మాట్లకు మద్దతు ఉంది. పగటి వెలుతురులో తీసిన ఫోటోలు ఉత్తమ ఫలితాలను ఇస్తాయి.',
    dropPrompt: 'ఆకు, కాండం లేదా పండు స్పష్టమైన ఫోటోను ఎంచుకోండి',
    formatHint: 'JPG, JPEG లేదా PNG · గరిష్టంగా 10 MB',
    chooseFileBtn: 'ఫోటో అప్‌లోడ్ చేయండి',
    cameraBtn: 'ఫోటో తీయండి (కెమెరా)',
    cropHintLabel: 'పంట రకం (ఐచ్ఛికం)',
    autoDetect: 'ఫోటో నుండి ఆటోమేటిక్‌గా గుర్తించండి',
    analyzeBtn: 'పంటను విశ్లేషించండి',
    analyzingBtn: 'పంట ఫోటో విశ్లేషిస్తోంది...',
    clearPhotoBtn: 'ఫోటో తొలగించండి',
    invalidFormatErr: 'దయచేసి JPG, JPEG లేదా PNG ఫోటో ఫైల్‌ను మాత్రమే అప్‌లోడ్ చేయండి.',
    tooLargeErr: 'ఫోటో 10 MB కంటే పెద్దదిగా ఉంది. దయచేసి చిన్న ఫోటోను ఎంచుకోండి.',
    readErr: 'ఈ ఫోటోను తెరవలేకపోయాము. దయచేసి మరొక ఫోటో ప్రయత్నించండి.',
    networkErr: 'AI విశ్లేషణ సేవను సంప్రదించలేకపోయాము. ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    errorTitle: 'AI విశ్లేషణ అందుబాటులో లేదు',
    retryBtn: 'మళ్లీ ప్రయత్నించండి',
    unclearTitle: 'దయచేసి మరింత స్పష్టమైన పంట ఫోటో అప్‌లోడ్ చేయండి',
    unclearSub:
      'ఫోటో మసకగా ఉంది, చీకటిగా ఉంది లేదా పంట ఆకు సరిగా కనిపించడం లేదు. పగటి వెలుతురులో దగ్గర నుండి ఫోటో తీయండి.',
    healthyBadge: 'ఆరోగ్యకరమైన పంట',
    severityLabel: 'వ్యాధి తీవ్రత',
    severityValues: {
      None: 'ఆరోగ్యం / లేదు',
      Low: 'తక్కువ ప్రమాదం',
      Medium: 'మధ్యస్థ ప్రమాదం',
      High: 'అధిక ప్రమాదం',
    },
    confidenceLabel: 'AI విశ్వాస శాతం',
    detectedCropLabel: 'గుర్తించిన పంట',
    possibleDiseaseLabel: 'సంభావ్య వ్యాధి / స్థితి',
    summaryTitle: 'AI గమనించిన వివరాలు',
    symptomsTitle: 'కనిపించే లక్షణాలు',
    immediateTitle: 'తక్షణ చర్యలు',
    careTitle: 'పంట సంరక్షణ సూచనలు',
    preventionTitle: 'నివారణ పద్ధతులు',
    expertTitle: 'వ్యవసాయ నిపుణుడిని ఎప్పుడు సంప్రదించాలి',
    defaultDisclaimer:
      'ప్రాథమిక AI ఫలితం మాత్రమే: పెద్ద చికిత్సా నిర్ణయాలు తీసుకునే ముందు మీ స్థానిక వ్యవసాయ అధికారి లేదా KVK నిపుణులతో తప్పనిసరిగా నిర్ధారించుకోండి.',
    noChemicalNote:
      'భద్రతా గమనిక: ఫార్మ్‌గార్డ్ రసాయన మందుల బ్రాండ్లు లేదా మోతాదులను సూచించదు. ఎల్లప్పుడూ వ్యవసాయ అధికారి సలహాను పాటించండి.',
    supportedTitle: 'మద్దతు ఉన్న భారతీయ పంటలు & సాధారణ వ్యాధులు',
    supportedCropsLabel: 'సాధారణ భారతీయ పంటలు',
    supportedCrops: [
      'వరి (ధాన్యం)',
      'వేరుశెనగ',
      'పత్తి',
      'మిర్చి',
      'టమోటా',
      'మొక్కజొన్న',
      'అరటి',
    ],
    commonDiseasesLabel: 'సాధారణ పంట వ్యాధులు',
    commonDiseases: [
      'వరి అగ్గి తెగులు (Rice blast)',
      'బ్యాక్టీరియల్ ఆకు ఎండు తెగులు',
      'వేరుశెనగ ఆకు మచ్చ తెగులు',
      'పత్తి ఆకు ముడత',
      'మిర్చి ఆకు ముడత',
      'టమోటా ప్రారంభ ఎండు తెగులు',
      'టమోటా లేట్ బ్లైట్',
    ],
    photoTipsTitle: 'స్పష్టమైన ఫోటో తీయడానికి సూచనలు',
    photoTips: [
      'ఫోన్‌ను ప్రభావిత ఆకు లేదా పండు నుండి 15–25 సెం.మీ దూరంలో స్థిరంగా పట్టుకోండి.',
      'సహజ పగటి వెలుతురులో ఫోటో తీయండి; నీడలు పడకుండా చూడండి.',
      'మచ్చలు స్పష్టంగా కనిపించేలా ఒక ముఖ్యమైన ఆకును మధ్యలో ఉంచండి.',
      'కెమెరా లెన్స్ శుభ్రంగా ఉంచుకుని గాలిలో కదలకుండా తీయండి.',
    ],
    historyTitle: 'మునుపటి వ్యాధి విశ్లేషణ చరిత్ర',
    historySub: 'మీ మునుపటి AI పంట పరీక్ష రిపోర్టులు ఈ పరికరంలో సేవ్ అవుతాయి.',
    clearHistoryBtn: 'చరిత్ర తొలగించండి',
    emptyHistoryTitle: 'ఇంకా పంట పరీక్షలు సేవ్ కాలేదు',
    emptyHistoryDesc:
      'పై ఫోటోను విశ్లేషించిన తర్వాత మీ రిపోర్ట్ మరియు ఫోటో ఇక్కడ కనిపిస్తాయి.',
    viewReportBtn: 'రిపోర్ట్ చూడండి',
    deleteBtn: 'తొలగించండి',
    viewingSavedNote: 'సేవ్ చేసిన రిపోర్ట్ సమయం:',
  },

  hi: {
    kicker: 'AI फसल रोग पहचान · फोटो जांच',
    title: 'AI से फसल के पत्तों के रोगों की जल्दी पहचान करें',
    intro:
      'प्रभावित पत्ती, तने या फल की साफ़ फोटो अपलोड करें या मोबाइल कैमरे से खींचें। AI फसल को पहचानकर संभावित लक्षण, गंभीरता और सुरक्षित उपाय बताता है।',
    navShort: 'फसल रोग पहचान',
    dashboardCardTitle: 'E. AI फसल रोग पहचान',
    dashboardCardSub: 'वास्तविक AI फोटो जांच',
    dashboardCardDesc:
      'धान, मूंगफली, कपास, मिर्च, टमाटर, मक्का या केले की पत्ती की फोटो अपलोड कर संभावित रोग और सुरक्षित देखभाल जानें।',
    dashboardCardBtn: 'फसल रोग पहचान खोलें',
    uploadTitle: 'फसल की फोटो अपलोड करें',
    uploadSub: 'JPG, JPEG और PNG फ़ॉर्मैट समर्थित हैं। दिन के उजाले में ली गई साफ़ फोटो से बेहतर परिणाम मिलते हैं।',
    dropPrompt: 'पत्ती, तने या फल की साफ़ फोटो चुनें',
    formatHint: 'JPG, JPEG या PNG · अधिकतम 10 MB',
    chooseFileBtn: 'फोटो अपलोड करें',
    cameraBtn: 'फोटो खींचें (कैमरा)',
    cropHintLabel: 'फसल का नाम (वैकल्पिक)',
    autoDetect: 'फोटो से अपने आप पहचानें',
    analyzeBtn: 'फसल का विश्लेषण करें',
    analyzingBtn: 'फोटो की जांच हो रही है...',
    clearPhotoBtn: 'फोटो हटाएँ',
    invalidFormatErr: 'कृपया केवल JPG, JPEG या PNG इमेज फ़ाइल ही अपलोड करें।',
    tooLargeErr: 'फोटो 10 MB से बड़ी है। कृपया छोटी फोटो चुनें।',
    readErr: 'यह फोटो खुल नहीं सकी। कृपया दूसरी फोटो आज़माएँ।',
    networkErr: 'AI विश्लेषण सेवा से संपर्क नहीं हो पाया। कनेक्शन जांचकर पुनः प्रयास करें।',
    errorTitle: 'AI विश्लेषण उपलब्ध नहीं',
    retryBtn: 'पुनः प्रयास करें',
    unclearTitle: 'कृपया अधिक साफ़ फसल फोटो अपलोड करें',
    unclearSub:
      'फोटो धुंधली, बहुत अंधेरी है या उसमें फसल साफ़ दिखाई नहीं दे रही। दिन की रोशनी में पास से साफ़ फोटो लें।',
    healthyBadge: 'स्वस्थ फसल',
    severityLabel: 'रोग की गंभीरता',
    severityValues: {
      None: 'स्वस्थ / कोई नहीं',
      Low: 'कम जोखिम',
      Medium: 'मध्यम जोखिम',
      High: 'उच्च जोखिम',
    },
    confidenceLabel: 'AI विश्वास स्कोर',
    detectedCropLabel: 'पहचानी गई फसल',
    possibleDiseaseLabel: 'संभावित स्थिति / रोग',
    summaryTitle: 'AI ने क्या देखा',
    symptomsTitle: 'दिखने वाले लक्षण',
    immediateTitle: 'तत्काल कदम',
    careTitle: 'फसल देखभाल सुझाव',
    preventionTitle: 'रोकथाम के तरीके',
    expertTitle: 'कृषि विशेषज्ञ से कब संपर्क करें',
    defaultDisclaimer:
      'प्रारंभिक AI जांच: किसी भी बड़े उपचार निर्णय से पहले अपने स्थानीय कृषि अधिकारी या कृषि विज्ञान केंद्र (KVK) विशेषज्ञ से पुष्टि करें।',
    noChemicalNote:
      'सुरक्षा नोट: फार्मगार्ड किसी रासायनिक कीटनाशक ब्रांड या खुराक की सलाह नहीं देता। हमेशा कृषि अधिकारी की सत्यापित सलाह मानें।',
    supportedTitle: 'समर्थित भारतीय फसलें और सामान्य रोग',
    supportedCropsLabel: 'प्रमुख भारतीय फसलें',
    supportedCrops: [
      'धान (चावल)',
      'मूंगफली',
      'कपास',
      'मिर्च',
      'टमाटर',
      'मक्का',
      'केला',
    ],
    commonDiseasesLabel: 'अक्सर जांचे जाने वाले रोग',
    commonDiseases: [
      'धान का झुलसा (Rice blast)',
      'जीवाणु पत्ती झुलसा',
      'मूंगफली पत्ती धब्बा',
      'कपास पत्ता मरोड़',
      'मिर्च पत्ता मरोड़',
      'टमाटर अगेती झुलसा',
      'टमाटर पछेती झुलसा',
    ],
    photoTipsTitle: 'बेहतर परिणाम के लिए साफ़ फोटो कैसे लें',
    photoTips: [
      'प्रभावित पत्ती या फल से फोन को 15–25 सेमी दूर स्थिर रखें।',
      'प्राकृतिक दिन के उजाले में फोटो लें और धब्बों पर छाया न पड़ने दें।',
      'एक मुख्य पत्ती को फ्रेम के बीच में रखें ताकि बनावट साफ़ दिखे।',
      'कैमरे का लेंस साफ़ करें और तेज़ हवा में धुंधली फोटो से बचें।',
    ],
    historyTitle: 'पिछले रोग विश्लेषण का इतिहास',
    historySub: 'आपकी पिछली AI फसल रिपोर्ट इस डिवाइस पर सुरक्षित रहती हैं।',
    clearHistoryBtn: 'इतिहास हटाएँ',
    emptyHistoryTitle: 'अभी कोई फसल जांच सहेजी नहीं गई',
    emptyHistoryDesc:
      'ऊपर फसल की फोटो का विश्लेषण करने के बाद रिपोर्ट और फोटो यहाँ दिखाई देंगी।',
    viewReportBtn: 'रिपोर्ट देखें',
    deleteBtn: 'हटाएँ',
    viewingSavedNote: 'सहेजी गई रिपोर्ट का समय:',
  },
};

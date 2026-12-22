// Claude OS · js/languages.js · System: languages.
// Classic script: shares top-level names with the other files. index.html loads them in a fixed order.
// ---------- Languages ----------
const LANGS={en:'English',hi:'हिन्दी (Hindi)',bn:'বাংলা (Bengali)',ta:'தமிழ் (Tamil)',es:'Español (Spanish)',fr:'Français (French)'};
const LANG_NAME={en:'English',hi:'Hindi',bn:'Bengali',ta:'Tamil',es:'Spanish',fr:'French'};
const TR_KEYS=['Today','Mail','App Store','Browser','Files','Terminal','Tasks','Calendar','Notes','Photos','Music','Weather','Code','Paint','Sounds','Clock','Settings','Text Editor','Mines','Calculator','Computer','Automations','Docs','Sheets','Games','Shared','Recorder','Developer','General','Profile and lock','Appearance','Storage','Notifications','Sound','Keyboard','Sync and devices','Desktop app','Backup and export','Accessibility','Language','Up next','Claude Drive','Ask Claude','SEARCH','Desktop'];
const TR={
 hi:['आज','मेल','ऐप स्टोर','ब्राउज़र','फ़ाइलें','टर्मिनल','कार्य','कैलेंडर','नोट्स','फ़ोटो','संगीत','मौसम','कोड','पेंट','ध्वनियाँ','घड़ी','सेटिंग्स','टेक्स्ट एडिटर','माइंस','कैलकुलेटर','कंप्यूटर','ऑटोमेशन','दस्तावेज़','शीट्स','खेल','साझा','रिकॉर्डर','डेवलपर','सामान्य','प्रोफ़ाइल और लॉक','रूप-रंग','स्टोरेज','सूचनाएँ','ध्वनि','कीबोर्ड','सिंक और डिवाइस','डेस्कटॉप ऐप','बैकअप और एक्सपोर्ट','सुगम्यता','भाषा','आगे क्या है','Claude ड्राइव','Claude से पूछें','ऐप, फ़ाइलें, नोट्स और कार्य खोजें, या Claude से पूछें','डेस्कटॉप'],
 bn:['আজ','মেল','অ্যাপ স্টোর','ব্রাউজার','ফাইল','টার্মিনাল','কাজ','ক্যালেন্ডার','নোট','ছবি','গান','আবহাওয়া','কোড','পেইন্ট','শব্দ','ঘড়ি','সেটিংস','টেক্সট এডিটর','মাইনস','ক্যালকুলেটর','কম্পিউটার','অটোমেশন','ডকস','শিট','খেলা','শেয়ার করা','রেকর্ডার','ডেভেলপার','সাধারণ','প্রোফাইল ও লক','চেহারা','স্টোরেজ','বিজ্ঞপ্তি','শব্দ','কীবোর্ড','সিঙ্ক ও ডিভাইস','ডেস্কটপ অ্যাপ','ব্যাকআপ ও এক্সপোর্ট','অ্যাক্সেসিবিলিটি','ভাষা','এরপর','Claude ড্রাইভ','Claude-কে জিজ্ঞেস করুন','অ্যাপ, ফাইল, নোট ও কাজ খুঁজুন, অথবা Claude-কে জিজ্ঞেস করুন','ডেস্কটপ'],
 ta:['இன்று','அஞ்சல்','ஆப் ஸ்டோர்','உலாவி','கோப்புகள்','டெர்மினல்','பணிகள்','நாட்காட்டி','குறிப்புகள்','புகைப்படங்கள்','இசை','வானிலை','குறியீடு','பெயிண்ட்','ஒலிகள்','கடிகாரம்','அமைப்புகள்','உரை திருத்தி','மைன்ஸ்','கால்குலேட்டர்','கணினி','தானியங்கல்கள்','ஆவணங்கள்','தாள்கள்','விளையாட்டுகள்','பகிர்ந்தவை','ரெக்கார்டர்','டெவலப்பர்','பொது','சுயவிவரம் மற்றும் பூட்டு','தோற்றம்','சேமிப்பகம்','அறிவிப்புகள்','ஒலி','விசைப்பலகை','ஒத்திசைவு மற்றும் சாதனங்கள்','டெஸ்க்டாப் ஆப்','காப்புப்பிரதி மற்றும் ஏற்றுமதி','அணுகல்தன்மை','மொழி','அடுத்து','Claude டிரைவ்','Claude-இடம் கேளுங்கள்','ஆப்ஸ், கோப்புகள், குறிப்புகள், பணிகளைத் தேடுங்கள் அல்லது Claude-இடம் கேளுங்கள்','டெஸ்க்டாப்'],
 es:['Hoy','Correo','Tienda de apps','Navegador','Archivos','Terminal','Tareas','Calendario','Notas','Fotos','Música','Tiempo','Código','Pintura','Sonidos','Reloj','Ajustes','Editor de texto','Minas','Calculadora','Equipo','Automatizaciones','Documentos','Hojas','Juegos','Compartido','Grabadora','Desarrollador','General','Perfil y bloqueo','Apariencia','Almacenamiento','Notificaciones','Sonido','Teclado','Sincronización y dispositivos','App de escritorio','Copia de seguridad y exportación','Accesibilidad','Idioma','A continuación','Claude Drive','Pregunta a Claude','Busca apps, archivos, notas y tareas, o pregunta a Claude','Escritorio'],
 fr:['Aujourd\u2019hui','Mail','App Store','Navigateur','Fichiers','Terminal','Tâches','Calendrier','Notes','Photos','Musique','Météo','Code','Dessin','Sons','Horloge','Réglages','Éditeur de texte','Mines','Calculatrice','Ordinateur','Automatisations','Documents','Tableurs','Jeux','Partagé','Enregistreur','Développeur','Général','Profil et verrouillage','Apparence','Stockage','Notifications','Son','Clavier','Synchronisation et appareils','App de bureau','Sauvegarde et export','Accessibilité','Langue','À venir','Claude Drive','Demander à Claude','Cherchez des apps, fichiers, notes et tâches, ou demandez à Claude','Bureau']
};
function tr(s){const l=TR[settings.lang];if(!l)return s;const i=TR_KEYS.indexOf(s);return i<0?s:l[i]||s}
let langNow=null;
function applyLang(){
 const L=LANGS[settings.lang]?settings.lang:'en';if(L===langNow)return;langNow=L;
 document.documentElement.lang=L;
 for(const k in APPS){const a=APPS[k];if(!a.en)a.en=a.name;a.name=tr(a.en)}
 PAGES.forEach(p=>{if(!p[4])p[4]=p[1];p[1]=tr(p[4])});
 $$('#widgets .wg h4>span:first-child').forEach(s=>{if(!s.dataset.en)s.dataset.en=s.textContent;s.textContent=tr(s.dataset.en)});
 const q=$('#spotq');if(q){if(!q.dataset.en)q.dataset.en=q.placeholder;q.placeholder=L==='en'?q.dataset.en:tr('SEARCH')}
 WM.wins.forEach(w=>{if(w.app.id!=='mini'&&$('h2',w.el).textContent===w.app.en)w.title(w.app.name)});
 if(WM.top)$('#appname').textContent=winName(WM.top);
 renderDock();
}
const langSys=()=>settings.lang&&settings.lang!=='en'&&LANG_NAME[settings.lang]?`\nThe user chose ${LANG_NAME[settings.lang]} as their language: always reply in ${LANG_NAME[settings.lang]}, unless they write to you in another language.`:'';

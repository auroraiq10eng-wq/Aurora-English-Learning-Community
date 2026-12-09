/* =====================================================================
   AURORA — محتوى الموقع
   ---------------------------------------------------------------------
   هذا هو الملف الوحيد الذي يحتاج تعديلاً عند تحديث الموقع.
   كل نص مكتوب بلغتين:  ar = العربية   en = English
   لا تحذف الفواصل ( , ) أو علامات التنصيص ( " ) أو الأقواس.
   ===================================================================== */

window.AURORA = {

  /* ---------------------------------------------------------------
     1) الجلسة القادمة  —  Next session
     status:  "open"   = التسجيل مفتوح
              "soon"   = يُعلن قريباً
              "full"   = اكتمل العدد
              "closed" = التسجيل مغلق
     date:    بصيغة سنة-شهر-يوم   مثال: "2026-12-05"
     time:    بصيغة 24 ساعة       مثال: "17:30"
     poster:  مسار صورة البوستر    مثال: "assets/img/sessions/session-2.jpg"
     --------------------------------------------------------------- */
  nextSession: {
    status: "open",   // "opening" = التسجيل ينفتح بعد شوية · "maintenance" = صيانة · "open" = مفتوح
    title:       { ar: "مسابقة أورورا للخطابة بالإنكليزي", en: "Aurora English Public Speaking Competition" },
    topic:       { ar: "", en: "" },
    date: "",
    time: "",
    // وقت بدء الجلسة بتوقيت بغداد: يظهر عداد تنازلي، وعند الوصول يُغلق التسجيل تلقائياً
    startsAt: "2026-12-19T10:00:00+03:00",
    location:    { ar: "", en: "" },
    description: { ar: "", en: "" },
    // رسالة قصيرة تظهر في بطاقة الجلسة
    announcement: { ar: "شمنتظر؟ أخذ فرصتك وتألّق كدام العالم!", en: "What are you waiting for? Take your chance and shine in front of the world!" },
    registrationLink: "./competition.html",
    poster: ""
  },


  /* ---------------------------------------------------------------
     2) الجلسات السابقة  —  Previous sessions  (الأحدث أولاً)
     انسخ القالب التالي داخل القوسين [ ] لكل جلسة:
     {
       title:       { ar: "", en: "" },
       date: "2026-10-20",
       topic:       { ar: "", en: "" },
       description: { ar: "", en: "" },
       highlights:  { ar: ["", ""], en: ["", ""] },
       photos: ["assets/img/sessions/s1-1.jpg"]
     },
     --------------------------------------------------------------- */
  previousSessions: [
    {
      title:       { ar: "جلسة بجامعة الحدباء", en: "Session at Al-Hadba University" },
      date: "",
      topic:       { ar: "", en: "" },
      description: { ar: "أحد جلساتنا السابقة بالتعاون مع نادي المحادثة داخل جامعة الحدباء.", en: "One of our previous sessions, in collaboration with the Conversation Club at Al-Hadba University." },
      highlights:  { ar: [], en: [] },
      photos: ["assets/img/sessions/img_7910.jpg", "assets/img/sessions/img_7909.jpg"]
    }
  ],

  /* ---------------------------------------------------------------
     3) الفريق  —  Team
     {
       name:  { ar: "", en: "" },
       role:  { ar: "", en: "" },
       bio:   { ar: "", en: "" },
       photo: "assets/img/team/name.jpg",
       instagram: "https://www.instagram.com/username/"
     },
     --------------------------------------------------------------- */
  team: [],

  /* صورة الفريق الجماعية — تظهر في قسم "فريق أورورا" */
  teamPhoto: {
    src: "",   // مخفية مؤقتاً — لإرجاعها: "assets/img/team/aurora-team.jpg"
    caption: { ar: "هذا التيم الي يصنع أورورا", en: "This is the team behind Aurora" }
  },

  /* ---------------------------------------------------------------
     4) المعرض  —  Our moments
     {
       src: "assets/img/gallery/photo-1.jpg",
       title:   { ar: "", en: "" },
       caption: { ar: "", en: "" }
     },
     --------------------------------------------------------------- */
  gallery: [
    {
      src: "assets/img/gallery/img_7864.jpg",
      title:   { ar: "جلسة سوالف بالإنكليزي", en: "Interactive speaking session" },
      caption: { ar: "كعدنا حول الطاولة وسولفنا بالإنكليزي، كل واحد يطرح فكرته ونتدرّب ويا بعض.", en: "A group discussion in English around the table, sharing ideas and practising conversation." }
    },
    {
      src: "assets/img/gallery/img_6031.jpg",
      title:   { ar: "لحظة من عروضنا", en: "From an Aurora presentation" },
      caption: { ar: "هاي لحظة من واحد من عروض أورورا، نشارك بيها أفكارنا ويا الناس.", en: "A moment from one of our presentations, sharing our ideas with the audience." }
    }
  ],

  /* ---------------------------------------------------------------
     5) روابط التواصل  —  Contact links
     اترك الرابط فارغاً "" ليختفي من الموقع.
     --------------------------------------------------------------- */
  /* ---------------------------------------------------------------
     ثيم المناسبات  —  Seasonal theme
     "christmas" = ثيم الشتاء (ثلج + قبعة على الشعار) — شكل فقط، بدون أي جملة تهنئة
     ""          = بدون ثيم
     للمعاينة بدون تشغيله للكل: أضف ?theme=christmas لآخر رابط الموقع
     --------------------------------------------------------------- */
  season: { theme: "christmas" },

  /* ----------------------------------------------------------
     مسابقة الخطابة (صفحة competition.html)
     endpoint = رابط Apps Script بعد النشر. إذا فارغ، الصفحة تشتغل كنسخة تجريبية وما تحفظ شي.
     participantsOpen / audienceOpen = فتح وسد كل تسجيل لوحده.
     ---------------------------------------------------------- */
  competition: {
    endpoint: "https://script.google.com/macros/s/AKfycbwkB_y0DxTat-KJ8ZBpnZvJ4S9Za59eruWFtW3ULrPurwMq8QhS4-OMc96kCkDPwg8E/exec",
    participantsOpen: true,
    audienceOpen: true,
    // كل نص مكتوب بلغتين: ar = العربية   en = English
    name:     { ar: "مسابقة أورورا للخطابة بالإنكليزي", en: "Aurora English Public Speaking Competition" },
    intro:    { ar: "اطلع على المسرح، واحچي بالإنكليزي قدام الجمهور، وخلّي صوتك يوصل. سجّل كمتسابق، أو احجز مقعدك وتعال شجّع.",
                en: "Step onto the stage, speak English in front of an audience, and let your voice be heard. Sign up as a speaker, or book a seat and come cheer." },
    date:     { ar: "السبت \u206619/Dec\u2069", en: "Sat, 19 Dec" },
    time:     { ar: "الساعة 10 الصبح", en: "10 AM" },
    place:    { ar: "", en: "" },         // مكان المسابقة
    deadline: { ar: "الخميس \u206617/Dec\u2069", en: "Thu, 17 Dec" },
    closesAt: "2026-12-18T00:00:00+03:00",   // تسجيل المتسابقين يتسد تلقائياً بهالوقت (نهاية يوم الخميس 17)
    fee:      { ar: "10,000 دينار عراقي", en: "10,000 IQD" },
    rules: [
      { ar: "الأعمار من 12 إلى 18 سنة", en: "Ages 12 to 18" },
      { ar: "المشاركة متاحة للجنسين", en: "Open to both boys and girls" },
      { ar: "ممنوع استخدام الذكاء الاصطناعي بكتابة الخطاب", en: "No AI allowed in writing the speech" },
      { ar: "أقصى مدة للخطاب 3 دقائق لكل متسابق", en: "Each speech can be up to 3 minutes long" }
    ],
    judging:  { ar: "الفائزين يتحددون بتصويت الجمهور ولجنة التحكيم، لأن رأي الجمهور يهمنا هم.",
                en: "Winners are chosen by an audience vote together with the judging panel, because the audience's opinion matters to us too." },
    pay: {
      online: { number: "910186452827", holder: "" },
      cash: { place: { ar: "مكتبة كنانة – حي المهندسين", en: "Kenana Library – Al-Muhandiseen" }, hours: { ar: "", en: "" } }
    }
  },

  links: {
    instagram: "https://www.instagram.com/Aurora._iq/",
    email: "Auroraiq10@gmail.com",
    whatsapp: "0773 334 4657",   // رقم واتساب كما يظهر في الموقع
    tiktok: "",
    telegram: "",
    volunteerForm: ""   // رابط نموذج التطوع في الفريق (Google Form)
  },

  /* ---------------------------------------------------------------
     ملاحظاتكم — تُرسل من داخل الموقع إلى نموذج Google خاص بالفريق.
     لا تظهر في الموقع أبداً. تُقرأ من جدول الردود في حساب أورورا.
     formId:  الرمز الطويل من رابط النموذج (بعد /d/e/)
     message: رقم حقل الملاحظة (entry.xxxxx) من "الرابط المعبّأ مسبقاً"
     --------------------------------------------------------------- */
  feedback: {
    formId: "",
    message: ""
  },

  /* ---------------------------------------------------------------
     6) التعريف بأورورا  —  Identity
     --------------------------------------------------------------- */
  slogan: {
    ar: "الإنكليزية مو مجرد مادة دراسية، هي وسيلة حتى نتواصل ويّا العالم.",
    en: "English is not just a subject. It’s a way to connect with the world."
  },
  about: {
    ar: [
      "أورورا (Aurora) هي مجتمع تعليمي حديث يهدف إلى تطوير اللغة الإنكليزية بطريقة تفاعلية، ممتعة، ومختلفة عن أساليب التعليم التقليدية.",
      "نعتمد في أورورا على الجلسات التفاعلية، أنشطة المحادثة، التحديات، العمل الجماعي، والتجارب الإبداعية التي تساعد المشاركين على ممارسة اللغة واكتساب الثقة في استخدامها.",
      "نؤمن بأن اللغة الإنكليزية ليست مجرد كلمات وقواعد، بل هي وسيلة للتواصل مع العالم، واكتشاف ثقافات جديدة، وفتح أبواب الفرص أمام الشباب.",
      "نسعى إلى بناء مجتمع يشعر فيه الجميع بالراحة والثقة للتعبير عن أنفسهم، وتطوير مهاراتهم، والتعلم مع الآخرين ضمن تجربة تعليمية تجمع بين المعرفة، التفاعل، والمتعة."
    ],
    en: [
      "Aurora is a modern English learning community that brings people together to learn, practise, and experience English in a fun and engaging way.",
      "Through interactive sessions, speaking activities, challenges, teamwork, and creative experiences, Aurora aims to make learning English more enjoyable, practical, and accessible.",
      "We believe that language is more than words and grammar; it is a way to connect with people, discover new cultures, and explore new opportunities.",
      "Our mission is to create a supportive environment where everyone feels confident to express themselves, improve their communication skills, and become part of a community that grows together."
    ]
  },
  mission: {
    ar: "جعل تعلم اللغة الإنكليزية تجربة ممتعة تساعد الناس على التواصل، وبناء الثقة، واكتشاف فرص جديدة.",
    en: "To make English learning an enjoyable experience that connects people, builds confidence, and opens new opportunities."
  },
  vision: {
    ar: "بناء مجتمع تعليمي حديث تصبح فيه اللغة الإنكليزية وسيلة للتواصل، والتطور، والانفتاح على العالم.",
    en: "To build a modern learning community where English becomes a way of communication, connection, and personal growth."
  },
  goals: {
    ar: [
      "تطوير مهارات المحادثة والتواصل باللغة الإنكليزية من خلال الأنشطة والتجارب العملية.",
      "بناء الثقة وتشجيع المشاركين على التعبير عن أنفسهم باللغة الإنكليزية دون الخوف من الأخطاء.",
      "تقديم أساليب تعليم حديثة وتفاعلية تعتمد على الأنشطة والتحديات والعمل الجماعي.",
      "تعريف الشباب بالثقافات المختلفة وتشجيع التواصل مع العالم.",
      "تطوير مهارات التواصل والقيادة والعمل الجماعي والتفكير الإبداعي لدى الشباب.",
      "بناء مجتمع تعليمي مستمر يساعد أفراده على ممارسة اللغة والتطور معاً."
    ],
    en: [
      "Develop English communication and speaking skills through practical activities and real-life experiences.",
      "Build confidence and encourage people to express themselves in English without fear of making mistakes.",
      "Introduce modern and interactive learning methods through activities, challenges, games, and teamwork.",
      "Connect people with different cultures and encourage communication with the world.",
      "Develop young people’s communication, leadership, teamwork, and creative thinking skills.",
      "Build a supportive community where people can continue learning, practising, and growing together."
    ]
  },

  /* أنشطة وتحديات — Activities & challenges
     (مسودة مكتوبة من وصف أورورا الرسمي — راجعوها وعدّلوها) */
  activities: [
    { icon: "speak",
      title: { ar: "أنشطة المحادثة", en: "Speaking activities" },
      text:  { ar: "نمارس الإنكليزية في مواقف من الحياة الواقعية، ونبدأ الكلام من أول دقيقة.",
               en: "We practise English in real-life situations and start speaking from the very first minute." } },
    { icon: "bolt",
      title: { ar: "تحديات المحادثة", en: "Speaking challenges" },
      text:  { ar: "تحديات قصيرة تشجّعك على الكلام بثقة، والخطأ فيها جزء من التعلم.",
               en: "Short challenges that get you speaking with confidence. Mistakes are part of the process." } },
    { icon: "dice",
      title: { ar: "ألعاب ومسابقات", en: "Games & competitions" },
      text:  { ar: "نتعلم من خلال اللعب والمنافسة الودية، فتصير اللغة جزءاً من المتعة.",
               en: "Learning through play and friendly competition, so English becomes part of the fun." } },
    { icon: "team",
      title: { ar: "العمل الجماعي", en: "Teamwork" },
      text:  { ar: "مهام نحلّها معاً في فرق، نتواصل ونقود ونتعاون فيها بالإنكليزية.",
               en: "Tasks we solve together in teams, communicating, leading, and collaborating in English." } },
    { icon: "spark",
      title: { ar: "تجارب إبداعية", en: "Creative experiences" },
      text:  { ar: "أفكار ومشاريع إبداعية تستخدم فيها اللغة لتعبّر عن نفسك.",
               en: "Creative ideas and projects where you use English to express yourself." } },
    { icon: "globe",
      title: { ar: "ثقافات العالم", en: "World cultures" },
      text:  { ar: "نكتشف ثقافات جديدة ونتواصل مع العالم من خلال اللغة.",
               en: "Discovering new cultures and connecting with the world through language." } }
  ],

  /* ---------------------------------------------------------------
     7) Ask Aurora — الأسئلة والأجوبة
     keywords: كلمات تساعد البوت على فهم السؤال المكتوب.
     الأسئلة 6 و 9 و 10 تُكمل تلقائياً من بيانات "الجلسة القادمة".
     --------------------------------------------------------------- */
  faq: [
    {
      id: "when",
      q: { ar: "إمتى المسابقة؟", en: "When is the competition?" },
      a: {
        ar: "مسابقة أورورا للخطابة بالإنكليزي يوم السبت \u206619/Dec\u2069 الساعة 10 الصبح. وآخر يوم لتسجيل المتسابقين الخميس \u206617/Dec\u2069.",
        en: "The Aurora English Public Speaking Competition is on Saturday 19 December at 10 am. Speaker registration closes on Thursday 17 December."
      },
      keywords: ["امتى", "إمتى", "متى", "موعد", "وقت", "تاريخ", "يوم", "الجاية", "القادمة", "الجايه", "مسابقة", "مسابقه", "المسابقة", "فعالية", "when", "date", "time", "competition", "schedule"]
    },
    {
      id: "topic",
      q: { ar: "شنو هي المسابقة؟", en: "What is the competition?" },
      a: {
        ar: "مسابقة خطابة بالإنكليزي: كل متسابق يطلع ويلقي خطاب بالإنكليزي قدام الجمهور ولجنة التحكيم، ومدته 3 دقايق كحد أقصى.",
        en: "An English public speaking competition: each speaker gives a speech in English in front of the audience and the judges, up to 3 minutes long."
      },
      keywords: ["شنو المسابقة", "شنو هي المسابقة", "خطابة", "خطاب", "الخطابة", "موضوع", "عن شنو", "فكرة", "speech", "speaking", "public speaking", "topic", "about"]
    },
    {
      id: "rules",
      q: { ar: "شنو شروط المشاركة؟", en: "What are the rules?" },
      a: {
        ar: "الأعمار من 12 لـ 18 سنة، والمشاركة للجنسين. ممنوع استخدام الذكاء الاصطناعي بكتابة الخطاب، وأقصى مدة للخطاب 3 دقايق لكل متسابق.",
        en: "Ages 12 to 18, open to everyone. No AI in writing the speech, and each speech is 3 minutes at most."
      },
      keywords: ["شروط", "الشروط", "شرط", "عمر", "العمر", "اعمار", "الأعمار", "كم عمر", "ذكاء اصطناعي", "مدة", "دقايق", "دقائق", "بنات", "ولد", "rules", "age", "conditions", "ai", "minutes"]
    },
    {
      id: "register",
      q: { ar: "شلون أسجل بالمسابقة؟", en: "How do I register?" },
      a: {
        ar: "التسجيل من صفحة المسابقة بالموقع. المتسابق يسجل بثلاث خطوات: يكتب معلوماته، ويدفع الرسوم، ويرفع صورة الوصل. والجمهور يحجز مقعده بخطوة وحدة.",
        en: "Register on the competition page. Speakers sign up in three steps: details, payment, and a photo of the receipt. Audience members book a seat in one step."
      },
      keywords: ["اسجل", "أسجل", "تسجيل", "التسجيل", "سجل", "اشارك", "أشارك", "مشاركة", "اشترك", "register", "registration", "sign up", "signup", "join"]
    },
    {
      id: "free",
      q: { ar: "شكد رسوم الاشتراك؟", en: "How much is the fee?" },
      a: {
        ar: "رسوم المتسابق 10,000 دينار عراقي. أما الحضور كجمهور فمجاني.",
        en: "The speaker fee is 10,000 IQD. Coming as audience is free."
      },
      keywords: ["مجاني", "مجانية", "ببلاش", "فلوس", "رسوم", "الرسوم", "سعر", "شكد", "كم السعر", "اشتراك", "الاشتراك", "free", "fee", "fees", "cost", "price"]
    },
    {
      id: "pay",
      q: { ar: "شلون أدفع الرسوم؟", en: "How do I pay?" },
      a: {
        ar: "تكدر تحوّل بسوبر كي على الرقم اللي بصفحة المسابقة وتصوّر التحويل، أو تدفع نقداً بمكتبة كنانة – حي المهندسين وتصوّر الاستمارة. وبعدها ترفع الصورة وانت تسجل.",
        en: "Transfer through SuperQi to the number on the competition page and screenshot it, or pay cash at Kinana Library, Al-Muhandisin, and photograph the form. Then upload the photo when you register."
      },
      keywords: ["ادفع", "أدفع", "دفع", "الدفع", "سوبر كي", "سوبركي", "كي كارد", "ماستر", "تحويل", "حوالة", "وصل", "الوصل", "نقدا", "نقداً", "كاش", "مكتبة", "كنانة", "pay", "payment", "superqi", "transfer", "receipt", "cash"]
    },
    {
      id: "audience",
      q: { ar: "أكدر أحضر كجمهور؟", en: "Can I come to watch?" },
      a: {
        ar: "أكيد! حضور الجمهور مجاني، بس احجز مقعدك من صفحة المسابقة حتى نعرف العدد، وتوصلك تذكرتك على الواتساب قبل المسابقة.",
        en: "Of course! Attending is free. Just book your seat on the competition page so we know the numbers, and your ticket will reach you on WhatsApp before the event."
      },
      keywords: ["احضر", "أحضر", "حضور", "جمهور", "الجمهور", "اتفرج", "أتفرج", "مقعد", "تذكرة", "تذكره", "اجي", "audience", "attend", "watch", "seat", "ticket"]
    },
    {
      id: "winners",
      q: { ar: "شلون يختارون الفائزين؟", en: "How are winners chosen?" },
      a: {
        ar: "الفائزين يتحددون بتصويت الجمهور ولجنة التحكيم سوا، لأن رأي الجمهور يهمنا هم.",
        en: "Winners are chosen by an audience vote together with the judges, because the audience's opinion matters too."
      },
      keywords: ["فائز", "الفائزين", "يفوز", "الفوز", "تحكيم", "لجنة", "حكام", "تصويت", "جوائز", "جائزة", "winner", "winners", "judges", "vote", "prize"]
    },
    {
      id: "where",
      q: { ar: "وين مكان المسابقة؟", en: "Where is the competition?" },
      a: {
        ar: "مكان المسابقة راح نعلنه قريباً على صفحتنا بالإنستا وبصفحة المسابقة.",
        en: "We'll announce the venue soon on our Instagram and on the competition page."
      },
      keywords: ["وين", "أين", "اين", "مكان", "المكان", "عنوان", "القاعة", "الموصل", "where", "location", "venue", "place", "mosul"]
    },
    {
      id: "what",
      q: { ar: "شنو هي أورورا؟", en: "What is Aurora?" },
      a: {
        ar: "أورورا مجتمع تعليمي حديث يساعد الناس على ممارسة اللغة الإنكليزية من خلال الجلسات التفاعلية، أنشطة المحادثة، التحديات، والعمل الجماعي.",
        en: "Aurora is a modern English learning community that helps people practise English through interactive sessions, speaking activities, challenges, teamwork, and creative experiences."
      },
      keywords: ["شنو اورورا", "ما هي", "ماهي", "منو انتم", "تعريف", "what is", "about aurora", "who are you"]
    },
    {
      id: "why",
      q: { ar: "ليش تأسست أورورا؟", en: "Why was Aurora created?" },
      a: {
        ar: "تأسست أورورا حتى نخلي تعلم الإنكليزية أكثر متعة وتفاعلاً، ونساعد الناس يستخدمون اللغة بالحياة الواقعية، مو فقط بالدراسة.",
        en: "Aurora was created to make learning English more enjoyable, practical, and accessible. We want people to experience English beyond traditional lessons and feel confident using it in real life."
      },
      keywords: ["ليش", "لماذا", "سبب", "هدف", "تاسست", "تأسست", "why", "created", "purpose", "goal"]
    },
    {
      id: "who",
      q: { ar: "منو يكدر ينضم لأورورا؟", en: "Who can join Aurora?" },
      a: {
        ar: "أورورا ترحب بكل شخص مهتم بتطوير لغته الإنكليزية والمشاركة بالأنشطة التفاعلية.",
        en: "Aurora welcomes people who are interested in learning English, improving their communication skills, and participating in interactive activities."
      },
      keywords: ["منو يكدر", "من يستطيع", "ينضم", "انضم", "اشترك", "عمر", "العمر", "who can", "join", "age", "eligible"]
    },
    {
      id: "fluent",
      q: { ar: "لازم أكون بطلاقة بالإنكليزي؟", en: "Do I need to be fluent in English?" },
      a: {
        ar: "لا، مو لازم تكون بطلاقة. أورورا مكان حتى تتعلم، تمارس، وتطور نفسك. المهم تكون عندك رغبة بالمشاركة.",
        en: "No! You don't need to be fluent. Aurora is a place to practise, learn, make mistakes, and improve. What matters most is your willingness to participate."
      },
      keywords: ["طلاقة", "مستوى", "مستواي", "ضعيف", "مبتدئ", "ما اعرف", "fluent", "level", "beginner", "weak", "bad english"]
    },
    {
      id: "inside",
      q: { ar: "شنو يصير بجلسات أورورا؟", en: "What happens during Aurora sessions?" },
      a: {
        ar: "جلساتنا تتضمن أنشطة تفاعلية، تحديات للمحادثة، عمل جماعي، وفعاليات إبداعية تساعد المشاركين على ممارسة اللغة.",
        en: "Our sessions include interactive activities, speaking challenges, teamwork, creative tasks, and opportunities to communicate in English."
      },
      keywords: ["يصير", "يحدث", "بالجلسة", "داخل الجلسة", "انشطة", "أنشطة", "فعاليات", "happens", "during", "activities", "inside"]
    },
    {
      id: "team",
      q: { ar: "أكدر أصير جزء من فريق أورورا؟", en: "Can I become part of the Aurora team?" },
      a: {
        ar: "حالياً فريق أورورا مكتمل وما نستقبل أعضاء جدد. بس تكدر تشاركنا بجلساتنا وتكون جزء من مجتمعنا، وإذا فتحنا المجال مستقبلاً راح نعلن عبر حساباتنا الرسمية.",
        en: "The Aurora team is complete for now, so we're not taking new members. You're welcome to join our sessions and be part of the community, and we'll announce on our official accounts if that changes."
      },
      keywords: ["فريق", "الفريق", "تطوع", "متطوع", "اشتغل وياكم", "تصوير", "اعلام", "تنظيم", "team", "volunteer", "staff", "photography", "media", "help"]
    },
    {
      id: "certificates",
      q: { ar: "أورورا تنطي شهادات؟", en: "Does Aurora provide certificates?" },
      a: {
        ar: "ممكن تقدم أورورا شهادات لبعض الفعاليات أو الإنجازات، حسب طبيعة النشاط والإعلان الخاص بيه.",
        en: "Certificates may be provided for selected events, activities, or achievements. Details will be announced with the relevant event."
      },
      keywords: ["شهادة", "شهادات", "تنطي شهادة", "certificate", "certificates", "certification"]
    },
    {
      id: "contact",
      q: { ar: "شلون أتواصل ويا أورورا؟", en: "How can I contact Aurora?" },
      a: {
        ar: "تكدر تتواصل ويانا من خلال حساب أورورا الرسمي، واتساب، الموقع، أو البريد الإلكتروني.",
        en: "You can contact Aurora through our official Instagram account, WhatsApp, website, or email."
      },
      keywords: ["تواصل", "اتواصل", "رقم", "واتساب", "واتس", "whatsapp", "ايميل", "إيميل", "بريد", "انستا", "انستغرام", "contact", "email", "instagram", "reach", "message"]
    },
    {
      id: "suggest",
      q: { ar: "أكدر أقترح نشاط أو فكرة؟", en: "Can I suggest an activity or idea?" },
      a: {
        ar: "أكيد! أورورا ترحب بالأفكار والفعاليات الجديدة اللي تساعد الناس يمارسون الإنكليزية ويتعلمون بطريقة ممتعة.",
        en: "Absolutely! Aurora welcomes creative ideas, activities, and suggestions that help people practise English, communicate, and enjoy learning together."
      },
      keywords: ["اقترح", "اقتراح", "فكرة", "افكار", "suggest", "suggestion", "idea", "ideas", "propose"]
    },
    {
      id: "feedback",
      q: { ar: "شلون أكدر أعطيكم ملاحظة أو رأي؟", en: "How can I share feedback with Aurora?" },
      a: {
        ar: "يسعدنا نسمع رأيك، سواء إيجابي أو ملاحظة نتطور بيها. تكدر تكتبها مباشرة من قسم «ملاحظاتكم» بالموقع بدون ما تكتب اسمك، وملاحظتك توصل لفريق أورورا فقط وما تنشر.",
        en: "We'd love to hear from you, whether it's praise or something we can improve. Write it directly in the “Your feedback” section on this site, no name needed. Only the Aurora team reads it."
      },
      keywords: ["ملاحظه", "ملاحظات", "ملاحظتي", "رأي", "رايي", "تقييم", "شكوى", "انتقاد", "مشكله", "feedback", "review", "opinion", "complaint", "rate"]
    },
    {
      id: "different",
      q: { ar: "شنو اللي يميز أورورا؟", en: "What makes Aurora different?" },
      a: {
        ar: "أورورا مو مجرد تعلم إنكليزي، وإنما تجربة تجمع الناس من خلال الأنشطة، التحديات، العمل الجماعي، والثقافة. نريد التعلم يكون تجربة يعيشها الشخص، مو مجرد درس.",
        en: "Aurora is not just about learning English. It is about experiencing English through people, activities, teamwork, challenges, and culture. We aim to create a community where learning becomes an experience, not just a lesson."
      },
      keywords: ["يميز", "مميز", "الفرق", "مختلف", "ليش اختاركم", "different", "special", "unique", "why aurora"]
    }
  ]
};

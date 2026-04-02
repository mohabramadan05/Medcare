"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  getPreferredLanguage,
  onPreferredLanguageChange,
  setPreferredLanguage,
} from "@/lib/i18n/client-language";

type Lang = "en" | "ar";

const keyedTranslations: Record<Lang, Record<string, string>> = {
  en: {
    nav_home: "Home",
    nav_community: "Community",
    nav_tips: "Parenting Tips",
    nav_shop: "Shop",
    nav_profile: "Profile",
    nav_chat: "Messages",
    nav_cart: "Cart",
    my_profile: "My Profile",
    login_signup: "Login / Sign Up",
    cart_title: "Your Shopping Cart",
    cart_subtitle: "Review your items and proceed to checkout",
    cart_empty_title: "Your cart is empty",
    cart_empty_desc: "Add products from the shop to get started.",
    cart_continue_shopping: "Continue Shopping",
    cart_col_product: "Product",
    cart_col_price: "Price",
    cart_col_quantity: "Quantity",
    cart_col_total: "Total",
    cart_order_summary: "Order Summary",
    cart_subtotal: "Subtotal",
    cart_shipping: "Shipping",
    cart_tax: "Tax",
    cart_total: "Total",
    cart_promo_placeholder: "Promo code",
    cart_apply: "Apply",
    cart_checkout: "Proceed to Checkout",
    cart_items_in_cart: "Items in cart:",
    profile_account: "Account",
    profile_manage_desc: "Manage your account and linked patients in one place.",
    profile_linked_patients: "Linked Patients",
    profile_user_information: "User Information",
    profile_user_information_desc: "Core profile details for your account.",
    profile_label_full_name: "Full Name",
    profile_label_email: "Email",
    profile_label_role: "Role",
    profile_value_user: "User",
    profile_label_member_since: "Member Since",
    profile_label_user_id: "User ID",
    profile_link_patient: "Link Patient",
    profile_link_patient_desc: "Enter a patient code to link records to your account.",
    profile_patient_type: "Patient Type",
    profile_option_baby: "Baby",
    profile_option_elder: "Elder",
    profile_patient_code: "Patient Code",
    profile_patient_code_placeholder: "B-XXXX or E-XXXX",
    profile_button_link_patient: "Link Patient",
    profile_linked_suffix: "linked",
    profile_empty_patients_title: "No linked patients yet",
    profile_empty_patients_desc: "Use the Link Patient form above to connect a baby or elder profile.",
    profile_baby_profile: "Baby Profile",
    profile_elder_profile: "Elder Profile",
    profile_linked_label: "Linked:",
    profile_condition_label: "Condition:",
    profile_button_profile: "Profile",
    profile_button_appointment: "Appointment",
    profile_button_monitoring: "Monitoring Dashboard",
    profile_modal_new_appointment: "New Appointment",
    profile_modal_linked_patient: "Linked Patient",
    profile_modal_no_linked_patients: "No linked patients available",
    profile_modal_date: "Date",
    profile_modal_time: "Time",
    profile_modal_appointment_type: "Appointment Type",
    profile_modal_appointment_type_placeholder: "Check-up",
    profile_modal_notes: "Notes",
    profile_modal_notes_placeholder: "Optional notes...",
    profile_modal_cancel: "Cancel",
    profile_modal_schedule: "Schedule Appointment",
  },
  ar: {
    nav_home: "الرئيسية",
    nav_community: "المجتمع",
    nav_tips: "نصائح التربية",
    nav_shop: "المتجر",
    nav_profile: "الملف الشخصي",
    nav_chat: "الرسائل",
    nav_cart: "السلة",
    my_profile: "ملفي",
    login_signup: "تسجيل الدخول / إنشاء حساب",
    cart_title: "سلة التسوق",
    cart_subtitle: "راجع العناصر الخاصة بك ثم ابدأ إتمام الطلب",
    cart_empty_title: "السلة فارغة",
    cart_empty_desc: "أضف منتجات من المتجر للبدء.",
    cart_continue_shopping: "متابعة التسوق",
    cart_col_product: "المنتج",
    cart_col_price: "السعر",
    cart_col_quantity: "الكمية",
    cart_col_total: "الإجمالي",
    cart_order_summary: "ملخص الطلب",
    cart_subtotal: "المجموع الفرعي",
    cart_shipping: "الشحن",
    cart_tax: "الضريبة",
    cart_total: "الإجمالي",
    cart_promo_placeholder: "كود الخصم",
    cart_apply: "تطبيق",
    cart_checkout: "الانتقال للدفع",
    cart_items_in_cart: "عدد العناصر في السلة:",
    profile_account: "الحساب",
    profile_manage_desc: "إدارة حسابك والمرضى المرتبطين بك في مكان واحد.",
    profile_linked_patients: "المرضى المرتبطون",
    profile_user_information: "بيانات المستخدم",
    profile_user_information_desc: "تفاصيل حسابك الأساسية.",
    profile_label_full_name: "الاسم الكامل",
    profile_label_email: "البريد الإلكتروني",
    profile_label_role: "الدور",
    profile_value_user: "مستخدم",
    profile_label_member_since: "عضو منذ",
    profile_label_user_id: "معرف المستخدم",
    profile_link_patient: "ربط مريض",
    profile_link_patient_desc: "أدخل كود المريض لربط السجل بحسابك.",
    profile_patient_type: "نوع المريض",
    profile_option_baby: "طفل",
    profile_option_elder: "مسن",
    profile_patient_code: "كود المريض",
    profile_patient_code_placeholder: "B-XXXX أو E-XXXX",
    profile_button_link_patient: "ربط المريض",
    profile_linked_suffix: "مرتبط",
    profile_empty_patients_title: "لا يوجد مرضى مرتبطون حالياً",
    profile_empty_patients_desc: "استخدم نموذج ربط المريض بالأعلى لربط ملف طفل أو مسن.",
    profile_baby_profile: "ملف الطفل",
    profile_elder_profile: "ملف المسن",
    profile_linked_label: "تاريخ الربط:",
    profile_condition_label: "الحالة:",
    profile_button_profile: "الملف",
    profile_button_appointment: "موعد",
    profile_button_monitoring: "لوحة المراقبة",
    profile_modal_new_appointment: "موعد جديد",
    profile_modal_linked_patient: "المريض المرتبط",
    profile_modal_no_linked_patients: "لا يوجد مرضى مرتبطون",
    profile_modal_date: "التاريخ",
    profile_modal_time: "الوقت",
    profile_modal_appointment_type: "نوع الموعد",
    profile_modal_appointment_type_placeholder: "فحص دوري",
    profile_modal_notes: "ملاحظات",
    profile_modal_notes_placeholder: "ملاحظات اختيارية...",
    profile_modal_cancel: "إلغاء",
    profile_modal_schedule: "حجز الموعد",
  },
};

const enToArPhraseMap: Record<string, string> = {
  Home: "الرئيسية",
  Community: "المجتمع",
  "Parenting Tips": "نصائح التربية",
  Shop: "المتجر",
  Profile: "الملف الشخصي",
  Messages: "الرسائل",
  Cart: "السلة",
  "My Profile": "ملفي",
  "Login / Sign Up": "تسجيل الدخول / إنشاء حساب",
  "Linked Patients": "المرضى المرتبطون",
  "Baby Details": "تفاصيل الطفل",
  "Elder Details": "تفاصيل المسن",
  "Baby Profile": "ملف الطفل",
  "Elder Profile": "ملف المسن",
  "Monitoring Dashboard": "لوحة المراقبة",
  "Book Appointment": "حجز موعد",
  "Back to Profile": "العودة إلى الملف الشخصي",
  "Back to Baby Profile": "العودة إلى ملف الطفل",
  "Back to Elder Profile": "العودة إلى ملف المسن",
  "Live Feed": "البث المباشر",
  Live: "مباشر",
  "Motion Alerts": "تنبيهات الحركة",
  "Safety Alerts": "تنبيهات السلامة",
  "Needs Attention": "تحتاج متابعة",
  "All Clear": "كل شيء آمن",
  "Full Screen": "ملء الشاشة",
  "Baby Camera Feed": "بث كاميرا الطفل",
  "Elder Camera Feed": "بث كاميرا المسن",
  "Nursery Room": "غرفة الأطفال",
  "Living Room": "غرفة المعيشة",
  "Baby's Band": "سوار الطفل",
  "Normal movement detected": "تم اكتشاف حركة طبيعية",
  "Resting in living room": "يستريح في غرفة المعيشة",
  "Medication taken on time": "تم تناول الدواء في الوقت المحدد",
  "Daily Vitals": "المؤشرات الحيوية اليومية",
  "Environmental Data": "بيانات البيئة",
  "Heart Rate Tracking": "تتبع معدل ضربات القلب",
  "Heart Rate": "معدل ضربات القلب",
  Temperature: "درجة الحرارة",
  "Room Temp": "حرارة الغرفة",
  Humidity: "الرطوبة",
  Normal: "طبيعي",
  Good: "جيد",
  Resting: "راحة",
  Elevated: "مرتفع",
  High: "عال",
  Peak: "ذروة",
  New: "جديد",
  Week: "أسبوع",
  "24 Hour": "24 ساعة",
  "Back to Baby Community": "العودة إلى مجتمع الأطفال",
  "Back to Elder Community": "العودة إلى مجتمع المسنين",
  "Learning Hub": "مركز التعلم",
  "Featured Articles": "مقالات مميزة",
  "Weekly Guides": "أدلة أسبوعية",
  "View All Articles": "عرض كل المقالات",
  "Explore Guide": "استكشف الدليل",
  "Expert-curated articles and guides for every stage of your baby's development":
    "مقالات وأدلة منتقاة من خبراء لكل مرحلة من مراحل نمو طفلك",
  "Trusted information from pediatricians and childcare experts":
    "معلومات موثوقة من أطباء الأطفال وخبراء رعاية الطفل",
  "Age-specific information tailored to your baby's development stage":
    "معلومات مناسبة للعمر حسب مرحلة نمو طفلك",
  Feeding: "التغذية",
  "Health & Wellness": "الصحة والعافية",
  Development: "النمو",
  "The Ultimate Newborn Sleep Guide": "الدليل الشامل لنوم حديثي الولادة",
  "Starting Solids: A Complete Guide": "بدء الطعام الصلب: دليل كامل",
  "Understanding Baby Vaccinations": "فهم تطعيمات الطفل",
  "Milestones: 0-6 Months": "معالم النمو: من 0 إلى 6 أشهر",
  "Managing Common Childhood Illnesses": "إدارة أمراض الطفولة الشائعة",
  "Building Your Baby's Brain": "تنمية دماغ طفلك",
  "Learn about newborn sleep patterns, safe sleep practices, and tips for establishing healthy sleep habits from day one.":
    "تعرّف على أنماط نوم حديثي الولادة وممارسات النوم الآمن ونصائح بناء عادات نوم صحية من اليوم الأول.",
  "When and how to introduce solid foods, signs of readiness, and best first foods for your baby.":
    "متى وكيف تبدأ إدخال الطعام الصلب، وما علامات الاستعداد، وما أفضل الأطعمة الأولى لطفلك.",
  "A comprehensive guide to the vaccination schedule, what to expect, and how to comfort your baby during shots.":
    "دليل شامل لجدول التطعيمات وما الذي تتوقعه وكيف تهدئ طفلك أثناء الحقن.",
  "Track your baby's development from newborn to six months, including physical, cognitive, and social milestones.":
    "تابع نمو طفلك من الولادة حتى ستة أشهر، بما يشمل المعالم الجسدية والإدراكية والاجتماعية.",
  "How to recognize and care for common illnesses like colds, ear infections, and fevers in babies and toddlers.":
    "كيفية التعرف على الأمراض الشائعة مثل نزلات البرد والتهابات الأذن والحمى لدى الرضع وصغار الأطفال والتعامل معها.",
  "Simple, science-backed activities to support cognitive development and create neural connections in your baby's first year.":
    "أنشطة بسيطة مدعومة بالعلم لدعم النمو المعرفي وبناء الروابط العصبية خلال السنة الأولى لطفلك.",
  "Newborn Weekly Guide": "دليل أسبوعي لحديثي الولادة",
  "1-3 Month Guide": "دليل من 1 إلى 3 أشهر",
  "4-6 Month Guide": "دليل من 4 إلى 6 أشهر",
  "7-12 Month Guide": "دليل من 7 إلى 12 شهراً",
  "Week-by-week development, care tips, and what to expect during the first month with your newborn.":
    "تطور أسبوعي ونصائح رعاية وما يمكن توقعه خلال الشهر الأول مع مولودك الجديد.",
  "Tracking development, establishing routines, and understanding your baby's growing needs.":
    "متابعة النمو ووضع الروتين وفهم احتياجات طفلك المتزايدة.",
  "Preparing for solids, sleep changes, and supporting your baby's increasing mobility and curiosity.":
    "الاستعداد للطعام الصلب وتغيرات النوم ودعم تزايد حركة طفلك وفضوله.",
  "Crawling, standing, first words, and navigating the exciting changes of the second half of the first year.":
    "الحبو والوقوف والكلمات الأولى ومواكبة التغيرات الممتعة في النصف الثاني من السنة الأولى.",
  "Find Pediatric Experts": "ابحث عن خبراء طب الأطفال",
  "Find Senior Care Experts": "ابحث عن خبراء رعاية المسنين",
  "Search doctors by specialty...": "ابحث عن الأطباء حسب التخصص...",
  Clear: "مسح",
  "Verified doctors available for consultations": "أطباء موثقون متاحون للاستشارات",
  "No doctors matched your search. Try another specialty.": "لا يوجد أطباء مطابقون لبحثك. جرّب تخصصاً آخر.",
  "Verified Specialist": "اختصاصي موثق",
  Rating: "التقييم",
  "Years Exp": "سنوات الخبرة",
  "Response Rate": "معدل الاستجابة",
  Message: "مراسلة",
  "Video Call": "مكالمة فيديو",
  Pediatrician: "طبيب أطفال",
  "Pediatric Neurologist": "طبيب أعصاب أطفال",
  "Pediatric Nutritionist": "أخصائي تغذية أطفال",
  Geriatrician: "طبيب شيخوخة",
  Cardiologist: "طبيب قلب",
  Rheumatologist: "طبيب روماتيزم",
  "Available today": "متاح اليوم",
  "Available tomorrow": "متاح غداً",
  "Specializes in newborn care, vaccinations, and developmental milestones. Available for online consultations with flexible scheduling.":
    "متخصصة في رعاية حديثي الولادة والتطعيمات ومعالم النمو. متاحة للاستشارات عبر الإنترنت بمواعيد مرنة.",
  "Expert in developmental disorders, seizures, and neurological conditions in children. Special focus on early intervention strategies.":
    "خبير في اضطرابات النمو والنوبات والحالات العصبية لدى الأطفال، مع تركيز خاص على التدخل المبكر.",
  "Specializes in infant nutrition, breastfeeding support, and managing food allergies.":
    "متخصصة في تغذية الرضع ودعم الرضاعة الطبيعية وإدارة حساسية الطعام.",
  "Specializes in age-related conditions, medication management, and preventive care for seniors.":
    "متخصصة في الحالات المرتبطة بالعمر وإدارة الأدوية والرعاية الوقائية للمسنين.",
  "Expert in heart health, hypertension, and cardiovascular conditions in seniors.":
    "خبير في صحة القلب وارتفاع الضغط وأمراض القلب والأوعية لدى المسنين.",
  "Specializes in arthritis, joint pain, and mobility issues common in seniors.":
    "متخصصة في التهاب المفاصل وآلام المفاصل ومشكلات الحركة الشائعة لدى المسنين.",
  Vaccinations: "التطعيمات",
  Neurology: "الأعصاب",
  Seizures: "النوبات",
  "Early Intervention": "التدخل المبكر",
  Nutrition: "التغذية",
  Breastfeeding: "الرضاعة الطبيعية",
  Allergies: "الحساسية",
  Weaning: "الفطام",
  "Chronic Conditions": "الأمراض المزمنة",
  "Medication Management": "إدارة الأدوية",
  "Preventive Care": "الرعاية الوقائية",
  "Mobility Issues": "مشكلات الحركة",
  "Heart Health": "صحة القلب",
  Hypertension: "ارتفاع ضغط الدم",
  Cholesterol: "الكوليسترول",
  "Cardiac Rehab": "تأهيل القلب",
  Arthritis: "التهاب المفاصل",
  "Joint Pain": "آلام المفاصل",
  Osteoporosis: "هشاشة العظام",
  Mobility: "الحركة",
  "Baby Community Topic": "موضوع مجتمع الأطفال",
  "Elder Community Topic": "موضوع مجتمع المسنين",
  "Suggested Questions": "أسئلة مقترحة",
  Doctors: "الأطباء",
  "Ask pediatricians and child-care experts": "اسأل أطباء الأطفال وخبراء رعاية الطفل",
  "Get trusted guidance for symptoms, growth milestones, and checkups.":
    "احصل على إرشادات موثوقة حول الأعراض ومعالم النمو والفحوصات.",
  "Connect with pediatric-focused doctors and review practical advice for common baby health concerns.":
    "تواصل مع أطباء متخصصين في طب الأطفال واطلع على نصائح عملية لمخاوف صحة الأطفال الشائعة.",
  "When should I visit a pediatrician for fever?": "متى يجب أن أزور طبيب الأطفال بسبب الحمى؟",
  "How often should newborn checkups happen?": "كم مرة يجب إجراء فحوصات حديثي الولادة؟",
  "What growth milestones should I track each month?": "ما معالم النمو التي يجب أن أتابعها كل شهر؟",
  "When should I seek urgent care?": "متى يجب أن أطلب رعاية طبية عاجلة؟",
  "AI Assistant": "المساعد الذكي",
  "Instant parenting support any time": "دعم فوري للتربية في أي وقت",
  "Ask quick daily-care questions and get clear, actionable next steps.":
    "اطرح أسئلة سريعة عن الرعاية اليومية واحصل على خطوات واضحة وقابلة للتنفيذ.",
  "Use the assistant for everyday parenting questions, routine planning, and practical care reminders.":
    "استخدم المساعد لأسئلة التربية اليومية وتخطيط الروتين وتذكيرات الرعاية العملية.",
  "How can I build a simple feeding schedule?": "كيف أبني جدول تغذية بسيطاً؟",
  "What is a safe room setup for a newborn?": "ما هي تهيئة غرفة آمنة لحديث الولادة؟",
  "How do I calm a baby during long crying periods?": "كيف أهدئ الطفل أثناء فترات البكاء الطويلة؟",
  "What should I track in the first three months?": "ما الذي يجب أن أتابعه في الأشهر الثلاثة الأولى؟",
  "Newborn Care Basics": "أساسيات رعاية حديثي الولادة",
  "Essential information for new parents": "معلومات أساسية للوالدين الجدد",
  "Learn daily newborn care routines and safety basics.": "تعلّم روتين الرعاية اليومية لحديثي الولادة وأساسيات السلامة.",
  "Start with core newborn care practices including hygiene, temperature checks, and safe handling.":
    "ابدأ بممارسات رعاية حديثي الولادة الأساسية بما فيها النظافة وفحص الحرارة والتعامل الآمن.",
  "How often should I bathe my newborn?": "كم مرة يجب أن أحمم طفلي حديث الولادة؟",
  "How do I clean and care for the umbilical cord area?": "كيف أنظف وأعتني بمنطقة الحبل السري؟",
  "How can I check if my baby's temperature is normal?": "كيف أتأكد أن درجة حرارة طفلي طبيعية؟",
  "What are signs that my newborn is uncomfortable?": "ما علامات انزعاج حديث الولادة؟",
  "Feeding Your Newborn": "تغذية طفلك حديث الولادة",
  "Breastfeeding, formula, and beyond": "الرضاعة الطبيعية والحليب الصناعي وأكثر",
  "Learn about feeding your newborn and tracking intake.": "تعلّم أساسيات تغذية حديث الولادة وكيفية متابعة الرضعات.",
  "Explore feeding patterns, hunger cues, and practical ways to track your baby's intake.":
    "استكشف أنماط التغذية وإشارات الجوع وطرقاً عملية لمتابعة رضاعة طفلك.",
  "How can I tell if my baby is getting enough milk?": "كيف أعرف أن طفلي يحصل على حليب كافٍ؟",
  "How often should I feed during the first month?": "كم مرة يجب أن أطعم طفلي خلال الشهر الأول؟",
  "When should I contact a doctor about feeding problems?": "متى يجب أن أتواصل مع الطبيب بشأن مشاكل التغذية؟",
  "What feeding log is best for daily tracking?": "ما أفضل سجل تغذية للمتابعة اليومية؟",
  "Sleep Patterns & Solutions": "أنماط النوم والحلول",
  "Helping your baby sleep better": "مساعدة طفلك على النوم بشكل أفضل",
  "Learn healthy sleep patterns and bedtime support techniques.":
    "تعرّف على أنماط النوم الصحية وتقنيات دعم النوم قبل وقت النوم.",
  "Build safer and calmer sleep routines with age-appropriate schedules and comfort strategies.":
    "ابنِ روتين نوم أكثر أماناً وهدوءاً مع جداول مناسبة للعمر واستراتيجيات تهدئة.",
  "How many hours should a newborn sleep daily?": "كم ساعة يجب أن ينام حديث الولادة يومياً؟",
  "How do I reduce night wakings safely?": "كيف أقلل الاستيقاظ الليلي بأمان؟",
  "What should a bedtime routine include?": "ما الذي يجب أن يتضمنه روتين ما قبل النوم؟",
  "How can I improve daytime naps?": "كيف أحسّن قيلولات النهار؟",
  "Daily routines and family support": "روتين يومي ودعم أسري",
  "Practical advice for parenting, communication, and routine planning.":
    "نصائح عملية للتربية والتواصل وتخطيط الروتين.",
  "Discover practical tips for balancing family routines, caregiving, and daily baby support.":
    "اكتشف نصائح عملية لموازنة روتين الأسرة والرعاية ودعم الطفل اليومي.",
  "How do I build a realistic daily family routine?": "كيف أبني روتيناً يومياً واقعياً للأسرة؟",
  "What habits help reduce parenting stress?": "ما العادات التي تساعد على تقليل ضغط التربية؟",
  "How can parents split responsibilities better?": "كيف يمكن للوالدين تقسيم المسؤوليات بشكل أفضل؟",
  "How do I track baby care tasks with my partner?": "كيف أتابع مهام رعاية الطفل مع شريكي؟",
  "Senior Health Basics": "أساسيات صحة المسنين",
  "Essential healthy-aging guidance": "إرشادات أساسية للشيخوخة الصحية",
  "Understand common senior health priorities and prevention basics.":
    "افهم أولويات صحة المسنين الشائعة وأساسيات الوقاية.",
  "Start with practical guidance on routine checkups, chronic condition awareness, and day-to-day health maintenance for older adults.":
    "ابدأ بإرشادات عملية حول الفحوصات الدورية وفهم الحالات المزمنة والحفاظ اليومي على صحة كبار السن.",
  "What regular health checks should seniors track?": "ما الفحوصات الصحية الدورية التي يجب أن يتابعها المسنون؟",
  "How can we manage multiple medications safely?": "كيف ندير أدوية متعددة بأمان؟",
  "What warning signs need urgent medical attention?": "ما العلامات التحذيرية التي تحتاج عناية طبية عاجلة؟",
  "How do we plan preventive care for healthy aging?": "كيف نخطط للرعاية الوقائية للشيخوخة الصحية؟",
  "Mobility Safety": "سلامة الحركة",
  "Fall prevention and safe movement": "الوقاية من السقوط والحركة الآمنة",
  "Learn safer movement habits and home safety improvements.": "تعلّم عادات حركة أكثر أماناً وتحسينات سلامة المنزل.",
  "Improve mobility confidence with practical fall-prevention strategies, balance support ideas, and safer home setup recommendations.":
    "حسّن الثقة في الحركة عبر استراتيجيات عملية لمنع السقوط وأفكار دعم التوازن وتوصيات إعداد منزل أكثر أماناً.",
  "What changes reduce fall risk at home?": "ما التغييرات التي تقلل خطر السقوط في المنزل؟",
  "Which exercises support stability and balance?": "ما التمارين التي تدعم الثبات والتوازن؟",
  "How do caregivers assist mobility safely?": "كيف يساعد مقدمو الرعاية على الحركة بأمان؟",
  "When should walking aids be considered?": "متى يجب التفكير في وسائل المساعدة على المشي؟",
  "Nutrition and Diet": "التغذية والحمية",
  "Meal planning for senior wellness": "تخطيط الوجبات لعافية المسنين",
  "Build balanced meal routines tailored for seniors.": "ابنِ روتين وجبات متوازن مصمم للمسنين.",
  "Explore nutrition patterns that support energy, strength, and chronic-condition management for older adults.":
    "استكشف أنماط التغذية التي تدعم الطاقة والقوة وإدارة الحالات المزمنة لكبار السن.",
  "What nutrients are most important for seniors?": "ما العناصر الغذائية الأهم للمسنين؟",
  "How can we improve appetite safely?": "كيف نحسن الشهية بأمان؟",
  "What meals help with heart and bone health?": "ما الوجبات التي تساعد على صحة القلب والعظام؟",
  "How much hydration is recommended daily?": "كم كمية الترطيب الموصى بها يومياً؟",
  "Connect with senior-care specialists": "تواصل مع مختصي رعاية المسنين",
  "Ask geriatric-focused professionals for trusted guidance.":
    "اسأل مختصين يركزون على طب الشيخوخة للحصول على إرشاد موثوق.",
  "Find practical support from healthcare professionals for senior checkups, chronic condition questions, and ongoing care planning.":
    "اعثر على دعم عملي من المتخصصين الصحيين لفحوصات المسنين وأسئلة الحالات المزمنة وتخطيط الرعاية المستمرة.",
  "How often should seniors see a doctor?": "كم مرة يجب أن يزور المسنون الطبيب؟",
  "Which specialist is best for mobility concerns?": "أي اختصاصي هو الأنسب لمشكلات الحركة؟",
  "What information should caregivers bring to appointments?": "ما المعلومات التي ينبغي لمقدمي الرعاية إحضارها للمواعيد؟",
  "How can care plans be coordinated across providers?": "كيف يمكن تنسيق خطط الرعاية بين مقدمي الخدمة؟",
  "Instant elder-care support": "دعم فوري لرعاية المسنين",
  "Get quick answers for daily elder-care questions.": "احصل على إجابات سريعة لأسئلة رعاية المسنين اليومية.",
  "Use the assistant for fast guidance on routines, reminders, and common caregiving decisions for senior care.":
    "استخدم المساعد للحصول على إرشاد سريع حول الروتين والتذكيرات وقرارات الرعاية اليومية الشائعة للمسنين.",
  "How can I build a daily medication routine?": "كيف أبني روتيناً يومياً للأدوية؟",
  "What should I track after a hospital discharge?": "ما الذي يجب أن أتابعه بعد الخروج من المستشفى؟",
  "How do I structure safe daily activity?": "كيف أنظم نشاطاً يومياً آمناً؟",
  "What caregiving tasks should be shared in a family plan?": "ما مهام الرعاية التي ينبغي توزيعها ضمن خطة أسرية؟",
  "Baby profile updated successfully.": "تم تحديث ملف الطفل بنجاح.",
  "Parent/guardian information saved successfully.": "تم حفظ بيانات الوالد/الوصي بنجاح.",
  "Growth record added successfully.": "تمت إضافة سجل النمو بنجاح.",
  "Vaccination record added successfully.": "تمت إضافة سجل التطعيم بنجاح.",
  "Routine record added successfully.": "تمت إضافة سجل الروتين بنجاح.",
  "Alert record added successfully.": "تمت إضافة سجل التنبيه بنجاح.",
  "Could not update the baby profile. Check required fields and try again.":
    "تعذر تحديث ملف الطفل. تحقق من الحقول المطلوبة وحاول مرة أخرى.",
  "Could not save parent/guardian information. Please try again.":
    "تعذر حفظ بيانات الوالد/الوصي. يرجى المحاولة مرة أخرى.",
  "Could not add the growth record. Provide a date and at least one measurement.":
    "تعذر إضافة سجل النمو. أدخل تاريخاً وقياساً واحداً على الأقل.",
  "Could not add the vaccination record. Check the required fields and enum values.":
    "تعذر إضافة سجل التطعيم. تحقق من الحقول المطلوبة وقيم الحالة.",
  "Could not add the routine record. Check the activity type and time.":
    "تعذر إضافة سجل الروتين. تحقق من نوع النشاط والوقت.",
  "Could not add the alert record. Check the alert time and detected object.":
    "تعذر إضافة سجل التنبيه. تحقق من وقت التنبيه والعنصر المكتشف.",
  "This baby profile was not found or you do not have access to it.":
    "لم يتم العثور على ملف الطفل هذا أو لا تملك صلاحية الوصول إليه.",
  "Add Growth Record": "إضافة سجل نمو",
  "Add Vaccination Record": "إضافة سجل تطعيم",
  "Add Vaccination": "إضافة تطعيم",
  "Add at least one measurement (weight or length).": "أضف قياساً واحداً على الأقل (الوزن أو الطول).",
  "Vaccine Name": "اسم اللقاح",
  "Dose 1": "الجرعة 1",
  "Status (baby_vaccinations.status enum)": "الحالة (من قيم جدول التطعيم)",
  "Add Routine Record": "إضافة سجل روتين",
  "Add Routine": "إضافة روتين",
  "Feeding, sleeping, medication...": "تغذية، نوم، دواء...",
  "Add Alert Record": "إضافة سجل تنبيه",
  "Fever / Fall / Cry detection...": "رصد حمى / سقوط / بكاء...",
  "Photo Path (Storage path)": "مسار الصورة (مسار التخزين)",
  "Edit the main `babies` table fields.": "تعديل الحقول الأساسية في جدول `babies`.",
  "Select gender": "اختر الجنس",
  Male: "ذكر",
  Female: "أنثى",
  Other: "آخر",
  "Weight at Birth (kg)": "وزن الولادة (كجم)",
  "Length at Birth (cm)": "طول الولادة (سم)",
  "Head Circumference (cm)": "محيط الرأس (سم)",
  "Congenital Problems": "المشكلات الخِلقية",
  "Add notes about congenital problems or conditions": "أضف ملاحظات حول المشكلات أو الحالات الخِلقية",
  "Save Baby Profile": "حفظ ملف الطفل",
  "Parents / Guardians": "الوالدان / الأوصياء",
  "Edit the `baby_parents` table for this baby.": "تعديل جدول `baby_parents` لهذا الطفل.",
  "MOTHER / GUARDIAN": "الأم / الوصي",
  "FATHER / GUARDIAN": "الأب / الوصي",
  "Save Parent Info": "حفظ بيانات الوالدين",
  Summary: "الملخص",
  "Weight at Birth": "وزن الولادة",
  "Length at Birth": "طول الولادة",
  "Head Circumference": "محيط الرأس",
  "Access Code Sharing": "مشاركة كود الوصول",
  "Baby Growth": "نمو الطفل",
  "Records from `baby_growth`.": "سجلات من `baby_growth`.",
  "Add Growth": "إضافة نمو",
  "No growth records yet for this baby.": "لا توجد سجلات نمو لهذا الطفل حتى الآن.",
  "Baby Vaccinations": "تطعيمات الطفل",
  "Records from `baby_vaccinations`.": "سجلات من `baby_vaccinations`.",
  "No vaccination records yet for this baby.": "لا توجد سجلات تطعيم لهذا الطفل حتى الآن.",
  Vaccine: "اللقاح",
  "Baby Routine": "روتين الطفل",
  "Recent items from `baby_routine`.": "آخر العناصر من `baby_routine`.",
  "No routine records yet for this baby.": "لا توجد سجلات روتين لهذا الطفل حتى الآن.",
  "Routine Activity": "نشاط روتيني",
  "No details provided.": "لا توجد تفاصيل.",
  "Baby Alerts": "تنبيهات الطفل",
  "Recent items from `baby_alerts`.": "آخر العناصر من `baby_alerts`.",
  "No alert records yet for this baby.": "لا توجد سجلات تنبيه لهذا الطفل حتى الآن.",
  "Detected Object": "العنصر المكتشف",
  "Photo Path:": "مسار الصورة:",
  "Medical info record added successfully.": "تمت إضافة سجل المعلومات الطبية بنجاح.",
  "Vitals record added successfully.": "تمت إضافة سجل المؤشرات الحيوية بنجاح.",
  "Health record added successfully.": "تمت إضافة السجل الصحي بنجاح.",
  "Medication record added successfully.": "تمت إضافة سجل الدواء بنجاح.",
  "Safety info record added successfully.": "تمت إضافة سجل معلومات السلامة بنجاح.",
  "Could not add medical info record.": "تعذر إضافة سجل المعلومات الطبية.",
  "Could not add vitals record.": "تعذر إضافة سجل المؤشرات الحيوية.",
  "Could not add health record.": "تعذر إضافة السجل الصحي.",
  "Could not add medication record.": "تعذر إضافة سجل الدواء.",
  "Could not add alert record.": "تعذر إضافة سجل التنبيه.",
  "Could not add safety info record.": "تعذر إضافة سجل معلومات السلامة.",
  "Elder was not found or access was denied.": "لم يتم العثور على المسن أو تم رفض الوصول.",
  "Add Medical Info": "إضافة معلومات طبية",
  "Add Vitals": "إضافة مؤشرات حيوية",
  "Add Health Record": "إضافة سجل صحي",
  "Add Medication": "إضافة دواء",
  "Add Safety Info": "إضافة معلومات سلامة",
  "Add Record": "إضافة سجل",
  "Medical Info": "معلومات طبية",
  Vitals: "المؤشرات الحيوية",
  "Health Records": "السجلات الصحية",
  Medications: "الأدوية",
  Alerts: "التنبيهات",
  "Safety Info": "معلومات السلامة",
  "Rows from `elder_medical_info`.": "صفوف من `elder_medical_info`.",
  "Rows from `elder_vitals`.": "صفوف من `elder_vitals`.",
  "Rows from `elder_health_records`.": "صفوف من `elder_health_records`.",
  "Rows from `elder_medications`.": "صفوف من `elder_medications`.",
  "Rows from `elder_alerts`.": "صفوف من `elder_alerts`.",
  "Rows from `elder_safety_info`.": "صفوف من `elder_safety_info`.",
  "No columns available to display.": "لا توجد أعمدة متاحة للعرض.",
  "Save Medical Info": "حفظ المعلومات الطبية",
  "General Health Condition": "الحالة الصحية العامة",
  "e.g. Hypertension, Diabetes": "مثال: ارتفاع ضغط الدم، السكري",
  "Medical Notes": "ملاحظات طبية",
  "Additional notes...": "ملاحظات إضافية...",
  "Save Vitals": "حفظ المؤشرات الحيوية",
  "Measured At": "تم القياس في",
  "Heart Rate (bpm)": "معدل نبض القلب (نبضة/دقيقة)",
  "Systolic BP": "ضغط الدم الانقباضي",
  "Diastolic BP": "ضغط الدم الانبساطي",
  "Temperature (°C)": "درجة الحرارة (°م)",
  "Blood Sugar (mg/dL)": "سكر الدم (ملغ/دل)",
  "Oxygen Saturation (%)": "تشبع الأكسجين (%)",
  "Save Health Record": "حفظ السجل الصحي",
  "Record Type": "نوع السجل",
  "Check-up": "فحص دوري",
  Diagnosis: "تشخيص",
  "Lab Test": "فحص مخبري",
  Procedure: "إجراء",
  "Follow-up": "متابعة",
  "Record title": "عنوان السجل",
  Severity: "الحدة",
  "Select severity": "اختر مستوى الشدة",
  Low: "منخفض",
  Medium: "متوسط",
  Critical: "حرج",
  Status: "الحالة",
  "Select status": "اختر الحالة",
  Active: "نشط",
  Monitoring: "مراقبة",
  Resolved: "تم الحل",
  Archived: "مؤرشف",
  "Save Medication": "حفظ الدواء",
  "Medicine Name": "اسم الدواء",
  "e.g. Metformin": "مثال: ميتفورمين",
  Dosage: "الجرعة",
  "e.g. 500mg": "مثال: 500 ملغ",
  Frequency: "التكرار",
  "e.g. Twice daily": "مثال: مرتين يومياً",
  "Time of Day": "وقت اليوم",
  "Morning / Evening": "صباحاً / مساءً",
  Duration: "المدة",
  "e.g. 30 days": "مثال: 30 يوماً",
  Instructions: "التعليمات",
  "Before meal, after meal, etc.": "قبل الأكل، بعد الأكل، إلخ.",
  "Save Alert": "حفظ التنبيه",
  "e.g. Fall, unusual motion": "مثال: سقوط، حركة غير معتادة",
  "Save Safety Info": "حفظ معلومات السلامة",
  "Primary Contact Name": "اسم جهة الاتصال الأساسية",
  "Full name": "الاسم الكامل",
  "Primary Contact Phone": "هاتف جهة الاتصال الأساسية",
  "Primary Contact Relationship": "صلة جهة الاتصال الأساسية",
  "Son / Daughter / Spouse": "ابن / ابنة / زوج أو زوجة",
  "Secondary Contact Name": "اسم جهة الاتصال الاحتياطية",
  Optional: "اختياري",
  "Secondary Contact Phone": "هاتف جهة الاتصال الاحتياطية",
  "Secondary Contact Relationship": "صلة جهة الاتصال الاحتياطية",
  "Additional Safety Info": "معلومات سلامة إضافية",
  "Home safety notes, emergency instructions, etc.": "ملاحظات سلامة المنزل وتعليمات الطوارئ، إلخ.",
  "Base fields from the `elders` table.": "الحقول الأساسية من جدول `elders`.",
  Age: "العمر",
  "Blood Type": "فصيلة الدم",
  "Phone Number": "رقم الهاتف",
  "Home Address": "عنوان المنزل",
  "Elder Detail Tables": "جداول تفاصيل المسن",
  "The sections below mirror the baby details page structure and load data directly from each elder-related table.":
    "الأقسام أدناه تعكس هيكل صفحة تفاصيل الطفل وتحمل البيانات مباشرة من كل جدول مرتبط بالمسن.",
  "Age unavailable": "العمر غير متاح",
  "Blood type unavailable": "فصيلة الدم غير متاحة",
  "Unknown": "غير معروف",
  "Unnamed Baby": "طفل بلا اسم",
  "Unnamed Elder": "مسن بلا اسم",
  "Motion detected in nursery": "تم اكتشاف حركة في غرفة الأطفال",
  "Motion detected:": "تم اكتشاف حركة:",
  "Baby awake and moving": "الطفل مستيقظ ويتحرك",
  "Baby sleeping peacefully": "الطفل نائم بهدوء",
  "Possible fall detected": "تم رصد احتمال سقوط",
  "Heart rate chart for": "مخطط معدل نبض القلب لـ",
  "Live trend for": "الاتجاه المباشر لـ",
  "Baby's Heart Rate - Week Reading": "معدل نبض الطفل - قراءة أسبوعية",
  "Baby's Heart Rate - 24 Hour Reading": "معدل نبض الطفل - قراءة 24 ساعة",
  "Elder's Heart Rate - Week Reading": "معدل نبض المسن - قراءة أسبوعية",
  "Elder's Heart Rate - 24 Hour Reading": "معدل نبض المسن - قراءة 24 ساعة",
  "just now": "الآن",
  scheduled: "مجدول",
  completed: "مكتمل",
  overdue: "متأخر",
  missed: "فائت",
  feeding: "تغذية",
  sleep: "نوم",
  medicine: "دواء",
  diaper: "حفاض",
  bath: "استحمام",
  play: "لعب",
  other: "أخرى",
  "By Dr. Sarah Johnson": "بقلم د. سارة جونسون",
  "By Nutritionist Maria Garcia": "بقلم أخصائية التغذية ماريا غارسيا",
  "By Dr. Michael Chen": "بقلم د. مايكل تشين",
  "By Child Development Expert Lisa Brown": "بقلم خبيرة نمو الطفل ليزا براون",
  "By Dr. James Wilson": "بقلم د. جيمس ويلسون",
  "By Developmental Psychologist Dr. Emma Roberts": "بقلم أخصائية علم النفس النمائي د. إيما روبرتس",
  Keep: "احتفظ بـ",
  "as the patient link code for linking and support.": "ككود ربط المريض للاستخدام في الربط والدعم.",
  Close: "إغلاق",
  Cancel: "إلغاء",
  "Patient Code": "كود المريض",
  Name: "الاسم",
  "Date of Birth": "تاريخ الميلاد",
  Gender: "الجنس",
  Email: "البريد الإلكتروني",
  Phone: "الهاتف",
  Relationship: "صلة القرابة",
  "Created At": "تاريخ الإنشاء",
  "Updated At": "تاريخ التحديث",
  "Record Date": "تاريخ السجل",
  "Weight (kg)": "الوزن (كجم)",
  "Length (cm)": "الطول (سم)",
  Dose: "الجرعة",
  "Vaccine Date": "تاريخ التطعيم",
  "Due Date": "تاريخ الاستحقاق",
  Details: "التفاصيل",
  "Alert Time": "وقت التنبيه",
  "Photo Path": "مسار الصورة",
  Notes: "ملاحظات",
  "Activity Time": "وقت النشاط",
  "Activity Type": "نوع النشاط",
  "Add Alert": "إضافة تنبيه",
  "Full Name": "الاسم الكامل",
  "Optional notes...": "ملاحظات اختيارية...",
  SpO2: "تشبع الأكسجين",
  "Mother, Aunt, Guardian...": "أم، عمة، وصي...",
  "Father, Uncle, Guardian...": "أب، عم، وصي...",
};

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const originalTextValues = new WeakMap<Text, string>();
const originalPlaceholderValues = new WeakMap<HTMLInputElement | HTMLTextAreaElement, string>();
const originalTitleValues = new WeakMap<HTMLElement, string>();
const originalAriaLabelValues = new WeakMap<HTMLElement, string>();

function translateDynamicText(text: string, lang: Lang) {
  if (lang === "ar") {
    let match = text.match(/^By (.+)$/);
    if (match) return `بقلم ${match[1]}`;

    match = text.match(/^(\d+)\s+min read$/i);
    if (match) return `قراءة ${match[1]} دقائق`;

    match = text.match(/^(\d+)\s+starter questions for this topic\.?$/i);
    if (match) return `${match[1]} أسئلة تمهيدية لهذا الموضوع.`;

    match = text.match(/^(\d+)\s+month(?:s)?$/i);
    if (match) return `${match[1]} شهر`;

    match = text.match(/^(\d+)\s+year(?:s)?$/i);
    if (match) return `${match[1]} سنة`;

    match = text.match(/^(\d+)\s+minute(?:s)? ago$/i);
    if (match) return `منذ ${match[1]} دقيقة`;

    match = text.match(/^(\d+)\s+hour(?:s)? ago$/i);
    if (match) return `منذ ${match[1]} ساعة`;

    match = text.match(/^(\d+)\s+day(?:s)? ago$/i);
    if (match) return `منذ ${match[1]} يوم`;

    match = text.match(/^Keep\s+(.+)\s+as the patient link code for linking and support\.$/i);
    if (match) return `احتفظ بـ ${match[1]} ككود ربط المريض للاستخدام في الربط والدعم.`;

    match = text.match(/^No records yet in\s+(.+)\.$/i);
    if (match) return `لا توجد سجلات بعد في ${match[1]}.`;

    match = text.match(/^Heart rate chart for\s+(.+)$/i);
    if (match) return `مخطط معدل نبض القلب لـ ${match[1]}`;

    match = text.match(/^Live trend for\s+(.+)$/i);
    if (match) return `الاتجاه المباشر لـ ${match[1]}`;

    match = text.match(/^Motion detected:\s*(.+)$/i);
    if (match) return `تم اكتشاف حركة: ${match[1]}`;

    match = text.match(/^Blood\s+(.+)$/i);
    if (match) return `فصيلة الدم ${match[1]}`;
  }

  if (lang === "en") {
    let match = text.match(/^بقلم\s+(.+)$/);
    if (match) return `By ${match[1]}`;

    match = text.match(/^قراءة\s+(\d+)\s+دقائق$/);
    if (match) return `${match[1]} min read`;

    match = text.match(/^(\d+)\s+أسئلة تمهيدية لهذا الموضوع\.?$/);
    if (match) return `${match[1]} starter questions for this topic.`;

    match = text.match(/^(\d+)\s+شهر$/);
    if (match) return `${match[1]} month${match[1] === "1" ? "" : "s"}`;

    match = text.match(/^(\d+)\s+سنة$/);
    if (match) return `${match[1]} year${match[1] === "1" ? "" : "s"}`;

    match = text.match(/^منذ\s+(\d+)\s+دقيقة$/);
    if (match) return `${match[1]} minute${match[1] === "1" ? "" : "s"} ago`;

    match = text.match(/^منذ\s+(\d+)\s+ساعة$/);
    if (match) return `${match[1]} hour${match[1] === "1" ? "" : "s"} ago`;

    match = text.match(/^منذ\s+(\d+)\s+يوم$/);
    if (match) return `${match[1]} day${match[1] === "1" ? "" : "s"} ago`;

    match = text.match(/^احتفظ بـ\s+(.+)\s+ككود ربط المريض للاستخدام في الربط والدعم\.$/);
    if (match) return `Keep ${match[1]} as the patient link code for linking and support.`;

    match = text.match(/^لا توجد سجلات بعد في\s+(.+)\.$/);
    if (match) return `No records yet in ${match[1]}.`;

    match = text.match(/^مخطط معدل نبض القلب لـ\s+(.+)$/);
    if (match) return `Heart rate chart for ${match[1]}`;

    match = text.match(/^الاتجاه المباشر لـ\s+(.+)$/);
    if (match) return `Live trend for ${match[1]}`;

    match = text.match(/^تم اكتشاف حركة:\s*(.+)$/);
    if (match) return `Motion detected: ${match[1]}`;

    match = text.match(/^فصيلة الدم\s+(.+)$/);
    if (match) return `Blood ${match[1]}`;
  }

  return null;
}

function preserveSpacing(original: string, translatedTrimmed: string) {
  const leading = original.match(/^\s*/)?.[0] ?? "";
  const trailing = original.match(/\s*$/)?.[0] ?? "";
  return `${leading}${translatedTrimmed}${trailing}`;
}

function translateValue(rawValue: string, lang: Lang, phraseMap: Record<string, string>) {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;

  const compact = trimmed.replace(/\s+/g, " ");
  const mapped = phraseMap[trimmed] ?? phraseMap[compact] ?? translateDynamicText(compact, lang);
  if (!mapped || mapped === trimmed) return null;

  return preserveSpacing(rawValue, mapped);
}

function applyDocumentLanguage(lang: Lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}

function applyKeyedTranslations(lang: Lang) {
  const selector = "[data-i18n],[data-translate]";
  document.querySelectorAll<HTMLElement>(selector).forEach((element) => {
    const key = element.dataset.i18n ?? element.dataset.translate;
    if (!key) return;

    const value = keyedTranslations[lang][key] ?? keyedTranslations.en[key];
    if (value) {
      element.textContent = value;
    }
  });

  const placeholderSelector = "[data-i18n-placeholder],[data-placeholder]";
  document
    .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(placeholderSelector)
    .forEach((element) => {
      const key = element.dataset.i18nPlaceholder ?? element.dataset.placeholder;
      if (!key) return;

      const value = keyedTranslations[lang][key] ?? keyedTranslations.en[key];
      if (value) {
        element.placeholder = value;
      }
    });
}

function applyPhraseTranslations(lang: Lang, phraseMap: Record<string, string>) {
  const blockedTags = new Set(["SCRIPT", "STYLE", "NOSCRIPT"]);

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let currentNode = walker.nextNode();

  while (currentNode) {
    const textNode = currentNode as Text;
    const parent = textNode.parentElement;

    if (parent && !blockedTags.has(parent.tagName) && !parent.closest("[data-lang-fixed='true']")) {
      if (lang === "en" && originalTextValues.has(textNode)) {
        textNode.textContent = originalTextValues.get(textNode) ?? textNode.textContent;
        originalTextValues.delete(textNode);
      } else {
        const currentText = textNode.textContent ?? "";
        const translatedText = translateValue(currentText, lang, phraseMap);
        if (translatedText) {
          if (lang === "ar" && !originalTextValues.has(textNode)) {
            originalTextValues.set(textNode, currentText);
          }
          textNode.textContent = translatedText;
        }
      }
    }

    currentNode = walker.nextNode();
  }

  document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach((element) => {
    if (element.closest("[data-lang-fixed='true']")) return;
    if (element.dataset.i18nPlaceholder || element.dataset.placeholder) return;

    if (lang === "en" && originalPlaceholderValues.has(element)) {
      element.placeholder = originalPlaceholderValues.get(element) ?? "";
      originalPlaceholderValues.delete(element);
      return;
    }

    if (!element.placeholder) return;

    const translatedPlaceholder = translateValue(element.placeholder, lang, phraseMap);
    if (translatedPlaceholder) {
      if (lang === "ar" && !originalPlaceholderValues.has(element)) {
        originalPlaceholderValues.set(element, element.placeholder);
      }
      element.placeholder = translatedPlaceholder;
    }
  });

  document.querySelectorAll<HTMLElement>("[title]").forEach((element) => {
    if (element.closest("[data-lang-fixed='true']")) return;

    const currentTitle = element.getAttribute("title") ?? "";
    if (lang === "en" && originalTitleValues.has(element)) {
      element.setAttribute("title", originalTitleValues.get(element) ?? "");
      originalTitleValues.delete(element);
      return;
    }

    const translatedTitle = translateValue(currentTitle, lang, phraseMap);
    if (translatedTitle) {
      if (lang === "ar" && !originalTitleValues.has(element)) {
        originalTitleValues.set(element, currentTitle);
      }
      element.setAttribute("title", translatedTitle);
    }
  });

  document.querySelectorAll<HTMLElement>("[aria-label]").forEach((element) => {
    if (element.closest("[data-lang-fixed='true']")) return;

    const currentLabel = element.getAttribute("aria-label") ?? "";
    if (lang === "en" && originalAriaLabelValues.has(element)) {
      element.setAttribute("aria-label", originalAriaLabelValues.get(element) ?? "");
      originalAriaLabelValues.delete(element);
      return;
    }

    const translatedLabel = translateValue(currentLabel, lang, phraseMap);
    if (translatedLabel) {
      if (lang === "ar" && !originalAriaLabelValues.has(element)) {
        originalAriaLabelValues.set(element, currentLabel);
      }
      element.setAttribute("aria-label", translatedLabel);
    }
  });

  applyDocumentLanguage(lang);
}

export default function LanguageSwitcher({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const pathname = usePathname();

  const [lang, setLang] = useState<Lang>(() => getPreferredLanguage());

  const arToEnPhraseMap = useMemo(() => {
    const reversed: Record<string, string> = {};
    Object.entries(enToArPhraseMap).forEach(([enText, arText]) => {
      reversed[arText] = enText;
    });
    return reversed;
  }, []);

  useEffect(() => {
    applyDocumentLanguage(lang);
    applyKeyedTranslations(lang);
    applyPhraseTranslations(lang, lang === "ar" ? enToArPhraseMap : arToEnPhraseMap);
  }, [lang, pathname, arToEnPhraseMap]);

  useEffect(() => {
    return onPreferredLanguageChange((nextLang) => {
      setLang(nextLang);
    });
  }, []);

  function handleSwitch(next: Lang) {
    if (next === lang) return;
    setLang(next);
    setPreferredLanguage(next);
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-white/70 bg-white/55 p-1 shadow-[0_8px_18px_-14px_rgba(28,44,77,0.6)]",
        className,
      )}
      role="group"
      aria-label="Language switcher"
    >
      {(["en", "ar"] as const).map((option) => {
        const active = lang === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => handleSwitch(option)}
            className={cn(
              "rounded-full font-semibold transition",
              compact ? "h-7 px-2.5 text-[11px]" : "h-8 px-3 text-xs",
              active
                ? "bg-[#3286af] text-white shadow-[0_6px_14px_-10px_rgba(27,77,125,0.9)]"
                : "text-[#3a4e77] hover:bg-white/80",
            )}
            aria-pressed={active}
            data-lang-fixed="true"
          >
            {option.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}

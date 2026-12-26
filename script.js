/* ============================================================
   NANCY ABDULLAH FATHY — PORTFOLIO SCRIPT
   Theme toggle · i18n (AR/EN) · Formspree · Particles ·
   Typing · Counters · Marquee · Project filter · Sidebar
   ============================================================ */

/* ── FORMSPREE ENDPOINT ─── Replace with your actual endpoint */
const FORMSPREE_URL = 'https://formspree.io/f/xgonvjjy';

/* ── TRANSLATIONS ─────────────────────────────────────────── */
const T = {
  en: {
    nav_about: 'About', nav_skills: 'Skills', nav_experience: 'Experience',
    nav_projects: 'Projects', nav_gallery: 'Gallery', nav_education: 'Education',
    nav_contact: 'Contact',

    hero_badge: 'Available for Opportunities',
    hero_tagline: 'Single developer for all your web & software needs.',
    hero_scroll: 'Scroll',
    hero_name1: 'Nancy',
    hero_name2: 'Abdullah Fathy',
    hero_role_typed: ['TypeScript / Next.js / Laravel Developer', 'Full Stack Web Developer', 'React.js Developer', 'PHP / Laravel Expert', 'Software Engineer'],
    hero_desc: 'TypeScript & Next.js / Laravel Developer with 3+ years of experience building fast, scalable, SEO-friendly web applications — from interactive React front-ends to robust Laravel back-ends and AI-powered features.',
    hero_btn_projects: 'Explore Featured Projects',
        pf_featured: '⭐ Featured Work',
        badge_flagship: 'Flagship Client Project',
        badge_production: 'Enterprise Client Platform',
    badge_museum: 'Interactive 3D Virtual Museum',
        badge_ecommerce: 'Live Store & Payment',
    hero_btn_hire: 'Hire Me',
    hero_btn_email: 'Email Me',
    stat_years_lbl: 'Years Exp.',
    stat_projects_lbl: 'Projects',
    stat_gpa_lbl: 'GPA / 4.0',
    stat_grade_lbl: 'Top Grade',
    badge_nextjs: 'TypeScript / Next.js / Laravel Developer',
    badge_react: 'React Developer',
    badge_laravel: 'Laravel Expert',
    initial_letter: 'N',

    about_tag: 'Who I Am', about_title: 'About Me',
    about_lead: '"Driven by a passion for creating smart, scalable, and user-centric solutions."',
    about_p1: "I'm a TypeScript / Next.js / Laravel Developer and Software Engineer with over 3 years of experience shipping production web applications — from interactive React and Next.js front-ends to PHP & Laravel back-ends, database design, and AI-powered features.",
    about_p2: 'My aim is to transform complex challenges into seamless digital experiences by combining clean, type-safe code, intuitive interfaces, and efficient system design — delivering not just functional applications, but meaningful user journeys.',
    lbl_location: 'Location', val_location: 'Giza, Egypt',
    lbl_email: 'Email', lbl_phone: 'Phone',
    lbl_university: 'University', val_university: 'Helwan University',
    lbl_major: 'Major', val_major: 'AI Department — CS & AI',
    lbl_gpa: 'GPA', val_gpa: '3.68 / 4.0 · Excellent with Honor Degree',
    lang_arabic: 'Arabic', lang_lv_arabic: 'Native / Fluent',
    lang_english: 'English', lang_lv_english: 'Excellent',
    lang_deutsch: 'Deutsch', lang_lv_deutsch: 'Very Good',

    skills_tag: 'What I Know', skills_title: 'Technical Skills',
    sk1_cat: 'Core', sk1_title: 'Languages',
    sk2_cat: 'Frameworks', sk2_title: 'Frameworks & Libraries',
    sk3_cat: 'Data', sk3_title: 'Databases',
    sk4_cat: 'DevOps', sk4_title: 'Tools & Version Control',
    sk5_cat: 'AI', sk5_title: 'AI & Architecture',
    sk6_cat: 'Cloud', sk6_title: 'Infrastructure',
    sk7_cat: 'Soft Skills', sk7_title: 'Professional Skills',

        exp_tag: 'My Journey', exp_title: 'Work Experience',
    saud_period: 'Aug 2026 — Present',
    saud_role: 'Full Stack Engineer',
    saud_company: 'Saud Al-Tijariya (التجارية سعود)',
    saud_type: 'Remote · Full-time',
    saud_li1: 'Architect and develop high-performance web applications and digital platforms (including Baytak, SA Tourism, and Saud Trading) using Next.js, TypeScript, React, and Laravel.',
    saud_li2: 'Build scalable front-end architectures with Next.js & TypeScript, integrate RESTful APIs with Laravel, and deliver responsive, localized user experiences.',

    eyouth_period: 'Jul 2026 — Present',
    eyouth_role: 'Coding Instructor',
    eyouth_company: 'EYouth',
    eyouth_type: 'On-site · Part-time',
    eyouth_li1: 'Teach programming fundamentals, design lesson content and hands-on exercises, and give individual feedback to learners.',

    flyrank_period: 'Jul 2026 — Present',
    flyrank_role: 'Machine Learning Intern',
    flyrank_company: 'FlyRank AI',
    flyrank_type: 'Remote',
    flyrank_li1: 'Support applied machine learning tasks, contributing to model development and evaluation workflows.',

    depi_period: 'Nov 2025 — Jul 2026',
    depi_role: 'Generative AI Trainee',
    depi_company: 'Digital Egypt Pioneers Initiative (DEPI) & ITI',
    depi_type: 'Hybrid',
    depi_li1: 'Completed intensive programs on LLMs, fine-tuning, prompt engineering and RAG architectures, building deployable AI applications across NLP and computer vision use cases.',

    elevvo_period: 'Sep 2025',
    elevvo_role: 'Front-End Summer Intern',
    elevvo_company: 'Elevvo Pathways',
    elevvo_type: 'Remote',
    elevvo_li1: 'Built and refined front-end interfaces as part of a structured internship track.',

    nti_period: 'Jul 2025 — Aug 2025',
    nti_role: 'Full Stack Web Development Intern',
    nti_company: 'National Telecommunication Institute (NTI)',
    nti_type: 'Hybrid',
    nti_li1: 'Built two full-stack applications (PHP, Laravel, MySQL, JavaScript, Bootstrap) with secure authentication, RESTful APIs and database-driven MVC features.',
    nti_li2: 'Cut debugging time by 25% and deployment cycles by 15% through disciplined Git/GitHub workflows.',

    bz_period: 'Dec 2024 — May 2025',
    bz_role: 'Full Stack PHP/Laravel Developer',
    bz_company: 'Bluezone Web Company',
    bz_type: 'Remote',
    bz_li1: 'Optimized several Kuwait-based e-commerce platforms (Laravel, MySQL) with dynamic catalogs, authentication and real-time inventory, achieving a 25% performance gain through query tuning and caching.',
    bz_li2: 'Integrated the MyFatoorah payment gateway through RESTful APIs, supporting 6 currencies and Arabic/English experiences, and reduced transaction errors by 15%.',
    bz_li3: 'Designed responsive, cross-browser interfaces that raised user engagement by 30% and session duration by 20%.',
    bz_li4: 'Containerized environments with Docker and enforced Git workflows, improving deployment efficiency by 20%.',

    caps_period: '2024',
    caps_role: 'Software Engineering Intern',
    caps_company: 'CodeAlpha & Prodigy InfoTech',
    caps_type: 'Remote',
    caps_li1: 'Completed two full-stack development internships delivering authentication, employee management and e-commerce tasks.',

    pro_period: 'August — September 2024',
    pro_role: 'Full Stack Development Intern',
    pro_company: 'Prodigy Info Tech',
    pro_li1: 'Completed multiple projects independently: User Authentication, Employee Management System, E-commerce Store, and Social Media Website.',
    pro_li2: 'Built dynamic web applications using HTML, CSS, JavaScript, PHP, and MySQL.',

    ca_period: 'August 2024',
    ca_role: 'Full Stack Development Intern',
    ca_company: 'Code Alpha',
    ca_li1: 'Designed user-friendly interfaces using Bootstrap and implemented robust authentication systems using Laravel.',
    ca_li2: 'Worked on Secure User Authentication, Employee Management, and E-commerce Store tasks.',

    cib_period: '5 August — 22 August 2024',
    cib_role: 'Internship Trainee',
    cib_company: 'CIB Bank',
    cib_type: 'On-site',
    cib_li1: 'Developed skills in digital literacy, cybersecurity intro, digital transformation, and entrepreneurial thinking.',
    cib_li2: 'Collaborated with international institutions (SAS, LinkedIn, Frankfurt School) and earned 4 certificates.',

proj_tag: 'My Work', proj_title: 'Featured Projects',
    pf_all: 'All',
    saudtourism_title: 'SA Tourism — Luxury Travel & Experiences Platform',
    saudtourism_desc: 'Premier Saudi tourism platform offering luxury curated travel experiences, VIP desert expeditions, historical tours in AlUla and Diriyah, and seamless booking for high-end domestic tourism.',
    saudtrading_title: 'Saud Trading Est. — Global Trade & Digital Solutions',
    saudtrading_desc: 'Corporate global trade platform supplying essential food commodities, raw plastic polymers, and integrated AI-powered digital services across Saudi Arabia aligned with Vision 2030.',
    bay_title: 'Baytak — Home Maintenance Platform',
    bay_desc: 'Home-maintenance booking platform connecting customers with verified technicians (plumbing, electrical, AC, carpentry, painting, cleaning) and tracking each request from booking to completion.',
    alf_title: 'Alf Leila Restaurant Platform',
    alf_desc: 'Arabian-Nights-themed restaurant platform with online reservations, QR table scan & ordering, menu browsing, checkout, customer accounts, and an admin dashboard.',
    pha_title: 'Virtual Pharaohs Museum',
    pha_desc: 'Graduation project for Egyptology students: an interactive virtual museum with six 360° panoramic exhibition halls, Arabic artifact descriptions, audio narration, and sign language interpretation videos.',
    car_title: 'Car Rental Website',
    car_desc: 'A full-featured car rental platform with luxury vehicle listings, advanced search and filtering, customer reviews, and a modern responsive design.',
    nab_title: 'Nabela E-Commerce Platform',
    nab_desc: "Kuwait-based e-commerce for traditional women's wear (abayas). Multi-currency (KWD, SAR, AED, QAR, BHD, OMR) and bilingual Arabic/English interface with responsive design.",
    and_title: 'AndMore E-commerce Website',
    and_desc: 'Kuwait-based e-commerce platform offering diverse products across electronics, fashion, home goods, and personal care. Features promotional ads, intuitive navigation, and multiple payment methods.',
    sak_title: 'Sakba Custom Dashdasha Platform',
    sak_desc: "Kuwait-based e-commerce for custom men's dashdashas with fabric selection. Integrates Visa, MasterCard & KNET. Improved page responsiveness by 25%.",
    sha_title: "Shantongulf Women's Fashion Store",
    sha_desc: "Kuwait-based e-commerce for traditional women's wear including abayas and seasonal dresses. Multi-currency support, language toggle, and streamlined cart system.",
    axi_title: 'AXIT Landing Page',
    axi_desc: 'Modern, responsive landing page for a fictional tech company AXIT. Clean design, tabs, and mobile-first layout with interactive elements.',

    gal_tag: 'Visual Showcase', gal_title: 'Project Gallery',
    gal_all: 'All Media', gal_screenshots: 'Screenshots', gal_videos: 'Demo Videos',
    gal_saudtourism_vid: 'SA Tourism Platform', gal_saudtourism_img: 'SA Tourism Preview',
    gal_saudtrading_vid: 'Saud Trading EST', gal_saudtrading_img: 'Saud Trading Preview',
    gal_nabela: 'Nabela E-Commerce', gal_sakba: 'Sakba Platform',
    gal_shanton: 'Shantongulf', gal_car: 'Car Rental',
    gal_axit: 'AXIT', gal_andmore: 'AndMore Demo', gal_encyclopedia: 'Encyclopedia',

    edu_tag: 'Academic Background', edu_title: 'Education & Certificates',
    edu1_year: 'September 2022 — June 2026',
    edu1_degree: 'Bachelor of Science in Computer Science & Artificial Intelligence',
    edu1_school: 'Helwan University · AI Department',
    edu1_grade1: 'Grade: Excellent with Honor Degree',
    edu1_grade2: 'GPA: 3.68 / 4.0',
    edu2_year: 'Academic Excellence',
    edu2_degree: 'AI & Software Engineering Focus',
    edu2_school: 'Consistently maintaining excellent academic standing',
    edu2_text: 'Majoring in Artificial Intelligence with curriculum spanning machine learning, data structures, algorithms, web development, and software engineering — complemented by extensive real-world project experience since first year.',
    cert1_name: 'Certificate of Completing Internship from NTI',
    cert1_issuer: 'National Telecommunication Institute · August 2025',
    cert2_name: 'Web Development — PHP/Laravel Specialization',
    cert2_issuer: 'Udemy · August 2024',
    cert3_name: 'CIB Bank Digital Transformation Certificates (×4)',
    cert3_issuer: 'CIB Bank · August 2024',
    cert4_name: 'Internship Certificate — Code Alpha',
    cert4_issuer: 'Code Alpha Company · September 2024',
    cert5_name: 'Internship Certificate — Prodigy Info Tech',
    cert5_issuer: 'Prodigy Info Tech · August 2024',

    contact_tag: 'Get in Touch', contact_title: "Let's Connect",
    contact_tagline: '"Let\'s build something extraordinary together."',
    contact_text: "I'm always open to discussing new projects, creative ideas, or opportunities to be part of something great. Reach out through any channel below and I'll get back to you swiftly.",
    c_email_lbl: 'Email', c_phone_lbl: 'Phone',
    c_linkedin_lbl: 'LinkedIn', c_linkedin_val: 'Connect on LinkedIn',
    c_github_lbl: 'GitHub', c_github_val: 'View Repositories',

    f_name: 'Your Name', f_name_ph: 'Full name',
    f_email: 'Email Address', f_email_ph: 'your@email.com',
    f_proj_type: 'Project Type', f_budget: 'Budget (EGP)',
    f_subject: 'Subject', f_subject_ph: 'Project inquiry, collaboration...',
    f_msg: 'Message', f_msg_ph: 'Tell me about your project...',
    f_send: 'Send Message',
    f_success: "✓ Message sent! I'll get back to you soon.",
    f_error: '✗ Something went wrong. Please try again or email me directly.',

    pt_placeholder: 'Select project type...',
    pt_landing: 'Landing Page / Promotional Website', pt_ecomm: 'E-Commerce Store',
    pt_webapp: 'Web Application / SaaS Platform', pt_corp: 'Corporate / Business Website',
    pt_api: 'API Development & Integration', pt_cms: 'WordPress / CMS Website',
    pt_dash: 'Admin Dashboard & Back-Office', pt_redesign: 'Mobile-Responsive Redesign',
    pt_portfolio: 'Portfolio / Personal Website', pt_custom: 'Custom Web Solution',

    bd_placeholder: 'Select budget range...',
    bd_1: 'Under 2,000 EGP', bd_2: '2,000 – 5,000 EGP', bd_3: '5,000 – 10,000 EGP',
    bd_4: '10,000 – 20,000 EGP', bd_5: '20,000 – 50,000 EGP', bd_6: 'Above 50,000 EGP',
    bd_7: 'Open to Discussion',

    screenshot: 'Screenshot', demo_video: 'Demo Video', live_demo: 'Live Link', github_btn: 'GitHub',
    lang_btn: 'عربي', wa_tooltip: 'Chat on WhatsApp',
    footer_txt: '© 2026 Nancy Abdullah Fathy · TypeScript / Next.js / Laravel Developer · Giza, Egypt',
    footer_sub: 'BUILT WITH PASSION & PRECISION',
  },

  ar: {
    nav_about: 'عني', nav_skills: 'مهاراتي', nav_experience: 'خبراتي',
    nav_projects: 'مشاريعي', nav_gallery: 'معرض الأعمال', nav_education: 'التعليم',
    nav_contact: 'تواصل معي',

    hero_badge: 'متاحة للفرص الوظيفية',
    hero_tagline: 'مطور واحد متكامل لكافة احتياجاتك البرمجية والويب.',
    hero_scroll: 'مرر للأسفل',
    hero_name1: 'نانسي',
    hero_name2: 'عبدالله فتحي',
    hero_role_typed: ['مطورة TypeScript / Next.js / Laravel', 'مطورة ويب متكاملة', 'مطورة React.js', 'خبيرة PHP / Laravel', 'مهندسة برمجيات'],
    hero_desc: 'مطورة TypeScript وNext.js / Laravel بخبرة تزيد عن 3 سنوات في بناء تطبيقات ويب سريعة وقابلة للتوسع وصديقة لمحركات البحث — من واجهات React تفاعلية إلى أنظمة Laravel خلفية وميزات مدعومة بالذكاء الاصطناعي.',
    hero_btn_projects: 'استعراض المشاريع المميزة',
        pf_featured: '⭐ الأعمال المميزة',
        badge_flagship: 'مشروع عميل رئيسي',
        badge_production: 'منصة تجارية معتمدة',
    badge_museum: 'متحف افتراضي تفاعلي 3D',
        badge_ecommerce: 'متجر حي وبوابة دفع',
    hero_btn_hire: 'وظّفني',
    hero_btn_email: 'راسلني',
    stat_years_lbl: 'سنوات خبرة',
    stat_projects_lbl: 'مشروع',
    stat_gpa_lbl: 'معدل / 4.0',
    stat_grade_lbl: 'تقدير امتياز',
    badge_nextjs: 'مطورة TypeScript / Next.js / Laravel',
    badge_react: 'مطورة React',
    badge_laravel: 'خبيرة Laravel',
    initial_letter: 'ن',

    about_tag: 'من أنا', about_title: 'نبذة عني',
    about_lead: '"مدفوعة بشغف لإنشاء حلول ذكية وقابلة للتوسع ومتمحورة حول المستخدم."',
    about_p1: 'أنا مطورة TypeScript / Next.js ومهندسة برمجيات بخبرة تزيد عن 3 سنوات في تطوير تطبيقات ويب إنتاجية — من واجهات React وNext.js تفاعلية إلى أنظمة PHP & Laravel خلفية وتصميم قواعد البيانات وميزات مدعومة بالذكاء الاصطناعي.',
    about_p2: 'هدفي هو تحويل التحديات المعقدة إلى تجارب رقمية سلسة من خلال الجمع بين كود نظيف وآمن الأنواع وواجهات بديهية وتصميم أنظمة فعّالة — لتقديم تجارب مستخدم متكاملة وليس مجرد تطبيقات وظيفية.',
    lbl_location: 'الموقع', val_location: 'الجيزة، مصر',
    lbl_email: 'البريد الإلكتروني', lbl_phone: 'الهاتف',
    lbl_university: 'الجامعة', val_university: 'جامعة حلوان',
    lbl_major: 'التخصص', val_major: 'قسم الذكاء الاصطناعي — علوم الحاسب',
    lbl_gpa: 'المعدل التراكمي', val_gpa: '3.68 / 4.0 · امتياز مع مرتبة الشرف',
    lang_arabic: 'العربية', lang_lv_arabic: 'اللغة الأم',
    lang_english: 'الإنجليزية', lang_lv_english: 'ممتاز',
    lang_deutsch: 'الألمانية', lang_lv_deutsch: 'جيد جداً',

    skills_tag: 'ما أعرفه', skills_title: 'المهارات التقنية',
    sk1_cat: 'أساسية', sk1_title: 'لغات البرمجة',
    sk2_cat: 'أُطر عمل', sk2_title: 'الأُطر والمكتبات',
    sk3_cat: 'بيانات', sk3_title: 'قواعد البيانات',
    sk4_cat: 'DevOps', sk4_title: 'الأدوات والإصدارات',
    sk5_cat: 'ذكاء اصطناعي', sk5_title: 'الذكاء الاصطناعي والمعمارية',
    sk6_cat: 'سحابة', sk6_title: 'البنية التحتية',
    sk7_cat: 'مهنية', sk7_title: 'المهارات الشخصية',

        exp_tag: 'مسيرتي المهنية', exp_title: 'الخبرة العملية',
    saud_period: 'أغسطس 2026 — حتى الآن',
    saud_role: 'مهندس برمجيات ويب متكامل',
    saud_company: 'سعود التجارية (Saud Al-Tijariya)',
    saud_type: 'عن بُعد · دوام كامل',
    saud_li1: 'تطوير وبناء تطبيقات ومنصات ويب متكاملة وعالية الأداء (تشمل بيتك، سياحة SA، ومؤسسة سعود للتجارة) باستخدام Next.js وTypeScript وReact وLaravel.',
    saud_li2: 'هندسة واجهات أمامية تفاعلية وقابلة للتوسع باستخدام Next.js وTypeScript، وتكامل واجهات البرمجة RESTful APIs مع Laravel، وتقديم تجارب مستخدم متجاوبة وثنائية اللغة.',

    eyouth_period: 'يوليو 2026 — حتى الآن',
    eyouth_role: 'مدرب ومحاضر برمجة',
    eyouth_company: 'EYouth',
    eyouth_type: 'حضوري · دوام جزئي',
    eyouth_li1: 'تدريس أساسيات البرمجة، وتصميم محتوى الدروس والتمارين التطبيقية، وتقديم التقييم والتوجيه الفردي للمتدربين.',

    flyrank_period: 'يوليو 2026 — حتى الآن',
    flyrank_role: 'متدرب تعلم الآلة (Machine Learning)',
    flyrank_company: 'FlyRank AI',
    flyrank_type: 'عن بُعد',
    flyrank_li1: 'دعم مهام تعلم الآلة التطبيقية، والمساهمة في بناء النماذج وسير عمل التقييم والاختبار.',

    depi_period: 'نوفمبر 2025 — يوليو 2026',
    depi_role: 'متدرب الذكاء الاصطناعي التوليدي',
    depi_company: 'مبادرة رواد مصر الرقمية (DEPI) ومعهد تكنولوجيا المعلومات (ITI)',
    depi_type: 'هجين',
    depi_li1: 'إتمام برامج مكثفة في النماذج اللغوية الكبيرة (LLMs)، وضبط النماذج (Fine-tuning)، وهندسة الأوامر (Prompt Engineering)، وهيكليات RAG، وبناء تطبيقات ذكاء اصطناعي قابلة للنشر في معالجة اللغات الطبيعية والرؤية الحاسوبية.',

    elevvo_period: 'سبتمبر 2025',
    elevvo_role: 'متدرب تطوير واجهات أمامية (Front-End)',
    elevvo_company: 'Elevvo Pathways',
    elevvo_type: 'عن بُعد',
    elevvo_li1: 'بناء وتطوير واجهات المستخدم الأمامية كجزء من مسار تدريبي منظم.',

    nti_period: 'يوليو 2025 — أغسطس 2025',
    nti_role: 'متدرب تطوير ويب متكامل',
    nti_company: 'المعهد القومي للاتصالات (NTI)',
    nti_type: 'هجين',
    nti_li1: 'بناء تطبيقين متكاملين (PHP, Laravel, MySQL, JavaScript, Bootstrap) بأنظمة مصادقة آمنة وRESTful APIs وميزات MVC متكاملة.',
    nti_li2: 'تقليص وقت إصلاح الأخطاء بنسبة 25% ودورات النشر بنسبة 15% من خلال إدارة متقنة لإصدارات Git/GitHub.',

    bz_period: 'ديسمبر 2024 — مايو 2025',
    bz_role: 'مطور ويب متكامل PHP/Laravel',
    bz_company: 'شركة بلوزون للويب (Bluezone)',
    bz_type: 'عن بُعد',
    bz_li1: 'تحسين عدة منصات تجارة إلكترونية كويتية (Laravel, MySQL) بكتالوجات ديناميكية ومصادقة وإدارة مخزون فوري، محققة زيادة في الأداء بنسبة 25% عبر ضبط الاستعلامات والتخزين المؤقت.',
    bz_li2: 'دمج بوابة الدفع MyFatoorah عبر RESTful APIs لدعم 6 عملات وتجارب ثنائية اللغة (عربي/إنجليزي)، وتقليل أخطاء المعاملات بنسبة 15%.',
    bz_li3: 'تصميم واجهات متجاوبة ومتوافقة مع مختلف المتصفحات رفعت من تفاعل المستخدمين بنسبة 30% ومدة الجلسة بنسبة 20%.',
    bz_li4: 'بناء بيئات التطوير باستخدام Docker واعتماد سير عمل Git متقن، مما زاد من كفاءة النشر بنسبة 20%.',

    caps_period: '2024',
    caps_role: 'متدرب هندسة برمجيات',
    caps_company: 'CodeAlpha & Prodigy InfoTech',
    caps_type: 'عن بُعد',
    caps_li1: 'إتمام فترتي تدريب في تطوير الويب المتكامل شملت أنظمة المصادقة الآمنة وإدارة الموظفين وتطبيقات التجارة الإلكترونية.',

    pro_period: 'أغسطس — سبتمبر 2024',
    pro_role: 'متدرب مطور ويب متكامل',
    pro_company: 'Prodigy Info Tech',
    pro_li1: 'إتمام مشاريع متعددة بشكل مستقل: نظام مصادقة المستخدمين ونظام إدارة الموظفين ومتجر إلكتروني وموقع تواصل اجتماعي.',
    pro_li2: 'بناء تطبيقات ويب ديناميكية باستخدام HTML وCSS وJavaScript وPHP وMySQL.',

    ca_period: 'أغسطس 2024',
    ca_role: 'متدرب مطور ويب متكامل',
    ca_company: 'Code Alpha',
    ca_li1: 'تصميم واجهات مستخدم سهلة الاستخدام باستخدام Bootstrap وتطبيق أنظمة مصادقة قوية باستخدام Laravel.',
    ca_li2: 'العمل على مهام نظام المصادقة الآمن وإدارة الموظفين والمتجر الإلكتروني.',

    cib_period: '5 أغسطس — 22 أغسطس 2024',
    cib_role: 'متدرب تدريب مهني',
    cib_company: 'بنك CIB',
    cib_type: 'حضوري',
    cib_li1: 'تطوير مهارات في محو الأمية الرقمية ومقدمة الأمن السيبراني والتحول الرقمي والتفكير الريادي.',
    cib_li2: 'التعاون مع مؤسسات دولية (SAS وLinkedIn وFrankfurt School) والحصول على 4 شهادات.',

proj_tag: 'أعمالي', proj_title: 'المشاريع المميزة',
    pf_all: 'الكل',
    saudtourism_title: 'منصة SA للسياحة — تجارب وباقات سياحية فاخرة',
    saudtourism_desc: 'منصة سياحية متكاملة لحجز أرقى التجارب والباقات السياحية الفاخرة في السعودية: حافة العالم، منتجعات العلا، جزر البحر الأحمر، وقصور الدرعية التاريخية بخدمات VIP متكاملة.',
    saudtrading_title: 'مؤسسة سعود للتجارة — تجارة عالمية وحلول رقمية',
    saudtrading_desc: 'منصة تجارة وتوريد سعودية رائدة للسلع الغذائية والمواد البلاستيكية الخام، والحلول الرقمية المتكاملة المدعومة بالذكاء الاصطناعي لمواكبة رؤية 2030.',
    bay_title: 'بيتك — منصة الصيانة المنزلية',
    bay_desc: 'منصة حجز صيانة منزلية تربط العملاء بفنيين معتمدين (سباكة، كهرباء، تكييف، نجارة، دهانات، تنظيف) وتتابع كل طلب من الحجز حتى الإتمام.',
    alf_title: 'منصة مطعم ألف ليلة',
    alf_desc: 'منصة مطعم بطابع ألف ليلة وليلة مع حجوزات أونلاين، مسح QR للطلب من الطاولة، تصفح القائمة، الدفع، حسابات العملاء، ولوحة تحكم للإدارة.',
    pha_title: 'المتحف الافتراضي للفراعنة',
    pha_desc: 'مشروع تخرج لطلاب المصريات: متحف افتراضي تفاعلي بست قاعات عرض بانورامية 360°، وصف عربي للقطع، تعليق صوتي، وفيديوهات بلغة الإشارة.',
    car_title: 'موقع تأجير السيارات',
    car_desc: 'منصة متكاملة لتأجير السيارات مع قوائم مركبات فاخرة وبحث وتصفية متقدمة ومراجعات العملاء وتصميم متجاوب حديث.',
    nab_title: 'منصة نبيلة للتجارة الإلكترونية',
    nab_desc: 'متجر إلكتروني كويتي للملابس النسائية التقليدية (العباءات). دعم متعدد العملات (KWD, SAR, AED, QAR, BHD, OMR) وواجهة ثنائية اللغة عربي/إنجليزي.',
    and_title: 'موقع أند مور للتجارة الإلكترونية',
    and_desc: 'منصة تجارة إلكترونية كويتية تقدم منتجات متنوعة في الإلكترونيات والموضة ومستلزمات المنزل والعناية الشخصية مع إعلانات ترويجية وطرق دفع متعددة.',
    sak_title: 'منصة سكبة للدشاديش المخصصة',
    sak_desc: 'متجر إلكتروني كويتي للدشاديش الرجالية المخصصة مع اختيار الأقمشة. يدمج Visa وMasterCard وKNET مع تحسين استجابة الصفحات بنسبة 25%.',
    sha_title: 'متجر شانتون خليج للأزياء النسائية',
    sha_desc: 'متجر إلكتروني كويتي للملابس النسائية التقليدية بما فيها العباءات والفساتين الموسمية مع دعم متعدد العملات وتبديل اللغة.',
    axi_title: 'الصفحة الترويجية لـ AXIT',
    axi_desc: 'صفحة هبوط حديثة ومتجاوبة لشركة تقنية افتراضية. تصميم نظيف وعلامات تبويب وتخطيط مُحسَّن للجوال مع عناصر تفاعلية.',

    gal_tag: 'عرض مرئي', gal_title: 'معرض المشاريع',
    gal_all: 'جميع الوسائط', gal_screenshots: 'لقطات الشاشة', gal_videos: 'فيديوهات العرض',
    gal_saudtourism_vid: 'منصة SA للسياحة', gal_saudtourism_img: 'لقطة SA للسياحة',
    gal_saudtrading_vid: 'مؤسسة سعود للتجارة', gal_saudtrading_img: 'لقطة سعود للتجارة',
    gal_nabela: 'نبيلة للتجارة الإلكترونية', gal_sakba: 'منصة سكبة',
    gal_shanton: 'شانتون خليج', gal_car: 'تأجير السيارات',
    gal_axit: 'أكسيت', gal_andmore: 'عرض أند مور', gal_encyclopedia: 'الموسوعة',

    edu_tag: 'الخلفية الأكاديمية', edu_title: 'التعليم والشهادات',
    edu1_year: 'سبتمبر 2022 — يونيو 2026',
    edu1_degree: 'بكالوريوس علوم الحاسب والذكاء الاصطناعي',
    edu1_school: 'جامعة حلوان · قسم الذكاء الاصطناعي',
    edu1_grade1: 'التقدير: امتياز مع مرتبة الشرف',
    edu1_grade2: 'المعدل التراكمي: 3.68 / 4.0',
    edu2_year: 'تميز أكاديمي',
    edu2_degree: 'تخصص الذكاء الاصطناعي وهندسة البرمجيات',
    edu2_school: 'الحفاظ باستمرار على مستوى أكاديمي ممتاز',
    edu2_text: 'التخصص في الذكاء الاصطناعي بمنهج يشمل التعلم الآلي وهياكل البيانات والخوارزميات وتطوير الويب وهندسة البرمجيات — مع خبرة عملية واسعة في المشاريع منذ السنة الأولى.',
    cert1_name: 'شهادة إتمام التدريب من المعهد القومي للاتصالات',
    cert1_issuer: 'المعهد القومي للاتصالات · أغسطس 2025',
    cert2_name: 'تطوير الويب — تخصص PHP/Laravel',
    cert2_issuer: 'Udemy · أغسطس 2024',
    cert3_name: 'شهادات التحول الرقمي من بنك CIB (×4)',
    cert3_issuer: 'بنك CIB · أغسطس 2024',
    cert4_name: 'شهادة تدريب — Code Alpha',
    cert4_issuer: 'شركة Code Alpha · سبتمبر 2024',
    cert5_name: 'شهادة تدريب — Prodigy Info Tech',
    cert5_issuer: 'Prodigy Info Tech · أغسطس 2024',

    contact_tag: 'تواصل معي', contact_title: 'لنبدأ التواصل',
    contact_tagline: '"لنبني معاً شيئاً استثنائياً."',
    contact_text: 'أنا دائماً منفتحة لمناقشة مشاريع جديدة وأفكار إبداعية وفرص للمشاركة في شيء عظيم. تواصل معي عبر أي قناة أدناه وسأرد عليك بسرعة.',
    c_email_lbl: 'البريد الإلكتروني', c_phone_lbl: 'الهاتف',
    c_linkedin_lbl: 'لينكد إن', c_linkedin_val: 'تواصل على لينكد إن',
    c_github_lbl: 'جيت هاب', c_github_val: 'استعراض المستودعات',

    f_name: 'الاسم الكامل', f_name_ph: 'أدخل اسمك الكامل',
    f_email: 'البريد الإلكتروني', f_email_ph: 'your@email.com',
    f_proj_type: 'نوع المشروع', f_budget: 'الميزانية (جنيه مصري)',
    f_subject: 'الموضوع', f_subject_ph: 'استفسار عن مشروع، تعاون...',
    f_msg: 'الرسالة', f_msg_ph: 'أخبرني عن مشروعك...',
    f_send: 'إرسال الرسالة',
    f_success: '✓ تم إرسال الرسالة! سأرد عليك قريباً.',
    f_error: '✗ حدث خطأ. يرجى المحاولة مرة أخرى أو مراسلتي مباشرةً.',

    pt_placeholder: 'اختر نوع المشروع...',
    pt_landing: 'صفحة هبوط / موقع ترويجي', pt_ecomm: 'متجر إلكتروني',
    pt_webapp: 'تطبيق ويب / منصة SaaS', pt_corp: 'موقع شركة / موقع أعمال',
    pt_api: 'تطوير ودمج API', pt_cms: 'موقع WordPress / CMS',
    pt_dash: 'لوحة تحكم وإدارة', pt_redesign: 'إعادة تصميم متجاوب للجوال',
    pt_portfolio: 'موقع شخصي / معرض أعمال', pt_custom: 'حل ويب مخصص',

    bd_placeholder: 'اختر نطاق الميزانية...',
    bd_1: 'أقل من 2,000 جنيه', bd_2: '2,000 – 5,000 جنيه', bd_3: '5,000 – 10,000 جنيه',
    bd_4: '10,000 – 20,000 جنيه', bd_5: '20,000 – 50,000 جنيه', bd_6: 'أكثر من 50,000 جنيه',
    bd_7: 'قابل للنقاش',

    screenshot: 'لقطة شاشة', demo_video: 'فيديو تجريبي', live_demo: 'رابط مباشر', github_btn: 'جيت هاب',
    lang_btn: 'English', wa_tooltip: 'تواصل عبر واتساب',
    footer_txt: '© 2026 نانسي عبدالله فتحي · مطورة TypeScript / Next.js / Laravel · الجيزة، مصر',
    footer_sub: 'مبنية بشغف ودقة',
  }
};

/* ── STATE ─────────────────────────────────────────────────── */
let currentLang = localStorage.getItem('naf_lang') || 'en';
let currentTheme = localStorage.getItem('naf_theme_v3') || 'dark';
let typedIndex = 0, typedCharIdx = 0, typedDeleting = false;

/* ── THEME ─────────────────────────────────────────────────── */
function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('naf_theme_v3', theme);
  const isDark = theme === 'dark';
  const icon = document.getElementById('themeIcon');
  const sidebarIcon = document.getElementById('sidebarThemeIcon');
  if (icon) icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
  if (sidebarIcon) sidebarIcon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
}

/* ── LANGUAGE ──────────────────────────────────────────────── */
function applyLang(lang) {
  currentLang = lang;
  const t = T[lang];
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  localStorage.setItem('naf_lang', lang);

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key] !== undefined) el.textContent = t[key];
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    const key = el.getAttribute('data-i18n-ph');
    if (t[key] !== undefined) el.placeholder = t[key];
  });
  rebuildSelects(lang);
  document.title = lang === 'ar'
    ? 'نانسي عبدالله فتحي | مطورة TypeScript · Next.js'
    : 'Nancy Abdullah Fathy | TypeScript · Next.js Developer';
}

function rebuildSelects(lang) {
  const t = T[lang];
  const ptSel = document.getElementById('selectProjectType');
  const bdSel = document.getElementById('selectBudget');
  if (ptSel) {
    ptSel.innerHTML = `
      <option value="">${t.pt_placeholder}</option>
      <option value="landing">${t.pt_landing}</option>
      <option value="ecomm">${t.pt_ecomm}</option>
      <option value="webapp">${t.pt_webapp}</option>
      <option value="corp">${t.pt_corp}</option>
      <option value="api">${t.pt_api}</option>
      <option value="cms">${t.pt_cms}</option>
      <option value="dash">${t.pt_dash}</option>
      <option value="redesign">${t.pt_redesign}</option>
      <option value="portfolio">${t.pt_portfolio}</option>
      <option value="custom">${t.pt_custom}</option>`;
  }
  if (bdSel) {
    bdSel.innerHTML = `
      <option value="">${t.bd_placeholder}</option>
      <option value="under2k">${t.bd_1}</option>
      <option value="2k-5k">${t.bd_2}</option>
      <option value="5k-10k">${t.bd_3}</option>
      <option value="10k-20k">${t.bd_4}</option>
      <option value="20k-50k">${t.bd_5}</option>
      <option value="over50k">${t.bd_6}</option>
      <option value="open">${t.bd_7}</option>`;
  }
}

/* ── LOADER, CURSOR, PARTICLES & REVEALS ─────────────────────
   Handled by motion.js (editorial shutter, GPU cursor,
   ember constellation canvas, & bidirectional hide/appear)
   ──────────────────────────────────────────────────────────── */

/* ── SCROLL EFFECTS ────────────────────────────────────────── */
(function initScroll() {
  const nav = document.getElementById('navbar');
  const backTop = document.getElementById('backTop');
  const waBtn = document.getElementById('waBtn');
  const bottomNav = document.getElementById('jetonBottomNav');
  const quickChat = document.getElementById('jetonQuickChat');

  let scrollTick = false;
  window.addEventListener('scroll', () => {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => {
      scrollTick = false;
      const sy = window.scrollY;
      if (nav) nav.classList.toggle('scrolled', sy > 60);
      const show = sy > 500;
      if (backTop) backTop.classList.toggle('show', show);
      if (waBtn) waBtn.classList.toggle('show', show);
      if (bottomNav) bottomNav.classList.toggle('show', sy > 360);
      if (quickChat) quickChat.classList.toggle('show', sy > 360);
    });
  }, { passive: true });
})();

/* ── TYPING EFFECT ─────────────────────────────────────────── */
function initTyping() {
  const el = document.getElementById('typedRole');
  if (!el) return;
  const roles = T[currentLang].hero_role_typed;
  (function type() {
    const current = roles[typedIndex];
    if (typedDeleting) {
      el.textContent = current.slice(0, --typedCharIdx);
      if (typedCharIdx === 0) {
        typedDeleting = false;
        typedIndex = (typedIndex + 1) % roles.length;
        setTimeout(type, 400); return;
      }
    } else {
      el.textContent = current.slice(0, ++typedCharIdx);
      if (typedCharIdx === current.length) {
        typedDeleting = true;
        setTimeout(type, 2200); return;
      }
    }
    setTimeout(type, typedDeleting ? 55 : 80);
  })();
}

/* ── STAT COUNTERS ─────────────────────────────────────────── */
function initCounters() {
  document.querySelectorAll('.stat-num[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const dur = 1400;
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  });
}

/* ── MARQUEE — duplicate track content for a seamless loop ── */
(function initMarquee() {
  const track = document.getElementById('marqueeTrack');
  if (track) track.innerHTML += track.innerHTML;
})();

/* ── MAGNETIC BUTTONS (handled by motion.js) ──────────────── */

/* ── SIDEBAR ───────────────────────────────────────────────── */
(function initSidebar() {
  const menuBtn = document.getElementById('menuBtn');
  const sidebar = document.getElementById('mobileSidebar');
  const closeBtn = document.getElementById('sidebarClose');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (!menuBtn || !sidebar || !closeBtn || !backdrop) return;

  const open = () => {
    sidebar.classList.add('open'); backdrop.classList.add('open');
    menuBtn.classList.add('active'); document.body.style.overflow = 'hidden';
  };
  const close = () => {
    sidebar.classList.remove('open'); backdrop.classList.remove('open');
    menuBtn.classList.remove('active'); document.body.style.overflow = '';
  };
  menuBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  document.querySelectorAll('.sidebar-nav a').forEach(l => l.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

/* ── MEDIA TABS ────────────────────────────────────────────── */
function swapMedia(btn, proj, type) {
  btn.closest('.mtabs').querySelectorAll('.mtab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(proj + '-img').classList.toggle('active', type === 'img');
  document.getElementById(proj + '-vid').classList.toggle('active', type === 'vid');
  window.dispatchEvent(new CustomEvent('mediaSwapped'));
}

/* ── PROJECT FILTER (animated hide/appear stagger) ─────────── */
let _pfTimer = null;
function pFilter(btn, stack) {
  document.querySelectorAll('.pf-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  window.dispatchEvent(new CustomEvent('filterApplied'));

  const cards = Array.from(document.querySelectorAll('.project-card'));
  const toShow = [];
  const toHide = [];

  cards.forEach(card => {
    const match = stack === 'all' || (card.dataset.stack || '').split(' ').includes(stack);
    if (match) toShow.push(card); else toHide.push(card);
  });

  clearTimeout(_pfTimer);
  toHide.forEach(card => {
    card.classList.remove('visible');
    card.classList.add('fx-filtering-out');
  });

  _pfTimer = setTimeout(() => {
    toHide.forEach(card => {
      card.classList.add('filter-hide');
      card.classList.remove('fx-filtering-out');
    });

    toShow.forEach((card, idx) => {
      card.classList.remove('filter-hide', 'fx-filtering-out', 'visible');
      card.style.setProperty('--fx-delay', `${(idx % 6) * 0.065}s`);
    });

    requestAnimationFrame(() => requestAnimationFrame(() => {
      toShow.forEach(card => card.classList.add('visible'));
      window.dispatchEvent(new CustomEvent('filterApplied'));
    }));
  }, 210);
}

/* ── GALLERY FILTER ────────────────────────────────────────── */
function gFilter(btn, type) {
  document.querySelectorAll('.gf-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  window.dispatchEvent(new CustomEvent('filterApplied'));
  document.querySelectorAll('.gi').forEach(item => {
    const show = type === 'all' || item.dataset.type === type;
    item.style.opacity = show ? '1' : '0.18';
    item.style.transform = show ? '' : 'scale(0.94)';
    item.style.pointerEvents = show ? '' : 'none';
  });
}

/* ── FORM SUBMISSION ───────────────────────────────────────── */
async function submitForm(event) {
  event.preventDefault();
  const btn = document.getElementById('sendBtn');
  const feedback = document.getElementById('formFeedback');
  const form = document.getElementById('contactForm');
  const t = T[currentLang];

  btn.classList.add('loading'); btn.disabled = true;
  feedback.className = 'form-feedback';

  const data = {
    name: form.querySelector('[name="name"]').value,
    email: form.querySelector('[name="email"]').value,
    project_type: form.querySelector('[name="project_type"]').value,
    budget: form.querySelector('[name="budget"]').value,
    subject: form.querySelector('[name="subject"]').value,
    message: form.querySelector('[name="message"]').value,
  };

  if (!data.name || !data.email || !data.message) {
    feedback.textContent = currentLang === 'ar'
      ? '✗ يرجى ملء الحقول المطلوبة (الاسم، البريد الإلكتروني، الرسالة).'
      : '✗ Please fill in required fields (name, email, message).';
    feedback.className = 'form-feedback error';
    btn.classList.remove('loading'); btn.disabled = false;
    return;
  }

  try {
    const res = await fetch(FORMSPREE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Server error');
    feedback.textContent = t.f_success;
    feedback.className = 'form-feedback success';
    form.reset();
    rebuildSelects(currentLang);
    setTimeout(() => { feedback.className = 'form-feedback'; }, 7000);
  } catch {
    feedback.textContent = t.f_error;
    feedback.className = 'form-feedback error';
  } finally {
    btn.classList.remove('loading'); btn.disabled = false;
  }
}

/* ── LIGHTBOX ──────────────────────────────────────────────── */
(function initLightbox() {
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCap = document.getElementById('lightboxCaption');
  if (!lb) return;

  document.querySelectorAll('.project-card img').forEach(img => {
    const card = img.closest('.project-card');
    const linkEl = card?.querySelector('.proj-links .proj-link');
    const href = linkEl ? (linkEl.getAttribute('href') || '').trim() : '';
    const hasLive = href && href !== '#' && !href.startsWith('javascript:');
    img.style.cursor = hasLive ? 'pointer' : 'zoom-in';
    img.addEventListener('click', e => {
      e.stopPropagation();
      if (hasLive) {
        window.open(href, '_blank', 'noopener,noreferrer');
      } else {
        lbImg.src = img.src;
        if (lbCap) lbCap.textContent = img.alt || '';
        lb.classList.add('show');
      }
    });
  });

  document.querySelectorAll('.gi img').forEach(img => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', e => {
      e.stopPropagation();
      lbImg.src = img.src;
      if (lbCap) lbCap.textContent = img.alt || '';
      lb.classList.add('show');
    });
  });
  document.getElementById('lightboxClose').addEventListener('click', () => lb.classList.remove('show'));
  lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('show'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('show'); });
})();

/* ── INIT ──────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(currentTheme);
  applyLang(currentLang);

  const toggleThemeWithRipple = (btn) => {
    const next = currentTheme === 'dark' ? 'light' : 'dark';
    if (typeof window.fxThemeTransition === 'function') {
      window.fxThemeTransition(btn, () => applyTheme(next));
    } else {
      applyTheme(next);
    }
  };

  document.getElementById('themeToggle')?.addEventListener('click', (e) => {
    toggleThemeWithRipple(e.currentTarget);
  });
  document.getElementById('sidebarThemeToggle')?.addEventListener('click', (e) => {
    toggleThemeWithRipple(e.currentTarget);
  });

  const switchLang = () => {
    document.body.classList.add('fx-lang-swap');
    setTimeout(() => {
      applyLang(currentLang === 'en' ? 'ar' : 'en');
      typedIndex = 0; typedCharIdx = 0; typedDeleting = false;
      window.dispatchEvent(new CustomEvent('langChanged'));
      requestAnimationFrame(() => document.body.classList.remove('fx-lang-swap'));
    }, 150);
  };
  document.getElementById('langToggle').addEventListener('click', switchLang);
  document.getElementById('sidebarLangToggle')?.addEventListener('click', switchLang);

  document.getElementById('backTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  let heroStarted = false;
  const startHeroEffects = () => {
    if (heroStarted) return;
    heroStarted = true;
    initTyping();
    initCounters();
  };
  window.addEventListener('portfolioReady', startHeroEffects, { once: true });
  setTimeout(startHeroEffects, 2400);

  document.querySelectorAll('img').forEach(img => {
    img.loading = 'lazy';
    img.addEventListener('error', function () {
      if (!this.src.includes('placeholder')) {
        this.src = 'https://via.placeholder.com/640x360/1a1a1a/c9a84c?text=' + encodeURIComponent(this.alt || 'Image');
      }
    });
  });
  document.querySelectorAll('video:not(.jh-hero-video):not(#heroVideo)').forEach(vid => {
    vid.addEventListener('error', function () {
      const ph = document.createElement('div');
      ph.className = 'media-ph';
      ph.innerHTML = '<i class="fas fa-video"></i><p>Video unavailable</p>';
      this.parentElement.replaceChild(ph, this);
    });
  });
});

/* ── JETON HERO VIDEO CONTROLLER ──────────────────────────── */
(function initHeroVideo() {
  const video = document.getElementById('heroVideo');
  if (!video) return;

  function tryPlay() {
    if (video.dataset.userPaused === '1') return;
    video.muted = true;
    video.playsInline = true;
    const p = video.play();
    if (p !== undefined) {
      p.catch(() => {
        const resumeOnTouch = () => {
          if (video.dataset.userPaused !== '1') video.play().catch(() => {});
          window.removeEventListener('touchstart', resumeOnTouch);
          window.removeEventListener('click', resumeOnTouch);
        };
        window.addEventListener('touchstart', resumeOnTouch, { passive: true });
        window.addEventListener('click', resumeOnTouch, { passive: true });
      });
    }
  }

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (video.dataset.userPaused !== '1') video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.05 });
    obs.observe(video);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      video.pause();
    } else if (video.dataset.userPaused !== '1') {
      video.play().catch(() => {});
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryPlay);
  } else {
    tryPlay();
  }
})();

/* ── HERO IMAGE SLIDER (2 slides, auto-advance, dots + arrows) ── */
(function () {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  if (slides.length < 2) return;
  let cur = 0, timer;
  const go = n => {
    cur = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('active', k === cur));
    dots.forEach((d, k) => d.classList.toggle('active', k === cur));
  };
  const start = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearInterval(timer);
    timer = setInterval(() => go(cur + 1), 6000);
  };
  document.getElementById('heroPrev')?.addEventListener('click', () => { go(cur - 1); start(); });
  document.getElementById('heroNext')?.addEventListener('click', () => { go(cur + 1); start(); });
  dots.forEach(d => d.addEventListener('click', () => { go(+d.dataset.i); start(); }));
  start();
})();
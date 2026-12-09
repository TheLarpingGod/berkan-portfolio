/**
 * Единая конфигурация портфолио Беркана.
 * Все редактируемые данные (фамилия, контакты, пути к реальным файлам и ссылкам)
 * собраны в этом файле. Пустые значения отображаются как аккуратные заглушки.
 *
 * ВАЖНО:
 * - Используйте относительные пути (например, "assets/media/portrait.jpg"),
 *   чтобы сайт корректно работал как в корне домена, так и в подпапке GitHub Pages
 *   вида https://username.github.io/repo-name/.
 * - Не добавляйте выдуманные ссылки, документы или сторонние стоковые фото.
 */
window.BERKAN_CONFIG = {
  candidate: {
    firstName: "Беркан",
    lastName: "", // Например: "Иванов". Если пусто, отображается "[Фамилия]"
  },

  contacts: {
    telegramUrl: "", // Например: "https://t.me/username"
    telegramLabel: "", // Например: "@username"
    email: "", // Например: "berkan@example.com"
  },

  portrait: {
    // Положите оригинальный портрет в бордовой футболке в assets/media/portrait.jpg
    // и укажите путь: "assets/media/portrait.jpg"
    src: "",
    alt: "Беркан — оригинальный портрет",
  },

  certificate: {
    // Путь к подписанной PDF-справке о практическом и проектном опыте
    // Например: "assets/media/academy-top-certificate.pdf"
    pdfUrl: "",
    issueDate: "", // Например: "15.09.2026"
    signerName: "Александр Нечаев",
    signerRole: "Руководитель филиала Академии TOP (Тенистая, 8Б)",
  },

  sberKontrol: {
    // PDF-файл презентации командного проекта «Сбер Контроль» (если используется PDF)
    // Например: "assets/media/sber-kontrol-presentation.pdf"
    presentationPdfUrl: "",

    // Или список реальных слайдов/экранов из презентации:
    // [{ src: "assets/media/slide-1.png", caption: "Титульный экран концепции" }]
    slides: [],

    // Ссылка на видео выступления (YouTube / RuTube / VK Видео / Google Drive)
    // или путь к локальному файлу видео, например "assets/media/sber-kontrol-pitch.mp4"
    videoUrl: "",
    videoEmbedFile: "",
  },
};

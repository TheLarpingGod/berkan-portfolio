/**
 * Клиентская логика портфолио Беркана:
 * - Гидратация редактируемых полей из window.BERKAN_CONFIG
 * - Безопасное разрешение относительных путей от корня и вложенных страниц
 * - Просмотр PDF-справки (из конфига или локального предпросмотра перед публикацией)
 * - Отображение слайдов / PDF презентации «Сбер Контроль» и кнопки видео выступления
 * - Мобильное меню и плавное появление секций
 */
(function () {
  "use strict";

  const config = window.BERKAN_CONFIG || {};
  const basePath = document.body.dataset.base || "";

  function resolvePath(path) {
    if (!path || typeof path !== "string") return "";
    const trimmed = path.trim();
    if (!trimmed) return "";
    if (/^(https?:|mailto:|tel:|data:|blob:|\/)/i.test(trimmed)) {
      return trimmed;
    }
    return basePath + trimmed;
  }

  function hydrateCandidateName() {
    const first = (config.candidate && config.candidate.firstName) || "Беркан";
    const last = config.candidate && config.candidate.lastName ? config.candidate.lastName.trim() : "";
    const fullName = last ? `${first} ${last}` : `${first} [Фамилия]`;

    document.querySelectorAll("[data-candidate-name]").forEach((el) => {
      el.textContent = fullName;
    });
  }

  function hydrateContacts() {
    const contacts = config.contacts || {};
    const tgUrl = contacts.telegramUrl ? contacts.telegramUrl.trim() : "";
    const tgLabel = contacts.telegramLabel ? contacts.telegramLabel.trim() : "";
    const email = contacts.email ? contacts.email.trim() : "";

    document.querySelectorAll("[data-contact-telegram]").forEach((el) => {
      const valueEl = el.querySelector("[data-contact-value]") || el;
      if (tgUrl) {
        el.setAttribute("href", tgUrl);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
        el.classList.remove("is-disabled");
        valueEl.textContent = tgLabel || tgUrl.replace(/^https?:\/\//, "");
        valueEl.classList.remove("is-placeholder");
      } else {
        el.removeAttribute("href");
        valueEl.textContent = "Telegram не указан";
        valueEl.classList.add("is-placeholder");
      }
    });

    document.querySelectorAll("[data-contact-email]").forEach((el) => {
      const valueEl = el.querySelector("[data-contact-value]") || el;
      if (email) {
        el.setAttribute("href", `mailto:${email}`);
        el.classList.remove("is-disabled");
        valueEl.textContent = email;
        valueEl.classList.remove("is-placeholder");
      } else {
        el.removeAttribute("href");
        valueEl.textContent = "Email не указан";
        valueEl.classList.add("is-placeholder");
      }
    });
  }

  function hydratePortrait() {
    const portraitCfg = config.portrait || {};
    const imgEl = document.querySelector("[data-portrait-img]");
    const placeholderEl = document.querySelector("[data-portrait-placeholder]");
    if (!imgEl || !placeholderEl) return;

    const showPortrait = () => {
      imgEl.classList.add("is-loaded");
      placeholderEl.hidden = true;
      placeholderEl.style.display = "none";
    };

    const showPlaceholder = () => {
      imgEl.classList.remove("is-loaded");
      placeholderEl.hidden = false;
      placeholderEl.style.display = "";
    };

    const src = resolvePath(portraitCfg.src);
    if (!src) {
      showPlaceholder();
      return;
    }

    imgEl.alt = portraitCfg.alt || "Беркан — портрет";
    imgEl.onload = showPortrait;
    imgEl.onerror = showPlaceholder;
    imgEl.src = src;

    if (imgEl.complete && imgEl.naturalWidth > 0) {
      showPortrait();
    }
  }

  function renderCertificatePdf(pdfSrc, isLocalPreview) {
    const viewerWrap = document.querySelector("[data-cert-viewer]");
    const downloadBtn = document.querySelector("[data-cert-download]");
    const statusBadge = document.querySelector("[data-cert-status]");
    if (!viewerWrap) return;

    if (!pdfSrc) {
      if (downloadBtn) {
        downloadBtn.setAttribute("aria-disabled", "true");
        downloadBtn.classList.add("is-disabled");
        downloadBtn.removeAttribute("href");
      }
      if (statusBadge) {
        statusBadge.textContent = "Документ готовится";
      }
      return;
    }

    viewerWrap.innerHTML = "";
    const iframe = document.createElement("iframe");
    iframe.className = "pdf-frame";
    iframe.title = "Справка о практическом и проектном опыте (PDF)";
    iframe.src = pdfSrc;
    viewerWrap.appendChild(iframe);

    if (downloadBtn) {
      downloadBtn.setAttribute("href", pdfSrc);
      downloadBtn.setAttribute("download", "academy-top-certificate.pdf");
      downloadBtn.removeAttribute("aria-disabled");
      downloadBtn.classList.remove("is-disabled");
    }
    if (statusBadge) {
      statusBadge.textContent = isLocalPreview
        ? "Локальный предпросмотр PDF (не опубликован)"
        : "Подписанный PDF-документ подключён";
    }
  }

  function hydrateCertificate() {
    const cert = config.certificate || {};
    const dateEl = document.querySelector("[data-cert-date]");
    const signerEl = document.querySelector("[data-cert-signer]");
    const roleEl = document.querySelector("[data-cert-role]");

    if (dateEl) {
      dateEl.textContent = cert.issueDate && cert.issueDate.trim()
        ? cert.issueDate.trim()
        : "Ожидается";
    }
    if (signerEl) {
      signerEl.textContent = cert.signerName || "Александр Нечаев";
    }
    if (roleEl) {
      roleEl.textContent = cert.signerRole || "Руководитель филиала Академии TOP (Тенистая, 8Б)";
    }

    const pdfSrc = resolvePath(cert.pdfUrl);
    if (pdfSrc) {
      renderCertificatePdf(pdfSrc, false);
    } else {
      renderCertificatePdf("", false);
    }

    const localInput = document.querySelector("[data-cert-local-input]");
    if (localInput) {
      localInput.addEventListener("change", (event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        const objectUrl = URL.createObjectURL(file);
        renderCertificatePdf(objectUrl, true);
      });
    }
  }

  function hydrateSberKontrol() {
    const sk = config.sberKontrol || {};
    const slides = Array.isArray(sk.slides) ? sk.slides : [];
    const pdfSrc = resolvePath(sk.presentationPdfUrl);

    // Компактный превью-блок на главной странице
    const homeSlot = document.querySelector("[data-sk-home-preview]");
    if (homeSlot) {
      if (slides.length > 0) {
        const strip = document.createElement("div");
        strip.className = "slides-strip";
        slides.slice(0, 3).forEach((slide) => {
          const card = document.createElement("div");
          card.className = "slide-thumb";
          const img = document.createElement("img");
          img.src = resolvePath(slide.src);
          img.alt = slide.caption || "Экран презентации Сбер Контроль";
          card.appendChild(img);
          if (slide.caption) {
            const cap = document.createElement("div");
            cap.className = "slide-thumb__cap";
            cap.textContent = slide.caption;
            card.appendChild(cap);
          }
          strip.appendChild(card);
        });
        homeSlot.innerHTML = "";
        homeSlot.appendChild(strip);
      } else if (pdfSrc) {
        homeSlot.innerHTML = `<div class="empty-slot">Презентация проекта подключена (PDF). Откройте страницу проекта для просмотра материалов.</div>`;
      }
    }

    // Галерея презентации на странице проекта
    const gallerySlot = document.querySelector("[data-sk-presentation-slot]");
    if (gallerySlot) {
      if (slides.length > 0) {
        const grid = document.createElement("div");
        grid.className = "slides-gallery";
        slides.forEach((slide, idx) => {
          const card = document.createElement("figure");
          card.className = "slide-card";
          card.style.margin = "0";
          const img = document.createElement("img");
          img.src = resolvePath(slide.src);
          img.alt = slide.caption || `Слайд ${idx + 1} — Сбер Контроль`;
          const figcap = document.createElement("figcaption");
          figcap.className = "slide-card__caption";
          figcap.textContent = slide.caption || `Экран ${idx + 1}`;
          card.appendChild(img);
          card.appendChild(figcap);
          grid.appendChild(card);
        });
        gallerySlot.innerHTML = "";
        gallerySlot.appendChild(grid);
      } else if (pdfSrc) {
        gallerySlot.innerHTML = "";
        const iframe = document.createElement("iframe");
        iframe.className = "pdf-frame";
        iframe.title = "Презентация проекта Сбер Контроль";
        iframe.src = pdfSrc;
        gallerySlot.appendChild(iframe);
      }
    }

    const pdfDownloadBtn = document.querySelector("[data-sk-pdf-download]");
    if (pdfDownloadBtn) {
      if (pdfSrc) {
        pdfDownloadBtn.setAttribute("href", pdfSrc);
        pdfDownloadBtn.classList.remove("is-disabled");
        pdfDownloadBtn.removeAttribute("aria-disabled");
      } else {
        pdfDownloadBtn.style.display = "none";
      }
    }

    // Видео выступления
    const videoSlot = document.querySelector("[data-sk-video-slot]");
    const videoBtn = document.querySelector("[data-sk-video-btn]");
    const externalUrl = sk.videoUrl ? sk.videoUrl.trim() : "";
    const localVideo = resolvePath(sk.videoEmbedFile);

    if (videoBtn) {
      if (externalUrl) {
        videoBtn.setAttribute("href", externalUrl);
        videoBtn.setAttribute("target", "_blank");
        videoBtn.setAttribute("rel", "noopener noreferrer");
        videoBtn.hidden = false;
      } else if (localVideo) {
        videoBtn.setAttribute("href", "#pitch-video");
        videoBtn.hidden = false;
      } else {
        videoBtn.hidden = true;
      }
    }

    if (videoSlot) {
      if (localVideo) {
        videoSlot.innerHTML = "";
        const video = document.createElement("video");
        video.className = "video-player";
        video.controls = true;
        video.preload = "metadata";
        video.src = localVideo;
        videoSlot.appendChild(video);
      } else if (externalUrl) {
        videoSlot.innerHTML = `<div class="empty-slot">Видео выступления доступно по внешней ссылке: нажмите кнопку «Посмотреть выступление» выше.</div>`;
      }
    }
  }

  function setupMobileMenu() {
    const toggle = document.querySelector("[data-menu-toggle]");
    const nav = document.querySelector("[data-site-nav]");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function setupRevealAnimations() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    items.forEach((el) => observer.observe(el));
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateCandidateName();
    hydrateContacts();
    hydratePortrait();
    hydrateCertificate();
    hydrateSberKontrol();
    setupMobileMenu();
    setupRevealAnimations();
  });
})();

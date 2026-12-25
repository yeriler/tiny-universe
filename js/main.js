
console.log("MAIN JS BERHASIL DIMUAT!");

(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const content = window.siteContent || {};

  console.log("DATA WEBSITE:", content);

  // =================================
  // HELPER KONTEN
  // =================================
  const setText = (selector, value) => {
    const element = $(selector);

    if (element && value !== undefined && value !== null) {
      element.textContent = String(value);
    }
  };

  setText("#recipientName", content.recipientName || "nama panggilan dia");
  setText("#letterRecipient", content.recipientName || "kamu");
  setText("#senderName", content.senderName || "namamu");
  setText("#heroEyebrow", content.heroEyebrow || "A tiny universe made for you");

  if (content.footerName) {
    setText("#footerName", content.footerName);
  }

  const letterBody = $("#letterBody");

  if (letterBody) {
    letterBody.replaceChildren();

    String(content.letter || "").split("\n").forEach((paragraph) => {
      const text = paragraph.trim();

      if (!text) return;

      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });
  }

  // =================================
  // FLOATING PETALS
  // =================================
  const petals = $("#petals");
  const petalSymbols = ["✿", "❀", "✽"];

  if (petals && !petals.children.length) {
    for (let i = 0; i < 14; i += 1) {
      const petal = document.createElement("span");

      petal.className = "petal";
      petal.textContent = petalSymbols[i % petalSymbols.length];
      petal.style.left = `${(i * 37) % 100}%`;
      petal.style.animationDelay = `${(i % 7) * -2.1}s`;
      petal.style.animationDuration = `${13 + (i % 5) * 2}s`;
      petal.style.fontSize = `${12 + (i % 4) * 5}px`;

      petals.appendChild(petal);
    }
  }

  // =================================
  // GALLERY + LIGHTBOX
  // =================================
  const gallery = $("#galleryGrid");
  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightboxImage");
  const lightboxCaption = $("#lightboxCaption");

  const closeLightbox = () => {
    if (!lightbox) return;

    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
  };

  if (gallery && Array.isArray(content.gallery)) {
    gallery.replaceChildren();

    content.gallery.forEach((photo, index) => {
      const item = photo || {};

      const button = document.createElement("button");
      button.className = `photo-card photo-card-${index + 1}`;
      button.type = "button";
      button.setAttribute("aria-label", `Buka foto ${index + 1}`);

      const img = document.createElement("img");
      img.src = item.src || "";
      img.alt = item.alt || `Kenangan ${index + 1}`;
      img.loading = "lazy";

      img.addEventListener("error", () => {
        const placeholder = document.createElement("span");

        placeholder.className = "photo-placeholder";
        placeholder.innerHTML = `
          <b>✿</b>
          <span>foto ${String(index + 1).padStart(2, "0")}</span>
          <small>ganti dengan fotomu</small>
        `;

        img.replaceWith(placeholder);
      }, { once: true });

      button.appendChild(img);

      const caption = document.createElement("span");
      caption.className = "photo-caption";
      caption.textContent = item.caption || `A little memory ${index + 1}`;

      button.appendChild(caption);

      button.addEventListener("click", () => {
        const currentImage = $("img", button);

        if (!currentImage || !lightbox || !lightboxImage || !lightboxCaption) {
          return;
        }

        lightboxImage.src = currentImage.src;
        lightboxCaption.textContent = caption.textContent;
        lightbox.hidden = false;

        document.body.classList.add("no-scroll");
        $("#lightboxClose")?.focus();
      });

      gallery.appendChild(button);
    });
  }

  $("#lightboxClose")?.addEventListener("click", closeLightbox);

  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  // =================================
  // TWENTY LITTLE THINGS
  // =================================
  const thingsGrid = $("#thingsGrid");

  if (thingsGrid && Array.isArray(content.littleThings)) {
    thingsGrid.replaceChildren();

    content.littleThings.slice(0, 20).forEach((thing, index) => {
      const card = document.createElement("button");

      card.className = "thing-card";
      card.type = "button";
      card.setAttribute("aria-pressed", "false");

      card.innerHTML = `
        <span class="thing-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="thing-front">a little thing</span>
        <span class="thing-back"></span>
        <span class="thing-star" aria-hidden="true">✧</span>
      `;

      $(".thing-back", card).textContent = String(thing);

      card.addEventListener("click", () => {
        const opened = card.classList.toggle("is-open");
        card.setAttribute("aria-pressed", String(opened));
      });

      thingsGrid.appendChild(card);
    });
  }

  // =================================
  // LETTER REVEAL + KEEPSAKE OVERLAY
  // =================================
  const envelopeButton = $("#openLetter");
  const keepsakeStage = $("#keepsakeStage");
  const focusBackdrop = $("#focusBackdrop");
  const polaroidCard = $("#polaroidCard");
  const letterPaper = $("#letterPaper");
  const envelopeLabel = $(".envelope-label", envelopeButton || document);

  if (
    envelopeButton &&
    keepsakeStage &&
    focusBackdrop &&
    polaroidCard &&
    letterPaper
  ) {
    let closeFallback = null;

    // Stage dipindahkan ke body.
    document.body.appendChild(keepsakeStage);

    // Simpan style asli sebelum dimodifikasi.
    const originalEnvelopeStyle = envelopeButton.getAttribute("style");
    const originalPhotoStyle = polaroidCard.getAttribute("style");
    const originalLetterStyle = letterPaper.getAttribute("style");

    // Placeholder untuk menjaga ruang amplop di halaman.
    const envelopePlaceholder = document.createElement("div");

    envelopePlaceholder.className = "envelope-placeholder";
    envelopePlaceholder.setAttribute("aria-hidden", "true");

    // =================================
    // SCROLL LOCK TANPA MENGUBAH POSISI BODY
    // =================================
    let lockedScrollY = 0;
    let pageIsLocked = false;

    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalBodyOverflow = document.body.style.overflow;
    const originalScrollBehavior = document.documentElement.style.scrollBehavior;

    const lockPageScroll = () => {
      if (pageIsLocked) return;

      lockedScrollY = window.scrollY || window.pageYOffset || 0;

      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";

      document.body.classList.add("no-scroll");

      pageIsLocked = true;
    };

    const unlockPageScroll = () => {
      if (!pageIsLocked) return;

      document.body.classList.remove("no-scroll");

      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.overflow = originalBodyOverflow;

      // Matikan smooth scrolling sementara agar posisi kembali tepat.
      document.documentElement.style.scrollBehavior = "auto";

      pageIsLocked = false;

      window.scrollTo(0, lockedScrollY);

      requestAnimationFrame(() => {
        window.scrollTo(0, lockedScrollY);

        document.documentElement.style.scrollBehavior =
          originalScrollBehavior;
      });
    };

    // =================================
    // PENGATURAN Z-INDEX
    // =================================
    const setLayer = (element, value) => {
      element.style.setProperty(
        "z-index",
        String(value),
        "important"
      );
    };

    const setKeepsakeFocus = (target) => {
      keepsakeStage.classList.toggle(
        "is-photo-focused",
        target === "photo"
      );

      keepsakeStage.classList.toggle(
        "is-letter-focused",
        target === "letter"
      );

      polaroidCard.setAttribute(
        "aria-pressed",
        String(target === "photo")
      );

      letterPaper.setAttribute(
        "aria-pressed",
        String(target === "letter")
      );

      focusBackdrop.setAttribute(
        "aria-label",
        target
          ? "Kembalikan foto dan surat ke posisi semula"
          : "Klik sekali lagi untuk menutup surat"
      );

      const isClosing = keepsakeStage.classList.contains("is-closing");

      setLayer(envelopeButton, isClosing ? 30 : 2);

      if (target === "photo") {
        setLayer(polaroidCard, 40);
        setLayer(letterPaper, 18);
      } else if (target === "letter") {
        setLayer(polaroidCard, 18);
        setLayer(letterPaper, 40);
      } else {
        setLayer(polaroidCard, 20);
        setLayer(letterPaper, 19);
      }
    };

    const envelopeVisual = $("#envelopeVisual", envelopeButton);

    // =================================
    // BUAT PLACEHOLDER DENGAN UKURAN SAMA
    // =================================
    const createEnvelopePlaceholder = () => {
      if (envelopePlaceholder.parentNode) return;

      const rect = envelopeButton.getBoundingClientRect();
      const computed = window.getComputedStyle(envelopeButton);

      envelopePlaceholder.style.cssText = `
        display: ${computed.display};
        box-sizing: border-box;
        width: ${rect.width}px;
        height: ${rect.height}px;
        min-width: ${rect.width}px;
        min-height: ${rect.height}px;
        margin: ${computed.margin};
        flex: ${computed.flex};
        align-self: ${computed.alignSelf};
        justify-self: ${computed.justifySelf};
        grid-area: ${computed.gridArea};
        vertical-align: ${computed.verticalAlign};
        visibility: hidden;
        pointer-events: none;
      `;

      envelopeButton.parentNode.insertBefore(
        envelopePlaceholder,
        envelopeButton
      );
    };

    // =================================
    // POSISI AMPLop
    // =================================
    const setEnvelopeOrigin = () => {
      const rect = (
        envelopeVisual || envelopeButton
      ).getBoundingClientRect();

      const centerX = rect.left + rect.width / 2;
      const startX = centerX - window.innerWidth / 2;
      const startY = rect.top + rect.height / 2 - window.innerHeight / 2;

      keepsakeStage.style.setProperty("--start-x", `${startX}px`);
      keepsakeStage.style.setProperty("--start-y", `${startY}px`);

      // Buat ruang pengganti sebelum amplop dipindahkan.
      if (envelopeButton.parentElement !== keepsakeStage) {
        createEnvelopePlaceholder();
        keepsakeStage.appendChild(envelopeButton);
      }

      envelopeButton.style.position = "absolute";
      envelopeButton.style.left = `${centerX}px`;
      envelopeButton.style.top = `${rect.top}px`;
      envelopeButton.style.transform = "translateX(-50%)";
      envelopeButton.style.margin = "0";

      setLayer(envelopeButton, 2);
      setLayer(polaroidCard, 20);
      setLayer(letterPaper, 19);
    };

    // =================================
    // KEMBALIKAN AMPLop
    // =================================
    const resetEnvelopePosition = () => {
      // Kembalikan tepat ke tempat placeholder.
      if (envelopePlaceholder.parentNode) {
        envelopePlaceholder.parentNode.insertBefore(
          envelopeButton,
          envelopePlaceholder
        );

        envelopePlaceholder.remove();
      }

      // Pulihkan seluruh style asli.
      if (originalEnvelopeStyle === null) {
        envelopeButton.removeAttribute("style");
      } else {
        envelopeButton.setAttribute("style", originalEnvelopeStyle);
      }

      if (originalPhotoStyle === null) {
        polaroidCard.removeAttribute("style");
      } else {
        polaroidCard.setAttribute("style", originalPhotoStyle);
      }

      if (originalLetterStyle === null) {
        letterPaper.removeAttribute("style");
      } else {
        letterPaper.setAttribute("style", originalLetterStyle);
      }
    };

    // =================================
    // BUKA KEEPSAKE
    // =================================
    const openKeepsake = () => {
      window.clearTimeout(closeFallback);

      lockPageScroll();

      setEnvelopeOrigin();

      keepsakeStage.hidden = false;

      keepsakeStage.classList.remove(
        "is-closing",
        "is-opening"
      );

      setKeepsakeFocus(null);

      void keepsakeStage.offsetWidth;

      keepsakeStage.classList.add("is-opening");

      envelopeButton.classList.add("is-open");
      envelopeButton.setAttribute("aria-expanded", "true");

      if (envelopeLabel) {
        envelopeLabel.textContent = "your memories are open ♡";
      }

      document.body.classList.add("no-scroll");
    };

    // =================================
    // SELESAI MENUTUP
    // =================================
    const finishClosing = () => {
      if (!keepsakeStage.classList.contains("is-closing")) {
        return;
      }

      window.clearTimeout(closeFallback);

      keepsakeStage.hidden = true;

      keepsakeStage.classList.remove(
        "is-closing",
        "is-opening"
      );

      envelopeButton.classList.remove("is-open");

      // Pulihkan amplop dan ruang layout terlebih dahulu.
      resetEnvelopePosition();

      // Baru setelah itu lepaskan scroll lock.
      unlockPageScroll();
    };

    // =================================
    // TUTUP KEEPSAKE
    // =================================
    const closeKeepsake = () => {
      if (
        keepsakeStage.hidden ||
        keepsakeStage.classList.contains("is-closing")
      ) {
        return;
      }

      window.clearTimeout(closeFallback);

      setEnvelopeOrigin();

      setKeepsakeFocus(null);

      keepsakeStage.classList.remove("is-opening");

      void keepsakeStage.offsetWidth;

      keepsakeStage.classList.add("is-closing");

      setLayer(envelopeButton, 30);

      envelopeButton.setAttribute("aria-expanded", "false");

      if (envelopeLabel) {
        envelopeLabel.textContent = "open your letter";
      }

      window.setTimeout(() => {
        envelopeButton.classList.remove("is-open");
      }, 820);

      closeFallback = window.setTimeout(
        finishClosing,
        1200
      );
    };

    // =================================
    // KLIK AMPLop
    // =================================
    envelopeButton.addEventListener("click", () => {
      if (keepsakeStage.hidden) {
        openKeepsake();
      } else {
        closeKeepsake();
      }
    });

    // =================================
    // KLIK FOTO
    // =================================
    polaroidCard.addEventListener("click", () => {
      const alreadyFocused =
        keepsakeStage.classList.contains("is-photo-focused");

      setKeepsakeFocus(
        alreadyFocused ? null : "photo"
      );
    });

    // =================================
    // KLIK SURAT
    // =================================
    const focusLetter = () => {
      const alreadyFocused =
        keepsakeStage.classList.contains("is-letter-focused");

      setKeepsakeFocus(
        alreadyFocused ? null : "letter"
      );
    };

    letterPaper.addEventListener("click", focusLetter);

    letterPaper.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        focusLetter();
      }
    });

    // =================================
    // KLIK BACKDROP
    // =================================
    focusBackdrop.addEventListener("click", () => {
      const isFocused =
        keepsakeStage.classList.contains("is-photo-focused") ||
        keepsakeStage.classList.contains("is-letter-focused");

      if (isFocused) {
        setKeepsakeFocus(null);
      } else {
        closeKeepsake();
      }
    });

    // =================================
    // ANIMATION END
    // =================================
    letterPaper.addEventListener("animationend", (event) => {
      if (event.animationName === "letter-emerge") {
        keepsakeStage.classList.remove("is-opening");
      }

      if (event.animationName === "letter-return") {
        finishClosing();
      }
    });

    // =================================
    // FOTO MEMORABLE
    // =================================
    const memoryPhoto = $("#memoryPhoto");
    const memoryPhotoFallback = $("#memoryPhotoFallback");

    if (memoryPhoto && memoryPhotoFallback) {
      memoryPhoto.addEventListener("error", () => {
        memoryPhoto.hidden = true;
        memoryPhotoFallback.hidden = false;
      }, { once: true });
    }

    // =================================
    // ESCAPE
    // =================================
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || keepsakeStage.hidden) {
        return;
      }

      const isFocused =
        keepsakeStage.classList.contains("is-photo-focused") ||
        keepsakeStage.classList.contains("is-letter-focused");

      if (isFocused) {
        setKeepsakeFocus(null);
      } else {
        closeKeepsake();
      }
    });
  }

  

  // =================================
  // CANDLE INTERACTION + WISH STORAGE
  // =================================

  const candle = $(".candle");
  const flame = $("#flame");
  const smoke = $("#smoke");

  const wishInput = $("#birthdayWish");
  const wishButton = $("#wishButton");
  const wishMessage = $("#wishMessage");

  const wishSaveStatus = $("#wishSaveStatus");
  const wishCharCount = $("#wishCharCount");

  const wishStorageKey = "alwy_birthday_wish_20261226";
  const wishBlownKey = "alwy_birthday_wish_blown_20261226";

  let wished = false;
  let wishTimer = null;
  let storageAvailable = false;

  // CEK LOCAL STORAGE
  try {
    const testKey = "__alwy_storage_test__";

    window.localStorage.setItem(testKey, "ok");
    window.localStorage.removeItem(testKey);

    storageAvailable = true;
  } catch (error) {
    console.warn("Local storage tidak tersedia.", error);
  }

  // AMBIL HARAPAN TERSIMPAN
  const getSavedWish = () => {
    if (!storageAvailable) return "";

    try {
      return window.localStorage.getItem(wishStorageKey) || "";
    } catch (error) {
      return "";
    }
  };

  // SIMPAN HARAPAN
  const saveWish = (value) => {
    if (!storageAvailable) {
      if (wishSaveStatus) {
        wishSaveStatus.textContent =
          "Penyimpanan browser tidak tersedia.";
      }

      return;
    }

    try {
      window.localStorage.setItem(wishStorageKey, value);

      if (wishSaveStatus) {
        wishSaveStatus.textContent =
          "♡ Harapanmu tersimpan otomatis di browser ini.";
      }
    } catch (error) {
      if (wishSaveStatus) {
        wishSaveStatus.textContent =
          "Browser tidak mengizinkan penyimpanan.";
      }

      console.warn("Gagal menyimpan harapan.", error);
    }
  };

  // SIMPAN STATUS LILIN
  const saveBlownState = (value) => {
    if (!storageAvailable) return;

    try {
      window.localStorage.setItem(
        wishBlownKey,
        String(value)
      );
    } catch (error) {
      console.warn("Status lilin gagal disimpan.", error);
    }
  };

  // TAMPILKAN HASIL HARAPAN
  const renderWishMessage = (wish) => {
    if (!wishMessage || !wish) return;

    wishMessage.replaceChildren();

    const heading = document.createElement("p");
    heading.className = "wish-written-label";
    heading.textContent = "A little wish from your heart";

    const writtenWish = document.createElement("p");
    writtenWish.className = "wish-written-text";
    writtenWish.textContent = wish;

    const blessing = document.createElement("p");
    blessing.className = "wish-blessing";
    blessing.textContent =
      "Semoga satu per satu harapan baikmu menemukan jalannya. Apa pun yang sedang kamu perjuangkan, semoga selalu ada jalan baik yang membawamu ke sana. ♡";

    const note = document.createElement("p");
    note.className = "wish-message-note";
    note.textContent =
      "keep this little wish close to your heart ✧";

    wishMessage.append(
      heading,
      writtenWish,
      blessing,
      note
    );

    wishMessage.hidden = false;
  };

  // UPDATE TOMBOL DAN JUMLAH KARAKTER
  const updateWishControls = () => {
    if (wishCharCount && wishInput) {
      wishCharCount.textContent =
        `${wishInput.value.length} / 500`;
    }

    if (wishButton && wishInput) {
      wishButton.disabled =
        !wished && !wishInput.value.trim();
    }
  };

  // PULIHKAN DATA
  const savedWish = getSavedWish();

  if (wishInput) {
    wishInput.value = savedWish;
  }

  let savedBlownState = false;

  if (storageAvailable) {
    try {
      savedBlownState =
        window.localStorage.getItem(wishBlownKey) === "true";
    } catch (error) {
      savedBlownState = false;
    }
  }

  wished = Boolean(savedWish.trim()) && savedBlownState;

  if (wishSaveStatus) {
    wishSaveStatus.textContent = storageAvailable
      ? "♡ Harapanmu tersimpan otomatis di browser ini."
      : "Harapan hanya tersimpan selama halaman terbuka.";
  }

  if (wished) {
    flame?.classList.add("is-out");

    if (wishButton) {
      wishButton.textContent = "Nyalakan lagi ✧";
    }

    renderWishMessage(savedWish);
  }

  updateWishControls();

  // SIMPAN SETIAP KALI MENGETIK
  wishInput?.addEventListener("input", () => {
    saveWish(wishInput.value);

    if (wished) {
      const currentWish = wishInput.value.trim();

      if (currentWish) {
        renderWishMessage(currentWish);
      } else if (wishMessage) {
        wishMessage.hidden = true;
      }
    }

    updateWishControls();
  });

  // KLIK TOMBOL LILIN
  wishButton?.addEventListener("click", () => {

    window.clearTimeout(wishTimer);

    // NYALAKAN LAGI
    if (wished) {
      wished = false;

      saveBlownState(false);

      candle?.classList.remove("is-blowing");
      flame?.classList.remove("is-out");
      smoke?.classList.remove("is-visible");

      if (wishMessage) {
        wishMessage.hidden = true;
      }

      wishButton.textContent = "Tiup lilinnya ✧";

      updateWishControls();

      return;
    }

    // HARAPAN WAJIB DIISI
    const wish = wishInput?.value.trim() || "";

    if (!wish) {
      wishInput?.focus();
      return;
    }

    // SIMPAN HARAPAN DAN STATUS
    wished = true;

    saveWish(wish);
    saveBlownState(true);

    wishButton.textContent = "Nyalakan lagi ✧";
    wishButton.disabled = false;

    // ANIMASI TIUPAN
    candle?.classList.remove("is-blowing");
    void candle?.offsetWidth;
    candle?.classList.add("is-blowing");

    // PADAMKAN API DAN TAMPILKAN UCAPAN
    wishTimer = window.setTimeout(() => {

      if (!wished) return;

      flame?.classList.add("is-out");

      smoke?.classList.remove("is-visible");
      void smoke?.offsetWidth;
      smoke?.classList.add("is-visible");

      renderWishMessage(wish);

    }, 350);

  });

  // =================================
  // BACKGROUND MUSIC
  // =================================
  const music = $("#backgroundMusic");
  const musicButton = $("#musicToggle");

  musicButton?.addEventListener("click", async () => {
    if (!music) return;

    try {
      if (music.paused) {
        await music.play();

        musicButton.classList.add("is-playing");
        $("span", musicButton).textContent = "pause";
        musicButton.setAttribute("aria-label", "Jeda musik latar");
      } else {
        music.pause();

        musicButton.classList.remove("is-playing");
        $("span", musicButton).textContent = "music";
        musicButton.setAttribute("aria-label", "Putar musik latar");
      }
    } catch (error) {
      const label = $("span", musicButton);

      if (label) label.textContent = "add MP3";

      console.warn(
        "Musik belum bisa diputar. Periksa assets/audio/background.mp3",
        error
      );
    }
  });

  // =================================
  // LIGHTBOX ESCAPE
  // =================================
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();

/* =========================================
   CHAPTER 03 — INTERACTIVE LITTLE HOMES
========================================= */

(() => {
  const distanceHomeBoy = document.querySelector("#distanceHomeBoy");
  const distanceHomeGirl = document.querySelector("#distanceHomeGirl");
  const distanceHint = document.querySelector("#distanceHint");

  const updateDistanceHint = () => {
    const boyIsVisible =
      distanceHomeBoy?.classList.contains("is-active");

    const girlIsVisible =
      distanceHomeGirl?.classList.contains("is-active");

    if (!distanceHint) return;

    if (boyIsVisible && girlIsVisible) {
      distanceHint.textContent =
        "two little homes, under one shared sky ♡";
    } else if (boyIsVisible || girlIsVisible) {
      distanceHint.textContent =
        "a little hello from across the distance ♡";
    } else {
      distanceHint.textContent =
        "tap a little home to say hello ✧";
    }
  };

  [distanceHomeBoy, distanceHomeGirl].forEach((home) => {
    home?.addEventListener("click", () => {
      const isActive = home.classList.toggle("is-active");

      home.setAttribute(
        "aria-pressed",
        String(isActive)
      );

      updateDistanceHint();
    });
  });
})();

/* =========================================
   FINAL SURPRISE — BANDA NEIRA
   Muncul setelah foto dan surat dibuka,
   kemudian amplop ditutup kembali.
========================================= */

(() => {
  const keepsakeStage = document.querySelector("#keepsakeStage");
  const polaroidCard = document.querySelector("#polaroidCard");
  const letterPaper = document.querySelector("#letterPaper");
  const songReveal = document.querySelector("#songReveal");

  // Pastikan seluruh elemen tersedia.
  if (
    !keepsakeStage ||
    !polaroidCard ||
    !letterPaper ||
    !songReveal
  ) {
    return;
  }

  let photoViewed = false;
  let letterViewed = false;
  let songAlreadyShown = false;

  // Tandai foto sudah dibuka.
  polaroidCard.addEventListener("click", () => {
    photoViewed = true;
  });

  // Tandai surat sudah dibuka.
  letterPaper.addEventListener("click", () => {
    letterViewed = true;
  });

  // Pantau ketika amplop benar-benar ditutup.
  const keepsakeObserver = new MutationObserver(() => {

    if (
      keepsakeStage.hidden &&
      photoViewed &&
      letterViewed &&
      !songAlreadyShown
    ) {
      songAlreadyShown = true;

      // Tampilkan kejutan lagu.
      songReveal.hidden = false;

      // Geser halaman menuju bagian lagu.
      window.setTimeout(() => {
        songReveal.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }, 350);
    }

  });

  keepsakeObserver.observe(keepsakeStage, {
    attributes: true,
    attributeFilter: ["hidden"]
  });

})();

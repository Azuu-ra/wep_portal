const slideImage = document.getElementById("slideImage");
const currentText = document.getElementById("currentSlide");
const totalText = document.getElementById("totalSlide");
const progressBar = document.getElementById("progressBar");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const homeBtn = document.getElementById("homeBtn");
const popup = document.getElementById("popup");
const cancelPopup = document.getElementById("cancelPopup");
const confirmPopup = document.getElementById("confirmPopup");
const loading = document.getElementById("loading");

let TOTAL_SLIDE = 0;
let currentSlide = 1;
let config = {};
let savedSlide = null;
let storageKey = "lastSlide";
let startX = 0;
let endX = 0;

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function normalizeFolder(folder) {
  return folder ? folder.replace(/\/+$/, "") : "slides";
}

function getStorageKey() {
  const folder = normalizeFolder(config.slideFolder);
  const title = config.title
    ? config.title.replace(/[^a-zA-Z0-9_-]/g, "_")
    : "default";
  return `lastSlide_${folder}_${title}`;
}

function getSlideFilename(index) {
  const prefix = config.slidePrefix || "";
  const ext = config.slideExtension || ".png";
  const digits = Number(config.slideDigits) || 0;

  if (prefix) {
    const padded =
      digits > 0 ? String(index).padStart(digits, "0") : String(index);
    return `${prefix}${padded}${ext}`;
  }

  return `${index}${ext}`;
}

function getSlideUrl(index) {
  const folder = normalizeFolder(config.slideFolder);
  return `${folder}/${getSlideFilename(index)}`;
}

function showLoading(text = "Loading...") {
  loading.textContent = text;
  loading.style.display = "block";
}

function hideLoading() {
  loading.style.display = "none";
  loading.textContent = "Loading...";
}

function clampSlide(value) {
  const firstSlide = Number(config.firstSlide) || 1;
  const requested = Number(value);

  if (Number.isNaN(requested)) {
    return firstSlide;
  }

  if (requested < firstSlide) {
    return firstSlide;
  }

  if (requested > TOTAL_SLIDE) {
    return TOTAL_SLIDE;
  }

  return requested;
}

function updateSlide() {
  if (TOTAL_SLIDE === 0) {
    return;
  }

  showLoading();
  slideImage.style.opacity = 0;
  slideImage.alt = `Slide ${currentSlide}`;
  slideImage.src = getSlideUrl(currentSlide);

  slideImage.onload = () => {
    hideLoading();
    slideImage.classList.remove("fade");
    void slideImage.offsetWidth;
    slideImage.classList.add("fade");
    slideImage.style.opacity = 1;
  };

  slideImage.onerror = () => {
    showLoading(
      "Gagal memuat slide. Pastikan file slide ada di folder yang benar.",
    );
    slideImage.alt = "Slide tidak tersedia";
  };

  currentText.textContent = currentSlide;
  progressBar.style.width = `${(currentSlide / TOTAL_SLIDE) * 100}%`;
  localStorage.setItem(storageKey, currentSlide);
  prevBtn.disabled = currentSlide === (Number(config.firstSlide) || 1);
  nextBtn.disabled = currentSlide === TOTAL_SLIDE;
}

function preloadSlide() {
  if (currentSlide < TOTAL_SLIDE) {
    const img = new Image();
    img.src = getSlideUrl(currentSlide + 1);
  }
}

function navigateSlide(step) {
  const next = currentSlide + step;
  const firstSlide = Number(config.firstSlide) || 1;

  if (next >= firstSlide && next <= TOTAL_SLIDE) {
    currentSlide = next;
    updateSlide();
    preloadSlide();
  }
}

prevBtn.addEventListener("click", () => navigateSlide(-1));
nextBtn.addEventListener("click", () => navigateSlide(1));

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") {
    navigateSlide(1);
  } else if (e.key === "ArrowLeft") {
    navigateSlide(-1);
  } else if (e.key === "Escape") {
    popup.style.display = "none";
  }
});

fullscreenBtn.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error("Fullscreen gagal:", error);
  }
});

homeBtn.addEventListener("click", () => {
  popup.style.display = "flex";
});

cancelPopup.addEventListener("click", () => {
  popup.style.display = "none";
});

confirmPopup.addEventListener("click", () => {
  window.location.href = "index.html";
});

popup.addEventListener("click", (e) => {
  if (e.target === popup) {
    popup.style.display = "none";
  }
});

slideImage.addEventListener("touchstart", (e) => {
  startX = e.changedTouches[0].screenX;
});

slideImage.addEventListener("touchend", (e) => {
  endX = e.changedTouches[0].screenX;
  if (startX - endX > 50) {
    navigateSlide(1);
  } else if (endX - startX > 50) {
    navigateSlide(-1);
  }
});

async function loadConfig() {
  const overrideTitle = getQueryParam("title");
  const overrideFolder = getQueryParam("folder");
  const overridePrefix = getQueryParam("prefix");
  const overrideExt = getQueryParam("ext");
  const overrideDigits = getQueryParam("digits");
  const overrideTotalSlide = getQueryParam("totalSlide");
  const overrideFirstSlide = getQueryParam("firstSlide");

  try {
    const response = await fetch("config/config.json");
    if (!response.ok) {
      throw new Error("Gagal memuat konfigurasi.");
    }

    config = await response.json();
  } catch (error) {
    console.warn(error);
    config = {
      title: overrideTitle
        ? decodeURIComponent(overrideTitle)
        : "Viewer Materi",
      slideFolder: overrideFolder
        ? decodeURIComponent(overrideFolder)
        : "slides",
      slidePrefix: overridePrefix ? decodeURIComponent(overridePrefix) : "",
      slideExtension: overrideExt ? decodeURIComponent(overrideExt) : ".png",
      slideDigits: overrideDigits ? Number(overrideDigits) : 0,
      totalSlide: overrideTotalSlide ? Number(overrideTotalSlide) : 0,
      firstSlide: overrideFirstSlide ? Number(overrideFirstSlide) : 1,
    };
  }

  if (overrideTitle) {
    config.title = decodeURIComponent(overrideTitle);
  }
  if (overrideFolder) {
    config.slideFolder = decodeURIComponent(overrideFolder);
  }
  if (overridePrefix) {
    config.slidePrefix = decodeURIComponent(overridePrefix);
  }
  if (overrideExt) {
    config.slideExtension = decodeURIComponent(overrideExt);
  }
  if (overrideDigits) {
    config.slideDigits = Number(overrideDigits);
  }
  if (overrideTotalSlide) {
    config.totalSlide = Number(overrideTotalSlide);
  }
  if (overrideFirstSlide) {
    config.firstSlide = Number(overrideFirstSlide);
  }

  TOTAL_SLIDE = Number(config.totalSlide) || 0;
  totalText.textContent = TOTAL_SLIDE;
  document.getElementById("materiTitle").textContent =
    config.title || "Viewer Materi";
  document.title = config.title
    ? `${config.title} | Viewer Materi`
    : "Viewer Materi";
  storageKey = getStorageKey();
  savedSlide = localStorage.getItem(storageKey);
  currentSlide = savedSlide
    ? clampSlide(savedSlide)
    : clampSlide(config.firstSlide || 1);
  if (currentSlide > TOTAL_SLIDE) {
    currentSlide = TOTAL_SLIDE;
  }

  updateSlide();
  preloadSlide();
}

loadConfig();

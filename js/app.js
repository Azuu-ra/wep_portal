async function loadHomePage() {
  try {
    const response = await fetch("config/config.json");
    if (!response.ok) {
      throw new Error("Gagal memuat konfigurasi.");
    }

    const data = await response.json();

    document.title = `${data.title} | Media Pembelajaran`;
    document.querySelector(".home-card h1").textContent =
      data.title || "Media Pembelajaran";
    document.getElementById("kampus").textContent =
      data.university || "Media Pembelajaran";
    document.querySelector(".description").textContent =
      data.description ||
      "Website ini dibuat sebagai media pembelajaran berbasis web. Silakan tekan tombol di bawah untuk mulai mempelajari materi.";
  } catch (error) {
    console.error(error);
  }
}

loadHomePage();

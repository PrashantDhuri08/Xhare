document.addEventListener("DOMContentLoaded", () => {
  // --- Element Selections ---
  const themeToggleButton = document.getElementById("theme-toggle");
  const navButtons = document.querySelectorAll(".nav-button");
  const views = document.querySelectorAll(".view");

  const uploadForm = document.getElementById("upload-form");
  const fileInput = document.getElementById("file-input");
  const uploadStatus = document.getElementById("upload-status");

  const downloadForm = document.getElementById("download-form");
  const codeInput = document.getElementById("code-input");
  const downloadStatus = document.getElementById("download-status");

  // --- Theme (Dark Mode) Logic ---
  const currentTheme = localStorage.getItem("theme");
  if (currentTheme === "dark") {
    document.body.classList.add("dark-mode");
  }

  themeToggleButton.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    let theme = "light";
    if (document.body.classList.contains("dark-mode")) {
      theme = "dark";
    }
    localStorage.setItem("theme", theme);
  });

  // --- View (Tab) Switching Logic ---
  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      // Update button active state
      navButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      // Show the correct view
      const targetViewId = button.dataset.view;
      views.forEach((view) => {
        if (view.id === targetViewId) {
          view.removeAttribute("hidden");
        } else {
          view.setAttribute("hidden", "");
        }
      });
    });
  });

  // --- Original File Upload Logic (no changes needed) ---
  uploadForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);

    uploadStatus.textContent = "Uploading...";

    try {
      const response = await fetch("/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        uploadStatus.innerHTML = `Success! Your code is: <b>${result.code}</b>`;
      } else {
        const errorText = await response.text();
        uploadStatus.innerHTML = `Upload failed: ${errorText}`;
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      uploadStatus.textContent = "An error occurred during upload.";
    }
  });

  // --- Original File Download Logic (no changes needed) ---
  downloadForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = codeInput.value.trim();
    if (code) {
      window.location.href = `/download/${code}`;
    } else {
      downloadStatus.textContent = "Please enter a code.";
    }
  });
});

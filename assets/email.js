// Keep the address out of page markup and the DOM. This only deters simple scrapers.
document.querySelectorAll("[data-compose-email]").forEach((button) => {
  button.addEventListener("click", () => {
    const recipient = atob("c2V5dHNtYW5AZ21haWwuY29t");
    window.location.href = "mailto:" + recipient;
  });
  button.hidden = false;
});

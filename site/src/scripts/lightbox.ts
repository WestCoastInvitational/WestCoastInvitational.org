// Expanding a photo to fill the screen, and going back. Used by the home page gallery and the Photos page.
// Any element inside `root` with data-full (the big image), data-alt and data-ratio opens when clicked.
// While a photo is open, `root` has the is-viewing class.

const NAME = "gallery-photo";
const still = matchMedia("(prefers-reduced-motion: reduce)");

/** Animates the photo between its two spots where the browser supports it. */
function morph(change: () => void) {
  if (still.matches || !document.startViewTransition) {
    change();
    return Promise.resolve();
  }
  return document.startViewTransition(change).finished;
}

export function lightbox(root: HTMLElement) {
  const box = document.querySelector<HTMLDialogElement>(".lightbox")!;
  const big = box.querySelector("img")!;

  let origin: HTMLImageElement | null = null;
  let openCount = 0;
  let opening = false;
  let closing = false;
  let openedByMouse = false;

  function open(card: HTMLElement) {
    if (box.open || opening) return;
    const thumb = card.querySelector("img")!;
    const id = ++openCount;
    opening = true;
    origin = thumb;
    big.alt = card.dataset.alt ?? "";
    big.src = thumb.currentSrc || thumb.src;
    big.style.setProperty("--ratio", card.dataset.ratio ?? "1.33");
    root.classList.add("is-viewing");

    thumb.style.viewTransitionName = NAME;
    morph(() => {
      opening = false;
      thumb.style.viewTransitionName = "";
      if (id !== openCount) return; // closed before it finished opening
      big.style.viewTransitionName = NAME;
      box.showModal();
    }).catch(() => {});
    history.pushState({ wciPhoto: true }, "");

    // Show the small version right away, then swap in the sharp one.
    const sharp = new Image();
    sharp.src = card.dataset.full!;
    sharp
      .decode()
      .then(() => {
        if (id === openCount && box.open) big.src = sharp.src;
      })
      .catch(() => {});
  }

  function close() {
    if (!box.open) {
      if (opening) {
        openCount++;
        root.classList.remove("is-viewing");
      }
      return;
    }
    openCount++;
    closing = true;
    const thumb = origin;
    morph(() => {
      big.style.viewTransitionName = "";
      if (thumb) thumb.style.viewTransitionName = NAME;
      box.close();
    })
      .catch(() => {})
      .finally(() => {
        closing = false;
        if (thumb) thumb.style.viewTransitionName = "";
        // Only now, so the photos hold still while the big one flies back to its spot.
        root.classList.remove("is-viewing");
      });
  }

  // Going through history means the browser's Back button closes the photo too.
  function requestClose() {
    if (history.state?.wciPhoto) history.back();
    else close();
  }

  root.addEventListener("click", (e) => {
    const card = (e.target as Element).closest<HTMLElement>("[data-full]");
    if (!card) return;
    openedByMouse = e.detail > 0; // keyboard "clicks" report 0
    open(card);
  });

  box.addEventListener("click", requestClose);
  box.addEventListener("cancel", (e) => {
    e.preventDefault();
    requestClose();
  });
  addEventListener("popstate", close);
  // The browser can close the photo on its own when Esc is pressed, so tidy up here too.
  box.addEventListener("close", () => {
    if (!closing) root.classList.remove("is-viewing");
    if (history.state?.wciPhoto) history.back();
    // The browser hands focus back to the photo; mouse users don't need it, so things can move again.
    if (openedByMouse && document.activeElement instanceof HTMLElement) document.activeElement.blur();
  });
}

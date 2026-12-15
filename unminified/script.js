gsap.registerPlugin(ScrollTrigger);

// On Page Load
function pageLoad() {
  let tl = gsap.timeline();

  tl.to(".main-wrapper", {
    opacity: 1,
    ease: "Quint.easeOut",
    duration: 0.5,
  });

  // Add a label to mark the starting point of simultaneous animations
  tl.add("loadingAnimationsStart");

  // Add the 'loading' animation and set its position to the label
  tl.from(
    "[animation=loading]",
    {
      y: "20rem",
      opacity: "0",
      stagger: { each: 0.1, from: "start" },
      ease: "Quint.easeOut",
      duration: 1,
    },
    "loadingAnimationsStart"
  ); // <-- position parameter set to the label
}

pageLoad();

// navbar color
$(document).ready(function () {
  var scrollTop = 0;
  $(window).scroll(function () {
    scrollTop = $(window).scrollTop();
    if (scrollTop >= 50) {
      $(".navbar").addClass("is--scrolled");
    } else if (scrollTop < 50) {
      $(".navbar").removeClass("is--scrolled");
    }
  });
});

function adjustPadding() {
  document.querySelectorAll(".is--grid-2els").forEach(function (el) {
    if (el.parentElement.classList.contains("padding")) {
      el.parentElement.classList.add("padding-modified");
    } else {
      el.parentElement.classList.remove("padding-modified");
    }
  });
}

// Run on page load
adjustPadding();

// Run on window resize
window.addEventListener("resize", function () {
  if (window.innerWidth <= 991) {
    adjustPadding();
  } else {
    // Remove the class if the screen is wider than 991px
    document.querySelectorAll(".padding-modified").forEach(function (el) {
      el.classList.remove("padding-modified");
    });
  }
});

// ------------------ FAQ accordion (Pamplona / Lightship WAAPI) ------------------ //
const FAQ_EASE = "cubic-bezier(0.33, 1, 0.68, 1)";
const FAQ_DURATION = 300;

function faqAnimateHeight(el, fromPx, toPx) {
  el.style.overflow = "hidden";
  const anim = el.animate(
    { height: [`${fromPx}px`, `${toPx}px`] },
    { duration: FAQ_DURATION, easing: FAQ_EASE, fill: "forwards" }
  );
  return anim;
}

function faqCloseItem($question) {
  const response = $question.siblings(".faq--response")[0];
  if (!response || !$question.hasClass("open")) return null;

  $question.removeClass("open");
  const from = response.offsetHeight;
  const anim = faqAnimateHeight(response, from, 0);
  anim.onfinish = () => {
    response.style.height = "0px";
    response.style.overflow = "hidden";
    anim.cancel();
  };
  return anim;
}

function faqOpenItem($question) {
  const response = $question.siblings(".faq--response")[0];
  const content = response?.querySelector(".faq--response--intern");
  if (!response || !content || $question.hasClass("open")) return null;

  $question.addClass("open");
  response.style.overflow = "hidden";
  response.style.height = "0px";
  const to = content.offsetHeight;
  const anim = faqAnimateHeight(response, 0, to);
  anim.onfinish = () => {
    response.style.height = "auto";
    response.style.overflow = "";
    anim.cancel();
  };
  return anim;
}

$(".faq--question").on("click", function () {
  const $question = $(this);
  const isOpen = $question.hasClass("open");

  if (isOpen) {
    faqCloseItem($question);
    return;
  }

  $(".faq--question.open").each(function () {
    if (this !== $question[0]) faqCloseItem($(this));
  });
  faqOpenItem($question);
});

/* HubSpot: placeholders + radio → dropdown (Pamplona) */
(function () {
  function applyHubspotPlaceholders(root) {
    const scope = root || document;
    scope.querySelectorAll(".hubspot-form .hs-form-field, .hbspt-form .hs-form-field").forEach((field) => {
      if (
        field.classList.contains("hs-fieldtype-radio") ||
        field.classList.contains("hs-fieldtype-checkbox")
      ) {
        return;
      }
      const label = field.querySelector(":scope > label");
      const input = field.querySelector(
        "input.hs-input:not([type='hidden']):not([type='radio']):not([type='checkbox']), textarea.hs-input, select.hs-input"
      );
      if (!label || !input) return;
      const text = (label.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) return;
      if (!input.getAttribute("placeholder")) {
        input.setAttribute("placeholder", text);
      }
    });
  }

  function enhanceHubspotRadiosAsSelect(root) {
    const scope = root || document;
    scope.querySelectorAll(".hubspot-form .hs-fieldtype-radio, .hbspt-form .hs-fieldtype-radio").forEach((field) => {
      if (field.dataset.hsSelectEnhanced === "1") return;
      const list = field.querySelector(".inputs-list");
      const radios = [...field.querySelectorAll('input[type="radio"]')];
      if (!list || radios.length < 2) return;

      field.dataset.hsSelectEnhanced = "1";

      const label = field.querySelector(":scope > label");
      const labelText =
        (label?.textContent || "").replace(/\s+/g, " ").trim() || "Select an option";

      const select = document.createElement("select");
      select.className = "hs-input hs-radio-select";
      select.setAttribute("aria-label", labelText);
      select.required = true;

      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = labelText;
      placeholder.disabled = true;
      placeholder.hidden = true;
      select.appendChild(placeholder);

      let hasChecked = false;
      radios.forEach((radio) => {
        const opt = document.createElement("option");
        const span = radio.closest("label")?.querySelector("span");
        opt.value = radio.value;
        opt.textContent = (span?.textContent || radio.value || "").trim();
        if (radio.checked) {
          opt.selected = true;
          hasChecked = true;
        }
        select.appendChild(opt);
      });
      if (!hasChecked) {
        placeholder.selected = true;
        select.classList.add("is-empty");
      }

      const syncEmptyState = () => {
        select.classList.toggle("is-empty", !select.value);
      };

      select.addEventListener("change", () => {
        syncEmptyState();
        const match = radios.find((radio) => radio.value === select.value);
        if (!match) return;
        match.checked = true;
        match.dispatchEvent(new Event("click", { bubbles: true }));
        match.dispatchEvent(new Event("change", { bubbles: true }));
        match.dispatchEvent(new Event("input", { bubbles: true }));
      });

      list.setAttribute("hidden", "");
      list.setAttribute("aria-hidden", "true");
      const inputWrap = field.querySelector(".input") || field;
      inputWrap.appendChild(select);
    });
  }

  function enhanceHubspotForm(root) {
    applyHubspotPlaceholders(root);
    enhanceHubspotRadiosAsSelect(root);
  }

  function watchHubspotForms() {
    document.querySelectorAll(".hubspot-form, .hbspt-form").forEach((wrap) => {
      if (wrap.dataset.hsPlaceholderWatch === "1") return;
      wrap.dataset.hsPlaceholderWatch = "1";
      enhanceHubspotForm(wrap);
      const obs = new MutationObserver(() => enhanceHubspotForm(wrap));
      obs.observe(wrap, { childList: true, subtree: true });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", watchHubspotForms);
  } else {
    watchHubspotForms();
  }
  window.addEventListener("load", watchHubspotForms);
})();


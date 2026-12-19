(function () {
  var site = window.SITE || {};
  var brand = site.brand || "Legendsee";
  var domain = site.domain || "legendsee.com";
  var brandKey = brand.toLowerCase() === "legasee" ? "legasee" : "legendsee";
  var joinedKey = "legendsee.waitlist.joined";
  var loadedAt = Date.now();

  document.documentElement.setAttribute("data-brand", brandKey);

  document.querySelectorAll("[data-site='brand']").forEach(function (node) {
    node.textContent = brand;
  });
  document.querySelectorAll("[data-site='domain']").forEach(function (node) {
    node.textContent = domain;
  });
  document.querySelectorAll("a.wordmark").forEach(function (node) {
    node.setAttribute("aria-label", brand);
  });
  document.querySelectorAll("[data-lockup]").forEach(function (node) {
    node.hidden = node.getAttribute("data-lockup") !== brandKey;
  });

  var title = brand + " — A private family archive";
  var description =
    brand +
    " is a private home for a family’s voices, videos, and tree. Record a memory, invite the people who belong, and leave something they can ask about later.";
  var url = "https://" + domain + "/";

  document.title = title;
  setMeta("name", "description", description);
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", brand + " is a private home for a family’s voices, videos, and tree.");
  setMeta("property", "og:url", url);

  var ogImage = "https://" + domain + "/brand/og-image-" + brandKey + ".png";
  setMeta("property", "og:image", ogImage);
  setMeta("name", "twitter:image", ogImage);

  var canonical = document.querySelector("link[rel='canonical']");
  if (canonical) canonical.setAttribute("href", url);

  var theme = document.querySelector("meta[name='theme-color']");
  if (theme && site.colors && site.colors["--paper"]) {
    theme.setAttribute("content", site.colors["--paper"]);
  }

  var structured = document.getElementById("structured-data");
  if (structured) {
    structured.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: brand,
      url: url,
    });
  }

  document.documentElement.classList.add("site-ready");

  var forms = Array.prototype.slice.call(document.querySelectorAll("form.waitlist"));
  forms.forEach(bindForm);

  if (alreadyJoined()) showSuccess(null);

  function setMeta(attr, key, value) {
    var node = document.querySelector("meta[" + attr + "='" + key + "']");
    if (node) node.setAttribute("content", value);
  }

  function waitlistTarget() {
    var override = String(site.waitlistEndpoint || "").trim();
    if (override) return { url: override, key: "" };
    var base = String(site.supabaseUrl || "").trim().replace(/\/+$/, "");
    var key = String(site.supabaseKey || "").trim();
    if (!base || !key) return null;
    return { url: base + "/rest/v1/waitlist", key: key };
  }

  function endpointAllowed(value) {
    try {
      var url = new URL(value);
      if (url.protocol === "https:") return true;
      var local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
      return url.protocol === "http:" && local;
    } catch (error) {
      return false;
    }
  }

  function validEmail(value) {
    return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function alreadyJoined() {
    try {
      return localStorage.getItem(joinedKey) === "1";
    } catch (error) {
      return false;
    }
  }

  function rememberJoin() {
    try {
      localStorage.setItem(joinedKey, "1");
    } catch (error) {
      /* private mode can refuse storage; the confirmation still shows */
    }
  }

  function bindForm(form) {
    var button = form.querySelector("button[type='submit']");
    button.dataset.label = button.textContent;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (form.getAttribute("aria-busy") === "true") return;

      var input = form.querySelector("input[type='email']");
      var trap = form.querySelector("input[name='_gotcha']");
      var email = input.value.trim().toLowerCase();

      clearStatus(form);
      input.removeAttribute("aria-invalid");

      if (!email) {
        fail(form, input, "Add your email so we know where to write.");
        return;
      }
      if (!validEmail(email)) {
        fail(form, input, "That doesn’t look like an email address.");
        return;
      }
      if (trap && trap.value) {
        showSuccess(form);
        return;
      }
      if (Date.now() - loadedAt < 800) {
        fail(form, input, "Please wait a moment, then try again.");
        return;
      }
      var target = waitlistTarget();
      if (!target || !endpointAllowed(target.url)) {
        console.warn(brand + ": set supabaseUrl and supabaseKey in site.config.js before collecting email.");
        fail(form, null, "The waitlist is not open yet.");
        return;
      }

      var headers = { "Content-Type": "application/json" };
      if (target.key) {
        headers.apikey = target.key;
        headers.Prefer = "return=minimal";
      }

      setBusy(form, true);
      fetch(target.url, {
        method: "POST",
        headers: headers,
        body: JSON.stringify({ email: email, source: "landing" }),
      })
        .then(function (response) {
          return response.text().then(function (text) {
            return { response: response, payload: parseJson(text) };
          });
        })
        .then(function (result) {
          if (result.response.ok) {
            rememberJoin();
            showSuccess(form);
            return;
          }
          if (isDuplicate(result.response.status, result.payload)) {
            rememberJoin();
            showSuccess(form, "You’re already on the list.");
            return;
          }
          throw new Error("Waitlist request failed");
        })
        .catch(function () {
          fail(form, input, "We couldn’t save that just now. Please try again in a moment.");
        })
        .then(function () {
          setBusy(form, false);
        });
    });
  }

  function setBusy(form, busy) {
    var button = form.querySelector("button[type='submit']");
    form.setAttribute("aria-busy", busy ? "true" : "false");
    button.disabled = busy;
    button.textContent = busy ? "Saving your place…" : button.dataset.label;
  }

  function clearStatus(form) {
    var status = form.querySelector(".form-status");
    status.textContent = "";
    status.classList.remove("is-error");
  }

  function fail(form, input, message) {
    var status = form.querySelector(".form-status");
    status.textContent = message;
    status.classList.add("is-error");
    if (input) {
      input.setAttribute("aria-invalid", "true");
      input.focus();
    }
  }

  function parseJson(text) {
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (error) {
      return null;
    }
  }

  function isDuplicate(status, payload) {
    if (status === 409) return true;
    return !!(payload && String(payload.code) === "23505");
  }

  function showSuccess(source, titleText) {
    forms.forEach(function (form) {
      form.querySelector(".waitlist-body").hidden = true;
      var success = form.querySelector(".waitlist-success");
      success.hidden = false;
      if (titleText) success.querySelector(".success-title").textContent = titleText;
    });
    if (!source) return;
    var title = source.querySelector(".success-title");
    if (title) title.focus();
  }
})();

/* P.S. Kadka Interior — enquiry form validation and WhatsApp handoff */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "919819090864";

  function init() {
    var form = document.getElementById("enquiryForm");
    if (!form) return;

    var status = document.getElementById("enquiryStatus");
    var formError = document.getElementById("enquiryFormError");
    var nameInput = document.getElementById("enquiryName");
    var phoneInput = document.getElementById("enquiryPhone");
    var serviceInput = document.getElementById("enquiryService");
    var locationInput = document.getElementById("enquiryLocation");
    var messageInput = document.getElementById("enquiryMessage");

    if (!nameInput || !phoneInput || !serviceInput || !messageInput) return;

    function errorNode(input) {
      return document.getElementById(input.id + "Error");
    }

    function setError(input, message) {
      var node = errorNode(input);
      if (!node) return;
      if (message) {
        input.setAttribute("aria-invalid", "true");
        node.textContent = message;
        node.hidden = false;
      } else {
        input.removeAttribute("aria-invalid");
        node.textContent = "";
        node.hidden = true;
      }
    }

    function validateName() {
      if (nameInput.value.trim().length < 2) {
        setError(nameInput, "Please tell us your name.");
        return false;
      }
      setError(nameInput, "");
      return true;
    }

    function validatePhone() {
      var digits = phoneInput.value.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 12) {
        setError(phoneInput, "Enter a 10-digit phone number, with or without the country code.");
        return false;
      }
      setError(phoneInput, "");
      return true;
    }

    function validateService() {
      if (!serviceInput.value) {
        setError(serviceInput, "Choose a service, or select “Not sure yet”.");
        return false;
      }
      setError(serviceInput, "");
      return true;
    }

    function validateMessage() {
      var value = messageInput.value.trim();
      if (!value) {
        setError(messageInput, "Add a short note about the work you need.");
        return false;
      }
      if (value.length < 10) {
        setError(messageInput, "Tell us a little more, at least 10 characters.");
        return false;
      }
      setError(messageInput, "");
      return true;
    }

    var checks = [
      [nameInput, validateName],
      [phoneInput, validatePhone],
      [serviceInput, validateService],
      [messageInput, validateMessage]
    ];

    function requiredValuesReady() {
      var digits = phoneInput.value.replace(/\D/g, "");
      return nameInput.value.trim().length >= 2
        && digits.length >= 10
        && digits.length <= 12
        && Boolean(serviceInput.value)
        && messageInput.value.trim().length >= 10;
    }

    function clearFormError() {
      if (!formError) return;
      formError.hidden = true;
      formError.textContent = "";
    }

    function showFormError() {
      if (!formError) return;
      formError.textContent = "Please fill in the highlighted fields first.";
      formError.hidden = false;
    }

    checks.forEach(function (pair) {
      var input = pair[0];
      var validate = pair[1];
      input.addEventListener("blur", validate);
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") validate();
        if (formError && !formError.hidden && requiredValuesReady()) clearFormError();
      });
      input.addEventListener("change", function () {
        if (input.getAttribute("aria-invalid") === "true") validate();
        if (formError && !formError.hidden && requiredValuesReady()) clearFormError();
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var firstInvalid = null;
      checks.forEach(function (pair) {
        var valid = pair[1]();
        if (!valid && !firstInvalid) firstInvalid = pair[0];
      });

      if (firstInvalid) {
        if (status) status.hidden = true;
        showFormError();
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ block: "center", inline: "nearest" });
        return;
      }
      clearFormError();

      var serviceLabel = serviceInput.options[serviceInput.selectedIndex]
        ? serviceInput.options[serviceInput.selectedIndex].text
        : serviceInput.value;
      var location = locationInput ? locationInput.value.trim() : "";

      var lines = [
        "P.S. Kadka Interior - Project Enquiry",
        "Name: " + nameInput.value.trim(),
        "Phone: " + phoneInput.value.trim(),
        "Service: " + serviceLabel
      ];
      if (location) lines.push("Location: " + location);
      lines.push("", messageInput.value.trim());

      var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));

      window.open(url, "_blank", "noopener,noreferrer");

      if (status) {
        status.replaceChildren();
        var lead = document.createElement("span");
        lead.textContent = "WhatsApp should open in a new tab with your message ready to send. If it did not open, ";
        var fallback = document.createElement("a");
        fallback.href = url;
        fallback.target = "_blank";
        fallback.rel = "noopener noreferrer";
        fallback.textContent = "continue to WhatsApp";
        var tail = document.createElement("span");
        tail.textContent = ".";
        status.append(lead, fallback, tail);
        status.hidden = false;
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

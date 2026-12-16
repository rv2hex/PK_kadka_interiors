document.addEventListener("DOMContentLoaded", () => {
  const categories = window.PSKadkaCategories;
  const pricing = window.PSKadkaPricing;
  const categoryGrid = document.getElementById("calculatorCategories");
  const scopeForm = document.getElementById("calculatorScopeForm");
  const fieldsContainer = document.getElementById("calculatorFields");
  const scopePrompt = document.getElementById("calculatorScopePrompt");
  const configTitle = document.getElementById("calculator-config-title");
  const previewImage = document.getElementById("calculatorPreview");
  const summaryPanel = document.getElementById("calculatorSummary");
  const summaryService = document.getElementById("calculatorSummaryService");
  const detailsList = document.getElementById("calculatorDetails");
  const lineItemsList = document.getElementById("calculatorLineItems");
  const priceRange = document.getElementById("calculatorPriceRange");
  const rangeOutput = document.getElementById("calculatorRange");
  const customQuote = document.getElementById("calculatorCustomQuote");
  const calculatorStatus = document.getElementById("calculatorStatus");
  const whatsappLink = document.getElementById("calculatorWhatsApp");
  const printButton = document.getElementById("calculatorPrint");
  const actionError = document.getElementById("calculatorActionError");
  const mobileDock = document.getElementById("calculatorMobileDock");
  const mobileDockRange = document.getElementById("calculatorMobileDockRange");
  const calculatorName = document.getElementById("calculatorName");
  const calculatorPhone = document.getElementById("calculatorPhone");
  const calculatorExclusions = document.getElementById("calculatorExclusions");
  const bufferBlock = document.getElementById("calculatorBufferBlock");
  const breakdownTitle = document.getElementById("calculatorBreakdownTitle");
  const printSheet = document.getElementById("printEstimate");

  if (!Array.isArray(categories) || !pricing || !categoryGrid || !scopeForm) {
    throw new Error("Project calculator data or required markup is missing.");
  }

  const currencyFormat = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: pricing.currency || "INR",
    maximumFractionDigits: 0
  });
  const numberFormat = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2
  });
  const svgNamespace = "http://www.w3.org/2000/svg";
  let activeCategory = null;
  let latestEstimate = null;
  let summaryInView = false;
  const touchedFields = new Set();

  function formatCurrency(amount) {
    return currencyFormat.format(amount);
  }

  function formatPercent(rate) {
    return numberFormat.format(rate * 100);
  }

  function formatRange(range) {
    if (!range) return "";
    return `${formatCurrency(range.minimum)} – ${formatCurrency(range.maximum)}`;
  }

  function formatFieldValue(field, value) {
    const formatted = Array.isArray(value)
      ? value.join(", ")
      : field.type === "number"
        ? numberFormat.format(Number(value))
        : value;
    return field.unit ? `${formatted} ${field.unit}` : formatted;
  }

  function makeElement(tagName, className = "", text = "") {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function makeIcon(paths, className = "") {
    const svg = document.createElementNS(svgNamespace, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    if (className) svg.setAttribute("class", className);
    paths.forEach((pathData) => {
      const path = document.createElementNS(svgNamespace, "path");
      path.setAttribute("d", pathData);
      svg.append(path);
    });
    return svg;
  }

  function getService(category = activeCategory) {
    return category ? pricing.services?.[category.id] || null : null;
  }

  function getField(fieldId) {
    return activeCategory?.fields.find((field) => field.id === fieldId) || null;
  }

  function getFieldControls(field) {
    return Array.from(scopeForm.querySelectorAll(`[name="${field.id}"]`));
  }

  function readValues() {
    if (!activeCategory) return {};
    return Object.fromEntries(activeCategory.fields.map((field) => {
      if (field.type === "checkboxes") {
        return [
          field.id,
          Array.from(scopeForm.querySelectorAll(`[name="${field.id}"]`))
            .filter((input) => input.checked)
            .map((input) => input.value)
        ];
      }
      if (field.type === "choice") {
        return [
          field.id,
          scopeForm.querySelector(`[name="${field.id}"]:checked`)?.value || ""
        ];
      }
      const control = scopeForm.elements.namedItem(field.id);
      return [field.id, control ? control.value.trim() : ""];
    }));
  }

  function isFieldRequired(field, values) {
    if (field.id === "width" && activeCategory?.id === "modularKitchen") {
      return ["L-shaped", "U-shaped", "Parallel"].includes(values.layout);
    }
    return Boolean(field.required);
  }

  function getFieldError(field, values) {
    if (field.type === "checkboxes") return "";
    const required = isFieldRequired(field, values);
    const value = values[field.id];

    if (field.type === "choice") {
      return required && !value ? `Choose an option for ${field.label.toLowerCase()}.` : "";
    }

    if (!value) {
      return required ? `Enter ${field.label.toLowerCase()}.` : "";
    }

    if (field.type === "number") {
      const number = Number(value);
      if (!Number.isFinite(number)) return "Enter a valid number.";
      if (number < field.min) {
        return `Enter at least ${numberFormat.format(field.min)}${field.unit ? ` ${field.unit}` : ""}.`;
      }
      if (number > field.max) {
        return `Enter no more than ${numberFormat.format(field.max)}${field.unit ? ` ${field.unit}` : ""}.`;
      }
    }

    if (field.type === "textarea" && required && value.length < 10) {
      return "Add a little more detail (at least 10 characters).";
    }

    return "";
  }

  function setFieldError(field, error, show = true) {
    const controls = getFieldControls(field);
    const errorNode = document.getElementById(`calculator-field-${field.id}-error`);
    if (!controls.length || !errorNode) return;

    if (error && show) {
      controls.forEach((control) => control.setAttribute("aria-invalid", "true"));
      errorNode.textContent = error;
      errorNode.hidden = false;
    } else if (!error) {
      controls.forEach((control) => control.removeAttribute("aria-invalid"));
      errorNode.textContent = "";
      errorNode.hidden = true;
    }
  }

  function validateField(field, show = true) {
    const values = readValues();
    const error = getFieldError(field, values);
    setFieldError(field, error, show);
    return !error;
  }

  function validateForm(showErrors = false) {
    const values = readValues();
    const errors = {};
    let firstInvalid = null;

    if (activeCategory) {
      activeCategory.fields.forEach((field) => {
        const error = getFieldError(field, values);
        if (error) {
          errors[field.id] = error;
          if (!firstInvalid) firstInvalid = field;
        }
        if (showErrors || !error) setFieldError(field, error, showErrors || !error);
      });
    }

    return {
      values,
      errors,
      valid: Object.keys(errors).length === 0,
      firstInvalid
    };
  }

  function focusFirstInvalid() {
    const invalid = scopeForm.querySelector('[aria-invalid="true"]');
    if (!invalid) return false;
    invalid.focus();
    invalid.scrollIntoView({ block: "center", behavior: "smooth" });
    return true;
  }

  function renderCategoryCards() {
    categories.forEach((category) => {
      const service = getService(category);
      const isCustom = service?.mode === "custom";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "calculator-category-card";
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => selectCategory(category, false));

      const icon = makeElement("span", "calculator-category-card__icon");
      icon.append(makeIcon(category.icon));

      const title = makeElement("span", "calculator-category-card__title", category.title);

      const badge = makeElement(
        "span",
        "calculator-category-card__badge",
        isCustom ? "Quote" : "Range"
      );

      const arrow = makeElement("span", "calculator-category-card__arrow", "›");
      arrow.setAttribute("aria-hidden", "true");

      button.append(icon, title, badge, arrow);
      categoryGrid.append(button);
    });
  }

  function setDescription(control, ids) {
    const describedBy = ids.filter(Boolean).join(" ");
    if (describedBy) control.setAttribute("aria-describedby", describedBy);
  }

  function createChoiceField(field, wrapper, checkboxes = false) {
    const fieldset = document.createElement("fieldset");
    fieldset.className = `calculator-field${checkboxes ? " calculator-field--checkboxes" : " calculator-field--choice"}${field.wide ? " calculator-field--wide" : ""}`;
    const legend = document.createElement("legend");
    legend.textContent = field.label;
    if (!field.required && !checkboxes) {
      const optional = makeElement("span", "calculator-field__optional", "Optional");
      legend.append(optional);
    }
    fieldset.append(legend);

    const options = document.createElement("div");
    options.className = checkboxes ? "calculator-checkbox-options" : "calculator-choice-options";

    field.options.forEach((option, index) => {
      const optionId = `calculator-field-${field.id}-${index}`;
      const optionWrap = makeElement("div", checkboxes ? "calculator-checkbox-option" : "calculator-choice-card");

      const input = document.createElement("input");
      input.type = checkboxes ? "checkbox" : "radio";
      input.id = optionId;
      input.name = field.id;
      input.value = option;
      input.required = !checkboxes && Boolean(field.required);
      if (input.required) input.setAttribute("aria-required", "true");

      const label = document.createElement("label");
      label.htmlFor = optionId;

      if (!checkboxes && field.id === "layout") {
        const layoutGlyph = makeElement("span", "calculator-layout-glyph");
        const glyphs = {
          "L-shaped": ["M3 4h15v5H8v11H3z"],
          "U-shaped": ["M3 4h5v12h8V4h5v17H3z"],
          Straight: ["M3 8h18v8H3z"],
          Parallel: ["M5 3h5v18H5z", "M14 3h5v18h-5z"]
        };
        layoutGlyph.append(makeIcon(glyphs[option] || []));
        label.append(layoutGlyph);
      }

      const optionText = makeElement("span", "", option);
      label.append(optionText);

      optionWrap.append(input, label);
      options.append(optionWrap);
    });

    fieldset.append(options);

    const helpId = field.help ? `calculator-field-${field.id}-help` : "";
    if (field.help) {
      const help = makeElement("small", "calculator-field__help", field.help);
      help.id = helpId;
      fieldset.append(help);
    }

    const errorId = `calculator-field-${field.id}-error`;
    const error = makeElement("p", "calculator-field__error");
    error.id = errorId;
    error.hidden = true;
    fieldset.append(error);

    fieldset.querySelectorAll("input").forEach((input) => {
      setDescription(input, [helpId, errorId]);
    });

    wrapper.append(fieldset);
  }

  function renderField(field) {
    const wrapper = makeElement("div", `calculator-field${field.wide ? " calculator-field--wide" : ""}`);

    if (field.type === "choice" || field.type === "checkboxes") {
      createChoiceField(field, wrapper, field.type === "checkboxes");
      return wrapper;
    }

    const label = document.createElement("label");
    const controlId = `calculator-field-${field.id}`;
    label.htmlFor = controlId;
    label.textContent = field.label;
    if (!field.required) {
      const optional = makeElement("span", "calculator-field__optional", "Optional");
      label.append(optional);
    }

    let control;
    if (field.type === "select") {
      control = document.createElement("select");
      const prompt = document.createElement("option");
      prompt.value = "";
      prompt.textContent = "Select an option";
      prompt.disabled = Boolean(field.required);
      prompt.selected = true;
      control.append(prompt);

      field.options.forEach((optionValue) => {
        const option = document.createElement("option");
        option.value = optionValue;
        option.textContent = optionValue;
        control.append(option);
      });
    } else if (field.type === "textarea") {
      control = document.createElement("textarea");
      control.rows = field.rows || 3;
      if (field.maxLength) control.maxLength = field.maxLength;
      control.placeholder = "Add details here";
    } else {
      control = document.createElement("input");
      control.type = field.type;
      if (field.type === "number") {
        control.min = field.min;
        control.max = field.max;
        control.step = field.step;
        control.inputMode = Number(field.step) === 1 ? "numeric" : "decimal";
        control.placeholder = "Enter value";
      }
    }

    control.id = controlId;
    control.name = field.id;
    control.required = Boolean(field.required);
    if (control.required) control.setAttribute("aria-required", "true");
    control.autocomplete = "off";

    const helpId = field.help ? `${controlId}-help` : "";
    const errorId = `calculator-field-${field.id}-error`;
    setDescription(control, [helpId, errorId]);

    if (field.unit) {
      const controlWrap = makeElement("div", "calculator-control");
      const unit = makeElement("span", "calculator-field__unit", field.unit);
      unit.setAttribute("aria-hidden", "true");
      controlWrap.append(control, unit);
      wrapper.classList.add("calculator-field--unit");
      wrapper.append(label, controlWrap);
    } else {
      wrapper.append(label, control);
    }

    if (field.help) {
      const help = makeElement("small", "calculator-field__help", field.help);
      help.id = helpId;
      wrapper.append(help);
    }

    const error = makeElement("p", "calculator-field__error");
    error.id = errorId;
    error.hidden = true;
    wrapper.append(error);

    return wrapper;
  }

  function renderFields(category) {
    fieldsContainer.replaceChildren();
    const grid = makeElement("div", "calculator-fields__grid");
    category.fields.forEach((field) => grid.append(renderField(field)));
    fieldsContainer.append(grid);
  }

  function updateKitchenWidthField() {
    if (activeCategory?.id !== "modularKitchen") return;
    const widthInput = scopeForm.elements.namedItem("width");
    const widthField = widthInput?.closest(".calculator-field");
    if (!widthInput || !widthField) return;

    const layout = readValues().layout;
    const needsWidth = ["L-shaped", "U-shaped", "Parallel"].includes(layout);
    const isStraight = layout === "Straight";
    widthInput.required = needsWidth;
    if (needsWidth) {
      widthInput.setAttribute("aria-required", "true");
    } else {
      widthInput.removeAttribute("aria-required");
    }
    widthField.hidden = isStraight;
    if (isStraight) {
      widthInput.value = "";
      const field = getField("width");
      if (field) setFieldError(field, "", false);
    }
  }

  function kitchenRunningFeet(values) {
    const length = Number(values.length) || 0;
    const width = Number(values.width) || 0;
    const runsByLayout = {
      "L-shaped": length + width,
      "U-shaped": length + (2 * width),
      Straight: length,
      Parallel: length + width
    };
    return runsByLayout[values.layout] || 0;
  }

  function getQuantity(category, values) {
    if (!category) return 0;
    if (category.id === "modularKitchen") return kitchenRunningFeet(values);
    if (category.id === "wardrobeStorage") {
      return Number(values.height) * Number(values.width);
    }
    if (category.id === "officeInteriors" || category.id === "completeHome") {
      return Number(values.area);
    }
    return 0;
  }

  function getSpecificationAdjustment(service, values) {
    let material = 1;
    let labour = 1;
    Object.entries(service.modifiers || {}).forEach(([fieldId, options]) => {
      const selected = values[fieldId];
      if (!selected) return;
      const factors = options[selected];
      if (!factors) return;
      material *= factors.material || 1;
      labour *= factors.labour || 1;
    });
    return { material, labour };
  }

  function scaleRange(range, factor) {
    return { min: range.min * factor, max: range.max * factor };
  }

  function roundRange(range) {
    const minimum = Math.max(0, Math.floor(range.min / 100) * 100);
    const maximum = Math.max(minimum, Math.ceil(range.max / 100) * 100);
    return { minimum, maximum };
  }

  function sumRanges(ranges) {
    return ranges.reduce(
      (total, range) => ({
        minimum: total.minimum + range.minimum,
        maximum: total.maximum + range.maximum
      }),
      { minimum: 0, maximum: 0 }
    );
  }

  function makeLine(label, quantity, unit, range, amountText = "", meta = "") {
    return { label, quantity, unit, range, amountText, meta };
  }

  function getExtras(service, values, materials, labour) {
    const extras = [];

    if (service.extras?.hardware && Array.isArray(values.hardware)) {
      const selected = values.hardware.filter((option) => service.extras.hardware[option]);
      if (selected.length) {
        const ranges = selected.map((option) => {
          const range = service.extras.hardware[option];
          return { minimum: range.min, maximum: range.max };
        });
        extras.push({
          label: "Selected hardware upgrades",
          range: roundRange({
            min: ranges.reduce((total, range) => total + range.minimum, 0),
            max: ranges.reduce((total, range) => total + range.maximum, 0)
          }),
          meta: selected.join(", ")
        });
      }
    }

    if (service.furnitureAdds && Array.isArray(values.furniture)) {
      const percentage = values.furniture.reduce(
        (total, item) => total + (service.furnitureAdds[item] || 0),
        0
      );
      if (percentage > 0) {
        const base = {
          min: materials.minimum + labour.minimum,
          max: materials.maximum + labour.maximum
        };
        extras.push({
          label: "Selected furniture allowance",
          range: roundRange({
            min: base.min * percentage,
            max: base.max * percentage
          }),
          meta: `${Math.round(percentage * 100)}% of base`
        });
      }
    }

    return extras;
  }

  function calculateRangeEstimate(category, values) {
    const service = getService(category);
    const tier = service?.tiers?.[values[service.tierField]];
    const quantity = getQuantity(category, values);

    if (!service || !tier || !Number.isFinite(quantity) || quantity <= 0) {
      return {
        complete: false,
        custom: false,
        lines: [],
        notes: []
      };
    }

    const adjustment = getSpecificationAdjustment(service, values);
    const materials = roundRange(scaleRange(tier.material, quantity * adjustment.material));
    const labour = roundRange(scaleRange(tier.labour, quantity * adjustment.labour));
    const extras = getExtras(service, values, materials, labour);
    const extrasTotal = sumRanges(extras.map((extra) => extra.range));
    const base = {
      minimum: materials.minimum + labour.minimum + extrasTotal.minimum,
      maximum: materials.maximum + labour.maximum + extrasTotal.maximum
    };

    const site = roundRange({
      min: Math.max(service.site.floor, base.minimum * service.site.minPct),
      max: Math.max(service.site.floor, base.maximum * service.site.maxPct)
    });
    const design = roundRange({
      min: (base.minimum + site.minimum) * service.design.minPct,
      max: (base.maximum + site.maximum) * service.design.maxPct
    });
    const subtotal = sumRanges([
      materials,
      labour,
      ...extras.map((extra) => extra.range),
      site,
      design
    ]);

    const includeBuffer = Boolean(document.getElementById("calculatorBuffer")?.checked);
    const buffer = includeBuffer
      ? roundRange({
          min: subtotal.minimum * pricing.bufferRate,
          max: subtotal.maximum * pricing.bufferRate
        })
      : null;
    const bufferTotal = buffer || { minimum: 0, maximum: 0 };
    const gst = roundRange({
      min: (subtotal.minimum + bufferTotal.minimum) * pricing.gstRate,
      max: (subtotal.maximum + bufferTotal.maximum) * pricing.gstRate
    });
    const total = sumRanges([subtotal, bufferTotal, gst]);

    const lines = [
      makeLine(
        "Materials & standard hardware",
        quantity,
        service.unit,
        materials,
        "",
        "Includes the selected material, finish and standard hardware"
      ),
      makeLine(
        "Labour & installation",
        quantity,
        service.unit,
        labour,
        "",
        "Carpentry, assembly, fitting and finishing labour"
      ),
      ...extras.map((extra) => makeLine(extra.label, null, "", extra.range, "", extra.meta)),
      makeLine(
        "Site & small expenses",
        null,
        "",
        site,
        "",
        "Transport, loading, lift/stair carry, protection, consumables and debris removal"
      ),
      makeLine(
        "Design, supervision & overhead",
        null,
        "",
        design,
        "",
        "Design coordination, site supervision and studio overhead"
      )
    ];

    if (buffer) {
      lines.push(
        makeLine(
          `Planning buffer (${formatPercent(pricing.bufferRate)}%)`,
          null,
          "",
          buffer,
          "",
          "Optional allowance for site variations"
        )
      );
    }

    lines.push(
      makeLine(
        `GST (${formatPercent(pricing.gstRate)}%)`,
        null,
        "",
        gst,
        "",
        "Applied to the planning subtotal"
      )
    );

    return {
      complete: true,
      custom: false,
      description: `${values[service.tierField]} ${category.title.toLowerCase()}`,
      quantity,
      unit: service.unit,
      range: total,
      lines,
      notes: [`Rounded to the nearest ₹100. ${pricing.rateCardNote}`]
    };
  }

  function calculateEstimate(values, valid) {
    if (!activeCategory) {
      return { complete: false, custom: false, lines: [], notes: [] };
    }

    const service = getService();
    if (!service) {
      return {
        complete: valid,
        custom: true,
        lines: valid
          ? [makeLine("Pricing", null, "", null, "Custom quotation after scope review")]
          : [],
        notes: ["This service is priced after a scope review."]
      };
    }

    if (service.mode === "custom") {
      return {
        complete: valid,
        custom: true,
        description: `${activeCategory.title} — custom quotation`,
        lines: valid
          ? [makeLine("Pricing", null, "", null, "Custom quotation after scope review")]
          : [],
        notes: [service.customNote]
      };
    }

    if (!valid) {
      return { complete: false, custom: false, lines: [], notes: [] };
    }

    return calculateRangeEstimate(activeCategory, values);
  }

  function addDescriptionValue(termText, valueText) {
    if (!valueText) return;
    const term = document.createElement("dt");
    term.textContent = termText;
    const value = document.createElement("dd");
    value.textContent = valueText;
    detailsList.append(term, value);
  }

  function getCalculatedQuantity(category, values) {
    if (!category) return { label: "", value: "" };
    if (category.id === "modularKitchen") {
      const run = kitchenRunningFeet(values);
      return {
        label: "Calculated cabinet run",
        value: run > 0 ? `${numberFormat.format(run)} running ft` : ""
      };
    }
    if (category.id === "wardrobeStorage") {
      const area = Number(values.height) * Number(values.width);
      return {
        label: "Calculated wardrobe face area",
        value: area > 0 ? `${numberFormat.format(area)} sq ft` : ""
      };
    }
    return { label: "", value: "" };
  }

  function getCalculatedQuantityText(category, values) {
    const quantity = getCalculatedQuantity(category, values);
    return quantity.value ? `${quantity.label}: ${quantity.value}` : "";
  }

  function renderSummaryService(values, estimate) {
    summaryService.replaceChildren();
    if (!activeCategory) {
      summaryService.textContent = "Choose a service";
      return;
    }
    summaryService.append(makeIcon(activeCategory.icon));
    const label = makeElement("span");
    const service = getService();
    const descriptors = [];
    if (activeCategory.id === "modularKitchen" && values.layout) descriptors.push(values.layout);
    if (service?.tierField && values[service.tierField]) descriptors.push(values[service.tierField]);
    if (estimate?.custom) descriptors.push("Custom quotation");
    label.textContent = descriptors.length
      ? `${activeCategory.title} — ${descriptors.join(" · ")}`
      : activeCategory.title;
    summaryService.append(label);
  }

  function renderDetails(values, estimate) {
    detailsList.replaceChildren();
    if (!activeCategory) return;

    activeCategory.fields.forEach((field) => {
      const value = values[field.id];
      if (Array.isArray(value) ? value.length === 0 : !value) return;
      addDescriptionValue(field.label, formatFieldValue(field, value));
    });

    if (estimate.complete && !estimate.custom) {
      const calculated = getCalculatedQuantity(activeCategory, values);
      addDescriptionValue(calculated.label, calculated.value);
    }
  }

  function renderCostBreakdown(estimate) {
    lineItemsList.replaceChildren();
    if (!activeCategory) {
      lineItemsList.append(makeElement("li", "calculator-empty-line", "Your estimate will appear here."));
      return;
    }

    if (!estimate.complete) {
      const message = getService()?.mode === "custom"
        ? "Complete the brief to send it for a custom quotation."
        : "Add the required project details to calculate a planning range.";
      lineItemsList.append(makeElement("li", "calculator-empty-line", message));
      return;
    }

    estimate.lines.forEach((lineData) => {
      const item = makeElement("li", "calculator-line-item");
      const label = makeElement("span", "calculator-line-item__label", lineData.label);

      let quantityText = "";
      if (lineData.quantity !== null && lineData.quantity !== undefined) {
        quantityText = `${numberFormat.format(lineData.quantity)} ${lineData.unit}`;
      }
      if (lineData.meta) {
        quantityText = quantityText ? `${quantityText} · ${lineData.meta}` : lineData.meta;
      }

      const quantity = makeElement("span", "calculator-line-item__quantity", quantityText);
      const amount = makeElement(
        "strong",
        lineData.range ? "calculator-line-item__range" : "calculator-line-item__pending",
        lineData.range ? formatRange(lineData.range) : lineData.amountText
      );

      item.append(label, quantity, amount);
      lineItemsList.append(item);
    });

    estimate.notes.forEach((noteText) => {
      lineItemsList.append(makeElement("li", "calculator-line-note", noteText));
    });
  }

  function renderRange(estimate) {
    const service = getService();
    const isCustom = service?.mode === "custom";
    priceRange.hidden = Boolean(isCustom);
    customQuote.hidden = !isCustom;
    if (bufferBlock) bufferBlock.hidden = Boolean(isCustom);
    if (breakdownTitle) {
      breakdownTitle.textContent = isCustom ? "What happens next" : "How the range is built";
    }

    if (isCustom) {
      customQuote.textContent = estimate.complete
        ? "Custom quotation required"
        : "Custom quotation after a short brief";
      return;
    }

    if (!estimate.complete) {
      rangeOutput.textContent = activeCategory
        ? "Complete project details to calculate"
        : "Choose a service to begin";
    } else {
      rangeOutput.textContent = formatRange(estimate.range);
    }
  }

  function updateStatus(estimate, validation) {
    if (!activeCategory) {
      calculatorStatus.textContent = "Choose a service and complete its details.";
      return;
    }

    const service = getService();
    if (service?.mode === "custom") {
      calculatorStatus.textContent = estimate.complete
        ? "Custom quotation. Send the brief on WhatsApp and we will confirm the next step."
        : "This service is quoted after a short brief. Complete the required fields, then send it on WhatsApp.";
      return;
    }

    if (!estimate.complete) {
      const missing = Object.keys(validation?.errors || {}).length;
      const verb = touchedFields.size ? "Add or correct" : "Complete";
      calculatorStatus.textContent = missing
        ? `${verb} ${missing} detail${missing === 1 ? "" : "s"} to calculate the planning range.`
        : "Complete the required project details to calculate a planning range.";
      return;
    }

    calculatorStatus.textContent = "Planning range includes materials & hardware, labour, site expenses, design/supervision and GST.";
  }

  function getContactValues() {
    return {
      name: calculatorName ? calculatorName.value.trim() : "",
      phone: calculatorPhone ? calculatorPhone.value.trim() : ""
    };
  }

  function setContactError(input, message, show = true) {
    if (!input) return;
    const error = document.getElementById(`${input.id}Error`);
    if (!error) return;
    if (message && show) {
      input.setAttribute("aria-invalid", "true");
      error.textContent = message;
      error.hidden = false;
    } else if (!message) {
      input.removeAttribute("aria-invalid");
      error.textContent = "";
      error.hidden = true;
    }
  }

  function validateContactField(input, show = true) {
    if (!input) return false;
    let message = "";
    if (input === calculatorName) {
      if (input.value.trim().length < 2) message = "Please tell us your name.";
    } else if (input === calculatorPhone) {
      const digits = input.value.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 12) {
        message = "Enter a 10-digit phone number, with or without the country code.";
      }
    }
    setContactError(input, message, show);
    return !message;
  }

  function validateContact(show = true) {
    const nameValid = validateContactField(calculatorName, show);
    const phoneValid = validateContactField(calculatorPhone, show);
    if (!nameValid && calculatorName) {
      calculatorName.focus();
      calculatorName.scrollIntoView({ block: "center", inline: "nearest" });
    } else if (!phoneValid && calculatorPhone) {
      calculatorPhone.focus();
      calculatorPhone.scrollIntoView({ block: "center", inline: "nearest" });
    }
    return nameValid && phoneValid;
  }

  function contactIsReady() {
    const contact = getContactValues();
    const digits = contact.phone.replace(/\D/g, "");
    return contact.name.length >= 2 && digits.length >= 10 && digits.length <= 12;
  }

  function clearActionError() {
    if (!actionError) return;
    actionError.hidden = true;
    actionError.textContent = "";
    delete actionError.dataset.reason;
  }

  function showActionError(message, reason) {
    if (!actionError) return;
    actionError.dataset.reason = reason;
    actionError.textContent = message;
    actionError.hidden = false;
  }

  function refreshActionError(validation) {
    if (!actionError || actionError.hidden) return;
    if (!validation.valid) return;
    if (actionError.dataset.reason === "contact" && !contactIsReady()) return;
    clearActionError();
  }

  function getWhatsappMessage(values, estimate) {
    const contact = getContactValues();
    const detailLines = activeCategory.fields
      .filter((field) => Array.isArray(values[field.id]) ? values[field.id].length : values[field.id])
      .map((field) => `- ${field.label}: ${formatFieldValue(field, values[field.id])}`);
    const calculatedQuantity = getCalculatedQuantityText(activeCategory, values);
    if (calculatedQuantity) detailLines.push(`- ${calculatedQuantity}`);

    const estimateLine = estimate.custom
      ? `Pricing: Custom quotation required. ${getService()?.customNote || ""}`.trim()
      : `Planning range: ${formatRange(estimate.range)}`;
    const inclusionLine = estimate.custom
      ? "We will confirm the scope and quotation after reviewing the brief."
      : "Includes materials & standard hardware, labour & installation, site & small expenses, design/supervision and GST.";

    return [
      "P.S. Kadka Interior — Project Estimate Request",
      `Name: ${contact.name}`,
      `Phone / WhatsApp: ${contact.phone}`,
      `Service: ${activeCategory.title}`,
      ...detailLines,
      "",
      estimateLine,
      inclusionLine,
      `Rate card: ${pricing.rateCardLabel}`,
      "This is a planning estimate, not a confirmed quotation.",
      pricing.exclusions,
      "",
      "Please confirm the next step and any site visit availability."
    ].join("\n");
  }

  function getWhatsappUrl(values, estimate) {
    return `https://wa.me/${pricing.contact.whatsapp}?text=${encodeURIComponent(getWhatsappMessage(values, estimate))}`;
  }

  function updateActions(values, estimate) {
    const ready = Boolean(activeCategory && estimate.complete);
    const custom = getService()?.mode === "custom";
    const whatsappLabel = whatsappLink.querySelector("span");
    whatsappLink.setAttribute("aria-disabled", String(!ready));
    whatsappLink.href = ready ? getWhatsappUrl(values, estimate) : "#estimate";
    if (whatsappLabel) {
      whatsappLabel.textContent = custom ? "Request custom quote on WhatsApp" : "Send estimate on WhatsApp";
    }
    if (printButton) {
      printButton.disabled = false;
      printButton.setAttribute("aria-disabled", String(!ready));
    }
  }

  function updateMobileDock() {
    if (!mobileDock || !mobileDockRange) return;
    const ready = Boolean(activeCategory && latestEstimate?.complete);
    const show = ready && !summaryInView;
    mobileDock.hidden = !show;
    if (show) {
      mobileDockRange.textContent = latestEstimate.custom
        ? "Custom quotation"
        : formatRange(latestEstimate.range);
    }
  }

  function updateSummary() {
    const validation = validateForm(false);
    latestEstimate = calculateEstimate(validation.values, validation.valid);

    renderSummaryService(validation.values, latestEstimate);
    renderDetails(validation.values, latestEstimate);
    renderCostBreakdown(latestEstimate);
    renderRange(latestEstimate);
    updateStatus(latestEstimate, validation);
    updateActions(validation.values, latestEstimate);
    refreshActionError(validation);
    updateMobileDock();
  }

  function selectCategory(category, focusFirstField = true) {
    activeCategory = category;
    touchedFields.clear();
    categoryGrid.querySelectorAll(".calculator-category-card").forEach((button, index) => {
      const selected = categories[index].id === category.id;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    configTitle.textContent = category.title;
    scopePrompt.textContent = category.description;
    previewImage.src = category.image;
    previewImage.alt = `${category.title} interior project`;
    renderFields(category);
    updateKitchenWidthField();
    updateSummary();
    if (focusFirstField) {
      fieldsContainer.querySelector("input, select, textarea")?.focus({ preventScroll: true });
    }
  }

  function appendPrintRow(parent, label, value) {
    if (!value) return;
    const term = document.createElement("dt");
    term.textContent = label;
    const description = document.createElement("dd");
    description.textContent = value;
    parent.append(term, description);
  }

  function populatePrintSheet(values, estimate) {
    if (!printSheet) return;
    printSheet.replaceChildren();

    const inner = makeElement("div", "print-estimate__inner");
    inner.append(makeElement("p", "print-estimate__brand", "P.S. KADKA INTERIOR"));
    inner.append(makeElement(
      "p",
      "print-estimate__tagline",
      `Interior Contracting & Custom Furniture · Goregaon (East), Mumbai · ${pricing.contact.phone}`
    ));
    inner.append(makeElement("h1", "print-estimate__title", "Project planning estimate"));
    inner.append(makeElement(
      "p",
      "print-estimate__meta",
      `Prepared: ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`
    ));

    const contact = getContactValues();
    const contactBlock = makeElement("div", "print-estimate__contact");
    if (contact.name) contactBlock.append(makeElement("p", "", `Prepared for: ${contact.name}`));
    if (contact.phone) contactBlock.append(makeElement("p", "", `Phone / WhatsApp: ${contact.phone}`));
    inner.append(contactBlock);

    inner.append(makeElement("h2", "print-estimate__section", activeCategory.title));
    if (estimate.description) {
      inner.append(makeElement("p", "print-estimate__description", estimate.description));
    }

    const details = document.createElement("dl");
    details.className = "print-estimate__details";
    activeCategory.fields.forEach((field) => {
      const value = values[field.id];
      if (Array.isArray(value) ? value.length === 0 : !value) return;
      appendPrintRow(details, field.label, formatFieldValue(field, value));
    });
    if (estimate.complete && !estimate.custom) {
      const calculated = getCalculatedQuantity(activeCategory, values);
      appendPrintRow(details, calculated.label, calculated.value);
    }
    inner.append(details);

    inner.append(makeElement("h2", "print-estimate__section", "Cost breakdown"));
    if (estimate.custom) {
      inner.append(makeElement("p", "print-estimate__custom", "Custom quotation required"));
    } else {
      const table = document.createElement("table");
      table.className = "print-estimate__costs";
      const head = document.createElement("thead");
      const headRow = document.createElement("tr");
      headRow.append(makeElement("th", "", "Item"), makeElement("th", "", "Planning range"));
      head.append(headRow);
      table.append(head);

      const body = document.createElement("tbody");
      estimate.lines.forEach((line) => {
        const row = document.createElement("tr");
        const labelCell = makeElement("td");
        labelCell.append(makeElement("strong", "", line.label));
        if (line.meta) labelCell.append(makeElement("span", "print-estimate__line-meta", line.meta));
        const amountCell = makeElement("td", "", line.range ? formatRange(line.range) : line.amountText);
        row.append(labelCell, amountCell);
        body.append(row);
      });
      table.append(body);
      inner.append(table);
      const total = makeElement("p", "print-estimate__total");
      total.append(makeElement("span", "", "Total planning range"), makeElement("strong", "", formatRange(estimate.range)));
      inner.append(total);
    }

    estimate.notes.forEach((note) => inner.append(makeElement("p", "print-estimate__note", note)));

    if (!estimate.custom) {
      inner.append(makeElement("h2", "print-estimate__section", "What this range includes"));
      inner.append(makeElement(
        "p",
        "",
        "Materials and standard hardware, labour and installation, site and small expenses, design/supervision and overhead, GST, and the optional planning buffer if selected."
      ));
    }
    inner.append(makeElement("h2", "print-estimate__section", "Important"));
    inner.append(makeElement(
      "p",
      "",
      "This is a planning estimate, not a confirmed quotation. Final pricing follows site measurement, material confirmation and a scope review. " + pricing.exclusions
    ));
    inner.append(makeElement("p", "print-estimate__signoff", `P.S. Kadka Interior · ${pricing.contact.phone} · Goregaon (East), Mumbai`));

    printSheet.append(inner);
  }

  function preparePrintSheet() {
    const validation = validateForm(false);
    if (!validation.valid || !activeCategory) {
      document.body.classList.remove("print-estimate-ready");
      return false;
    }
    const estimate = calculateEstimate(validation.values, true);
    if (!estimate.complete) {
      document.body.classList.remove("print-estimate-ready");
      return false;
    }
    populatePrintSheet(validation.values, estimate);
    document.body.classList.add("print-estimate-ready");
    return true;
  }

  function printEstimate() {
    const validation = validateForm(true);
    if (!validation.valid) {
      focusFirstInvalid();
      updateSummary();
      showActionError("Please fill in the project details first, then print.", "form");
      return;
    }
    const estimate = calculateEstimate(validation.values, true);
    if (!estimate.complete || !activeCategory) {
      updateSummary();
      showActionError("Please fill in the project details first, then print.", "form");
      return;
    }
    clearActionError();
    populatePrintSheet(validation.values, estimate);
    document.body.classList.add("print-estimate-ready");
    window.print();
  }

  whatsappLink.addEventListener("click", (event) => {
    if (!activeCategory) {
      event.preventDefault();
      showActionError("Please choose a service first.", "form");
      return;
    }
    const validation = validateForm(true);
    if (!validation.valid) {
      event.preventDefault();
      focusFirstInvalid();
      updateSummary();
      showActionError("Please fill in the project details first.", "form");
      return;
    }
    if (!validateContact(true)) {
      event.preventDefault();
      showActionError("Please add your name and phone before sending.", "contact");
      return;
    }
    const estimate = calculateEstimate(validation.values, true);
    if (!estimate.complete) {
      event.preventDefault();
      updateSummary();
      showActionError("Please fill in the project details first.", "form");
      return;
    }
    clearActionError();
    whatsappLink.href = getWhatsappUrl(validation.values, estimate);
  });

  scopeForm.addEventListener("input", (event) => {
    touchedFields.add(event.target.name);
    if (event.target.name === "layout") updateKitchenWidthField();
    const field = getField(event.target.name);
    if (field) validateField(field, true);
    updateSummary();
  });

  scopeForm.addEventListener("change", (event) => {
    touchedFields.add(event.target.name);
    if (event.target.name === "layout") updateKitchenWidthField();
    const field = getField(event.target.name);
    if (field) validateField(field, true);
    updateSummary();
  });

  scopeForm.addEventListener("focusout", (event) => {
    touchedFields.add(event.target.name);
    const field = getField(event.target.name);
    if (field) validateField(field, true);
  });

  const bufferToggle = document.getElementById("calculatorBuffer");
  if (bufferToggle) {
    bufferToggle.addEventListener("change", updateSummary);
  }

  [calculatorName, calculatorPhone].forEach((input) => {
    if (!input) return;
    input.addEventListener("blur", () => validateContactField(input, true));
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") validateContactField(input, true);
      updateSummary();
    });
  });

  if (printButton) printButton.addEventListener("click", printEstimate);
  window.addEventListener("beforeprint", preparePrintSheet);
  window.addEventListener("afterprint", () => {
    document.body.classList.remove("print-estimate-ready");
  });

  if (mobileDock && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      summaryInView = Boolean(entries[0]?.isIntersecting);
      updateMobileDock();
    }, { threshold: 0.12 });
    observer.observe(summaryPanel);
  }

  if (calculatorExclusions) {
    calculatorExclusions.textContent = pricing.exclusions;
  }

  renderCategoryCards();
  const requestedService = new URLSearchParams(window.location.search).get("service");
  const initialCategory =
    categories.find((category) => category.id === requestedService) ||
    categories.find((category) => category.id === "modularKitchen") ||
    categories[0];
  selectCategory(initialCategory, false);
  updateMobileDock();
});

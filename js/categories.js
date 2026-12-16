(() => {
  const select = (id, label, options, help, extra = {}) => ({
    id,
    label,
    type: "select",
    options,
    required: true,
    help,
    ...extra
  });

  const choice = (id, label, options, help, extra = {}) => ({
    id,
    label,
    type: "choice",
    options,
    required: true,
    help,
    ...extra
  });

  const checks = (id, label, options, help) => ({
    id,
    label,
    type: "checkboxes",
    options,
    required: false,
    help
  });

  const measurement = (id, label, unit, help, max = 1000, extra = {}) => ({
    id,
    label,
    type: "number",
    unit,
    min: 0.1,
    max,
    step: 0.1,
    required: true,
    help,
    ...extra
  });

  const count = (id, label, unit, help, max = 10000, extra = {}) => ({
    id,
    label,
    type: "number",
    unit,
    min: 1,
    max,
    step: 1,
    required: true,
    help,
    ...extra
  });

  const note = (id, label, help, required = false) => ({
    id,
    label,
    type: "textarea",
    rows: 3,
    maxLength: 600,
    required,
    wide: true,
    help
  });

  window.PSKadkaCategories = [
    {
      id: "modularKitchen",
      title: "Modular Kitchen",
      description: "Cabinetry, finish and countertop",
      image: "assets/images/pic1.jpeg",
      icon: ["M3 5h18v14H3z", "M9 5v14", "M15 5v14", "M6 9h1", "M12 9h1", "M18 9h1"],
      fields: [
        choice(
          "layout",
          "Kitchen layout",
          ["L-shaped", "U-shaped", "Straight", "Parallel"],
          "L-shaped uses one side return. U-shaped uses two side returns. Parallel uses a second run."
        ),
        measurement("length", "Main run length", "ft", "Length of the main cabinet run.", 50, { min: 1 }),
        measurement(
          "width",
          "Side return / second run",
          "ft",
          "L-shaped: one side return. U-shaped: each side return. Parallel: the second run. Leave blank for a straight kitchen.",
          50,
          { required: false }
        ),
        choice("quality", "Quality / finish level", ["Basic", "Standard", "Premium"], "Selects the material and labour base range."),
        select("material", "Cabinet material", ["BWP Plywood", "Marine plywood", "Solid wood", "Other"], "Changes the material and labour allowance."),
        select("finish", "Shutter finish", ["Laminate", "Acrylic", "Membrane", "Veneer + PU"], "Changes the shutter material allowance."),
        select("countertop", "Countertop material", ["Granite", "Quartz", "Marble", "Other"], "Changes the countertop material allowance."),
        checks(
          "hardware",
          "Hardware & accessories",
          ["Soft-close hinges", "Drawer system", "Pull-out units", "Corner carousel"],
          "Selected hardware adds a visible upgrade allowance to the estimate."
        )
      ]
    },
    {
      id: "wardrobeStorage",
      title: "Wardrobe & Storage",
      description: "Wardrobes measured by face area",
      image: "assets/images/selectedwork/elegent_warddeobe.jpeg",
      icon: ["M5 3h14v18H5z", "M12 3v18", "M9 11h.01", "M15 11h.01"],
      fields: [
        measurement("height", "Height", "ft", "Measure the wardrobe height.", 20, { min: 1 }),
        measurement("width", "Width", "ft", "Measure the overall wardrobe width.", 30, { min: 1 }),
        count("shutters", "Number of shutters", "shutters", "Enter the number of shutters.", 20),
        select("material", "Core material", ["BWP Plywood", "Marine plywood", "Solid wood", "Other"], "Changes the material and labour allowance."),
        select("finish", "Finish", ["Laminate", "Acrylic / membrane", "Veneer + PU"], "Selects the wardrobe base range."),
        select("hardware", "Hardware", ["Standard", "Soft-close", "Premium"], "Changes the hardware allowance.")
      ]
    },
    {
      id: "officeFurniture",
      title: "Office Furniture",
      description: "Custom quotation after a short brief",
      image: "assets/images/officeimg/img10.jpeg",
      icon: ["M3 6h18v8H3z", "M6 14v6", "M18 14v6", "M8 10h8"],
      fields: [
        select("furnitureType", "Furniture type", ["Desk", "Workstation", "Conference table", "Reception counter", "Storage"], "Choose the primary furniture type."),
        count("quantity", "Quantity", "units", "Enter the number of pieces.", 1000, { min: 1 }),
        select("material", "Material", ["Plywood", "Solid wood", "Metal", "Other"], "Choose the preferred material if known.", { required: false }),
        select("finish", "Finish", ["Laminate", "Veneer", "PU paint", "Powder coat", "Other"], "Choose the preferred finish if known.", { required: false }),
        note("requirements", "Project brief", "Describe the pieces, approximate sizes, material and finish. Photos can follow on WhatsApp.", true)
      ]
    },
    {
      id: "customFurniture",
      title: "Custom Furniture",
      description: "Custom quotation after a short brief",
      image: "assets/images/selectedwork/modular_table.jpeg",
      icon: ["M4 10h16v7H4z", "M6 17v3", "M18 17v3", "M7 10V7h10v3", "M10 7V5h4v2"],
      fields: [
        select("furnitureType", "Furniture type", ["Wardrobe", "Bed", "Table", "Cabinet", "Shelves", "Custom unit"], "Choose the closest furniture type."),
        count("quantity", "Quantity", "units", "Enter the number of pieces.", 1000, { min: 1 }),
        select("material", "Material", ["Plywood", "Marine plywood", "Solid wood", "Metal", "Other"], "Choose the preferred material if known.", { required: false }),
        select("finish", "Finish", ["Laminate", "Acrylic", "Veneer", "PU paint", "Other"], "Choose the preferred finish if known.", { required: false }),
        note("requirements", "Describe the piece", "Dimensions, material, finish and how it will be used. Photos can follow on WhatsApp.", true)
      ]
    },
    {
      id: "officeInteriors",
      title: "Office Interiors",
      description: "Area-based office planning range",
      image: "assets/images/selectedwork/luxury_office_area.jpeg",
      icon: ["M4 21V4h16v17", "M8 8h2", "M14 8h2", "M8 12h2", "M14 12h2", "M10 21v-5h4v5"],
      fields: [
        measurement("area", "Project area", "sq ft", "Enter the total office area.", 1000000, { min: 50 }),
        select("projectType", "Project type", ["Corporate office", "Co-working space", "Studio", "Other"], "Recorded for the quotation and site review."),
        choice("quality", "Quality level", ["Basic", "Medium", "Good", "High-end"], "Selects the office fit-out base range."),
        select("furniture", "Furniture requirements", ["Included", "Not included", "Partly included"], "Furniture inclusion adjusts the planning allowance."),
        note("requirements", "Additional requirements", "Share partitions, cabins, meeting rooms, electrical or HVAC requirements.")
      ]
    },
    {
      id: "commercialInteriors",
      title: "Commercial Interiors",
      description: "Custom quotation after a site review",
      image: "assets/images/selectedwork/girnar_chah.jpeg",
      icon: ["M3 21V9l9-6 9 6v12", "M7 12h3v3H7z", "M14 12h3v3h-3z", "M10 21v-4h4v4"],
      fields: [
        measurement("area", "Project area", "sq ft", "Enter the total commercial area.", 1000000, { min: 50 }),
        select("projectType", "Project type", ["Retail", "Hospitality", "Healthcare", "Showroom", "Other"], "Choose the closest commercial space type."),
        choice("quality", "Quality level", ["Basic", "Medium", "Good", "High-end"], "Recorded for the scope discussion.", { required: false }),
        select("furniture", "Furniture requirements", ["Included", "Not included", "Partly included"], "Describe whether furniture is part of the scope.", { required: false }),
        note("requirements", "Scope brief", "Describe the counters, display, lighting, joinery and site constraints you already know.", true)
      ]
    },
    {
      id: "completeHome",
      title: "Complete Home Interiors",
      description: "A broad carpet-area planning range",
      image: "assets/images/pic5.jpeg",
      icon: ["M3 11 12 4l9 7", "M5 10v10h14V10", "M9 20v-6h6v6"],
      fields: [
        measurement("area", "Carpet area", "sq ft", "Use carpet area, not built-up area.", 1000000, { min: 100 }),
        select("projectType", "Project type", ["Apartment", "Villa", "Row house", "Other"], "Choose the property type."),
        count("bedrooms", "Number of bedrooms", "bedrooms", "Enter the number of bedrooms.", 20),
        choice("quality", "Quality level", ["Basic", "Standard", "Premium"], "Selects the complete-home base range."),
        checks("furniture", "Furniture requirements", ["Kitchen", "Wardrobes", "Bedroom furniture", "Living room furniture"], "Selected items add a visible furniture allowance."),
        note("requirements", "Additional requirements", "Share the rooms involved, site condition and any fixed scope.")
      ]
    },
    {
      id: "templeWork",
      title: "Temple Work",
      description: "Custom quotation after the design brief",
      image: "assets/images/selectedwork/temple_work.jpeg",
      icon: ["M4 21h16", "M6 21V11h12v10", "M8 11a4 4 0 0 1 8 0", "M10 21v-5h4v5", "M12 3v2"],
      fields: [
        note("brief", "Describe the temple work", "Approximate size, material, carving, finish and where it will be installed.", true),
        select("material", "Material", ["Teak wood", "Other hardwood", "Plywood", "Other"], "Choose the primary material if known.", { required: false }),
        select("carving", "Carving and detailing", ["None", "Standard", "Intricate"], "Choose the required detailing if known.", { required: false }),
        select("installation", "Installation requirements", ["Required", "Not required"], "Tell us if installation is part of the scope.", { required: false })
      ]
    },
    {
      id: "otherWork",
      title: "Other Interior Work",
      description: "Custom quotation after the brief",
      image: "assets/images/memberwork/mem3.jpeg",
      icon: ["M14 6 18 2l4 4-4 4", "M13 7 4 16l4 4 9-9", "M3 21l4-1-3-3-1 4", "M16 4l4 4"],
      fields: [
        note("workDescription", "Work description", "Briefly describe the work you need, including the room and site.", true),
        count("quantity", "Approximate quantity", "items / areas", "Enter the number of items or work areas if known.", 1000, { required: false }),
        select("material", "Material preference", ["Plywood", "Solid wood", "Metal", "Mixed materials", "Other"], "Select the preferred material if known.", { required: false })
      ]
    }
  ];
})();

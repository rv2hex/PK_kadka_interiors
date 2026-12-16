/*
  P.S. Kadka Interior — planning rate card

  One plain data object, read directly by js/calculator.js. There is no
  separate pricing engine and no build step.

  Every number below is a published planning range, not a margin or a
  confidential cost. Update the ranges with owner-confirmed values when
  they are available. If the starting rates change, also update the
  matching "Planning range, all-in" labels in services.html.
  The calculator adds materials, labour, site expenses,
  design/supervision, an optional buffer and GST in a visible breakdown.
*/
(() => {
  const range = (min, max) => ({ min, max });
  const factor = (material = 1, labour = 1) => ({ material, labour });

  window.PSKadkaPricing = {
    currency: "INR",
    gstRate: 0.18,
    bufferRate: 0.075,
    rateCardLabel: "P.S. Kadka planning rate card, 2026",
    rateCardNote:
      "Ranges use a typical Mumbai scope and standard site conditions. They are not a confirmed quotation.",
    exclusions:
      "Excludes loose furniture and appliances, major civil or structural changes, electrical load upgrades, refundable society deposits and work outside the agreed scope.",
    contact: {
      whatsapp: "919819090864",
      phone: "+91 98190 90864"
    },
    services: {
      modularKitchen: {
        mode: "range",
        unit: "running ft",
        tierField: "quality",
        tiers: {
          Basic: { material: range(7500, 10000), labour: range(2000, 2800) },
          Standard: { material: range(11500, 15500), labour: range(2900, 4000) },
          Premium: { material: range(18000, 25000), labour: range(4500, 6500) }
        },
        site: { minPct: 0.05, maxPct: 0.08, floor: 3000 },
        design: { minPct: 0.08, maxPct: 0.12 },
        modifiers: {
          material: {
            "BWP Plywood": factor(1, 1),
            "Marine plywood": factor(1.1, 1.05),
            "Solid wood": factor(1.35, 1.15),
            Other: factor(0.95, 0.95)
          },
          finish: {
            Laminate: factor(1, 1),
            Acrylic: factor(1.18, 1),
            Membrane: factor(1.08, 1),
            "Veneer + PU": factor(1.22, 1.05)
          },
          countertop: {
            Granite: factor(1, 1),
            Quartz: factor(1.12, 1),
            Marble: factor(1.25, 1),
            Other: factor(0.95, 1)
          }
        },
        extras: {
          hardware: {
            "Soft-close hinges": range(2500, 5000),
            "Drawer system": range(6000, 12000),
            "Pull-out units": range(4000, 8000),
            "Corner carousel": range(5000, 9000)
          }
        }
      },
      wardrobeStorage: {
        mode: "range",
        unit: "sq ft",
        tierField: "finish",
        tiers: {
          Laminate: { material: range(1300, 1800), labour: range(300, 450) },
          "Acrylic / membrane": { material: range(1800, 2400), labour: range(400, 600) },
          "Veneer + PU": { material: range(2400, 3200), labour: range(550, 800) }
        },
        site: { minPct: 0.04, maxPct: 0.07, floor: 2000 },
        design: { minPct: 0.07, maxPct: 0.1 },
        modifiers: {
          material: {
            "BWP Plywood": factor(1, 1),
            "Marine plywood": factor(1.08, 1.03),
            "Solid wood": factor(1.3, 1.12),
            Other: factor(0.95, 0.95)
          },
          hardware: {
            Standard: factor(1, 1),
            "Soft-close": factor(1.05, 1),
            Premium: factor(1.12, 1.03)
          }
        }
      },
      officeInteriors: {
        mode: "range",
        unit: "sq ft",
        tierField: "quality",
        tiers: {
          Basic: { material: range(950, 1300), labour: range(280, 420) },
          Medium: { material: range(1300, 1800), labour: range(380, 550) },
          Good: { material: range(1800, 2500), labour: range(550, 800) },
          "High-end": { material: range(2700, 4000), labour: range(850, 1200) }
        },
        site: { minPct: 0.05, maxPct: 0.08, floor: 8000 },
        design: { minPct: 0.08, maxPct: 0.12 },
        modifiers: {
          furniture: {
            Included: factor(1.2, 1.05),
            "Partly included": factor(1.1, 1.02),
            "Not included": factor(1, 1)
          }
        }
      },
      completeHome: {
        mode: "range",
        unit: "carpet sq ft",
        tierField: "quality",
        tiers: {
          Basic: { material: range(650, 900), labour: range(160, 240) },
          Standard: { material: range(950, 1300), labour: range(240, 340) },
          Premium: { material: range(1400, 2000), labour: range(380, 550) }
        },
        site: { minPct: 0.05, maxPct: 0.08, floor: 10000 },
        design: { minPct: 0.08, maxPct: 0.12 },
        furnitureAdds: {
          Kitchen: 0.1,
          Wardrobes: 0.08,
          "Bedroom furniture": 0.06,
          "Living room furniture": 0.04
        }
      },
      officeFurniture: {
        mode: "custom",
        customNote: "Priced after we see the furniture type, quantity, sizes and finish."
      },
      customFurniture: {
        mode: "custom",
        customNote: "Priced after we understand the piece, dimensions, material and finish."
      },
      commercialInteriors: {
        mode: "custom",
        customNote: "Priced after a site review of the space, scope and statutory requirements."
      },
      templeWork: {
        mode: "custom",
        customNote: "Priced after the design, size, material, carving and installation are confirmed."
      },
      otherWork: {
        mode: "custom",
        customNote: "Priced after we read the brief and understand the site conditions."
      }
    }
  };
})();

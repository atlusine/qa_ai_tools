export const pageTitles = {
  myAccount: "My account",
};

export const alertMessages = {
  cart: {
    productAdded: "Product added to shopping cart.",
    quantityUpdated: "Product quantity updated.",
    productDeleted: "Product deleted.",
    emptyCart: "The cart is empty. Nothing to display.",
  },
  checkout: {
    guestContinuing: (firstName, lastName, email) => `Continuing as guest: ${firstName} ${lastName} (${email})`,
    paymentSuccessful: "Payment was successful",
    orderConfirmed: (invoiceNumber) => `Thanks for your order! Your invoice number is ${invoiceNumber}.`,
  },
  login: {
    invalidCredentials: "Invalid email or password",
  },
  search: {
    caption: (term) => `Searched for: ${term}`,
    noResults: "There are no products found.",
  },
  catalog: {
    outOfStock: "Out of stock",
  },
};

export const validationMessages = {
  register: {
    firstNameRequired: "First name is required",
    lastNameRequired: "Last name is required",
    emailRequired: "Email is required",
    passwordRequired: "Password is required",
  },
};

export const productDetails = {
  combinationPliers: {
    name: "Combination Pliers",
    category: "Pliers",
    brand: "ForgeFlex Tools",
    price: 14.15,
    description:
      "Versatile combination pliers designed for gripping, bending, and cutting wire with ease. Featuring chrome vanadium steel construction with induction-hardened cutting edges, these pliers deliver excellent grip and leverage for a wide range of tasks. The precision-machined jaws combine flat gripping surfaces with a pipe-grip section and integrated wire cutter for true multi-purpose functionality. Ergonomic bi-component handles reduce hand fatigue during extended use and provide a secure hold even with oily or gloved hands. The joint is precisely fitted to eliminate play and ensure smooth operation over thousands of cycles. Ideal for electricians, mechanics, and DIY enthusiasts tackling everyday projects around the workshop or job site.",
  },
  boltCutters: {
    name: "Bolt Cutters",
    category: "Pliers",
    brand: "MightyCraft Hardware",
    price: 48.41,
    description:
      "Heavy-duty bolt cutters engineered to slice through hardened bolts, chains, padlocks, and wire fencing with minimal effort. The compound leverage mechanism multiplies your cutting force by a factor of 30, enabling clean cuts through materials up to 10mm in diameter. Hardened alloy steel blades are precisely ground and heat-treated to maintain a sharp edge through years of repeated use on tough materials. Ergonomic rubber grips and the generous 750mm handle length provide excellent control, leverage, and reach during overhead or awkward-angle cuts. An adjustable blade tension screw lets you fine-tune the jaw alignment for optimal cutting performance. Built for demolition crews, locksmiths, fencing contractors, and maintenance professionals who need reliable cutting power day after day.",
    specificationsTitle: "Specifications",
    specifications: [
      { name: "Handle Material", value: "Rubber" },
      { name: "Length", value: "750", unit: "mm" },
      { name: "Material", value: "Hardened Steel" },
      { name: "Max Cutting Capacity", value: "10", unit: "mm" },
      { name: "Warranty", value: "3", unit: "years" },
      { name: "Weight", value: "2100", unit: "g" },
    ],
  },
};

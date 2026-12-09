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
  checkout: {
    continuingAsGuest: (guest) => `Continuing as guest: ${guest.firstName} ${guest.lastName} (${guest.email})`,
    paymentSuccessful: "Payment was successful",
    orderConfirmed: /^Thanks for your order! Your invoice number is INV-\d+\./,
    checkPaymentButton: "Check payment",
  },
  contact: {
    messageSent: "Thanks for your message! We will contact you shortly.",
  },
};

export const validationMessages = {
  register: {
    firstNameRequired: "First name is required",
    lastNameRequired: "Last name is required",
    emailRequired: "Email is required",
    passwordRequired: "Password is required",
  },
  contact: {
    firstNameRequired: "First name is required",
    lastNameRequired: "Last name is required",
    emailRequired: "Email is required",
    subjectRequired: "Subject is required",
    messageRequired: "Message is required",
    emailInvalid: "Email format is invalid",
    messageTooShort: "Message must be minimal 50 characters",
    messageTooLong: "The message field must not be greater than 250 characters.",
    attachmentNotTxt: "File should have a txt extension.",
    attachmentNotEmpty: "File should be empty.",
  },
  guestCheckout: {
    emailRequired: "Email is required",
    firstNameRequired: "First name is required",
    lastNameRequired: "Last name is required",
    emailInvalid: "Email format is invalid",
  },
  payment: {
    accountNumberNotNumeric: "Account number must be numeric.",
    cardNumberInvalid: "Invalid card number format.",
    expirationDateInvalid: "Invalid date format. Use MM/YYYY.",
    cvvInvalid: "CVV must be 3 or 4 digits.",
    expirationDateInPast: "Expiration date must be in the future.",
    bankNameInvalid: "Bank name can only contain letters and spaces.",
    accountNameInvalid: "Account name can contain letters, numbers, spaces, periods, apostrophes, and hyphens.",
    giftCardNumberInvalid: "Please enter a valid gift card number: exactly 16 letters and/or digits.",
    giftCardCodeInvalid: "Please enter a valid validation code: exactly 4 letters and/or digits.",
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

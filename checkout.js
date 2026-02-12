/* helper - always call this to get current logged-in user (no redeclaration) */
function getLoggedInUser() {
  try {
    return JSON.parse(localStorage.getItem("loggedInUser"));
  } catch (e) {
    return null;
  }
}

/* Checkout protection (run immediately)
   Only run this on pages that require login (checkout.html).
   If this file is shared across pages, the guard below prevents redirect on pages without checkout elements. */
(function () {
  // only run if this page has the checkout elements
  if (
    document.querySelector("#orderTable") ||
    document.querySelector(".checkout-container")
  ) {
    const loggedInUser = getLoggedInUser();
    if (!loggedInUser) {
      alert("❌ You must log in or create an account before checking out!");
      window.location.href = "login.html";
      return; // stop further checkout code
    }
  }
})();

/* Checkout rendering & payment (only if checkout elements exist)
   Wrap in DOMContentLoaded to ensure DOM is ready */
document.addEventListener("DOMContentLoaded", () => {
  if (!document.querySelector("#orderTable")) return; // not on checkout page, skip

  // DOM refs
  const orderTableBody = document.querySelector("#orderTable tbody");
  const subtotalCell = document.getElementById("orderSubtotal");
  const totalCell = document.getElementById("orderTotal");

  const paymentOptions = document.querySelectorAll('input[name="payment"]');
  const placeOrderBtn = document.querySelector(".place-order-btn");

  const gcashBox = document.getElementById("gcash-details");
  const mayaBox = document.getElementById("maya-details");
  const bankBox = document.getElementById("bank-details");
  const paypalBox = document.getElementById("paypal-button-container");

  // Load items
  const selectedItems =
    JSON.parse(localStorage.getItem("selectedForCheckout")) || [];
  orderTableBody.innerHTML = "";

  if (!selectedItems.length) {
    orderTableBody.innerHTML = `<tr><td colspan="2">No items selected.</td></tr>`;
    subtotalCell.textContent = "$0.00";
    totalCell.textContent = "$0.00";
    return;
  }

  let total = 0;
  selectedItems.forEach((item) => {
    const name = item.name || "Unnamed";
    const qty = Number(item.quantity) || 1;
    const price = Number(item.price) || 0;
    const extras = Number(item.extraTotal) || 0;
    const subtotal = (price + extras) * qty;
    total += subtotal;

    const row = document.createElement("tr");
    row.innerHTML = `<td>${name} × ${qty}</td><td>$${subtotal.toFixed(2)}</td>`;
    orderTableBody.appendChild(row);
  });

  subtotalCell.textContent = `$${total.toFixed(2)}`;
  totalCell.textContent = `$${total.toFixed(2)}`;

  // payment boxes toggle (guard existence)
  const hideAllPaymentBoxes = () => {
    if (gcashBox) gcashBox.style.display = "none";
    if (mayaBox) mayaBox.style.display = "none";
    if (bankBox) bankBox.style.display = "none";
    if (paypalBox) paypalBox.style.display = "none";
  };

  paymentOptions.forEach((option) => {
    option.addEventListener("change", () => {
      hideAllPaymentBoxes();
      if (option.value === "gcash" && gcashBox)
        gcashBox.style.display = "block";
      if (option.value === "maya" && mayaBox) mayaBox.style.display = "block";
      if (option.value === "bank" && bankBox) bankBox.style.display = "block";
      if (option.value === "paypal" && paypalBox)
        paypalBox.style.display = "block";
    });
  });

  // Place order button
  if (placeOrderBtn) {
    placeOrderBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const selected = document.querySelector(
        'input[name="payment"]:checked'
      ).value;

      localStorage.setItem("checkoutTotal", total.toFixed(2));
      localStorage.setItem("paymentMethod", selected);

      if (selected === "cod") {
        alert("✅ Order placed! Cash on Delivery selected.");
        window.location.href = "thankyou.html";
      } else if (selected === "gcash") {
        alert("✅ Order placed! Please send GCash payment to 0912 345 6789.");
        window.location.href = "thankyou.html";
      } else if (selected === "maya") {
        alert("✅ Order placed! Please send Maya payment to 0917 987 6543.");
        window.location.href = "thankyou.html";
      } else if (selected === "bank") {
        alert("✅ Order placed! Please transfer to BDO account provided.");
        window.location.href = "thankyou.html";
      } else if (selected === "paypal") {
        alert("Please complete your payment using PayPal below 👇");
      }

      localStorage.removeItem("cart");
      localStorage.removeItem("selectedForCheckout");
    });
  }

  // PayPal integration (if loaded)
  if (window.paypal && document.getElementById("paypal-button-container")) {
    paypal
      .Buttons({
        style: {
          layout: "vertical",
          color: "gold",
          shape: "pill",
          label: "paypal",
        },
        createOrder: function (data, actions) {
          return actions.order.create({
            purchase_units: [{ amount: { value: total.toFixed(2) } }],
          });
        },
        onApprove: function (data, actions) {
          return actions.order.capture().then((details) => {
            alert(
              `✅ Payment completed! Thank you, ${details.payer.name.given_name}.`
            );
            localStorage.removeItem("cart");
            localStorage.removeItem("selectedForCheckout");
            localStorage.setItem("checkoutTotal", total.toFixed(2));
            localStorage.setItem("paymentMethod", "paypal");
            window.location.href = "thankyou.html";
          });
        },
        onError: function (err) {
          console.error(err);
          alert("❌ There was an error processing your PayPal payment.");
        },
      })
      .render("#paypal-button-container");
  }
});

/*
   Profile dropdown logic
   This runs on any page that includes #profile-icon and #profile-dropdown */
(function () {
  const profileIcon = document.getElementById("profile-icon");
  const profileDropdown = document.getElementById("profile-dropdown");
  if (!profileIcon || !profileDropdown) return; // not present on this page - skip

  const renderProfileDropdown = () => {
    const user = getLoggedInUser();
    if (user) {
      profileDropdown.innerHTML = `
        <p style="font-weight:bold; margin-bottom:5px;">Hello, ${user.name}</p>
        <p style="margin-bottom:5px; font-size:0.9rem;">${user.email}</p>
        <a href="profile.html" id="profile-link" style="display:block; margin-bottom:5px; color:#b12c00; text-decoration:none;">My Account</a>
        <a href="#" id="logout-btn" style="color:red; text-decoration:none;">Log Out</a>
      `;
      document.getElementById("logout-btn").addEventListener("click", () => {
        localStorage.removeItem("loggedInUser");
        window.location.reload();
      });
    } else {
      profileDropdown.innerHTML = `
        <a href="login.html" style="display:block; margin-bottom:5px; color:#b12c00; text-decoration:none;">Log In</a>
        <a href="register.html" style="color:#FAA533; text-decoration:none;">Sign Up</a>
      `;
    }
  };

  profileIcon.addEventListener("click", (e) => {
    e.preventDefault();
    profileDropdown.style.display =
      profileDropdown.style.display === "block" ? "none" : "block";
  });

  document.addEventListener("click", (e) => {
    if (
      !profileIcon.contains(e.target) &&
      !profileDropdown.contains(e.target)
    ) {
      profileDropdown.style.display = "none";
    }
  });

  renderProfileDropdown();
})();

/* Search Bar Functionality */
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.querySelector(".icon-btn");
  const noResultMsg = document.getElementById("noResultMsg");

  function performSearch() {
    const query = searchInput.value.trim().toLowerCase();
    noResultMsg.style.display = "none";

    // If input empty
    if (!query) {
      noResultMsg.style.display = "block";
      noResultMsg.textContent = "Please enter a keyword to search.";
      return;
    }

    // ✅ Redirect logic for common pages
    if (query.includes("home")) {
      window.location.href = "index.html";
      return;
    } else if (query.includes("menu")) {
      window.location.href = "menu.html";
      return;
    } else if (query.includes("contact") || query.includes("contact us")) {
      window.location.href = "contactUs.html";
      return;
    }

    // If no matching page
    noResultMsg.style.display = "block";
    noResultMsg.textContent = '🔍 No results found for "' + query + '".';
  }

  // Press Enter to search
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      performSearch();
    }
  });

  // Click search icon
  searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    performSearch();
  });
});

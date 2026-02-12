document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll(".menu-btn");
  const menuTitle = document.getElementById("menuTitle");
  const containers = document.querySelectorAll(".menu-items");
  const norm = (s) => (s || "").trim().toLowerCase();

  if (!buttons.length || !containers.length) return;

  let activeBtn = document.querySelector(".menu-btn.active") || buttons[0];
  let activeCategory = norm(activeBtn.dataset.category);

  function showCategory(cat) {
    containers.forEach((container) => {
      const isMulti = containers.length > 1;
      const elements = isMulti
        ? [container]
        : container.querySelectorAll(".item");
      elements.forEach((el) => {
        const c = isMulti
          ? Array.from(el.classList).map(norm)
          : [norm(el.dataset.category)];
        el.style.display = c.includes(cat)
          ? isMulti
            ? "grid"
            : "flex"
          : "none";
      });
    });
    menuTitle && (menuTitle.textContent = activeBtn.textContent);
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = norm(btn.dataset.category);
      if (cat === activeCategory) return;
      activeBtn.classList.remove("active");
      btn.classList.add("active");
      activeBtn = btn;
      activeCategory = cat;
      showCategory(cat);
    });
  });

  showCategory(activeCategory);
});

/* For add to cart button when the user clicks it */
document.addEventListener("DOMContentLoaded", () => {
  // MENU BUTTON CATEGORY HANDLER
  const buttons = document.querySelectorAll(".menu-btn");
  const menuTitle = document.getElementById("menuTitle");
  const containers = document.querySelectorAll(".menu-items");
  const norm = (s) => (s || "").trim().toLowerCase();

  if (buttons.length && containers.length) {
    let activeBtn = document.querySelector(".menu-btn.active") || buttons[0];
    let activeCategory = norm(activeBtn?.dataset?.category || "");

    function showCategory(cat) {
      containers.forEach((container) => {
        const isMulti = containers.length > 1;
        const elements = isMulti
          ? [container]
          : container.querySelectorAll(".item");
        elements.forEach((el) => {
          const c = isMulti
            ? Array.from(el.classList).map(norm)
            : [norm(el.dataset.category)];
          el.style.display = c.includes(cat)
            ? isMulti
              ? "grid"
              : "flex"
            : "none";
        });
      });
      if (menuTitle && activeBtn) menuTitle.textContent = activeBtn.textContent;
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = norm(btn.dataset.category);
        if (cat === activeCategory) return;
        activeBtn?.classList.remove("active");
        btn.classList.add("active");
        activeBtn = btn;
        activeCategory = cat;
        showCategory(cat);
      });
    });

    showCategory(activeCategory);
  }

  // ADD TO CART / MODAL HANDLER
  const modal = document.getElementById("orderModal");
  const addBtns = document.querySelectorAll(".addto-cart-btn");

  // Exit early if modal or add-to-cart buttons aren't on this page
  if (!modal || !addBtns.length) return;

  const closeBtn = modal.querySelector(".close");
  const orderImage = document.getElementById("orderImage");
  const menuItem = document.getElementById("menuItem");
  const menuPrice = document.getElementById("menuPrice");
  const extraOptions = document.getElementById("extraOptions");
  const totalPrice = document.getElementById("totalPrice");
  const plusBtn = document.getElementById("plusBtn");
  const minusBtn = document.getElementById("minusBtn");
  const quantityValue = document.getElementById("quantityValue");
  const addToCartBtn = document.getElementById("addToCartBtn");

  let basePrice = 0;
  let quantity = 1;

  const calculateTotal = () => {
    if (!extraOptions || !totalPrice) return;
    const checkedExtras = extraOptions.querySelectorAll("input:checked");
    const extrasTotal = checkedExtras.length * 0.5;
    const total = (basePrice + extrasTotal) * quantity;
    totalPrice.textContent = `$${total.toFixed(2)}`;
  };

  addBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".item");
      if (!item) return;

      const { name, price, image, extra } = item.dataset;
      if (!orderImage || !menuItem || !menuPrice) return;

      orderImage.src = image || "";
      menuItem.textContent = name || "";
      menuPrice.textContent = `$${parseFloat(price || 0).toFixed(2)}`;
      quantity = 1;
      quantityValue.textContent = quantity;
      basePrice = parseFloat(price || 0);

      if (extraOptions) {
        extraOptions.innerHTML = extra
          ? extra
              .split(",")
              .map(
                (x) => `
              <label>
                <input type="checkbox" value="${x.trim()}">
                ${x.trim()} (+$0.50)
              </label>
            `
              )
              .join("")
          : "<p>No extras available.</p>";

        extraOptions.querySelectorAll("input").forEach((chk) => {
          chk.addEventListener("change", calculateTotal);
        });
      }

      calculateTotal();
      modal.style.display = "flex";
    });
  });

  plusBtn?.addEventListener("click", () => {
    quantity++;
    quantityValue.textContent = quantity;
    calculateTotal();
  });

  minusBtn?.addEventListener("click", () => {
    if (quantity > 1) {
      quantity--;
      quantityValue.textContent = quantity;
      calculateTotal();
    }
  });

  closeBtn?.addEventListener("click", () => {
    modal.style.display = "none";
  });

  window.addEventListener("click", (e) => {
    if (e.target === modal) modal.style.display = "none";
  });

  addToCartBtn?.addEventListener("click", () => {
    if (!menuItem || !totalPrice) return;
    alert(
      `${menuItem.textContent} added to cart.\nTotal: ${totalPrice.textContent}`
    );
    modal.style.display = "none";
  });
});

/* For sidebar toggle on mobile view functionality */
const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  const closeBtn = document.getElementById("closeBtn");
  const menuButtons = document.querySelectorAll(".menu-btn");

  // Open sidebar
  menuToggle.addEventListener("click", () => {
    sidebar.classList.add("active");
    menuToggle.style.display = "none";
  });

  // Close sidebar
  closeBtn.addEventListener("click", () => {
    sidebar.classList.remove("active");
    menuToggle.style.display = "block";
  });

  // Auto close on menu click
  menuButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (window.innerWidth <= 768) {
        sidebar.classList.remove("active");
        menuToggle.style.display = "block";
      }
    });
  });

// For cart count when the user adds an order to their cart 
document.addEventListener("DOMContentLoaded", () => {
  const cartCount = document.getElementById("count");
  const addToCartBtn = document.getElementById("addToCartBtn");
  const modal = document.getElementById("orderModal");

  // Stop if elements not found
  if (!cartCount || !addToCartBtn || !modal) {
    console.warn("Required elements missing in menu page.");
    return;
  }

  // 🟢 Load saved cart count
  let cartCountValue = parseInt(localStorage.getItem("cartCount")) || 0;
  cartCount.textContent = cartCountValue;
  cartCount.style.display = cartCountValue > 0 ? "inline-block" : "none";

  // 🛒 Add to Cart Button
  addToCartBtn.addEventListener("click", () => {
    const menuItem = document.getElementById("menuItem");
    const orderImage = document.getElementById("orderImage");
    const quantityValue = document.getElementById("quantityValue");
    const totalPrice = document.getElementById("totalPrice");
    const note = document.getElementById("instructions")?.value || "";

    if (!menuItem || !orderImage || !quantityValue || !totalPrice) {
      console.error("Missing modal content elements.");
      return;
    }

    const name = menuItem.textContent.trim();
    const image = orderImage.src;
    const quantity = parseInt(quantityValue.textContent) || 1;

    // ✅ Clean both base and total prices
    const total = parseFloat(totalPrice.textContent.replace(/[₱$]/g, "")) || 0;
    const basePriceText = document.getElementById("menuPrice")?.textContent || "$0.00";
    const basePrice = parseFloat(basePriceText.replace(/[₱$]/g, "")) || 0;

    // ✅ Selected extras
    const selectedExtras = Array.from(
      document.querySelectorAll("#extraOptions input:checked")
    )
      .map((item) => item.value)
      .filter((val) => val !== "None");

    const extraText = selectedExtras.length ? selectedExtras.join(", ") : "no extras";

    // 🧾 Build item (now includes correct price)
    const newItem = {
      name,
      image,
      extras: extraText,
      quantity,
      price: basePrice, // ✅ base price saved for cart
      total, // ✅ subtotal or total price for item
      note,
    };

    // 📦 Save to localStorage
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push(newItem);
    localStorage.setItem("cart", JSON.stringify(cart));

    // 🧮 Update cart count
    cartCountValue += quantity;
    localStorage.setItem("cartCount", cartCountValue);
    cartCount.textContent = cartCountValue;
    cartCount.style.display = "inline-block";

    alert(`${quantity} × ${name} added to cart!`);
    modal.style.display = "none";
  });
});

/* For Profile Icon */
const profileIcon = document.getElementById("profile-icon");
const profileDropdown = document.getElementById("profile-dropdown");

// Get logged-in user from localStorage
const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

// Update dropdown content
const updateProfileDropdown = () => {
  if (loggedInUser) {
    profileDropdown.innerHTML = `
      <p style="font-weight:bold; margin-bottom:5px;">Hello, ${loggedInUser.name}</p>
      <p style="margin-bottom:5px; font-size:0.9rem;">${loggedInUser.email}</p>
      <a href="profile.html" style="display:block; margin-bottom:5px; color:#b12c00; text-decoration:none;">My Account</a>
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

// Toggle dropdown on click of profile icon
profileIcon.addEventListener("click", (e) => {
  e.preventDefault();
  profileDropdown.style.display =
    profileDropdown.style.display === "block" ? "none" : "block";
});

// Close dropdown if clicking outside
document.addEventListener("click", (e) => {
  if (!profileIcon.contains(e.target) && !profileDropdown.contains(e.target)) {
    profileDropdown.style.display = "none";
  }
});

// Render dropdown initially
updateProfileDropdown();

/* For search bar functionality */
document.addEventListener("DOMContentLoaded", () => {
  const searchContainer = document.querySelector(".search-container");
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  const noResultMsg = document.getElementById("noResultMsg");
  const menuButtons = document.querySelectorAll(".menu-btn");
  const menuTitle = document.getElementById("menuTitle");
  const allItems = Array.from(document.querySelectorAll(".item"));
  const normalize = (s) => (s || "").toLowerCase().trim();

  // --- CATEGORY BUTTON FUNCTION ---
  menuButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = normalize(btn.dataset.category || btn.textContent);
      menuButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      menuTitle.textContent = btn.textContent;

      allItems.forEach((item) => {
        item.style.display =
          normalize(item.dataset.category) === category ? "flex" : "none";
      });

      noResultMsg.style.display = "none";

      // Close search input on mobile if open
      if (window.innerWidth <= 768 && searchContainer.classList.contains("active")) {
        searchContainer.classList.remove("active");
      }
    });
  });

  // --- SEARCH FUNCTION ---
  function performSearch() {
    const query = normalize(searchInput.value);
    if (!query) {
      // Restore active category
      const activeBtn = document.querySelector(".menu-btn.active");
      const activeCat = activeBtn
        ? normalize(activeBtn.dataset.category)
        : normalize(menuButtons[0].dataset.category);
      allItems.forEach((item) => {
        item.style.display =
          normalize(item.dataset.category) === activeCat ? "flex" : "none";
      });
      menuTitle.textContent = activeBtn ? activeBtn.textContent : activeCat;
      noResultMsg.style.display = "none";
      return;
    }

    let found = false;
    allItems.forEach((item) => {
      const name = normalize(item.dataset.name);
      const category = normalize(item.dataset.category);
      if (name.includes(query) || category.includes(query)) {
        item.style.display = "flex";
        found = true;
      } else {
        item.style.display = "none";
      }
    });

    if (found) {
      noResultMsg.style.display = "none";
      menuTitle.textContent = `Search Results for "${query}"`;
    } else {
      noResultMsg.style.display = "block";
      menuTitle.textContent = '🔍 No results found for "' + query + '".';
    }
  }

  // --- SEARCH TRIGGERS ---
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      performSearch();
    }
  });

  searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    // MOBILE: toggle search input visibility
    if (window.innerWidth <= 768) {
      if (!searchContainer.classList.contains("active")) {
        searchContainer.classList.add("active");
        searchInput.style.display = "block";
        searchInput.focus();
        return;
      }
    }
    performSearch();
  });

  // --- MOBILE RESPONSIVE ---
  function handleResize() {
    if (window.innerWidth > 768) {
      searchContainer.classList.remove("active");
      searchInput.style.display = "block";
    } else {
      searchInput.style.display = "none";
    }
  }

  window.addEventListener("resize", handleResize);
  handleResize(); // initial setup
});

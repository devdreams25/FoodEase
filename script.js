/* For recommendation buttons */
// Select elements
const foodRecom = document.querySelector(".food-recom");
const btnPrev = document.querySelector(".btns button:first-child");
const btnNext = document.querySelector(".btns button:last-child");

// Scroll amount — adjust this for how far it moves each click
const scrollAmount = 250;

// Left button
btnPrev.addEventListener("click", () => {
  foodRecom.scrollBy({
    left: -scrollAmount,
    behavior: "smooth",
  });
});

// Right button
btnNext.addEventListener("click", () => {
  foodRecom.scrollBy({
    left: scrollAmount,
    behavior: "smooth",
  });
});

/* For menus button functionality - menu category */
const filterButtons = document.querySelectorAll(".menu-btn button");
const menuItems = document.querySelectorAll(".menu");

// Show only default menus at first (for "All Menus")
menuItems.forEach((item) => {
  if (item.dataset.default === "true") {
    item.style.display = "block";
  } else {
    item.style.display = "none";
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    const filter = button.getAttribute("data-filter");

    menuItems.forEach((item) => {
      const category = item.getAttribute("data-category");
      const isDefault = item.getAttribute("data-default") === "true";

      if (filter === "all") {
        // Show only default menus
        item.style.display = isDefault ? "block" : "none";
      } else if (filter === category) {
        // Show only specific category
        item.style.display = "block";
      } else {
        item.style.display = "none";
      }
    });
  });
});

/* For favorite menu btn */
const bookmarkBtns = document.querySelectorAll(".headline button");

bookmarkBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.classList.toggle("clicked");
  });
});

/* For mobile sidebar button functionality */
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const closeSidebar = document.getElementById("closeSidebar");
const overlay = document.getElementById("overlay");

menuToggle.addEventListener("click", () => {
  sidebar.classList.add("active");
  overlay.classList.add("active");
});

closeSidebar.addEventListener("click", () => {
  sidebar.classList.remove("active");
  overlay.classList.remove("active");
});

overlay.addEventListener("click", () => {
  sidebar.classList.remove("active");
  overlay.classList.remove("active");
});

/* For Order Details functionality when the user clicks the order btn */
document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("orderModal");
  const closeBtn = document.querySelector(".close");
  const orderButtons = document.querySelectorAll(".order-btn");

  const modalImage = document.getElementById("modalImage");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalPrice = document.getElementById("modalPrice");
  const totalPrice = document.getElementById("totalPrice");
  const extraOptions = document.getElementById("extraOptions");
  const quantityValue = document.getElementById("quantityValue");
  const plusBtn = document.getElementById("plusBtn");
  const minusBtn = document.getElementById("minusBtn");
  const addToCartBtn = document.getElementById("addToCartBtn");

  const cartCount = document.getElementById("count"); // cart badge
  let basePrice = 0;
  let quantity = 1;
  let extraTotal = 0;
  let cartItems = parseInt(localStorage.getItem("cartCount")) || 0;
  cartCount.textContent = cartItems;
  cartCount.style.display = cartItems > 0 ? "inline-block" : "none";

  // 🟢 Open modal
  orderButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      const menu = e.target.closest(".menu");
      if (!menu) return;

      const name = menu.dataset.name;
      const desc = menu.dataset.desc;
      const price = parseFloat(menu.dataset.price);
      const image = menu.dataset.image;
      const extras = menu.dataset.extras ? menu.dataset.extras.split(",") : [];

      modalTitle.textContent = name;
      modalDesc.textContent = desc;
      modalImage.src = image;
      basePrice = price;
      quantity = 1;
      extraTotal = 0;
      quantityValue.textContent = quantity;
      modalPrice.textContent = `$${basePrice.toFixed(2)}`;
      totalPrice.textContent = `$${basePrice.toFixed(2)}`;

      // Populate extras
      extraOptions.innerHTML = "";
      const noneOption = document.createElement("div");
      noneOption.innerHTML = `
                <label>
                  <input type="checkbox" name="extra" value="None" data-price="0" checked>
                  None
                </label>`;
      extraOptions.appendChild(noneOption);

      extras.forEach((extra) => {
        const div = document.createElement("div");
        div.innerHTML = `
                  <label>
                    <input type="checkbox" name="extra" value="${extra.trim()}" data-price="0.50">
                    ${extra.trim()} (+$0.50)
                  </label>`;
        extraOptions.appendChild(div);
      });

      modal.style.display = "flex";
      updateTotal();
    });
  });

  // Close modal when "×" is clicked
  closeBtn.addEventListener("click", () => {
    modal.style.display = "none";
  });

  // Optional: close when clicking outside the modal box
  window.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.style.display = "none";
    }
  });

  // Update total
  function updateTotal() {
    const selectedExtras = Array.from(
      document.querySelectorAll('input[name="extra"]:checked')
    );
    let totalExtra = 0;

    selectedExtras.forEach((item) => {
      if (item.value !== "None") totalExtra += parseFloat(item.dataset.price);
    });

    const noneBox = document.querySelector('input[value="None"]');
    if (selectedExtras.some((item) => item.value !== "None"))
      noneBox.checked = false;
    if (!selectedExtras.some((item) => item.checked && item.value !== "None")) {
      noneBox.checked = true;
      totalExtra = 0;
    }

    extraTotal = totalExtra;
    const total = (basePrice + extraTotal) * quantity;
    totalPrice.textContent = `$${total.toFixed(2)}`;
  }

  // Quantity controls
  plusBtn.addEventListener("click", () => {
    quantity++;
    quantityValue.textContent = quantity;
    updateTotal();
  });

  minusBtn.addEventListener("click", () => {
    if (quantity > 1) {
      quantity--;
      quantityValue.textContent = quantity;
      updateTotal();
    }
  });

  extraOptions.addEventListener("change", updateTotal);

  /* For Cart icons/toggle notification when the users adds an order */
  // Add to cart
  addToCartBtn.addEventListener("click", () => {
    // ✅ Collect selected extras
    const selectedExtras = Array.from(
      document.querySelectorAll('input[name="extra"]:checked')
    )
      .map((item) => item.value)
      .filter((val) => val !== "None");

    const extraText =
      selectedExtras.length > 0 ? selectedExtras.join(", ") : "no extras";
    const extraTotal = selectedExtras.length * 0.5; // $0.50 per extra

    // ✅ Get user’s note (updated ID)
    const note = (
      document.getElementById("specialInstructions")?.value || ""
    ).trim();

    // ✅ Create a new cart item with note
    const newItem = {
      name: modalTitle.textContent,
      extras: extraText,
      quantity: quantity,
      price: basePrice,
      total: (basePrice + extraTotal) * quantity,
      image: modalImage.src,
      note: note,
    };

    // ✅ Save to localStorage
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push(newItem);
    localStorage.setItem("cart", JSON.stringify(cart));

    // ✅ Update cart count badge
    cartItems += quantity;
    cartCount.textContent = cartItems;
    cartCount.style.display = "inline-block";
    localStorage.setItem("cartCount", cartItems);

    // ✅ Confirmation
    alert(
      `${quantity} × ${modalTitle.textContent} (${extraText}) added to cart!${
        note ? `\nNote: ${note}` : ""
      }`
    );

    // ✅ Close modal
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

/* For search bar icon functionality */
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.querySelector(".search-container .icon-btn");
  const noResultMsg = document.getElementById("noResultMsg");

  function performSearch() {
    const query = searchInput.value.trim().toLowerCase();
    const sections = document.querySelectorAll("section");
    let found = false;

    // Hide "No results" message initially
    noResultMsg.style.display = "none";

    // If search is empty, show all sections again
    if (!query) {
      sections.forEach(section => (section.style.display = "block"));
      return;
    }

    // Loop through all sections
    sections.forEach(section => {
      const text = section.innerText.toLowerCase();

      // If section text includes the search term
      if (text.includes(query)) {
        section.style.display = "block";
        found = true;
      } else {
        section.style.display = "none";
      }
    });

    // Show "No results" if nothing matched
    if (!found) {
      noResultMsg.style.display = "block";
      noResultMsg.textContent = "🔍 No results found.";
    }
  }

  // Search when pressing Enter
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      performSearch();
    }
  });

  // Search when clicking the icon
  searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    performSearch();
  });
});
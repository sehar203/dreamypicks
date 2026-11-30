// ======================================
// DREAMY PICKS - MAIN JAVASCRIPT
// ======================================

document.addEventListener("DOMContentLoaded", () => {

  const $ = (id) => document.getElementById(id);

  // NOTIFICATIONS
  function notify(message) {
    const box = $("notification");
    if (!box) return;

    box.textContent = message;
    box.classList.add("show");

    clearTimeout(window.noticeTimer);
    window.noticeTimer = setTimeout(() => {
      box.classList.remove("show");
    }, 3000);
  }

  // MOBILE MENU
  $("menuToggle")?.addEventListener("click", () => {
    $("mobileMenu")?.classList.toggle("active");
  });

  document.querySelectorAll("#mobileMenu a").forEach(link => {
    link.addEventListener("click", () => {
      $("mobileMenu")?.classList.remove("active");
    });
  });

  // MODALS
  function openModal(id) {
    $(id)?.classList.add("active");
  }

  function closeModal(id) {
    $(id)?.classList.remove("active");
  }

  $("loginOpen")?.addEventListener("click", () =>
    openModal("loginModal")
  );

  $("signupOpen")?.addEventListener("click", () =>
    openModal("signupModal")
  );

  $("switchToSignup")?.addEventListener("click", () => {
    closeModal("loginModal");
    openModal("signupModal");
  });

  $("switchToLogin")?.addEventListener("click", () => {
    closeModal("signupModal");
    openModal("loginModal");
  });

  document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
      closeModal(button.dataset.close);
    });
  });

  document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", event => {
      if (event.target === modal) {
        modal.classList.remove("active");
      }
    });
  });

  // DEMO PROFILE
  // Real authentication will be connected through Supabase.

  let currentUser = null;

  try {
    currentUser = JSON.parse(
      sessionStorage.getItem("dreamyDemoUser")
    );
  } catch {
    currentUser = null;
  }

  function updateUserInterface() {
    const loginButton = $("loginOpen");
    const signupButton = $("signupOpen");

    if (currentUser) {
      if (loginButton) loginButton.textContent = "My Account";
      if (signupButton) signupButton.textContent = "Logged In";
    } else {
      if (loginButton) loginButton.textContent = "Log in";
      if (signupButton) signupButton.textContent = "Join Us ↗";
    }
  }

  function setUser(name, email) {
    currentUser = { name, email };

    sessionStorage.setItem(
      "dreamyDemoUser",
      JSON.stringify(currentUser)
    );

    updateUserInterface();
  }

  // SIGNUP
  $("signupForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const name = $("signupName").value.trim();
    const email = $("signupEmail").value.trim();
    const password = $("signupPassword").value;

    if (!name || !email || password.length < 8) {
      notify("Please complete all fields correctly.");
      return;
    }

    setUser(name, email);

    closeModal("signupModal");
    $("signupForm").reset();

    notify("Demo profile created successfully!");
  });

  // LOGIN
  $("loginForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const email = $("loginEmail").value.trim();
    const password = $("loginPassword").value;

    if (!email || !password) {
      notify("Please enter your login details.");
      return;
    }

    // Preview-only login. Not secure authentication.
    const name = email.split("@")[0];

    setUser(name, email);

    closeModal("loginModal");
    $("loginForm").reset();

    notify("Demo login successful!");
  });

  // PROFILE
  $("profileButton")?.addEventListener("click", () => {
    if (!currentUser) {
      notify("Please log in first.");
      openModal("loginModal");
      return;
    }

    $("profileDetails").innerHTML = `
      <h3>${escapeHTML(currentUser.name)}</h3>
      <p>${escapeHTML(currentUser.email)}</p>
      <p>Dreamy Picks Creator</p>
    `;

    openModal("profileModal");
  });

  // LOGOUT
  $("logoutButton")?.addEventListener("click", () => {
    currentUser = null;

    sessionStorage.removeItem("dreamyDemoUser");

    updateUserInterface();
    closeModal("profileModal");

    notify("You have logged out.");
  });

  // HTML SAFETY
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  // POSTS STORAGE
  const STORAGE_KEY = "dreamyPicksPosts";

  let posts = [];

  try {
    posts = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    if (!Array.isArray(posts)) posts = [];
  } catch {
    posts = [];
  }

  function savePosts() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(posts)
      );
    } catch {
      notify("Storage full. Try a smaller image.");
    }
  }

  function renderPosts(search = "") {
    const container = $("postsContainer");
    if (!container) return;

    const filtered = posts.filter(post =>
      `${post.title} ${post.description} ${post.category} ${post.author}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

    if (!filtered.length) {
      container.innerHTML = `
        <div class="empty-posts">
          <span>✧</span>
          <h3>No posts found.</h3>
          <p>Share something creative with the community!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(post => `
      <article class="post-card">

        ${
          post.image
            ? `<img src="${post.image}" alt="Post image">`
            : ""
        }

        <div class="post-card-content">

          <p class="category">
            ${escapeHTML(post.category || "CREATIVE")}
          </p>

          <h3>${escapeHTML(post.title)}</h3>

          <p>${escapeHTML(post.description)}</p>

          <p>By ${escapeHTML(post.author)}</p>

          <p>${escapeHTML(post.date)}</p>

        </div>
      </article>
    `).join("");
  }

  renderPosts();

  // SHOW POST FORM
  $("showPostForm")?.addEventListener("click", () => {

    if (!currentUser) {
      notify("Please log in before creating a post.");
      openModal("loginModal");
      return;
    }

    $("postForm")?.classList.toggle("active");
  });

  // CREATE POST
  $("createPostForm")?.addEventListener("submit", event => {
    event.preventDefault();

    if (!currentUser) {
      notify("Please log in first.");
      return;
    }

    const title = $("postTitle").value.trim();
    const description = $("postDescription").value.trim();
    const category = $("postCategory").value.trim();
    const imageFile = $("postImage").files[0];

    if (!title || !description) {
      notify("Please add a title and description.");
      return;
    }

    if (imageFile && !imageFile.type.startsWith("image/")) {
      notify("Please select a valid image.");
      return;
    }

    if (imageFile && imageFile.size > 1024 * 1024) {
      notify("Please select an image under 1 MB.");
      return;
    }

    function publishPost(image = "") {

      const post = {
        id: Date.now(),
        title,
        description,
        category: category || "Creative",
        author: currentUser.name,
        image,
        date: new Date().toLocaleDateString()
      };

      posts.unshift(post);
      savePosts();
      renderPosts();

      $("createPostForm").reset();
      $("postForm").classList.remove("active");

      notify("Your post was added!");
    }

    if (imageFile) {
      const reader = new FileReader();

      reader.onload = () => publishPost(reader.result);
      reader.onerror = () => notify("Image could not be loaded.");

      reader.readAsDataURL(imageFile);
    } else {
      publishPost();
    }
  });

  // SEARCH POSTS
  $("searchPosts")?.addEventListener("input", event => {
    renderPosts(event.target.value);
  });

  // ACTIVITY
  $("activityButton")?.addEventListener("click", () => {
    if (!currentUser) {
      notify("Please log in first.");
      openModal("loginModal");
      return;
    }

    const total = posts.filter(
      post => post.author === currentUser.name
    ).length;

    notify(`You have created ${total} posts.`);
  });

  // EARNING PANEL
  $("earningButton")?.addEventListener("click", () => {
    $("earningPanel")?.classList.toggle("active");
  });

  // SHARE LINK
  function generateQR() {
    const qr = $("qrcode");
    const linkInput = $("shareLink");

    if (!qr || !linkInput) return;

    const link = window.location.href.split("#")[0];

    linkInput.value = link;

    qr.innerHTML = "";

    if (typeof QRCode !== "undefined") {
      new QRCode(qr, {
        text: link,
        width: 150,
        height: 150,
        colorDark: "#171219",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
      });
    } else {
      qr.innerHTML = "<p>QR library unavailable.</p>";
    }
  }

  generateQR();

  // COPY LINK
  $("copyLink")?.addEventListener("click", async () => {
    const link = $("shareLink")?.value;

    try {
      await navigator.clipboard.writeText(link);
      notify("Website link copied!");
    } catch {
      $("shareLink")?.select();
      notify("Select and copy the website link.");
    }
  });

  // NEWSLETTER
  $("newsletterForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const email = $("newsletterEmail").value.trim();

    if (!email) return;

    notify("Thank you for joining Dreamy Picks!");
    $("newsletterForm").reset();
  });

  // INITIALIZE
  updateUserInterface();

  console.log("Dreamy Picks JavaScript loaded successfully.");

});
// Firebase connection
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
updateProfile
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCINb6xl7LqAUqqZ-GFyeqHxoTDLUKtC0M",
  authDomain: "dreamy-picks-4eca2.firebaseapp.com",
  projectId: "dreamy-picks-4eca2",
  storageBucket: "dreamy-picks-4eca2.firebasestorage.app",
  messagingSenderId: "813921260852",
  appId: "1:813921260852:web:80c47f5e22d3c04692c161",
  measurementId: "G-P2CWKHJPE3"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

console.log("Dreamy Picks Firebase connected!");

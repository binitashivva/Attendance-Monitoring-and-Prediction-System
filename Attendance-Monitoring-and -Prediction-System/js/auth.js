// Check for redirect result in case they used the redirect fallback
firebase.auth().getRedirectResult().then((result) => {
  if (result.user) {
    const selectedRole = localStorage.getItem("pendingRole") || "student";
    handleSuccessfulLogin(result.user, selectedRole);
  }
}).catch((error) => {
  if (error.message) {
    console.error("Redirect Error: " + error.message);
  }
});

// Login function
function login(selectedRole) {
  localStorage.setItem("pendingRole", selectedRole);
  const provider = new firebase.auth.GoogleAuthProvider();
  
  // 🔥 Force Google to always ask which account to use
  provider.setCustomParameters({
    prompt: 'select_account'
  });
  
  // Try popup first, as it's cleaner
  firebase.auth().signInWithPopup(provider).then((result) => {
      // Successfully logged in via popup
      handleSuccessfulLogin(result.user, selectedRole);
  }).catch((error) => {
      // Fallback to redirect if popup is blocked
      console.warn("Popup failed, trying redirect:", error.message);
      firebase.auth().signInWithRedirect(provider);
  });
}

function handleSuccessfulLogin(user, selectedRole) {
  const email = user.email;
  const name = user.displayName;

  localStorage.setItem("email", email);
  localStorage.setItem("name", name);
  localStorage.setItem("role", selectedRole);

  const key = email.replace(/\./g, "_");
  const userRef = firebase.database().ref("users/" + key);

  userRef.once("value").then((snapshot) => {
    // 🔥 IF USER EXISTS
    if (snapshot.exists()) {
      const dbRole = snapshot.val().role;
      redirectUser(dbRole);
    }
    // 🔥 NEW USER
    else {
      userRef.set({
        name: name,
        email: email,
        role: selectedRole
      }).then(() => {
        redirectUser(selectedRole);
      }).catch((err) => {
        console.error("Database set failed:", err);
        // Redirect anyway if database write fails
        redirectUser(selectedRole);
      });
    }
  }).catch((dbError) => {
    console.error("Database read failed:", dbError);
    // Redirect anyway if permission is denied so they can see the error on the next page
    redirectUser(selectedRole);
  });
}

// Redirect function
function redirectUser(role) {
  if (role === "teacher") {
    window.location.href = "pages/teacher.html";
  } else {
    window.location.href = "pages/student.html";
  }
}
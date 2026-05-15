// Get student info
const email = localStorage.getItem("email");
const name = localStorage.getItem("name");

console.log("Email:",email);
console.log("Name:",name);

document.getElementById("studentName").innerText = "Welcome, " + name;

// Convert email to key
const key = email.replace(/\./g, "_");

// Load cumulative attendance
function loadAttendance() {

  const ref = firebase.database().ref("class_stats/" + key);

  let totalAttended = 0;
  let totalClasses = 0;

  ref.once("value").then((snapshot) => {
    const data = snapshot.val();
  
    if (!data) {
      document.getElementById("attendanceValue").innerText = "0%";
      document.getElementById("attendanceDetails").innerText = "No data available";
      return;
    }

    // 🔥 Sum all subjects
    for (let subject in data) {
      totalAttended += data[subject].attended;
      totalClasses += data[subject].total;
    }

    const percentage = ((totalAttended / totalClasses) * 100).toFixed(2);

    // Display
    document.getElementById("attendanceValue").innerText = percentage + "%";
    document.getElementById("attendanceDetails").innerText =
      `${totalAttended} / ${totalClasses} classes attended`;

    // 🔥 Check alert
    checkRisk(percentage, totalAttended, totalClasses);
  }).catch((error) => {
    console.error("Database access blocked:", error);
    
    document.getElementById("attendanceValue").innerText = "Database Error";
    document.getElementById("attendanceValue").style.color = "red";
    document.getElementById("attendanceValue").style.fontSize = "20px";
    document.getElementById("attendanceDetails").innerText = "Permission Denied. Please set Firebase Realtime Database Rules to true.";
  });
}


// 🔥 Prediction + Alert Logic
function checkRisk(percentage, attended, total) {

  const alertBox = document.getElementById("alertBox");
  const message = document.getElementById("alertMessage");

  // Current status
  if (percentage < 75) {
    message.innerText = "⚠️ Your attendance is below 75%! Take immediate action.";
    alertBox.style.borderLeft = "6px solid red";
    return;
  }

  // 🔥 Predict if next class missed
  const newTotal = total + 1;
  const newPercentage = ((attended / newTotal) * 100).toFixed(2);

  if (newPercentage < 75) {
    message.innerText =
      `⚠️ If you miss next class, attendance will drop to ${newPercentage}%`;
    alertBox.style.borderLeft = "6px solid orange";
  } else {
    message.innerText = "✅ You are safe. Keep it up!";
    alertBox.style.borderLeft = "6px solid green";
  }
}


// Run on load
loadAttendance();

document.getElementById("logoutBtn").addEventListener("click", logout);

function logout() {
  localStorage.clear();
  alert("Logged out successfully!");
  window.location.href = "../index.html";
}
// Load students
function loadStudents() {
  const className = document.getElementById("class").value;

  const ref = firebase.database().ref("students/" + className);

  ref.once("value", (snapshot) => {
    const data = snapshot.val();
    const container = document.getElementById("studentList");

    container.innerHTML = "";

    if (!data) {
      container.innerHTML = "No students found!";
      return;
    }

    for (let key in data) {
    const student = data[key];

    container.innerHTML += `
        <div class="student-row">
            <span class="student-name">${student.name}</span>
            <div class="attendance-options">
                <input type="hidden" id="${key}" value="present">
                
                <button type="button" class="btn-present active" onclick="markAttendance(this, 'present', '${key}')">
                    Present
                </button>
                <button type="button" class="btn-absent" onclick="markAttendance(this, 'absent', '${key}')">
                    Absent
                </button>
            </div>
        </div>
    `;
    }
  }).catch((err) => {
    document.getElementById("studentList").innerHTML = 
      "<p style='color:red; font-weight:bold; padding: 20px;'>Database Permission Denied!<br>Please go to your Firebase Console -> Realtime Database -> Rules and set '.read' and '.write' to true to allow the system to work.</p>";
    console.error(err);
  });
}


// Save attendance
function saveAttendance() {
  const className = document.getElementById("class").value;
  const subject = document.getElementById("subject").value;
  const date = document.getElementById("date").value;

  if (!date) {
    alert("Please select date");
    return;
  }

  const ref = firebase.database().ref("students/" + className);

  ref.once("value", (snapshot) => {
    const data = snapshot.val();

    let attendanceData = {};

    for (let key in data) {
      const status = document.getElementById(key).value;
      attendanceData[key] = status;

      // 🔥 Update stats (important for prediction)
      updateStats(key, subject, status);
    }

    firebase.database()
      .ref(`attendance_logs/${className}/${subject}/${date}`)
      .set(attendanceData)
      .then(() => alert("✅ Attendance saved"))
      .catch((err) => alert("Failed to save attendance: " + err.message));
  }).catch((err) => {
    alert("Database Permission Denied. Please set your Firebase Realtime Database Rules to true.");
    console.error(err);
  });
}

function markAttendance(btn, status, studentId) {
    // 1. Get the container for these specific buttons
    const parent = btn.parentElement;
    
    // 2. Remove the 'active' class from all buttons in this row
    const buttons = parent.querySelectorAll('button');
    buttons.forEach(b => b.classList.remove('active'));
    
    // 3. Add 'active' class to the clicked button
    btn.classList.add('active');
    
    // 4. Update the hidden input value so the Save function can find it
    document.getElementById(studentId).value = status;
}

// 🔥 Update class_stats (for prediction)
function updateStats(studentKey, subject, status) {
  const ref = firebase.database().ref(`class_stats/${studentKey}/${subject}`);

  ref.once("value", (snapshot) => {
    let attended = 0;
    let total = 0;

    if (snapshot.exists()) {
      attended = snapshot.val().attended;
      total = snapshot.val().total;
    }

    total++;

    if (status === "present") {
      attended++;
    }

    ref.set({
      attended: attended,
      total: total
    });
  });
}

// Logout button event
document.getElementById("logoutBtn").addEventListener("click", logout);

function logout() {
  localStorage.clear();  // clears login data
  alert("Logged out successfully!");
  window.location.href = "../index.html"; // go back to login page
}
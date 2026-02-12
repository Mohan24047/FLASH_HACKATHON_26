document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("reminderForm");
    const successMsg = document.getElementById("successMsg");
    const viewBtn = document.getElementById("viewRemindersBtn");

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const medName = document.getElementById("medName").value.trim();
        const medTime = document.getElementById("medTime").value;

        if (!medName || !medTime) {
            alert("Please fill in all fields");
            return;
        }

        // Create reminder object
        const newReminder = {
            id: Date.now(),
            name: medName,
            time: medTime,
            taken: false
        };

        // Get existing reminders
        let reminders = JSON.parse(localStorage.getItem("reminders") || "[]");

        // Add new reminder
        reminders.push(newReminder);

        // Save back to localStorage
        localStorage.setItem("reminders", JSON.stringify(reminders));

        // Show success UI
        successMsg.style.display = "block";
        viewBtn.style.display = "block";

        // Optional: clear form
        form.reset();
    });
});

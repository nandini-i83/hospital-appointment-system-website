const form = document.getElementById("appointmentForm");
const message = document.getElementById("message");
const appointmentList = document.getElementById("appointmentList");

document.getElementById("date").min =
    new Date().toLocaleDateString("en-CA");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const appointment = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        department: document.getElementById("department").value,
        doctor: document.getElementById("doctor").value.trim(),
        date: document.getElementById("date").value,
        time: document.getElementById("time").value
    };

    try {
        const response = await fetch("/api/appointments", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(appointment)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        message.textContent = result.message;
        message.style.color = "green";

        form.reset();

        document.getElementById("date").min =
            new Date().toLocaleDateString("en-CA");

        loadAppointments();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
});

// Display appointments
async function loadAppointments() {
    try {
        const response = await fetch("/api/appointments");

        if (!response.ok) {
            throw new Error("Unable to load appointments");
        }

        const appointments = await response.json();

        appointmentList.replaceChildren();

        if (appointments.length === 0) {
            appointmentList.textContent = "No appointments found.";
            return;
        }

        appointments.forEach(item => {
            const card = document.createElement("div");
            card.className = "appointment";

            const details = document.createElement("p");
            details.textContent =
                `Patient: ${item.name} | Department: ${item.department} | ` +
                `Doctor: ${item.doctor} | Date: ${item.date} | ` +
                `Time: ${item.time} | Status: ${item.status}`;

            const cancelButton = document.createElement("button");
            cancelButton.textContent = "Cancel Appointment";
            cancelButton.className = "cancel-btn";

            cancelButton.addEventListener("click", () => {
                cancelAppointment(item.id);
            });

            card.append(details, cancelButton);
            appointmentList.appendChild(card);
        });

    } catch (error) {
        appointmentList.textContent = error.message;
    }
}

// Cancel appointment
async function cancelAppointment(id) {
    if (!confirm("Are you sure you want to cancel?")) {
        return;
    }

    try {
        const response = await fetch(
            `/api/appointments/${encodeURIComponent(id)}`,
            { method: "DELETE" }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        message.textContent = result.message;
        message.style.color = "green";

        loadAppointments();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}

// Load appointments when page opens
loadAppointments();
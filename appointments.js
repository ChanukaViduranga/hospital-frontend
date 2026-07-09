const API_BASE_URL = 'https://hospital-backend-api-zeta.vercel.app/api';

// 1. පවතින චැනල් කිරීම් Table එකට ගෙන ඒම
async function fetchAppointments() {
    try {
        const response = await fetch(`${API_BASE_URL}/appointments`);
        const appointments = await response.json();

        const tableBody = document.getElementById('appointmentsTableBody');
        tableBody.innerHTML = ''; 

        if (appointments.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="4" class="px-6 py-4 text-center text-gray-500">දැනට චැනල් කිරීම් කිසිවක් නොමැත.</td>
                </tr>`;
            return;
        }

        appointments.forEach(appt => {
            const date = new Date(appt.appointmentDate).toLocaleDateString();
            // Backend එකෙන් populate කරපු විස්තර (Patient Name & Doctor Spec)
            const patientName = appt.patientId ? appt.patientId.fullName : 'Unknown';
            const doctorSpec = appt.doctorId ? appt.doctorId.specialization : 'Unknown';

            const row = `
                <tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 font-medium text-gray-800">${patientName}</td>
                    <td class="px-6 py-4 text-gray-600">${doctorSpec}</td>
                    <td class="px-6 py-4 text-gray-600">${date} - ${appt.appointmentTime}</td>
                    <td class="px-6 py-4">
                        <span class="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            ${appt.status}
                        </span>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });

    } catch (error) {
        console.error("දෝෂයකි:", error);
    }
}

// 2. Dropdown (Select) වලට රෝගීන් සහ වෛද්‍යවරුන් පිරවීම
async function loadDropdownData() {
    try {
        // රෝගීන් ගෙන ඒම
        const patRes = await fetch(`${API_BASE_URL}/patients`);
        const patients = await patRes.json();
        const patientSelect = document.getElementById('a_patient');
        
        patients.forEach(p => {
            const option = document.createElement('option');
            option.value = p._id; // Database ID එක
            option.textContent = `${p.fullName} (${p.contactNumber})`;
            patientSelect.appendChild(option);
        });

        // වෛද්‍යවරුන් ගෙන ඒම
        const docRes = await fetch(`${API_BASE_URL}/doctors`);
        const doctors = await docRes.json();
        const doctorSelect = document.getElementById('a_doctor');

        doctors.forEach(d => {
            const option = document.createElement('option');
            option.value = d._id;
            option.textContent = `${d.specialization} - Rs.${d.channelingFee}`;
            doctorSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Dropdown දත්ත ගෙන ඒමේ දෝෂයකි:", error);
    }
}

// පිටුව Load වෙද්දිම Functions දෙකම වැඩ කරන්න
document.addEventListener('DOMContentLoaded', () => {
    fetchAppointments();
    loadDropdownData();
});

// --- Modal Handling ---
const apptModal = document.getElementById('appointmentModal');
const addApptBtn = document.getElementById('addAppointmentBtn');
const closeApptModalBtn = document.getElementById('closeApptModalBtn');
const cancelApptModalBtn = document.getElementById('cancelApptModalBtn');
const addApptForm = document.getElementById('addAppointmentForm');

addApptBtn.addEventListener('click', () => {
    apptModal.classList.remove('hidden');
    apptModal.classList.add('flex');
});

const closeApptModal = () => {
    apptModal.classList.add('hidden');
    apptModal.classList.remove('flex');
    addApptForm.reset(); 
};

closeApptModalBtn.addEventListener('click', closeApptModal);
cancelApptModalBtn.addEventListener('click', closeApptModal);

// Form Submit කිරීම
addApptForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const appointmentData = {
        patientId: document.getElementById('a_patient').value,
        doctorId: document.getElementById('a_doctor').value,
        appointmentDate: document.getElementById('a_date').value,
        appointmentTime: document.getElementById('a_time').value,
        status: 'Pending'
    };

    try {
        const response = await fetch(`${API_BASE_URL}/appointments/add`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(appointmentData)
        });

        if (response.ok) {
            alert("චැනල් කිරීම සාර්ථකයි!");
            closeApptModal();
            fetchAppointments(); // Table එක Update කිරීම
        } else {
            alert("දෝෂයක් මතු විය!");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("සර්වර් එක හා සම්බන්ධ වීමට නොහැක!");
    }
});
// අපේ Backend API එකේ ප්‍රධාන ලින්ක් එක
const API_BASE_URL = 'https://hospital-backend-api-zeta.vercel.app/api';

// දත්ත ගෙනැවිත් Dashboard එක යාවත්කාලීන කරන Function එක
async function fetchDashboardData() {
    try {
        // 1. Backend එකෙන් දත්ත ඉල්ලා සිටීම
        const [pRes, dRes, aRes] = await Promise.all([
            fetch(`${API_BASE_URL}/patients`),
            fetch(`${API_BASE_URL}/doctors`),
            fetch(`${API_BASE_URL}/appointments`)
        ]);

        const patients = await pRes.json();
        const doctors = await dRes.json();
        const appointments = await aRes.json();

        // 2. කාඩ්පත් යාවත්කාලීන කිරීම (දත්ත Array එකක් නම් විතරක් length එක ගන්න)
        document.getElementById('patientCount').innerText = Array.isArray(patients) ? patients.length : 0;
        document.getElementById('doctorCount').innerText = Array.isArray(doctors) ? doctors.length : 0;
        document.getElementById('appointmentCount').innerText = Array.isArray(appointments) ? appointments.length : 0;

        // 3. රෝගීන්ගේ ලැයිස්තුව Table එකට ඇතුලත් කිරීම
        const tableBody = document.getElementById('patientsTableBody');
        tableBody.innerHTML = '';

        if (!Array.isArray(patients) || patients.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="4" class="px-6 py-4 text-center text-gray-500">දැනට රෝගීන් කිසිවෙකු ලියාපදිංචි වී නොමැත.</td></tr>`;
            return;
        }

        patients.forEach(patient => {
            const dateAdded = patient.createdAt ? new Date(patient.createdAt).toLocaleDateString() : 'N/A';
            const row = `
                <tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 font-medium text-gray-800">${patient.fullName || 'N/A'}</td>
                    <td class="px-6 py-4 text-gray-600">${patient.contactNumber || 'N/A'}</td>
                    <td class="px-6 py-4 text-gray-600">${patient.gender || 'N/A'}</td>
                    <td class="px-6 py-4 text-gray-600">${dateAdded}</td>
                </tr>`;
            tableBody.innerHTML += row;
        });

    } catch (error) {
        console.error("දත්ත ලබාගැනීමේ දෝෂයකි:", error);
        document.getElementById('patientsTableBody').innerHTML = `
            <tr>
                <td colspan="4" class="px-6 py-4 text-center text-red-500 font-medium">
                    දත්ත ලබාගැනීමට නොහැකි විය. Backend Server එක ක්‍රියාත්මක දැයි පරීක්ෂා කරන්න.
                </td>
            </tr>`;
    }
}

// පිටුව Load වෙද්දිම ක්‍රියාත්මක වීම
document.addEventListener('DOMContentLoaded', fetchDashboardData);

// --- Modal Handling ---
const modal = document.getElementById('patientModal');
const addPatientBtn = document.getElementById('addPatientBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const addPatientForm = document.getElementById('addPatientForm');

if (addPatientBtn) {
    addPatientBtn.addEventListener('click', () => {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    });
}

const closeModal = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    addPatientForm.reset();
};

if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
if (cancelModalBtn) cancelModalBtn.addEventListener('click', closeModal);

// Form Submit handling
addPatientForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const patientData = {
        fullName: document.getElementById('p_name').value,
        dateOfBirth: document.getElementById('p_dob').value,
        gender: document.getElementById('p_gender').value,
        contactNumber: document.getElementById('p_contact').value,
        address: document.getElementById('p_address').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/patients/add`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patientData)
        });

        if (response.ok) {
            alert("රෝගියා සාර්ථකව ඇතුලත් කරන ලදී!");
            closeModal();
            fetchDashboardData();
        } else {
            alert("දෝෂයක් මතු විය!");
        }
    } catch (error) {
        console.error("Error adding patient:", error);
        alert("සර්වර් එක හා සම්බන්ධ වීමට නොහැක!");
    }
});
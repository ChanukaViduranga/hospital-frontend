// අපේ Backend API එකේ ප්‍රධාන ලින්ක් එක
const API_BASE_URL = 'https://hospital-backend-api-zeta.vercel.app/api';

// දත්ත ගෙනැවිත් Dashboard එක යාවත්කාලීන කරන Function එක
async function fetchDashboardData() {
    try {
        // 1. Backend එකෙන් දත්ත ඉල්ලා සිටීම (Fetching data)
        const patientsRes = await fetch(`${API_BASE_URL}/patients`);
        const patients = await patientsRes.json();

        const doctorsRes = await fetch(`${API_BASE_URL}/doctors`);
        const doctors = await doctorsRes.json();

        const appointmentsRes = await fetch(`${API_BASE_URL}/appointments`);
        const appointments = await appointmentsRes.json();

        // 2. උඩ තියෙන කාඩ්පත් 3 (KPI Cards) යාවත්කාලීන කිරීම
        document.getElementById('patientCount').innerText = patients.length;
        document.getElementById('doctorCount').innerText = doctors.length;
        document.getElementById('appointmentCount').innerText = appointments.length;

        // 3. රෝගීන්ගේ ලැයිස්තුව Table එකට ඇතුලත් කිරීම
        const tableBody = document.getElementById('patientsTableBody');
        tableBody.innerHTML = ''; // "Loading data..." කෑල්ල අයින් කරනවා

        // රෝගීන් කිසිවෙක් නැත්නම්
        if (patients.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="4" class="px-6 py-4 text-center text-gray-500">දැනට රෝගීන් කිසිවෙකු ලියාපදිංචි වී නොමැත.</td>
                </tr>`;
            return;
        }

        // රෝගීන්ගේ දත්ත එකින් එක Table එකට දැමීම
        patients.forEach(patient => {
            // දවස ලස්සනට හදාගැනීම
            const dateAdded = new Date(patient.createdAt).toLocaleDateString();
            
            const row = `
                <tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 font-medium text-gray-800">${patient.fullName}</td>
                    <td class="px-6 py-4 text-gray-600">${patient.contactNumber}</td>
                    <td class="px-6 py-4 text-gray-600">${patient.gender || 'N/A'}</td>
                    <td class="px-6 py-4 text-gray-600">${dateAdded}</td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });

    } catch (error) {
        console.error("දත්ත ලබාගැනීමේ දෝෂයකි:", error);
        document.getElementById('patientsTableBody').innerHTML = `
            <tr>
                <td colspan="4" class="px-6 py-4 text-center text-red-500 font-medium">
                    දත්ත ලබාගැනීමට නොහැකි විය. කරුණාකර Backend Server එක ධාවනය වේදැයි පරීක්ෂා කරන්න.
                </td>
            </tr>`;
    }
}

// පිටුව Load වෙද්දිම මේ Function එක වැඩ කරන්න සකස් කිරීම
document.addEventListener('DOMContentLoaded', fetchDashboardData);

// --- Modal Handling (Popup Form) ---
const modal = document.getElementById('patientModal');
const addPatientBtn = document.getElementById('addPatientBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const addPatientForm = document.getElementById('addPatientForm');

// 1. Modal එක Open කිරීම
addPatientBtn.addEventListener('click', () => {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
});

// 2. Modal එක Close කිරීම
const closeModal = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    addPatientForm.reset(); // Form එකේ ටයිප් කරපු ඒවා මකලා දානවා
};

closeModalBtn.addEventListener('click', closeModal);
cancelModalBtn.addEventListener('click', closeModal);

// 3. Form එක Submit කරලා දත්ත Backend එකට යැවීම
addPatientForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Page එක refresh වෙන එක නවත්තනවා

    // Form එකේ තියෙන දත්ත ටික එකතු කිරීම
    const patientData = {
        fullName: document.getElementById('p_name').value,
        dateOfBirth: document.getElementById('p_dob').value,
        gender: document.getElementById('p_gender').value,
        contactNumber: document.getElementById('p_contact').value,
        address: document.getElementById('p_address').value
    };

    try {
        // Backend API එකට POST request එකක් යැවීම (අපි Thunder Client එකෙන් කරා වගේ)
        const response = await fetch(`${API_BASE_URL}/patients/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(patientData)
        });

        if (response.ok) {
            alert("රෝගියා සාර්ථකව ඇතුලත් කරන ලදී!");
            closeModal();
            fetchDashboardData(); // Dashboard එක update කිරීම (අලුත් දත්ත පෙන්වන්න)
        } else {
            alert("දෝෂයක් මතු විය!");
        }
    } catch (error) {
        console.error("Error adding patient:", error);
        alert("සර්වර් එක හා සම්බන්ධ වීමට නොහැක!");
    }
});
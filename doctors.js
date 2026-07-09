const API_BASE_URL = 'https://hospital-backend-api-zeta.vercel.app/api';

async function fetchDoctors() {
    try {
        const response = await fetch(`${API_BASE_URL}/doctors`);
        const doctors = await response.json();

        const tableBody = document.getElementById('doctorsTableBody');
        tableBody.innerHTML = ''; 

        if (doctors.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="3" class="px-6 py-4 text-center text-gray-500">දැනට වෛද්‍යවරුන් කිසිවෙකු නොමැත.</td>
                </tr>`;
            return;
        }

        doctors.forEach(doc => {
            const row = `
                <tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 font-medium text-gray-800">${doc.specialization}</td>
                    <td class="px-6 py-4 text-gray-600">${doc.contactNumber}</td>
                    <td class="px-6 py-4 text-gray-600 font-semibold text-blue-600">Rs. ${doc.channelingFee}</td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });

    } catch (error) {
        console.error("දෝෂයකි:", error);
        document.getElementById('doctorsTableBody').innerHTML = `
            <tr>
                <td colspan="3" class="px-6 py-4 text-center text-red-500">දත්ත ලබාගැනීමට නොහැකි විය.</td>
            </tr>`;
    }
}

document.addEventListener('DOMContentLoaded', fetchDoctors);

// --- Modal Handling (Popup Form) ---
const docModal = document.getElementById('doctorModal');
const addDoctorBtn = document.getElementById('addDoctorBtn');
const closeDocModalBtn = document.getElementById('closeDocModalBtn');
const cancelDocModalBtn = document.getElementById('cancelDocModalBtn');
const addDoctorForm = document.getElementById('addDoctorForm');

// 1. Modal එක Open කිරීම
addDoctorBtn.addEventListener('click', () => {
    docModal.classList.remove('hidden');
    docModal.classList.add('flex');
});

// 2. Modal එක Close කිරීම
const closeDocModal = () => {
    docModal.classList.add('hidden');
    docModal.classList.remove('flex');
    addDoctorForm.reset(); 
};

closeDocModalBtn.addEventListener('click', closeDocModal);
cancelDocModalBtn.addEventListener('click', closeDocModal);

// 3. Form එක Submit කිරීම
addDoctorForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const doctorData = {
        userId: "60b9b3df4f1a2c1d8c9e4b1a", // දැනට Dummy ID එකක් භාවිත කරමු
        specialization: document.getElementById('d_spec').value,
        contactNumber: document.getElementById('d_contact').value,
        channelingFee: document.getElementById('d_fee').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/doctors/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(doctorData)
        });

        if (response.ok) {
            alert("වෛද්‍යවරයා සාර්ථකව ඇතුලත් කරන ලදී!");
            closeDocModal();
            fetchDoctors(); // Table එක Update කිරීම
        } else {
            alert("දෝෂයක් මතු විය!");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("සර්වර් එක හා සම්බන්ධ වීමට නොහැක!");
    }
});
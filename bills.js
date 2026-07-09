const API_BASE_URL = 'https://hospital-backend-api-zeta.vercel.app/api';

// 1. පවතින බිල්පත් Table එකට ගෙන ඒම
async function fetchBills() {
    try {
        const response = await fetch(`${API_BASE_URL}/bills`);
        const bills = await response.json();

        const tableBody = document.getElementById('billsTableBody');
        tableBody.innerHTML = ''; 

        if (bills.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="4" class="px-6 py-4 text-center text-gray-500">දැනට බිල්පත් කිසිවක් නොමැත.</td>
                </tr>`;
            return;
        }

        bills.forEach(bill => {
            // Patient Name එකයි Appointment Date එකයි Backend එකෙන් Populate වෙලා එන්නේ
            const patientName = bill.patientId ? bill.patientId.fullName : 'Unknown Patient';
            
            let apptDate = 'N/A';
            if (bill.appointmentId && bill.appointmentId.appointmentDate) {
                apptDate = new Date(bill.appointmentId.appointmentDate).toLocaleDateString();
            }

            // Status එකට අදාළව පාට වෙනස් කිරීම (Paid = කොළ, Unpaid = රතු)
            const statusClass = bill.paymentStatus === 'Paid' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800';

            const row = `
                <tr class="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 font-medium text-gray-800">${patientName}</td>
                    <td class="px-6 py-4 text-gray-600">${apptDate}</td>
                    <td class="px-6 py-4 font-bold text-gray-800">Rs. ${bill.totalAmount}</td>
                    <td class="px-6 py-4">
                        <span class="px-3 py-1 rounded-full text-xs font-medium ${statusClass}">
                            ${bill.paymentStatus}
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

// 2. Dropdown (Select) වලට රෝගීන් සහ චැනල් කිරීම් පිරවීම
async function loadDropdownData() {
    try {
        // රෝගීන් ගෙන ඒම
        const patRes = await fetch(`${API_BASE_URL}/patients`);
        const patients = await patRes.json();
        const patientSelect = document.getElementById('b_patient');
        
        patients.forEach(p => {
            const option = document.createElement('option');
            option.value = p._id;
            option.textContent = p.fullName;
            patientSelect.appendChild(option);
        });

        // චැනල් කිරීම් ගෙන ඒම
        const apptRes = await fetch(`${API_BASE_URL}/appointments`);
        const appointments = await apptRes.json();
        const apptSelect = document.getElementById('b_appointment');

        appointments.forEach(a => {
            const date = new Date(a.appointmentDate).toLocaleDateString();
            const option = document.createElement('option');
            option.value = a._id;
            // රෝගියාගේ නම සහ දිනය පෙන්නනවා Dropdown එකේ
            const pName = a.patientId ? a.patientId.fullName : 'Unknown';
            option.textContent = `${pName} - ${date} (${a.appointmentTime})`;
            apptSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Dropdown දත්ත ගෙන ඒමේ දෝෂයකි:", error);
    }
}

// පිටුව Load වෙද්දිම
document.addEventListener('DOMContentLoaded', () => {
    fetchBills();
    loadDropdownData();
});

// --- Modal Handling ---
const billModal = document.getElementById('billModal');
const addBillBtn = document.getElementById('addBillBtn');
const closeBillModalBtn = document.getElementById('closeBillModalBtn');
const cancelBillModalBtn = document.getElementById('cancelBillModalBtn');
const addBillForm = document.getElementById('addBillForm');

addBillBtn.addEventListener('click', () => {
    billModal.classList.remove('hidden');
    billModal.classList.add('flex');
});

const closeBillModal = () => {
    billModal.classList.add('hidden');
    billModal.classList.remove('flex');
    addBillForm.reset(); 
};

closeBillModalBtn.addEventListener('click', closeBillModal);
cancelBillModalBtn.addEventListener('click', closeBillModal);

// Form Submit කිරීම
addBillForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const billData = {
        patientId: document.getElementById('b_patient').value,
        appointmentId: document.getElementById('b_appointment').value,
        totalAmount: document.getElementById('b_amount').value,
        paymentStatus: document.getElementById('b_status').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/bills/add`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(billData)
        });

        if (response.ok) {
            alert("බිල්පත සාර්ථකව නිකුත් කරන ලදී!");
            closeBillModal();
            fetchBills(); // Table එක Update කිරීම
        } else {
            alert("දෝෂයක් මතු විය!");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("සර්වර් එක හා සම්බන්ධ වීමට නොහැක!");
    }
});
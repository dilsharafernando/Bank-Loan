// Replace with your actual ICET API domain
const BASE_URL = "https://your-api-domain.com/api/BankLoan";

// Page load weddi applications tika load kirima
LoadAllApplicationsOnAction();

// 1. LOGIN FUNCTION
function LoginOnAction() {
    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    const raw = JSON.stringify({
        "userName": document.getElementById("txtUsername").value,
        "password": document.getElementById("txtPassword").value
    });

    const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: raw,
        redirect: "follow"
    };

    fetch(BASE_URL + "/login", requestOptions)
        .then((response) => response.json())
        .then((result) => {
            if (result.result === true) {
                document.getElementById("lblMessage").innerHTML = `<span class="text-success">Login Successful!</span>`;
                if (result.data && result.data.userId) {
                    document.getElementById("txtCustomerId").value = result.data.userId;
                    document.getElementById("txtFilterCustId").value = result.data.userId;
                }
            } else {
                document.getElementById("lblMessage").innerHTML = `<span class="text-danger">${result.message || "Login Failed!"}</span>`;
            }
        })
        .catch((error) => console.error(error));
}

// 2. REGISTER CUSTOMER
function RegisterCustomerOnAction() {
    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    const raw = JSON.stringify({
        "userName": document.getElementById("txtRegUsername").value,
        "fullName": document.getElementById("txtRegFullName").value,
        "email": document.getElementById("txtRegEmail").value,
        "password": document.getElementById("txtRegPassword").value
    });

    const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: raw,
        redirect: "follow"
    };

    fetch(BASE_URL + "/RegisterCustomer", requestOptions)
        .then((response) => response.json())
        .then((result) => {
            if (result.result === false) {
                document.getElementById("lblMessage").innerHTML = `<span class="text-danger">${result.message}</span>`;
            } else {
                document.getElementById("lblMessage").innerHTML = `<span class="text-success">Customer Registered Successfully!</span>`;
            }
        })
        .catch((error) => console.error(error));
}

// 3. SUBMIT NEW LOAN APPLICATION
function AddApplicationOnAction() {
    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    let dobValue = document.getElementById("txtDob").value;

    const raw = JSON.stringify({
        "fullName": document.getElementById("txtFullName").value,
        "panCard": document.getElementById("txtPanCard").value,
        "dateOfBirth": dobValue ? new Date(dobValue).toISOString() : new Date().toISOString(),
        "email": document.getElementById("txtEmail").value,
        "phone": document.getElementById("txtPhone").value,
        "address": document.getElementById("txtAddress").value,
        "city": document.getElementById("txtCity").value,
        "state": document.getElementById("txtState").value,
        "zipCode": document.getElementById("txtZipCode").value,
        "annualIncome": Number(document.getElementById("txtAnnualIncome").value),
        "employmentStatus": document.getElementById("cmbEmploymentStatus").value,
        "creditScore": Number(document.getElementById("txtCreditScore").value),
        "assets": document.getElementById("txtAssets").value,
        "loans": [],
        "customerId": Number(document.getElementById("txtCustomerId").value)
    });

    const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: raw,
        redirect: "follow"
    };

    fetch(BASE_URL + "/AddNewApplication", requestOptions)
        .then((response) => response.json())
        .then((result) => {
            if (result.result === false) {
                document.getElementById("lblMessage").innerHTML = `<span class="text-danger">${result.message}</span>`;
            } else {
                document.getElementById("lblMessage").innerHTML = `<span class="text-success">Loan Application Submitted!</span>`;
                LoadAllApplicationsOnAction();
            }
        })
        .catch((error) => console.error(error));
}

// 4. LOAD ALL APPLICATIONS
function LoadAllApplicationsOnAction() {
    const requestOptions = {
        method: "GET",
        redirect: "follow"
    };

    fetch(BASE_URL + "/GetAllApplications", requestOptions)
        .then((response) => response.json())
        .then((result) => {
            const apps = result.data ? result.data : result;
            DisplayApplicationsTable(apps);
        })
        .catch((error) => console.error(error));
}

// 5. LOAD MY APPLICATIONS (BY CUSTOMER ID)
function LoadMyApplicationsOnAction() {
    let customerId = document.getElementById("txtFilterCustId").value;

    const requestOptions = {
        method: "GET",
        redirect: "follow"
    };

    fetch(`${BASE_URL}/GetMyApplications?customerId=${customerId}`, requestOptions)
        .then((response) => response.json())
        .then((result) => {
            const apps = result.data ? result.data : result;
            DisplayApplicationsTable(apps);
        })
        .catch((error) => console.error(error));
}

// 6. CHECK APPLICATION STATUS (BY PAN CARD & STATUS)
function CheckStatusOnAction() {
    let panCard = document.getElementById("txtCheckPan").value;
    let status = document.getElementById("cmbCheckStatus").value;

    const requestOptions = {
        method: "GET",
        redirect: "follow"
    };

    fetch(`${BASE_URL}/CheckApplicationStatus?panCard=${panCard}&status=${status}`, requestOptions)
        .then((response) => response.json())
        .then((result) => {
            const apps = result.data ? result.data : result;
            DisplayApplicationsTable(Array.isArray(apps) ? apps : [apps]);
        })
        .catch((error) => console.error(error));
}

// TABLE DISPLAY HELPER
function DisplayApplicationsTable(apps) {
    let rows = "";

    for (let i = 0; i < apps.length; i++) {
        let id = apps[i].applicationId || apps[i].id || (i + 1);
        rows += `
            <tr>
                <td>${id}</td>
                <td>${apps[i].fullName || "-"}</td>
                <td>${apps[i].panCard || "-"}</td>
                <td>${apps[i].employmentStatus || "-"}</td>
                <td>${apps[i].annualIncome || 0}</td>
                <td>${apps[i].creditScore || 0}</td>
                <td>${apps[i].city || "-"}</td>
            </tr>
        `;
    }

    document.getElementById("tblApplications").innerHTML = rows;
}
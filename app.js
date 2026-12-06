// FreeProjectAPI BankLoan Base URL
const BASE_URL = "https://api.freeprojectapi.com/api/BankLoan";

// Load all loan applications when the page loads
LoadAllApplicationsOnAction();

// 1. LOGIN FUNCTION
/**
 * Authenticate the customer with username and password and populate Customer ID fields on success.
 */
function LoginOnAction() {
    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    // Build login payload from navbar inputs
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

    // Send login request and show status message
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
/**
 * Register a new customer account using the registration form inputs.
 */
function RegisterCustomerOnAction() {
    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    // Build registration payload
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

    // Submit new customer details and display result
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
/**
 * Submit a new loan application and refresh the applications table on success.
 */
function AddApplicationOnAction() {
    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    let dobValue = document.getElementById("txtDob").value;

    // Build loan application payload from form fields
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

    // Post application and reload table when submitted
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
/**
 * Fetch all loan applications from the API and render them in the table.
 */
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
/**
 * Filter and display loan applications belonging to the entered Customer ID.
 */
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
/**
 * Look up loan applications matching the given PAN card number and approval status.
 */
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
            // Wrap single-object responses in an array for the table renderer
            DisplayApplicationsTable(Array.isArray(apps) ? apps : [apps]);
        })
        .catch((error) => console.error(error));
}

// TABLE DISPLAY HELPER
/**
 * Render an array of loan application objects into the applications table body.
 * @param {Array<Object>} apps - List of loan application records.
 */
function DisplayApplicationsTable(apps) {
    let rows = "";

    // Build HTML table rows for each application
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
/**
 * Temporary Mock API for local browser testing of Bank Loan without the ICET backend.
 * Remove <script src="mock-api.js"></script> from index.html once BASE_URL in app.js is set to the real backend.
 */
(function () {
    const STORAGE_KEY_CUSTOMERS = "bank_loan_mock_customers_v1";
    const STORAGE_KEY_APPS = "bank_loan_mock_applications_v1";
    const originalFetch = window.fetch ? window.fetch.bind(window) : null;
    const memoryFallback = {};

    function readStore(key, defaultValue) {
        try {
            const raw = window.localStorage.getItem(key);
            if (raw === null) {
                writeStore(key, defaultValue);
                return JSON.parse(JSON.stringify(defaultValue));
            }
            return JSON.parse(raw);
        } catch (err) {
            if (!(key in memoryFallback)) {
                memoryFallback[key] = JSON.parse(JSON.stringify(defaultValue));
            }
            return JSON.parse(JSON.stringify(memoryFallback[key]));
        }
    }

    function writeStore(key, data) {
        try {
            window.localStorage.setItem(key, JSON.stringify(data));
        } catch (err) {
            memoryFallback[key] = JSON.parse(JSON.stringify(data));
        }
    }

    const defaultCustomers = [
        {
            userId: 1,
            userName: "admin",
            fullName: "Demo Customer",
            email: "demo@icet.lk",
            password: "1234"
        }
    ];

    const defaultApplications = [
        {
            applicationId: 1,
            customerId: 1,
            fullName: "Kasun Perera",
            panCard: "ABCDE1234F",
            dateOfBirth: "1996-05-14T00:00:00.000Z",
            email: "kasun@icet.lk",
            phone: "0771234567",
            address: "12 Galle Road",
            city: "Colombo",
            state: "Western",
            zipCode: "00300",
            employmentStatus: "Employed",
            annualIncome: 1800000,
            creditScore: 760,
            assets: "Savings, Vehicle",
            status: "Pending",
            loans: []
        },
        {
            applicationId: 2,
            customerId: 1,
            fullName: "Nimali Silva",
            panCard: "FGHIJ5678K",
            dateOfBirth: "1992-11-02T00:00:00.000Z",
            email: "nimali@icet.lk",
            phone: "0719876543",
            address: "45 Peradeniya Road",
            city: "Kandy",
            state: "Central",
            zipCode: "20000",
            employmentStatus: "Self-Employed",
            annualIncome: 2400000,
            creditScore: 810,
            assets: "Property",
            status: "Approved",
            loans: []
        },
        {
            applicationId: 3,
            customerId: 2,
            fullName: "Kamal Jayasinghe",
            panCard: "LMNOP9012Q",
            dateOfBirth: "1999-03-20T00:00:00.000Z",
            email: "kamal@icet.lk",
            phone: "0755551234",
            address: "88 Main Street",
            city: "Galle",
            state: "Southern",
            zipCode: "80000",
            employmentStatus: "Unemployed",
            annualIncome: 300000,
            creditScore: 540,
            assets: "None",
            status: "Rejected",
            loans: []
        }
    ];

    function jsonResponse(payload, status = 200) {
        return Promise.resolve(
            new Response(JSON.stringify(payload), {
                status,
                headers: { "Content-Type": "application/json" }
            })
        );
    }

    function parseBody(options) {
        if (!options || !options.body) return {};
        try {
            return JSON.parse(options.body);
        } catch (err) {
            return {};
        }
    }

    function nextId(items, idField) {
        let max = 0;
        for (const item of items) {
            const val = Number(item[idField]) || 0;
            if (val > max) max = val;
        }
        return max + 1;
    }

    window.fetch = function (input, options = {}) {
        const urlString = typeof input === "string" ? input : (input && input.url) || "";

        if (!urlString.includes("/api/BankLoan")) {
            return originalFetch ? originalFetch(input, options) : Promise.reject(new Error("fetch unavailable"));
        }

        const method = (options.method || "GET").toUpperCase();
        const safeOrigin = window.location.origin && window.location.origin !== "null"
            ? window.location.origin
            : "http://localhost";
        const parsedUrl = new URL(urlString, safeOrigin);
        const apiPrefix = "/api/BankLoan";
        const idx = parsedUrl.pathname.indexOf(apiPrefix);
        const route = idx >= 0 ? parsedUrl.pathname.slice(idx + apiPrefix.length) : parsedUrl.pathname;

        const customers = readStore(STORAGE_KEY_CUSTOMERS, defaultCustomers);
        const apps = readStore(STORAGE_KEY_APPS, defaultApplications);

        console.info(`[MOCK API] ${method} ${route}${parsedUrl.search}`);

        // 1. POST /login
        if (method === "POST" && route === "/login") {
            const body = parseBody(options);
            const match = customers.find(
                (c) => c.userName === body.userName && c.password === body.password
            );
            if (!match) {
                return jsonResponse({
                    result: false,
                    message: "Invalid username or password (demo: admin / 1234)"
                });
            }
            return jsonResponse({
                result: true,
                message: "Login Successful!",
                data: {
                    userId: match.userId,
                    userName: match.userName,
                    fullName: match.fullName
                }
            });
        }

        // 2. POST /RegisterCustomer
        if (method === "POST" && route === "/RegisterCustomer") {
            const body = parseBody(options);
            if (!body.userName || !body.password) {
                return jsonResponse({ result: false, message: "Username and Password are required." });
            }
            if (customers.some((c) => c.userName === body.userName)) {
                return jsonResponse({ result: false, message: "Username already exists." });
            }
            const newCustomer = {
                userId: nextId(customers, "userId"),
                userName: body.userName,
                fullName: body.fullName || "",
                email: body.email || "",
                password: body.password
            };
            customers.push(newCustomer);
            writeStore(STORAGE_KEY_CUSTOMERS, customers);
            return jsonResponse({
                result: true,
                message: "Customer Registered Successfully!",
                data: newCustomer
            });
        }

        // 3. POST /AddNewApplication
        if (method === "POST" && route === "/AddNewApplication") {
            const body = parseBody(options);
            if (!body.fullName || !body.fullName.trim() || !body.panCard || !body.panCard.trim()) {
                return jsonResponse({ result: false, message: "Full Name and PAN Card are required." });
            }
            const newApp = {
                applicationId: nextId(apps, "applicationId"),
                customerId: Number(body.customerId) || 1,
                fullName: body.fullName.trim(),
                panCard: body.panCard.trim(),
                dateOfBirth: body.dateOfBirth || new Date().toISOString(),
                email: body.email || "",
                phone: body.phone || "",
                address: body.address || "",
                city: body.city || "",
                state: body.state || "",
                zipCode: body.zipCode || "",
                annualIncome: Number(body.annualIncome) || 0,
                employmentStatus: body.employmentStatus || "Employed",
                creditScore: Number(body.creditScore) || 0,
                assets: body.assets || "",
                status: "Pending",
                loans: Array.isArray(body.loans) ? body.loans : []
            };
            apps.push(newApp);
            writeStore(STORAGE_KEY_APPS, apps);
            return jsonResponse({
                result: true,
                message: "Loan Application Submitted!",
                data: newApp
            });
        }

        // 4. GET /GetAllApplications
        if (method === "GET" && route === "/GetAllApplications") {
            return jsonResponse({ result: true, data: apps });
        }

        // 5. GET /GetMyApplications?customerId=...
        if (method === "GET" && route === "/GetMyApplications") {
            const custParam = parsedUrl.searchParams.get("customerId");
            if (!custParam) {
                return jsonResponse({ result: true, data: [] });
            }
            const targetId = Number(custParam);
            const filtered = apps.filter((a) => Number(a.customerId) === targetId);
            return jsonResponse({ result: true, data: filtered });
        }

        // 6. GET /CheckApplicationStatus?panCard=...&status=...
        if (method === "GET" && route === "/CheckApplicationStatus") {
            const pan = (parsedUrl.searchParams.get("panCard") || "").trim().toLowerCase();
            const status = (parsedUrl.searchParams.get("status") || "").trim().toLowerCase();

            const matched = apps.filter((a) => {
                const panOk = !pan || String(a.panCard || "").toLowerCase() === pan;
                const statusOk = !status || String(a.status || "").toLowerCase() === status;
                return panOk && statusOk;
            });

            return jsonResponse({ result: true, data: matched });
        }

        return jsonResponse({ result: false, message: `Mock route not found: ${method} ${route}` }, 404);
    };

    console.info("[MOCK API] Enabled for /api/BankLoan (demo login: admin / 1234)");
})();

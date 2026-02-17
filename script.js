// ## Banking System

// Develop a system serving a bank including functionalities dealing with accounts and transactions
// ------------------------------------------------------------------------------------------------------------------


// 1. Write a Function to Create a new bank account with validation for required fields.

// **Rules**:

// - Must have **`firstName`**, **`lastName`**, **`initialDeposit`** (min $50)
// - Generate a unique 10-digit account number

function createBankAccount(customerData) {
    if (!customerData.firstName || !customerData.lastName) {
        throw new Error("First and last name are required");
    }
    if (customerData.initialDeposit < 50) {
        throw new Error("Minimum initial deposit is $50");
    }

    const accountNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString();

    return {
        accountNumber,
        firstName: customerData.firstName,
        lastName: customerData.lastName,
        balance: customerData.initialDeposit,
        createdAt: new Date().toISOString()
    };
}

// ***test-data****
const myData = {
    firstName: "amany",
    lastName: "ahmed",
    initialDeposit: 100
};
const newAccount = createBankAccount(myData);
console.log(newAccount);


// ****************************************************************************************************************************************************


// 2. Write the Function to Deposit money into an account with transaction recording.

// **Rules**:

// - Amount must be positive
// - Update balance and transaction history

function processDeposit(account, amount) {

    if (amount <= 0) { throw new Error("Deposit amount must be positive") };

    if (!account.transactions) {
        account.transactions = [];
    }

    account.balance += amount;
    account.transactions.push({
        type: "DEPOSIT",
        amount,
        date: new Date().toISOString(),
        newBalance: account.balance
    });

    return account;
}

// ***test-data****
let myAccount = {
    accountNumber: "1000000001",
    balance: 100,
    transactions: []
};


let updatedAcc = processDeposit(myAccount, 200);

console.log(" data updated ", updatedAcc);
// **************************************************************************************************************************************************
// 3. Write a Function to Process withdrawals with overdraft protection.

// **Rules**:

// - Reject if insufficient funds
// - $5 penalty for overdraft attempts

function processWithdrawal(account, amount) {
    if (amount <= 0) throw new Error("Withdrawal amount must be positive");

    if (account.balance >= amount) {
        account.balance -= amount;
        account.transactions.push({
            type: "WITHDRAWAL",
            amount,
            date: new Date().toISOString(),
            newBalance: account.balance
        });
    } else {
        account.balance -= 5; // Overdraft penalty
        account.transactions.push({
            type: "OVERDRAFT_ATTEMPT",
            amount,
            date: new Date().toISOString(),
            penalty: 5,
            newBalance: account.balance,
        });
        throw new Error("Insufficient funds - $5 penalty applied");
    }

    return account;
}

// ***test-data****
let myAccount2 = {
    accountNumber: "1000000001",
    balance: 100,
    transactions: []
};

try {
    processWithdrawal(myAccount2, 200);
} catch (error) {
    console.error(error.message);
}

console.log(myAccount2);

// *************************************************************************************************************************

// 4- Write a function to Transfer money between accounts with validation.

// **Rules**:

// - Both accounts must exist
// - No negative transfers
// - Transaction recorded in both accounts

function transferFunds(fromAccount, toAccount, amount) {
    if (amount <= 0) throw new Error("Transfer amount must be positive");
    if (fromAccount.balance < amount) throw new Error("Insufficient funds");

    // Debit from account
    fromAccount.balance -= amount;
    fromAccount.transactions.push({
        type: "TRANSFER_OUT",
        to: toAccount.accountNumber,
        amount,
        date: new Date().toISOString()
    });

    // Credit to account
    toAccount.balance += amount;
    toAccount.transactions.push({
        type: "TRANSFER_IN",
        from: fromAccount.accountNumber,
        amount,
        date: new Date().toISOString()
    });

    return [fromAccount, toAccount];
}

// ***test-data****



//  (From accountdata)
let myAccountt1 = {
    accountNumber: "1000000001",
    balance: 100,
    transactions: []
};
//  (to accountdata)
let myAccountt2 = {
    accountNumber: "1000000002",
    balance: 200,
    transactions: []
};

let updatedAccounts = transferFunds(myAccountt1, myAccountt2, 75);


console.log("(From):", updatedAccounts[0]);
console.log("(To):", updatedAccounts[1]);



// ************************************************************************************************************************************************


// 5. Write a Function to Calculate monthly interest (compound) for savings accounts.

// **Rules**:

// - 2% annual interest (0.167% monthly)
// - Applied only if balance > $500


function calculateMonthlyInterest(account) {
    if (account.type !== "SAVINGS" || account.balance < 500) return account;

    const interest = account.balance * 0.00167; // 0.167% monthly
    account.balance += interest;
    account.transactions.push({
        type: "INTEREST",
        amount: parseFloat(interest.toFixed(2)),
        date: new Date().toISOString()
    });

    return account;
}





// ***test-data****


let myAccount3 = {
    accountNumber: "1000000001",
    balance: 1000,
    type: "SAVINGS",
    transactions: []
};

calculateMonthlyInterest(myAccount3);

console.log(myAccount3);

// *************************************************************************************************

// 6. Write a Function to Retrieve transactions within a date range.

// **Rules**:

// - Support filtering by type (deposit/withdrawal/etc.)
// - Sort by date descending

function getFilteredTransactions(account, filters = {}) {
    let results = account.transactions;

    // Date filtering
    if (filters.startDate) {
        results = results.filter(t => new Date(t.date) >= new Date(filters.startDate));
    }
    if (filters.endDate) {
        results = results.filter(t => new Date(t.date) <= new Date(filters.endDate));
    }

    // Type filtering
    if (filters.type) {
        results = results.filter(t => t.type === filters.type);
    }

    // Sorting
    return results.sort((a, b) => new Date(b.date) - new Date(a.date));
}




// testdata**
const myAccount5 = {
    transactions: [
        { date: "2024-01-01", type: "DEPOSIT", amount: 100 },
        { date: "2024-02-20", type: "WITHDRAWAL", amount: 50 },
        { date: "2024-02-10", type: "DEPOSIT", amount: 200 }
    ]
};

const myFilters = {
    startDate: "2024-02-01",
    endDate: "2024-2-30",
    type: "DEPOSIT"
};

const finalResult = getFilteredTransactions(myAccount5, myFilters);

console.log("fiinal-result");
console.table(finalResult);


// **********************************************************************************************
// 7- Write a function to manage account freeze/unfreeze , toggle account status with security checks.

// **Rules**:

// - Require manager approval for freeze
// - Prevent transactions on frozen accounts


function setAccountStatus(account, action, authorizedBy) {
    if (!["FREEZE", "UNFREEZE"].includes(action)) {
        throw new Error("Invalid action - must be FREEZE or UNFREEZE");
    }

    if (action === "FREEZE" && !authorizedBy.startsWith("manager")) {
        throw new Error("Only managers can freeze accounts");
    }

    if (action === "FREEZE") {
        account.status = "FROZEN";
    } else {
        account.status = "ACTIVE";
    }

    if (account.statusHistory) {

        account.statusHistory = account.statusHistory;
    } else {
        account.statusHistory = [];
    } account.statusHistory.push({
        action,
        by: authorizedBy,
        date: new Date().toISOString()
    });

    return account;
}


// ******Test Data****
let myData2 = {
    accountNumber: "1000000001",
    status: "ACTIVE"
};

let result5 = setAccountStatus(myData2, "FREEZE", "manager_ali");

console.log(result5);

// **************************************************************************************************************************************88

// 8. Write a function to Enforce $500 daily withdrawal limit.

// **Rules**:

// - Calculate sum of today's withdrawals
// - Reject if limit exceeded

function processLimitedWithdrawal(account, amount) {
    const today = new Date().toISOString().split('T')[0];
    const todaysWithdrawals = account.transactions
        .filter(t => t.type === "WITHDRAWAL" && t.date.startsWith(today))
        .reduce((sum, t) => sum + t.amount, 0);

    if (todaysWithdrawals + amount > 500) {
        throw new Error(`Daily withdrawal limit exceeded ($500 max)`);
    }

    return processWithdrawal(account, amount); // Reuse withdrawal logic
}

// TESTDATA*********

const myAccount6 = {
    name: "Sara",
    balance: 1000,
    transactions: [
        {
            type: "WITHDRAWAL",
            amount: 250,
            date: new Date().toISOString()
        },
        {
            type: "DEPOSIT",
            amount: 500,
            date: "2024-01-01T10:00:00Z"
        }
    ]
};

console.log(processLimitedWithdrawal(myAccount6, 200));




// *******************************************************************************************************8

// 9. Write a function to validate password

// **Rules**:

// - Minimum 12 characters
// - Require uppercase, lowercase, number, and special character
// - No common passwords

function validatePassword(password) {
    const errors = [];
    const commonPasswords = ["password", "123456", "qwerty"];

    if (password.length < 12) {
        errors.push("Password must be at least 12 characters");
    }
    if (!/[A-Z]/.test(password)) {
        errors.push("Password must contain at least one uppercase letter");
    }
    if (!/[a-z]/.test(password)) {
        errors.push("Password must contain at least one lowercase letter");
    }
    if (!/[0-9]/.test(password)) {
        errors.push("Password must contain at least one number");
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
        errors.push("Password must contain a special character");
    }
    if (commonPasswords.includes(password.toLowerCase())) {
        errors.push("Password is too common");
    }

    return {
        valid: errors.length === 0,
        reasons: errors
    };
}


// TEST-DATA***********


const result7 = validatePassword("AMANY_AHMED@2026_depi");
console.log(result7);


// ****************************************************************************
// 10. Write a function to check and detect suspicious activities, and flags unusual transaction patterns

// **Rules**:

// - Alert on transactions >$10,000
// - Alert on rapid sequence of small transactions (3+ in 5 minutes)


function checkForSuspiciousActivity(account) {
    const alerts = [];
    const withdrawals = account.transactions
        .filter(t => t.type === "WITHDRAWAL")
        .sort((a, b) => new Date(a.date) - new Date(b.date));

    // Check for high-value transactions
    account.transactions.forEach(t => {
        if (t.amount > 10000) {
            alerts.push(`High-value transaction: $${t.amount} ${t.type.toLowerCase()}`);
        }
    });

    // Check for rapid withdrawals
    for (let i = 2; i < withdrawals.length; i++) {
        const timeDiff = (new Date(withdrawals[i].date) - new Date(withdrawals[i - 2].date)) / (1000 * 60);
        if (timeDiff < 5) {
            alerts.push(`Rapid withdrawals: ${i + 1} transactions within ${Math.ceil(timeDiff)} minutes`);
            break;
        }
    }

    return {
        isSuspicious: alerts.length > 0,
        alerts
    };
}


// TESTDATA*********


const myAccount8 = {
  transactions: [
    { amount: 200, type: 'WITHDRAWAL', date: '2026-02-17 10:00:00' },
    { amount: 15000, type: 'WITHDRAWAL', date: '2026-02-17 10:02:00' },
    { amount: 300, type: 'WITHDRAWAL', date: '2026-02-17 10:04:00' },
    { amount: 50, type: 'DEPOSIT', date: '2026-02-17 11:00:00' }
  ]
};

console.log("the result", checkForSuspiciousActivity(myAccount8));
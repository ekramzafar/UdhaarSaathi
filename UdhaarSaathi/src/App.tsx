
import {
  Store,
  LayoutDashboard,
  Users,
  ReceiptText,
  Settings,
  Search,
  Bell,
  Plus,
  Mic,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  IndianRupee,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react'

import './App.css'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createRecognition, parseVoiceCommand } from './voice'




type Customer = {
  name: string
  initials: string
  phone: string
  balance: number
  color: string
}

type Transaction = {
  name: string
  detail: string
  amount: number
  type: 'credit' | 'payment'
  createdAt?: string
}

const initialCustomers: Customer[] = [
  {
    name: 'Ramesh Kumar',
    initials: 'RK',
    phone: '•••• 4821',
    balance: 2450,
    color: 'green',
  },
  {
    name: 'Sita Devi',
    initials: 'SD',
    phone: '•••• 1924',
    balance: 1800,
    color: 'purple',
  },
  {
    name: 'Amit Sharma',
    initials: 'AS',
    phone: '•••• 6732',
    balance: 950,
    color: 'orange',
  },
  {
    name: 'Rahul Verma',
    initials: 'RV',
    phone: '•••• 8201',
    balance: 650,
    color: 'blue',
  },
]

const initialTransactions: Transaction[] = [
  {
    name: 'Ramesh Kumar',
    detail: 'Today, 10:42 AM · Udhaar added',
    amount: 500,
    type: 'credit',
  },
  {
    name: 'Sita Devi',
    detail: 'Today, 09:18 AM · Payment received',
    amount: 700,
    type: 'payment',
  },
  {
    name: 'Amit Sharma',
    detail: 'Yesterday · Udhaar added',
    amount: 250,
    type: 'credit',
  },
]



function App() {


  const [searchQuery, setSearchQuery] = useState("");
  const [customers, setCustomers] = useState<Customer[]>(() => {
    try {
      const saved = localStorage.getItem("udhaar-customers");
      return saved ? JSON.parse(saved) : initialCustomers;
    } catch {
      return initialCustomers;
    }
  });
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem("udhaar-transactions");
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });
  

  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [transactionType, setTransactionType] = useState<"credit" | "payment">("credit");
  const [transactionAmount, setTransactionAmount] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [showCustomerForm, setShowCustomerForm] = useState(false);
const [newCustomerName, setNewCustomerName] = useState("");
const [newCustomerPhone, setNewCustomerPhone] = useState("");
const [newCustomerOpeningBalance, setNewCustomerOpeningBalance] = useState("");
const [customerFormMessage, setCustomerFormMessage] = useState("");
const [activePage, setActivePage] = useState("Dashboard");
const [showSettings, setShowSettings] = useState(false);
const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  useEffect(() => {
    localStorage.setItem(
      "udhaar-customers",
      JSON.stringify(customers)
    );
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(
      "udhaar-transactions",
      JSON.stringify(transactions)
    );
  }, [transactions]);

  const filteredCustomers = customers.filter((customer) =>
  customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
  customer.phone.includes(searchQuery)
);
  
  const totalOutstanding = customers.reduce(
    (total, customer) => total + customer.balance,
    0
  )
  
  const currentDate = new Date()
  
  const currentMonthTransactions = transactions.filter((transaction) => {
    if (!transaction.createdAt) return false
  
    const transactionDate = new Date(transaction.createdAt)
  
    return (
      transactionDate.getMonth() === currentDate.getMonth() &&
      transactionDate.getFullYear() === currentDate.getFullYear()
    )
  })
  
  const monthlyCredit = currentMonthTransactions
    .filter((transaction) => transaction.type === 'credit')
    .reduce((total, transaction) => total + transaction.amount, 0)
  
  const monthlyPayments = currentMonthTransactions
    .filter((transaction) => transaction.type === 'payment')
    .reduce((total, transaction) => total + transaction.amount, 0)
  
  const customersWithDue = customers.filter(
    (customer) => customer.balance > 0
  ).length
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [voiceMessage, setVoiceMessage] = useState(
    'Tap the microphone and speak in Hindi or Hinglish.'
  )

  const customerTransactions = viewCustomer
  ? transactions.filter(
      (transaction) => transaction.name === viewCustomer.name
    )
  : [];

const customerTotalCredit = customerTransactions
  .filter((transaction) => transaction.type === 'credit')
  .reduce((total, transaction) => total + transaction.amount, 0);

const customerTotalPayments = customerTransactions
  .filter((transaction) => transaction.type === 'payment')
  .reduce((total, transaction) => total + transaction.amount, 0);

  const [pendingCommand, setPendingCommand] = useState<
    ReturnType<typeof parseVoiceCommand> | null
  >(null)

  const recognitionRef = useRef<
    ReturnType<typeof createRecognition> | null
  >(null)

  function startVoice() {
    if (listening) return

    try {
      const recognition = createRecognition()

      recognitionRef.current = recognition

      setTranscript('')
      setPendingCommand(null)
      setListening(true)
      setVoiceMessage(
        'Ji, bataiye kya record karna hai?'
      )

      recognition.onresult = (event) => {
        const lastResult =
          event.results[event.results.length - 1]

        const result =
          lastResult?.[0]?.transcript?.trim() ?? ''

        setTranscript(result)

        // Process only completed speech.
        if (!lastResult?.isFinal || !result) {
          return
        }

        

        
const command = parseVoiceCommand(
  result,
  customers.map((customer) => customer.name)
)

setPendingCommand(command)

if (command.type === 'balance') {
  setVoiceMessage(
    `Balance query: ${command.customer}`
  )
} else if (command.type === 'unknown') {
  setVoiceMessage(
    'Command samajh nahi aaya. Please try again.'
  )
} else if (command.type === 'newCustomer') {
  setVoiceMessage(
    `New khata detected: ${command.customer}. Please confirm.`
  )
} else {
  setVoiceMessage(
    'Please check the details and confirm before saving.'
  )
}

      }
      

      recognition.onerror = (event) => {
        setListening(false)

        switch (event.error) {
          case 'no-speech':
            setVoiceMessage(
              'Awaaz detect nahi hui. Mic ke paas bolkar dobara try karein.'
            )
            break

          case 'not-allowed':
          case 'service-not-allowed':
            setVoiceMessage(
              'Microphone permission allow karein.'
            )
            break

          case 'audio-capture':
            setVoiceMessage(
              'Microphone nahi mil raha. Windows Sound settings check karein.'
            )
            break

          case 'network':
            setVoiceMessage(
              'Speech recognition network issue. Internet check karein.'
            )
            break

          case 'aborted':
            setVoiceMessage(
              'Voice recognition stopped. Dobara try karein.'
            )
            break

          default:
            setVoiceMessage(
              `Voice error: ${event.error}. Please try again.`
            )
        }
      }

      
      recognition.onend = () => {
        setListening(false)
      };

      // Start browser microphone recognition.
      recognition.start();
    } catch (error) {
      setListening(false);

      setVoiceMessage(
        error instanceof Error
          ? error.message
          : 'Microphone could not be started.'
      );
    }
  }



function confirmCommand() {
  if (!pendingCommand) return

  const command = pendingCommand

  if (command.type === 'unknown') {
    setVoiceMessage('Command could not be understood.')
    return
  }

  if (command.type === 'balance') {
    const customer = customers.find(
      (item) => item.name === command.customer
    )

    if (!customer) {
      setVoiceMessage('Customer not found.')
      return
    }

    setVoiceMessage(
      `${customer.name} ka current balance ₹${customer.balance.toLocaleString('en-IN')} hai.`
    )

    setPendingCommand(null)
    return
  }

  if (command.type === 'promise') {
    setVoiceMessage(
      `${command.customer} ka ₹${command.amount.toLocaleString('en-IN')} payment promise ${command.date} ke liye noted. Reminder feature will be added next.`
    )

    setPendingCommand(null)
    return
  }


  if (command.type === 'newCustomer') {
    const customerName = command.customer.trim()

    if (!customerName) {
      setVoiceMessage('Please speak the customer name.')
      return
    }

    const alreadyExists = customers.some(
      (item) =>
        item.name.toLowerCase() === customerName.toLowerCase()
    )

    if (alreadyExists) {
      setVoiceMessage(`${customerName} already exists.`)
      setPendingCommand(null)
      return
    }

    const initials = customerName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('')

    const colors = ['green', 'purple', 'orange', 'blue']
    const color = colors[customers.length % colors.length]

    const newCustomer: Customer = {
      name: customerName,
      initials,
      phone: 'Not added',
      balance: command.openingBalance,
      color,
    }

    setCustomers((current) => [
      newCustomer,
      ...current,
    ])

    if (command.openingBalance > 0) {
      const openingTransaction: Transaction = {
        name: customerName,
        detail: 'Just now · Opening balance',
        amount: command.openingBalance,
        type: 'credit',
        createdAt: new Date().toISOString(),
      }

      setTransactions((current) => [
        openingTransaction,
        ...current,
      ])
    }

    setVoiceMessage(
      `${customerName} ka khata create ho gaya.`
    )

    setPendingCommand(null)
    return
  }


  if (command.amount <= 0) {
    setVoiceMessage('Please speak a valid amount.')
    return
  }

  const customer = customers.find(
    (item) => item.name === command.customer
  )

  if (!customer) {
    setVoiceMessage('Customer not found.')
    return
  }

  if (
    command.type === 'payment' &&
    command.amount > customer.balance
  ) {
    setVoiceMessage(
      'Payment amount is greater than the outstanding balance. Please check it.'
    )
    return
  }

  setCustomers((currentCustomers) =>
    currentCustomers.map((item) => {
      if (item.name !== command.customer) {
        return item
      }

      return {
        ...item,
        balance:
          command.type === 'credit'
            ? item.balance + command.amount
            : item.balance - command.amount,
      }
    })
  )

  const newTransaction: Transaction = {
    name: command.customer,
    detail:
      command.type === 'credit'
        ? 'Just now · Udhaar added'
        : 'Just now · Payment received',
    amount: command.amount,
    type: command.type,
    createdAt: new Date().toISOString(),
  }

  setTransactions((currentTransactions) => [
    newTransaction,
    ...currentTransactions,
  ])

  setVoiceMessage(
    command.type === 'credit'
      ? `₹${command.amount.toLocaleString('en-IN')} udhaar added for ${command.customer}.`
      : `₹${command.amount.toLocaleString('en-IN')} payment recorded for ${command.customer}.`
  )

  setPendingCommand(null)
}

function cancelCommand() {
  setPendingCommand(null)
  setVoiceMessage('Transaction cancelled. Nothing was saved.')
}
function handleManualCustomer(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();

  const name = newCustomerName.trim();
  const phone = newCustomerPhone.trim();
  const openingBalance = Number(newCustomerOpeningBalance || 0);

  if (!name) {
    setCustomerFormMessage("Please enter customer name.");
    return;
  }

  if (!Number.isFinite(openingBalance) || openingBalance < 0) {
    setCustomerFormMessage("Please enter a valid opening balance.");
    return;
  }

  const duplicate = customers.some(
    (customer) => customer.name.toLowerCase() === name.toLowerCase()
  );

  if (duplicate) {
    setCustomerFormMessage("This customer already exists.");
    return;
  }

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const colors = ["green", "purple", "orange", "blue"];

  const newCustomer: Customer = {
    name,
    initials,
    phone: phone || "Not added",
    balance: openingBalance,
    color: colors[customers.length % colors.length],
  };

  setCustomers((current) => [newCustomer, ...current]);

  if (openingBalance > 0) {
    const openingTransaction: Transaction = {
      name,
      detail: "Just now · Opening balance",
      amount: openingBalance,
      type: "credit",
      createdAt: new Date().toISOString(),
    };

    setTransactions((current) => [openingTransaction, ...current]);
  }

  setNewCustomerName("");
  setNewCustomerPhone("");
  setNewCustomerOpeningBalance("");
  setCustomerFormMessage("");
  setShowCustomerForm(false);
  setVoiceMessage(`${name} ka khata successfully create ho gaya.`);
}

function handleManualTransaction(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();

  const amount = Number(transactionAmount);

  if (!selectedCustomer || !Number.isFinite(amount) || amount <= 0) {
    setFormMessage("Please select a customer and enter a valid amount.");
    return;
  }

  const customer = customers.find(
    (item) => item.name === selectedCustomer
  );

  if (!customer) {
    setFormMessage("Customer not found.");
    return;
  }

  if (transactionType === "payment" && amount > customer.balance) {
    setFormMessage("Payment cannot exceed the outstanding balance.");
    return;
  }

  setCustomers((current) =>
    current.map((item) =>
      item.name === selectedCustomer
        ? {
            ...item,
            balance:
              transactionType === "credit"
                ? item.balance + amount
                : item.balance - amount,
          }
        : item
    )
  );

  setTransactions((current) => [
    {
      name: selectedCustomer,
      detail:
        transactionType === "credit"
          ? "Just now · Udhaar added"
          : "Just now · Payment received",
      amount,
      type: transactionType,

      createdAt: new Date().toISOString(),
    },
    ...current,
  ]);

  setFormMessage("Transaction saved successfully!");
  setTransactionAmount("");
  setSelectedCustomer("");
  setShowTransactionForm(false);
}


  function stopVoice() {
    try {
      recognitionRef.current?.stop()
    } catch {
      setListening(false)
    }
  }


function editCustomer(customer: Customer) {
  const newName = window.prompt("Customer name:", customer.name);
  if (newName === null) return;

  const name = newName.trim();
  if (!name) {
    alert("Name cannot be empty.");
    return;
  }

  const duplicate = customers.some(
    (c) => c.name.toLowerCase() === name.toLowerCase() &&
           c.name !== customer.name
  );

  if (duplicate) {
    alert("Customer already exists.");
    return;
  }

  const phone = window.prompt("Phone number:", customer.phone);
  if (phone === null) return;

  const updatedCustomer = { ...customer, name, phone: phone.trim() || "Not added" };

  setCustomers((current) =>
    current.map((c) => c.name === customer.name ? updatedCustomer : c)
  );

  setTransactions((current) =>
    current.map((t) =>
      t.name === customer.name ? { ...t, name } : t
    )
  );

  setViewCustomer(updatedCustomer);
  setVoiceMessage("Customer details updated.");
}

function deleteCustomer(customer: Customer) {
  const confirmed = window.confirm(
    `Delete ${customer.name} and all their transaction history?`
  );

  if (!confirmed) return;

  setCustomers((current) =>
    current.filter((c) => c.name !== customer.name)
  );

  setTransactions((current) =>
    current.filter((t) => t.name !== customer.name)
  );

  setViewCustomer(null);
  setVoiceMessage(`${customer.name} deleted.`);
}
if (!isLoggedIn) {
  return (
    <div className="login-page">
      <form
        className="login-card"
        onSubmit={(e) => {
          e.preventDefault();
          setIsLoggedIn(true);
        }}
      >
        <h1>UdhaarSaathi</h1>
        <p>Your digital khata</p>

        <label>
          Shop Owner Name
          <input
            type="text"
            placeholder="Enter your name"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            placeholder="Enter password"
            required
          />
        </label>

        <button className="primary-button" type="submit">
          Login
        </button>
      </form>
    </div>
  );
}



  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Store size={22} />
          </div>

          <div>
            <h1>UdhaarSaathi</h1>
            <p>Your digital khata</p>
          </div>
        </div>

        <div className="store-switcher">
          <div className="store-icon">K</div>

          <div>
            <strong>Apni Kirana Store</strong>
            <span>Owner account</span>
          </div>

          <ChevronRight size={16} />
        </div>

        <p className="nav-label">MENU</p>

        <nav className="nav-list">
        <button
  className={`nav-item ${activePage === "Dashboard" ? "active" : ""}`}
  onClick={() => {
    setActivePage("Dashboard");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }}
>
  <LayoutDashboard size={18} />
  Dashboard
</button>

<button
  className={`nav-item ${activePage === "Customers" ? "active" : ""}`}
  onClick={() => {
    setActivePage("Customers");
    document.getElementById("customers")?.scrollIntoView({
      behavior: "smooth",
    });
  }}
>
  <Users size={18} />
  Customers
</button>

<button
  className={`nav-item ${activePage === "Transactions" ? "active" : ""}`}
  onClick={() => {
    setActivePage("Transactions");
    document.getElementById("transactions")?.scrollIntoView({
      behavior: "smooth",
    });
  }}
>
  <ReceiptText size={18} />
  Transactions
</button>

<button
  className="nav-item"
  onClick={() => setShowSettings(true)}
>
  <Settings size={18} />
  Settings
</button> 
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <ShieldCheck size={22} />

            <strong>Your khata, simplified</strong>

            <p>
              Keep customer records organised and easy to access.
            </p>

            <button>
              Learn more <ArrowUpRight size={13} />
            </button>
          </div>

          <div className="profile">
            <div className="avatar">EZ</div>

            <div>
              <strong>Shop Owner</strong>
              <span>Demo account</span>
              <button
  className="text-button"
  onClick={() => setIsLoggedIn(false)}
>
  Logout
</button>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <Store size={20} />
            UdhaarSaathi
          </div>

          <div className="breadcrumb">
            Dashboard <span>/</span> Overview
          </div>

          <div className="top-actions">
            <div className="today-pill">
              <span className="online-dot" />
              Demo mode
            </div>

            <button
              className="icon-button"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>

        <section className="welcome">
          <div>
            <p className="eyebrow">
              YOUR SHOP AT A GLANCE
            </p>

            <h2>Namaste, Shopkeeper 👋</h2>

            <p>
              Here's what's happening with your khata today.
            </p>
          </div>

          {showSettings && (
  <section className="settings-section">
    <h2>Settings</h2>
    <p>Manage your UdhaarSaathi account.</p>

    <div className="settings-card">
      <h3>Shop Profile</h3>
      <p>Shop Owner</p>
      <p>Demo Account</p>
    </div>

    <button
      className="text-button"
      onClick={() => setShowSettings(false)}
    >
      Back to Dashboard
    </button>
  </section>
)}

          
<button
  className="primary-button"
  onClick={() => {
    setFormMessage("");
    setShowTransactionForm(true);
  }}
>
  <Plus size={17} />
  Add new udhaar
</button>

        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span>Total outstanding</span>

              <div className="stat-icon green">
                <Wallet size={19} />
              </div>
            </div>

            <h3>
  ₹{totalOutstanding.toLocaleString('en-IN')}
</h3>

            <p className="stat-note">
              <span className="stat-highlight">
              {customersWithDue} customers
              </span>{' '}
              have pending dues
            </p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Credit this month</span>

              <div className="stat-icon purple">
                <ArrowUpRight size={19} />
              </div>
            </div>

            <h3>
  ₹{monthlyCredit.toLocaleString('en-IN')}
</h3>

            <p className="stat-note">
              Total udhaar recorded
            </p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Payments received</span>

              <div className="stat-icon orange">
                <ArrowDownRight size={19} />
              </div>
            </div>

            <h3>
  ₹{monthlyPayments.toLocaleString('en-IN')}
</h3>

            <p className="stat-note">
              Money collected this month
            </p>
          </div>
        </section>


        {showTransactionForm && (
          <section className="panel manual-form">
            <div className="panel-heading">
              <div>
                <h3>Record a Transaction</h3>
                <p>Add udhaar or record a payment</p>
              </div>

              <button
                className="text-button"
                type="button"
                onClick={() => setShowTransactionForm(false)}
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleManualTransaction}>
              <label>
                Customer
                <select
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                  required
                >
                  <option value="">Select customer</option>
                  {customers.map((customer) => (
                    <option key={customer.name} value={customer.name}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Transaction type
                <select
                  value={transactionType}
                  onChange={(e) =>
                    setTransactionType(e.target.value as "credit" | "payment")
                  }
                >
                  <option value="credit">Add Udhaar (Credit)</option>
                  <option value="payment">Receive Payment</option>
                </select>
              </label>

              <label>
                Amount (₹)
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Enter amount"
                  value={transactionAmount}
                  onChange={(e) => setTransactionAmount(e.target.value)}
                  required
                />
              </label>

              {formMessage && <p>{formMessage}</p>}

              <button className="primary-button" type="submit">
                Save Transaction
              </button>
            </form>
          </section>
        )}


        <section className="voice-banner">
          <div className="voice-copy">
            <span className="voice-badge">
              <Mic size={14} />
              VOICE-FIRST KHATA
            </span>

            <h3>Apna khata, bas bolkar.</h3>

            <p>
              Record udhaar and payments in your own words.
            </p>

            <button
              className="voice-button"
              onClick={listening ? stopVoice : startVoice}
              disabled={false}
            >
              <Mic size={17} />

              {listening
                ? 'Stop listening'
                : 'Speak a transaction'}
            </button>
          </div>

          <div className="voice-status">
            <p>{voiceMessage}</p>

            {transcript && (
              <div className="voice-transcript">
                <strong>You said:</strong>
                <span>{transcript}</span>
              </div>
            )}

            {pendingCommand &&
              pendingCommand.type !== 'unknown' && (
                <div className="voice-transcript">
                  <strong>Detected command:</strong>


<div className="voice-confirm-actions">
  <button
    className="primary-button"
    onClick={confirmCommand}
  >
    Confirm
  </button>

  <button
    className="text-button"
    onClick={cancelCommand}
  >
    Cancel
  </button>
</div>


                  <span>
                  {pendingCommand.type === 'balance'
  ? `Balance of ${pendingCommand.customer}`
  : pendingCommand.type === 'newCustomer'
    ? `New Khata · ${pendingCommand.customer} · Opening balance ₹${pendingCommand.openingBalance.toLocaleString('en-IN')}`
    : `${pendingCommand.type} · ${pendingCommand.customer} · ₹${pendingCommand.amount.toLocaleString('en-IN')}`}
                  </span>
                </div>



              )}
          </div>

          <div
            className="voice-visual"
            aria-hidden="true"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((item) => (
              <span key={item} />
            ))}
          </div>
        </section>

        {viewCustomer && (
  <section className="panel customer-detail-panel">
    <div className="panel-heading">
      <div>
        <h3>{viewCustomer.name} — Khata</h3>
        <p>Complete customer ledger</p>
        <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
  <button
    className="text-button"
    type="button"
    onClick={() => editCustomer(viewCustomer)}
  >
    Edit Customer
  </button>

  <button
    className="text-button"
    type="button"
    onClick={() => deleteCustomer(viewCustomer)}
    style={{ color: "#dc2626" }}
  >
    Delete Customer
  </button>
</div>
      </div>

      <button
        className="text-button"
        onClick={() => setViewCustomer(null)}
      >
        Back to Dashboard
      </button>
    </div>

    <div className="customer-detail-stats">
      <div>
        <span>Total credit</span>
        <strong>
          ₹{customerTotalCredit.toLocaleString('en-IN')}
        </strong>
      </div>

      <div>
        <span>Total payments</span>
        <strong>
          ₹{customerTotalPayments.toLocaleString('en-IN')}
        </strong>
      </div>

      <div>
        <span>Current due</span>
        <strong>
          ₹{viewCustomer.balance.toLocaleString('en-IN')}
        </strong>
      </div>
    </div>

    <h4>Transaction History</h4>

    {customerTransactions.length === 0 ? (
      <p className="empty-state">
        No transactions recorded for this customer yet.
      </p>
    ) : (
      <div className="transaction-list">
        {customerTransactions.map((transaction, index) => (
          <div
            className="transaction-row"
            key={`${transaction.name}-${index}`}
          >
            <div
              className={`transaction-icon ${transaction.type}`}
            >
              {transaction.type === 'credit' ? (
                <ArrowUpRight size={17} />
              ) : (
                <ArrowDownRight size={17} />
              )}
            </div>

            <div className="transaction-info">
              <strong>{transaction.name}</strong>
              <span>{transaction.detail}</span>
            </div>

            <strong
              className={`transaction-amount ${transaction.type}`}
            >
              {transaction.type === 'credit' ? '+' : '−'}₹
              {transaction.amount.toLocaleString('en-IN')}
            </strong>
          </div>
        ))}
      </div>
    )}
  </section>
)}

        <div className="content-grid">
        <section className="panel" id="customers">
            <div className="panel-heading">
              <div>
                <h3>Customer Khata</h3>

                <p>
                  Your customers and their balances
                </p>
              </div>

              <button className="text-button">
                View all <ChevronRight size={14} />
              </button>
            </div>

            <div className="search-box">
  <Search size={17} />
  <input
    placeholder="Search customer..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
  />
</div>

            <div className="customer-list">
            {filteredCustomers.map((customer) => (
                <button
                  className="customer-row"
                  key={customer.name}
                  onClick={() => setViewCustomer(customer)}
                >
                  <div
                    className={`avatar customer-avatar ${customer.color}`}
                  >
                    {customer.initials}
                  </div>

                  <div className="customer-info">
                    <strong>{customer.name}</strong>
                    <span>{customer.phone}</span>
                  </div>

                  <div className="customer-balance">
                    <strong>
                      ₹{customer.balance.toLocaleString('en-IN')}
                    </strong>

                    <span>Due amount</span>
                  </div>

                  <ChevronRight
                    size={16}
                    className="row-chevron"
                  />
                </button>
              ))}
            </div>

            <button
  className="add-customer"
  type="button"
  onClick={() => {
    setShowCustomerForm(!showCustomerForm);
    setCustomerFormMessage("");
  }}
>
  <Plus size={15} />
  {showCustomerForm ? "Cancel" : "Add new customer"}
</button>

{showCustomerForm && (
  <form className="manual-form" onSubmit={handleManualCustomer}>
    <label>
      Customer Name
      <input
        type="text"
        placeholder="Enter customer name"
        value={newCustomerName}
        onChange={(e) => setNewCustomerName(e.target.value)}
        required
      />
    </label>

    <label>
      Phone Number
      <input
        type="tel"
        placeholder="Optional phone number"
        value={newCustomerPhone}
        onChange={(e) => setNewCustomerPhone(e.target.value)}
      />
    </label>

    <label>
      Opening Balance (₹)
      <input
        type="number"
        min="0"
        step="0.01"
        placeholder="0"
        value={newCustomerOpeningBalance}
        onChange={(e) => setNewCustomerOpeningBalance(e.target.value)}
      />
    </label>

    {customerFormMessage && <p>{customerFormMessage}</p>}

    <button className="primary-button" type="submit">
      Create Khata
    </button>
  </form>
)}
          </section>

          <section className="panel" id="transactions">
            <div className="panel-heading">
              <div>
                <h3>Recent Transactions</h3>

                <p>
                  Your latest khata activity
                </p>
              </div>

              <button className="text-button">
                View all <ChevronRight size={14} />
              </button>
            </div>

            <div className="transaction-list">
              {transactions.map((transaction, index) => (
                <div
                  className="transaction-row"
                  key={index}
                >
                  <div
                    className={`transaction-icon ${transaction.type}`}
                  >
                    {transaction.type === 'credit' ? (
                      <ArrowUpRight size={17} />
                    ) : (
                      <ArrowDownRight size={17} />
                    )}
                  </div>

                  <div className="transaction-info">
                    <strong>{transaction.name}</strong>
                    <span>{transaction.detail}</span>
                  </div>

                  <strong
                    className={`transaction-amount ${transaction.type}`}
                  >
                    {transaction.type === 'credit'
                      ? '+'
                      : '−'}
                    ₹
                    {transaction.amount.toLocaleString('en-IN')}
                  </strong>
                </div>
              ))}
            </div>

            <div className="footer-note">
              <IndianRupee size={14} />
              Sample data · Demo prototype
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default App

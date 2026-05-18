import { useEffect, useState } from "react";
import confetti from "canvas-confetti";

import { auth, provider, db } from "./firebase";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

export default function App() {
  const [debts, setDebts] = useState([]);
  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [payment, setPayment] = useState("");
  const [selectedId, setSelectedId] = useState("");

  const [category, setCategory] = useState("all");
  const [openDebtId, setOpenDebtId] = useState(null);

  const [darkMode, setDarkMode] = useState(false);

  const [accentColor, setAccentColor] = useState("#ff7aa8");
  const [bgColor, setBgColor] = useState("#fff6fb");

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);

      if (u) {
        const ref = doc(db, "users", u.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) setDebts(snap.data().debts || []);
        else setDebts([]);
      } else {
        setDebts([]);
      }
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    const save = async () => {
      const ref = doc(db, "users", user.uid);
      await setDoc(ref, { debts });
    };
    save();
  }, [debts, user]);

  function login() {
    signInWithPopup(auth, provider);
  }

  function logout() {
    signOut(auth);
  }

  const theme = {
    bg: darkMode ? "#1b1b24" : bgColor,
    card: darkMode ? "#2a2a3a" : "#fff",
    accent: accentColor,
    text: darkMode ? "#fff" : "#333",
  };

  const styles = {
    page: {
      fontFamily: "sans-serif",
      background: theme.bg,
      minHeight: "100vh",
      padding: 20,
      color: theme.text,
    },
    title: {
      textAlign: "center",
      fontSize: 42,
      fontWeight: 900,
      color: theme.accent,
    },
    card: {
      background: theme.card,
      borderRadius: 22,
      padding: 16,
      marginBottom: 12,
      boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
      cursor: "pointer",
    },
    input: {
      padding: 10,
      borderRadius: 12,
      border: "1px solid #eee",
      marginRight: 6,
      marginBottom: 6,
    },
    button: {
      padding: "8px 12px",
      borderRadius: 999,
      border: "none",
      background: theme.accent,
      color: "white",
      fontWeight: 700,
      cursor: "pointer",
    },
    bar: {
      height: 10,
      background: "#eee",
      borderRadius: 999,
      overflow: "hidden",
      marginTop: 6,
    },
  };

  const totalDebt = debts.reduce((s, d) => s + d.total, 0);
  const totalPaid = debts.reduce((s, d) => s + d.paid, 0);
  const totalLeft = totalDebt - totalPaid;

  function addDebt() {
    if (!name || !amount) return;

    setDebts([
      ...debts,
      {
        id: Date.now(),
        name,
        total: parseFloat(amount),
        paid: 0,
        history: [],
        category,
      },
    ]);

    setName("");
    setAmount("");
  }

  function addPayment() {
    if (!selectedId || !payment) return;

    const pay = parseFloat(payment);

    setDebts((prev) =>
      prev.map((d) => {
        if (d.id === Number(selectedId)) {
          const newPaid = Math.min(d.paid + pay, d.total);

          if (newPaid >= d.total && d.paid < d.total) {
            confetti({ particleCount: 200, spread: 120 });
          }

          return {
            ...d,
            paid: newPaid,
            history: [
              { amount: pay, date: new Date().toLocaleString() },
              ...d.history,
            ],
          };
        }
        return d;
      })
    );

    setPayment("");
  }

  function filteredDebts() {
    if (category === "all") return debts;
    return debts.filter((d) => d.category === category);
  }

  return (
    <div style={styles.page}>
      {/* TOP */}
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {user ? (
          <div>
            <p>Hi {user.displayName}</p>
            <button onClick={logout}>Logout</button>
          </div>
        ) : (
          <button onClick={login}>Login</button>
        )}

        <button onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️" : "🌙"}
        </button>
      </div>

      <h1 style={styles.title}>💖 Debt Glow Tracker</h1>

      {/* SUMMARY */}
      <div style={{ ...styles.card, cursor: "default" }}>
        💰 Total: ${totalDebt} | 💖 Paid: ${totalPaid} | 🌸 Left: ${totalLeft}
      </div>

      {/* ADD */}
      <div style={styles.card}>
        <input
          style={styles.input}
          placeholder="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          style={styles.input}
          placeholder="amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <select
          style={styles.input}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="other">Other</option>
          <option value="rent">Rent</option>
          <option value="loans">Loans</option>
          <option value="friends">Friends</option>
        </select>

        <button style={styles.button} onClick={addDebt}>
          Add
        </button>
      </div>

      {/* FILTER */}
      <div style={styles.card}>
        🔍 Filter:
        <select
          style={styles.input}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All</option>
          <option value="rent">Rent</option>
          <option value="loans">Loans</option>
          <option value="friends">Friends</option>
          <option value="other">Other</option>
        </select>
      </div>

      {/* PAY */}
      <div style={styles.card}>
        <select
          style={styles.input}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          <option value="">Select</option>
          {debts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <input
          style={styles.input}
          value={payment}
          onChange={(e) => setPayment(e.target.value)}
        />

        <button style={styles.button} onClick={addPayment}>
          Pay
        </button>
      </div>

      {/* DEBTS */}
      {filteredDebts().map((d) => {
        const percent = (d.paid / d.total) * 100;
        const open = openDebtId === d.id;

        return (
          <div key={d.id} style={styles.card}>
            {/* CLICK HEADER */}
            <div onClick={() => setOpenDebtId(open ? null : d.id)}>
              <h3>💖 {d.name}</h3>
              <p>🏷️ {d.category}</p>
              <p>
                ${d.paid} / ${d.total}
              </p>

              <div style={styles.bar}>
                <div
                  style={{
                    width: `${percent}%`,
                    height: "100%",
                    background: theme.accent,
                  }}
                />
              </div>
            </div>

            {/* DROPDOWN HISTORY */}
            {open && (
              <div style={{ marginTop: 10 }}>
                <h4>Payment History</h4>
                {d.history.length === 0 && <p>No payments yet</p>}
                {d.history.map((h, i) => (
                  <div key={i}>
                    💸 ${h.amount} — {h.date}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

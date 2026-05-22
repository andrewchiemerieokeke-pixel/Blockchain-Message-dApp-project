

// ---------- GLOBALS ----------
let web3;
let contract;
let userAccount;


// contract address here.
//const CONTRACT_ADDRESS = "0x581fdcD36912F185d7aF9a70bE4acF9a99276Cf7";
const CONTRACT_ADDRESS = "0x3d5D6DAf86f57bf230E18050d8590c467FE93751";
// UPDATED ABI with new functions
const CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "sender", "type": "address" },
      { "indexed": false, "internalType": "string", "name": "newMessage", "type": "string" }
    ],
    "name": "MessageUpdated",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "getMessage",
    "outputs": [{ "internalType": "string", "name": "", "type": "string" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAllMessages",
    "outputs": [{ "internalType": "string[]", "name": "", "type": "string[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalMessageCount",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "_user", "type": "address" }],
    "name": "getMessagesByAddress",
    "outputs": [{ "internalType": "string[]", "name": "", "type": "string[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "string", "name": "_message", "type": "string" }],
    "name": "setMessage",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "name": "messageHistory",
    "outputs": [{ "internalType": "string", "name": "", "type": "string" }],
    "stateMutability": "view",
    "type": "function"
  }
];

// ---------- INIT ----------
window.addEventListener("load", async () => {
  if (typeof window.ethereum === "undefined") {
    showStatus("MetaMask not detected. Please install it from metamask.io", "error");
    document.getElementById("btn-connect").disabled = true;
    return;
  }

  web3 = new Web3(window.ethereum);
  showStatus("MetaMask detected! Click 'Connect Wallet' to continue.", "info");
});

// ---------- CONNECT WALLET ----------
document.getElementById("btn-connect").addEventListener("click", async () => {
  try {
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    userAccount = accounts[0];

    document.getElementById("wallet-address").textContent =
      userAccount.slice(0, 6) + "..." + userAccount.slice(-4);
    document.getElementById("wallet-section").style.display = "block";

    await loadContract();
    await readMessage();

    showStatus("Wallet connected!", "success");
    document.getElementById("btn-connect").textContent = "Connected ✓";
    document.getElementById("btn-connect").disabled = true;

  } catch (err) {
    showStatus("Connection cancelled or failed: " + err.message, "error");
  }
});

// ---------- LOAD CONTRACT ----------
async function loadContract() {
  if (CONTRACT_ADDRESS === "PASTE_NEW_CONTRACT_ADDRESS_HERE") {
    showStatus("Contract address not set yet. Deploy with Truffle first, then paste the address into app.js", "error");
    return;
  }
  contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
}

// ---------- WRITE MESSAGE ----------
document.getElementById("btn-write").addEventListener("click", async () => {
  if (!contract) {
    showStatus("Connect your wallet first!", "error");
    return;
  }

  const message = document.getElementById("message-input").value.trim();

  if (!message) {
    showStatus("Please type a message first.", "error");
    return;
  }

  try {
    showStatus("Waiting for MetaMask to confirm...", "info");

    await contract.methods.setMessage(message).send({ from: userAccount });

    showStatus("Message saved to the blockchain!", "success");
    await readMessage();
    
    // Hide history containers for cleaner UI
    document.getElementById("history-container").style.display = "none";
    document.getElementById("my-messages-container").style.display = "none";

  } catch (err) {
    showStatus("Transaction failed: " + err.message, "error");
  }
});

// ---------- READ CURRENT MESSAGE ----------
document.getElementById("btn-read").addEventListener("click", async () => {
  await readMessage();
  // Hide history containers
  document.getElementById("history-container").style.display = "none";
  document.getElementById("my-messages-container").style.display = "none";
});

async function readMessage() {
  if (!contract) {
    showStatus("Connect your wallet first!", "error");
    return;
  }

  try {
    const message = await contract.methods.getMessage().call();
    document.getElementById("stored-message").textContent = message;
    document.getElementById("message-display").style.display = "block";
  } catch (err) {
    showStatus("Could not read message: " + err.message, "error");
  }
}

// ---------- READ ALL MESSAGES (NEW) ----------
document.getElementById("btn-read-all").addEventListener("click", async () => {
  if (!contract) {
    showStatus("Connect your wallet first!", "error");
    return;
  }

  try {
    showStatus("📖 Loading all messages from blockchain...", "info");
    
    const totalCount = await contract.methods.getTotalMessageCount().call();
    
    if (totalCount == 0) {
      document.getElementById("all-messages").innerHTML = "No messages found on blockchain yet.";
      document.getElementById("history-container").style.display = "block";
      document.getElementById("my-messages-container").style.display = "none";
      showStatus("No messages found.", "info");
      return;
    }
    
    const allMessages = await contract.methods.getAllMessages().call();
    
    let html = '<ol>';
    allMessages.forEach((msg, index) => {
      html += `<li><strong>#${index + 1}:</strong> "${msg}"</li>`;
    });
    html += '</ol>';
    html += `<p style="margin-top: 12px; color: #6b7080; font-size: 0.8rem;">📊 Total messages: ${totalCount}</p>`;
    
    document.getElementById("all-messages").innerHTML = html;
    document.getElementById("history-container").style.display = "block";
    document.getElementById("my-messages-container").style.display = "none";
    showStatus(`✅ Loaded ${totalCount} messages from blockchain!`, "success");
    
  } catch (err) {
    showStatus("Could not load message history: " + err.message, "error");
  }
});

// ---------- READ MY MESSAGES (NEW) ----------
document.getElementById("btn-read-mine").addEventListener("click", async () => {
  if (!contract) {
    showStatus("Connect your wallet first!", "error");
    return;
  }

  if (!userAccount) {
    showStatus("Please connect your wallet first.", "error");
    return;
  }

  try {
    showStatus(`👤 Loading messages from ${userAccount.slice(0, 6)}...`, "info");
    
    const myMessages = await contract.methods.getMessagesByAddress(userAccount).call();
    
    if (myMessages.length === 0) {
      document.getElementById("my-messages").innerHTML = "You haven't sent any messages yet. Try sending one above!";
      document.getElementById("my-messages-container").style.display = "block";
      document.getElementById("history-container").style.display = "none";
      showStatus("You haven't sent any messages yet.", "info");
      return;
    }
    
    let html = '<ol>';
    myMessages.forEach((msg, index) => {
      html += `<li><strong>${index + 1}:</strong> "${msg}"</li>`;
    });
    html += '</ol>';
    html += `<p style="margin-top: 12px; color: #6b7080; font-size: 0.8rem;">📊 You've sent ${myMessages.length} message(s)</p>`;
    
    document.getElementById("my-messages").innerHTML = html;
    document.getElementById("my-messages-container").style.display = "block";
    document.getElementById("history-container").style.display = "none";
    showStatus(`✅ Loaded ${myMessages.length} messages from your wallet!`, "success");
    
  } catch (err) {
    showStatus("Could not load your messages: " + err.message, "error");
  }
});

// ---------- HELPER ----------
function showStatus(text, type) {
  const el = document.getElementById("status-msg");
  el.textContent = text;
  el.className = "status " + type;
  el.style.display = "block";
}
const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");

// Replace with your test number in international format (no +)
const contacts = [
  // array indexes in this format "91xxxxxxxxxx" for India
];

const message = `Hey! 👋
Congratulations! 🎉 You've been shortlisted for the interview round of Markfin's recruitment process. 💼✨

🗓 Date: 4th September
⏰ Time: 6:30 PM
📍 Venue: B 209

We're really excited to meet you and learn more about your ideas, interests, and how you can be a part of the Markfin journey. 🚀

👉 Please make sure to reach the venue 10 minutes before your scheduled time to avoid any last-minute issues.

If for any reason you're unable to attend, kindly inform us beforehand.

Best of luck! 🍀
– Team Markfin`;

const client = new Client({
    authStrategy: new LocalAuth({
        clientId: "markfin-bot" // Add a unique client ID
    }),
    puppeteer: {
        headless: false,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--disable-gpu'
        ],
        defaultViewport: null
    }
});

let isAuthenticated = false;

client.on("qr", (qr) => {
    console.log("📱 Scan this QR code with WhatsApp:");
    qrcode.generate(qr, { small: true });
});

client.on("authenticated", () => {
    isAuthenticated = true;
    console.log("🔐 Authenticated successfully!");
});

client.on("auth_failure", (msg) => {
    isAuthenticated = false;
    console.error("❌ Authentication failed:", msg);
    // Attempt to reconnect after 5 seconds
    setTimeout(() => {
        console.log("🔄 Attempting to reconnect...");
        client.initialize();
    }, 5000);
});

client.on("disconnected", (reason) => {
    isAuthenticated = false;
    console.log("⚠️ WhatsApp disconnected!", reason);
    // Attempt to reconnect after 5 seconds
    setTimeout(() => {
        console.log("🔄 Attempting to reconnect...");
        client.initialize();
    }, 5000);
});

client.on("ready", async () => {
    if (!isAuthenticated) {
        console.error("❌ Client not authenticated!");
        return;
    }

    console.log("✅ WhatsApp client is ready. Sending messages...");

    for (const number of contacts) {
        const chatId = `${number}@c.us`;
        try {
            await client.sendMessage(chatId, message);
            console.log(`📩 Sent to ${number}`);
            // Increased delay to 5 seconds
            await new Promise(resolve => setTimeout(resolve, 5000));
        } catch (err) {
            console.error(`❌ Failed to send to ${number}:`, err.message);
        }
    }

    console.log("🎉 All done!");
});

// Clean up on exit
process.on('SIGINT', async () => {
    console.log('👋 Closing WhatsApp client...');
    try {
        await client.destroy();
        console.log('✅ Client closed successfully');
    } catch (err) {
        console.error('❌ Error while closing:', err);
    }
    process.exit(0);
});

// Initialize with error handling
console.log("🚀 Starting WhatsApp client...");
client.initialize()
    .catch(err => {
        console.error("❌ Failed to initialize client:", err);
        process.exit(1);
    });